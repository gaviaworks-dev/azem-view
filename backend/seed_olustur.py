#!/usr/bin/env python3
"""
Azem Toptan · başlangıç verisi üretici
data/*.json  →  backend/seed.sql   (schema.sql yüklendikten sonra çalıştırılır)

  python3 backend/seed_olustur.py            # backend/seed.sql yazar
  psql -d azem -f backend/schema.sql
  psql -d azem -f backend/seed.sql

Prototip kimlikleri (k12, c1, ins-…) şemadaki tiplere çevrilir:
  kategori 'k12' → 12 · cari / insert kimliği → uuid5 (aynı girdi her zaman aynı uuid)
Demo şifreler pgcrypto ile bcrypt özetlenir; canlıda kullanılmaz.
"""
import json, os, uuid

KOK = os.path.dirname(os.path.abspath(__file__))
VERI = os.path.join(KOK, "..", "data")
NS = uuid.UUID("6f1c2a52-7d0e-4c4b-9d0a-a2e7f0a2c001")
oku = lambda ad: json.load(open(os.path.join(VERI, ad), encoding="utf-8"))
uid = lambda x: str(uuid.uuid5(NS, str(x)))
kid = lambda k: int(str(k).lstrip("k"))

def q(v):
    if v is None: return "NULL"
    if isinstance(v, bool): return "true" if v else "false"
    if isinstance(v, (int, float)): return repr(v)
    if isinstance(v, (dict, list)): return "'" + json.dumps(v, ensure_ascii=False).replace("'", "''") + "'::jsonb"
    return "'" + str(v).replace("'", "''") + "'"

def ins(tablo, satirlar, cakisma=""):
    if not satirlar: return ""
    kol = list(satirlar[0].keys())
    deg = ",\n".join("(" + ",".join(q(s[k]) if not (isinstance(s[k], str) and s[k].startswith("@@")) else s[k][2:] for k in kol) + ")" for s in satirlar)
    return f"INSERT INTO {tablo} ({','.join(kol)}) VALUES\n{deg}{(' ' + cakisma) if cakisma else ''};\n\n"

out = ["-- Otomatik üretildi: backend/seed_olustur.py · elle düzenlemeyin\nBEGIN;\nSET TIME ZONE 'Europe/Istanbul';\n\n"]

# ayarlar
ay = oku("ayarlar.json")
out.append(ins("ayarlar", [
    {"anahtar": "site", "deger": {k: v for k, v in ay.items() if k not in ("bayiPlatformu", "stokSenkron", "siparisSinir", "sepetFirsat")}},
    {"anahtar": "bayi_platformu", "deger": ay.get("bayiPlatformu", {})},
    {"anahtar": "stok_senkron", "deger": ay.get("stokSenkron", {})},
    {"anahtar": "siparis_sinir", "deger": ay.get("siparisSinir", {})},
    {"anahtar": "sepet_firsat", "deger": {k: v for k, v in (ay.get("sepetFirsat") or {}).items() if k != "sayac"}},
]))

# roller
out.append(ins("roller", [{"id": i, "ad": a} for i, a in [("yonetici", "Yönetici"), ("satis", "Satış / Teklif Sorumlusu"), ("depo", "Depo / Operasyon"), ("muhasebe", "Muhasebe / Cari"), ("bayi_temsilcisi", "Bayi / Müşteri Temsilcisi")]]))

# kategoriler (ağaç → düz)
kat = []
def gez(liste, ust=None):
    for k in liste:
        kat.append({"id": kid(k["id"]), "ust_id": kid(ust) if ust else None, "ad": k["ad"], "slug": k["slug"] + ("" if ust is None else "-" + k["id"]),
                    "kdv_orani": k.get("kdv") if ust is None else None, "ikon": k.get("ico"), "aktif": k.get("aktif", True)})
        gez(k.get("alt", []), k["id"])
gez(oku("kategoriler.json"))
out.append(ins("kategoriler", kat))
out.append("DO $$ BEGIN PERFORM setval('kategoriler_id_seq', (SELECT max(id) FROM kategoriler)); END $$;\n\n")
ana_ad = {k["ad"]: k["id"] for k in kat if k["ust_id"] is None}

# sipariş sınırı kategori sütunlarına
for k, r in (ay.get("siparisSinir", {}).get("kategoriler") or {}).items():
    out.append(f"UPDATE kategoriler SET sinir_b_max={q(r.get('bMax'))}, sinir_t_min={q(r.get('tMin'))}, sinir_t_max={q(r.get('tMax'))} WHERE id={kid(k)};\n")
out.append("\n")

