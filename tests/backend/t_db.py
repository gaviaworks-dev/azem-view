# Veritabanı ↔ panel: ticari alış fiyatı (özel → grup → insert) 93 ürün × 2 bayi, özel satış, durum adları
import json, subprocess, uuid, sys
from playwright.sync_api import sync_playwright
PSQL=sys.argv[1] if len(sys.argv)>1 else "su postgres -c \"psql -h /tmp/pgd -p 5544 -d azem -tAc \\\"{}\\\"\""
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))
NS=uuid.UUID("6f1c2a52-7d0e-4c4b-9d0a-a2e7f0a2c001"); uid=lambda x: str(uuid.uuid5(NS,str(x)))
def sql(s): return subprocess.run(PSQL.format(s.replace('"','\\"')),shell=True,capture_output=True,text=True).stdout.strip()
R=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort()); pg.goto(F); pg.wait_for_timeout(500)
    pan=pg.evaluate("Object.fromEntries(['c1','c15'].map(c=>[c,Object.fromEntries(S.urunler.map(u=>{const t=ticariFiyat(u,cariBul(c));return [u.id,[t.f,t.kay]]}))]))")
    b.close()
fark=0
for c in ("c1","c15"):
    rows=sql(f"select u.id||'|'||t.fiyat||'|'||t.kaynak from urunler u, lateral ticari_alis('{uid(c)}', u.id) t").splitlines()
    if len(rows)!=len(pan[c]): print("HATA: veritabanından",len(rows),"satır geldi, beklenen",len(pan[c]),"(sunucu çalışıyor mu?)"); fark+=len(pan[c])
    for r in rows:
        i,f,k=r.split("|"); pf,pk=pan[c][i]
        kk="ozel" if pk=="Özel" else ("insert" if pk.startswith("Insert") else "grup")
        if abs(float(f)-pf)>0.011 or k!=kk: fark+=1; print("FARK",c,i,f,k,pf,pk)
R.append(("OK " if fark==0 else "HATA ")+f"ticari_alis ↔ panel ticariFiyat: {2*len(pan['c1'])} karşılaştırma, fark {fark}")
a1=sql(f"select ozel_satis_uygun('{uid('c1')}','black-burn-enerji-icecegi-1-lt')"); a2=sql(f"select ozel_satis_uygun('{uid('c15')}','black-burn-enerji-icecegi-1-lt')")
R.append(("OK " if (a1,a2)==("t","f") else "HATA ")+f"özel satış: Altın bayi {a1} · Büfe grubu {a2}")
d=sql("select bayi_durum_adi('Kargocuya aktarıldı','Standart kargo')"); R.append(("OK " if d=="Kargoya verildi" else "HATA ")+"durum adı: "+d)
r=subprocess.run(PSQL.format("delete from fiyat_gecmisi"),shell=True,capture_output=True,text=True); R.append(("OK " if "yalnız eklemeye" in r.stderr else "HATA ")+"fiyat geçmişi silinemez")
g=sql("select (sifre_ozet = crypt('azem2026', sifre_ozet))::text from bayi_hesaplari where kullanici_adi='yildizgida'"); R.append(("OK " if g=="true" else "HATA ")+"bayi girişi (bcrypt)")
sf=sql("select deger->'bireysel'->>'kaynak' from ayarlar where anahtar='sepet_firsat'"); R.append(("OK " if sf=="karma" else "HATA ")+"sepet fırsatı ayarı veritabanında")
print("\n".join(R))
