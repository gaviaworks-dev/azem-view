# Azem Toptan · Yazılım Paketi v8 (Site + Bayi Platformu + Yönetim Paneli + Sistem tarafı)

Tarih: 7 Aralık 2026 · Hazırlayan: Gavia Works

v8'de yeni: sepette fırsat ürünleri (bireysel sepet + Bayi Platformu sepeti) ve panelde **Sepet Fırsatları** modülü.

v7'de yeni: Yasin Bey'in kararları panel ayarlarına bağlandı; kupon, teklif iste, ilk girişte şifre, çerez bandı ve ana ekran eksikleri kapatıldı; `backend/` klasörüne PostgreSQL şeması, başlangıç verisi ve OpenAPI sözleşmesi eklendi (`backend/README.md`).

v6'da yeni: ticari bölüm ayrı **Bayi Platformu** oldu (giriş, ana ekran, dijital raflar, insert merkezi, ÖSF ve kazanç, hızlı / Excel sipariş, takip) ve panele Insert Yönetimi, Müşteri Grupları ve Özel Fiyatlar, Ürün Fiyat Yönetimi eklendi. Ayrıntı: `docs/09-bayi-platformu.md`.

Bu paket, Azem Toptan'ın müşteri sitesinin (arayüz) ve yönetim panelinin son onaylı prototiplerini, yazılım ekibinin doğrudan başlayabileceği şekilde bir arada verir. İki taraf birbirine göre eşlendi ve tarayıcıda tıklanarak test edildi.

## İçerik

| Klasör | Ne var | Nasıl açılır |
| --- | --- | --- |
| `site/` | Bireysel site (34 sayfa, `app.js`, veri `data.js`) + Bayi Platformu (`bayi-giris.html`, `bayi.html`, `bayi.js`, `bayi.css`) | `site/index.html` · bayi için `site/bayi-giris.html` |
| `panel/dist/` | Yönetim paneli, derlenmiş tek dosya | `panel/dist/azem-toptan-panel.html` dosyasını tarayıcıda açın |
| `panel/src/` | Panelin kaynak parçaları + `build.sh` | `bash panel/src/build.sh` → `panel/dist/` yeniden üretilir |
| `backend/` | Sistem tarafı: `schema.sql` (PostgreSQL, 48 tablo), `seed.sql` + `seed_olustur.py`, `openapi.yaml` (90 uç) | `backend/README.md` |
| `docs/` | Yazılıma başlangıç dokümanları (aşağıdaki sırayla okuyun) | Markdown |
| `data/` | Backend için başlangıç verisi (JSON): ürünler (ÖSF dahil), kategoriler, raflar, müşteri grupları, insertler, ayarlar, kargo, promosyon, örnek üye / sipariş / iade / fiyat geçmişi | JSON |
| `tests/` | Otomatik testler (Playwright + Chrome) | `tests/README.md` |

## Dokümanlar

1. `docs/01-genel-ve-sayfa-haritasi.md` — ne yapıldı, sitedeki her sayfanın paneldeki karşılığı
2. `docs/02-is-kurallari.md` — tek kaynak iş kuralları (kargo, bayi fiyatı, sınır, puan, hediye, durumlar)
3. `docs/03-veri-sozlesmesi.md` — varlıklar ve alanlar
4. `docs/04-api-taslagi.md` — başlangıç uç listesi
5. `docs/05-site-gelistirme.md` — site (arayüz) ekibinin yapacakları
6. `docs/06-panel-gelistirme.md` — panel ekibinin yapacakları, modüller ve roller
7. `docs/07-test-raporu.md` — test sonuçları ve doğrulanamayanlar
8. `docs/08-acik-kararlar.md` — alınan kararlar ve kalan açık konular
9. `docs/09-bayi-platformu.md` — Bayi Platformu: ekranlar, fiyat kuralları, ÖSF ve kazanç, insert modeli, güvenlik, aşamalar

## Prototip hesapları (yalnız test için)

| Rol | Nerede | Kullanıcı | Şifre |
| --- | --- | --- | --- |
| Bireysel müşteri | Site › Giriş › Bireysel | demo@azem.com | Azem1234 |
| Bayi · Yıldız Gıda (Altın bayi, özel fiyatlı) | `site/bayi-giris.html` | yildizgida (veya AZM-1042) | azem2026 |
| Bayi · Kuzey Market (Büfe ve kafe, fatura eksik) | `site/bayi-giris.html` | kuzeymarket (veya AZM-2210) | bayi2210 |
| Kargo kullanıcısı | Site › Kargo operasyon | KRG-01 | kargo2026 |
| Panel | Panel açılınca | Sağ üstten rol seçilir (Yönetici, Satış, Depo, Muhasebe, Bayi temsilcisi) | — |

Site prototipi veriyi tarayıcının `localStorage` alanında (`azem-proto-v3`) tutar; temiz başlangıç için tarayıcı verisini silin. Panel her açılışta aynı örnek veriyle başlar.

## Önemli not

Site ve panel şu an iki ayrı prototiptir; birinde yapılan değişiklik diğerine yansımaz. Aradaki bağ yazılımda `docs/04-api-taslagi.md`'deki servislerle kurulacak. İki tarafın kullandığı bütün sabitler (`data/ayarlar.json`, `data/kargo.json`, `data/promosyonlar.json`) backend'de tek yerde tutulmalı.