# dijital raflar (site kategori numarası → panel ana kategori)
SITE_KAT = {2: "İçecekler", 3: "Atıştırmalık", 4: "Temel Gıda", 6: "Deterjan, Temizlik", 7: "Kağıt, Islak Mendil", 8: "Kişisel Bakım", 9: "Ev, Yaşam"}
out.append(ins("dijital_raflar", [{"id": r["id"], "ad": r.get("name") or r.get("ad"), "ikon": r.get("ico"), "sira": i,
    "kategori_ids": "@@ARRAY[" + ",".join(str(ana_ad[SITE_KAT[c]]) for c in r.get("cats", []) if SITE_KAT.get(c) in ana_ad) + "]::int[]",
    "alt_adlar": "@@ARRAY[" + ",".join(q(x) for x in r.get("subs", [])) + "]::text[]",
    "haric_alt_adlar": "@@ARRAY[" + ",".join(q(x) for x in r.get("notSubs", [])) + "]::text[]"} for i, r in enumerate(oku("raflar.json"))]))

# markalar + ürünler
U = oku("urunler.json")
markalar = sorted({u["marka"] for u in U if u.get("marka")})
mid = {m: i + 1 for i, m in enumerate(markalar)}
out.append(ins("markalar", [{"id": mid[m], "ad": m, "slug": m.lower().replace(" ", "-") + f"-{mid[m]}"} for m in markalar]))
out.append("DO $$ BEGIN PERFORM setval('markalar_id_seq', (SELECT max(id) FROM markalar)); END $$;\n\n")
ur, ce, oz, ozh = [], [], [], []
gorulen = set()
for u in U:
    if u["kod"] in gorulen:   # örnek veride aynı barkod iki üründe: veritabanı barkodu tekil tutar
        print("UYARI: barkod", u["kod"], "ikinci kez →", u["id"], "geçici olarak", u["kod"] + "-CIFT", "yazıldı")
        u["kod"] = u["kod"] + "-CIFT"
    gorulen.add(u["kod"])
    s = u.get("sinir") or {}
    ur.append({"id": u["id"], "barkod": u["kod"], "stok_kodu": u["sku"], "ad": u["ad"], "marka_id": mid.get(u.get("marka")), "kategori_id": kid(u["kat"][-1]),
               "varsayilan_cesit": u["varsayilan"], "kdv_orani": u["kdv"], "eski_fiyat": u.get("eski"), "gramaj": u.get("gramaj") or None, "gramaj_tur": u.get("gramajTur") or None,
               "gramaj_tahmini": bool(u.get("gramajTahmini")), "sinir_mod": s.get("mod", "kategori"), "sinir_t_min": s.get("tMin") or None, "sinir_t_max": s.get("tMax") or None,
               "puan": u.get("puan", 0), "stok": u.get("stok", 0), "kritik_esik": u.get("kritik", 10), "osf": u.get("osf"), "osf_birim": u.get("osfU") or "adet",
               "osf_guncellendi": u.get("osfT"), "depoya_giris": u.get("yeni"), "aktif": u.get("aktif", True)})
    for c in u["secenekler"]:
        ce.append({"urun_id": u["id"], "tip": c["tip"], "ic_adet": c.get("adet") or 1, "fiyat": c.get("fiyat") or 0, "aktif": bool(c.get("aktif")), "kaynak": c.get("kaynak")})
    o = u.get("ozelSatis")
    if o and o.get("aktif"):
        oz.append({"urun_id": u["id"], "aktif": True, "not_metni": o.get("not") or "Özel satış koşulu"})
        for g in o.get("gruplar", []): ozh.append({"urun_id": u["id"], "grup_id": g, "cari_id": None})
        for c in o.get("musteriler", []): ozh.append({"urun_id": u["id"], "grup_id": None, "cari_id": uid(c)})
out.append(ins("urunler", ur)); out.append(ins("urun_cesitleri", ce))

# müşteri grupları
G = oku("musteri_gruplari.json")
out.append(ins("musteri_gruplari", [{"id": g["id"], "ad": g["ad"], "iskonto": g["isk"], "aciklama": g.get("aciklama")} for g in G]))
out.append(ins("grup_kategori_iskonto", [{"grup_id": g["id"], "kategori_id": kid(k), "iskonto": v} for g in G for k, v in (g.get("kat") or {}).items()]))

# cariler (örnek üyeler) + bayi hesapları + özel fiyatlar
C = oku("ornek_uyeler.json"); ca, bh, of, ot, ik = [], [], [], [], []
SIFRE = {"AZM-1042": "azem2026", "AZM-2210": "bayi2210"}
for c in C:
    tic = c["tip"] == "Ticari"
    ca.append({"id": uid(c["id"]), "tip": c["tip"], "durum": c.get("durum", "Aktif"), "ad": c["ad"], "soyad": c.get("soyad"), "firma": c.get("firma") or None,
               "eposta": c.get("email"), "telefon": c.get("telefon") or "-", "bayi_kodu": c.get("kod") or None, "grup_id": c.get("grup") if tic else None,
               "vergi_dairesi": c.get("vergiDairesi") or None, "vergi_no": c.get("vergiNo") or None, "cari_limit": c.get("limit", 0), "vade_gun": c.get("vade", 0),
               "acik_hesap": bool(c.get("acikHesap")), "bakiye": c.get("bakiye", 0),
               "sifre_ozet": "@@crypt('Azem1234', gen_salt('bf'))" if not tic else None})
    if tic and (c.get("giris") or {}).get("kullanici"):
        g = c["giris"]
        bh.append({"cari_id": uid(c["id"]), "kullanici_adi": g["kullanici"], "sifre_ozet": f"@@crypt({q(SIFRE.get(c.get('kod'), 'Gecici-2026'))}, gen_salt('bf'))",
                   "durum": g.get("durum") if g.get("durum") in ("Geçici şifre", "Aktif", "Kilitli") else "Aktif", "engelli": bool(c.get("engelli"))})
        for urun, f in (c.get("ozelFiyat") or {}).items(): of.append({"cari_id": uid(c["id"]), "urun_id": urun, "fiyat": f})
        for o in c.get("oturumlar") or []: ot.append({"sahip_tip": "bayi", "sahip_id": uid(c["id"]), "cihaz": o.get("cihaz"), "konum": o.get("konum"), "token_ozet": "demo-" + o.get("id", "x"), "son_islem": o.get("t")})
        for h in c.get("islemKaydi") or []: ik.append({"cari_id": uid(c["id"]), "t": h["t"], "islem": h["a"]})
out.append(ins("cariler", ca)); out.append(ins("bayi_hesaplari", bh)); out.append(ins("ozel_fiyatlar", of)); out.append(ins("oturumlar", ot)); out.append(ins("islem_kayitlari", ik))
out.append(ins("urun_ozel_satis", oz))
# özel satış hedefinde örnek üyeler dışındaki cariler atlanır
gecerli = {uid(c["id"]) for c in C}
out.append(ins("urun_ozel_satis_hedef", [h for h in ozh if h["cari_id"] is None or h["cari_id"] in gecerli]))

# insertler (tarihler yerel saat: Europe/Istanbul)
I = oku("insertler.json"); il, iu, ih = [], [], []
for x in I:
    il.append({"id": uid(x["id"]), "tur": x["tur"], "bolum": x["bolum"], "baslik": x["baslik"], "alt_baslik": x.get("alt"), "renk": x.get("renk"), "gorsel": x.get("gorsel") or None,
               "baslangic": x["bas"], "bitis": x["bit"], "otomatik_kaldir": x.get("otomatikKaldir", True), "taslak": bool(x.get("taslak")), "whatsapp": x.get("whatsapp", True),
               "goruntulenme": x.get("goruntulenme", 0), "tiklama": x.get("tiklama", 0), "siparis": x.get("siparis", 0)})
    for i, y in enumerate(x["urunler"]): iu.append({"insert_id": uid(x["id"]), "urun_id": y["urunId"], "fiyat": y["fiyat"], "limit_adet": y.get("limit") or 0, "sira": i})
    for g in x.get("gruplar", []): ih.append({"insert_id": uid(x["id"]), "grup_id": g, "cari_id": None})
    for c in x.get("musteriler", []):
        if uid(c) in gecerli: ih.append({"insert_id": uid(x["id"]), "grup_id": None, "cari_id": uid(c)})
out.append(ins("insertler", il)); out.append(ins("insert_urunleri", iu)); out.append(ins("insert_hedefleri", ih))

# fiyat geçmişi örnekleri (yalnız eklemeye açık)
FG = oku("ornek_fiyat_gecmisi.json")
out.append(ins("fiyat_gecmisi", [{"t": h["t"], "tur": h["tur"], "urun_id": h.get("urunId") or None, "cari_id": uid(h["cariId"]) if h.get("cariId") and uid(h["cariId"]) in gecerli else None,
    "eski": h.get("eski"), "yeni": h.get("yeni"), "kaynak": "panel", "not_metni": ((h.get("kim") or "") + (" · " + h["not"] if h.get("not") else "")) or None} for h in FG]))
out.append("COMMIT;\n")
open(os.path.join(KOK, "seed.sql"), "w", encoding="utf-8").write("".join(out))
print("seed.sql yazıldı ·", len(ur), "ürün ·", len(kat), "kategori ·", len(ca), "cari ·", len(il), "insert")
