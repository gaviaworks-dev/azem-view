# v7 kararları: Site Ayarları › Bayi Platformu, ÖSF birimi, müşteri seçerek özel satış ve insert, rapor, entegrasyon durumları
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html")); R=[]
def ok(ad,c): R.append(("OK " if c else "HATA ")+ad)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(viewport={"width":1440,"height":900}); pg.route("http*://**",lambda r:r.abort())
    er=[]; pg.on("pageerror",lambda e:er.append(str(e))); E=pg.evaluate; W=lambda n=300: pg.wait_for_timeout(n)
    pg.goto(F+"#/ayarlar"); W(400)
    pg.click('[data-sekmeler="ay"] [data-ad="bayi"]'); W()
    ok("Site Ayarları'nda Bayi Platformu sekmesi", E("!!document.querySelector('[data-pane=\"ay\"][data-ad=\"bayi\"].is-on [name=tc_kdv]')"))
    E("const f=document.querySelector('#ayF'); f.tc_kdv.value='Dahil'; f.tc_osfBirim.value='paket'; f.tc_saglayici.value='iyzico'; f.tc_mod.value='Canlı'; f.tc_yeniGun.value='10'; f.tc_kdv.dispatchEvent(new Event('input',{bubbles:true}))")
    E("document.querySelector('[data-kaydet]').click()"); W(400)
    A=E("S.ayarlar.ticari"); ok("kaydedildi: KDV dahil, ÖSF birimi paket, iyzico canlı, 10 gün", A["kdvGosterim"]=="Dahil" and A["osfBirim"]=="paket" and A["odeme"]["saglayici"]=="iyzico" and A["odeme"]["mod"]=="Canlı" and A["osfYeniGun"]==10)
    ok("Sanal POS entegrasyonu sağlayıcıyı izliyor", E("S.entegrasyonlar.find(x=>x.id==='en2').saglayici")=="iyzico")
    ok("denetime kritik kayıt", E("S.audit.some(a=>(a.detay||'').includes('Bayi Platformu · alış KDV dahil'))"))
    E("const f=document.querySelector('#ayF'); f.tc_kart.checked=false; f.tc_havale.checked=false; f.tc_cari.checked=false;")
    E("document.querySelector('[data-kaydet]').click()"); W(300)
    ok("bütün bayi ödeme yöntemleri kapatılamıyor", E("S.ayarlar.ticari.odeme.kart")==True)
    pg.goto(F+"#/entegrasyonlar"); W(300); ok("ERP / stok entegrasyonu 'yazılım tamamlanınca bağlanacak'", "yazılım tamamlanınca bağlanacak" in pg.inner_text("#pnlMain").lower() or E("S.entegrasyonlar.find(x=>x.id==='en4').durum")=="Kapalı")
    # ÖSF birimi tablo
    pg.goto(F+"#/fiyat-yonetimi"); W(400)
    uid_=E("[...document.querySelectorAll('[data-fyu]')].find(s=>!s.querySelector('option[value=paket]').disabled&&s.value==='adet').dataset.fyu")
    E(f"const s=document.querySelector('[data-fyu=\"{uid_}\"]'); s.value='paket'"); pg.click("[data-fykaydet]"); W(300)
    ok("fiyat tablosundan ÖSF birimi paket yapıldı + geçmiş", E(f"urunBul('{uid_}').osfU")=="paket" and E("S.fiyatGecmis[0].tur")=="ÖSF birimi")
    # yeni ürün varsayılan birim
    E("urunForm()"); W(500); ok("yeni ürün formunda ÖSF birimi varsayılanı ayardan (paket)", E("document.querySelector('[name=osfU]').value")=="paket")
    pg.keyboard.press("Escape"); W()
    # özel satış müşteri seçimi
    E("urunForm('black-burn-enerji-icecegi-1-lt')"); W(500)
    kid=E("S.cariler.find(c=>c.kod==='AZM-2210').id")
    E(f"const s=document.querySelector('[data-mssec=\"ozelMus\"] [data-msadd]'); s.value='{kid}'; s.dispatchEvent(new Event('change',{{bubbles:true}}))"); W(200)
    ok("özel satış: müşteri çipi eklendi", E("document.querySelectorAll('[data-mssec=\"ozelMus\"] [data-msid]').length")==1)
    E("document.querySelector('[data-kaydet]').click()"); W(500)
    ok("özel satış: müşteri kaydedildi", E("urunBul('black-burn-enerji-icecegi-1-lt').ozelSatis.musteriler").__contains__(kid))
    # insert müşteriye özel
    pg.goto(F+"#/insertler"); W(300); pg.click('[data-sekmeler="in"] [data-ad="haftalik"]'); W()
    ok("müşteriye özel insert listede", "1 müşteriye özel" in pg.inner_text("#pnlMain"))
    yid=E("S.cariler.find(c=>c.kod==='AZM-1042').id")
    ok("müşteriye özel insert fiyatı yalnız o müşteriye", E(f"(()=>{{const I=S.insertler.find(x=>x.id==='ins-ozel-1042'); const u=urunBul(I.urunler[0].urunId); return ticariFiyat(u,cariBul('{yid}')).kay.includes('Insert')&&!ticariFiyat(u,cariBul('{kid}')).kay.includes(\"Yıldız\");}})()"))
    pg.click('[data-iyeni]'); W(400)
    ok("insert formunda belirli müşteri seçici", E("!!document.querySelector('[data-mssec=\"insMus\"]')"))
    pg.keyboard.press("Escape"); W()
    # rapor
    pg.goto(F+"#/raporlar"); W(300); pg.click('[data-sekmeler="sr"] [data-ad="bayi"]'); W(400)
    tx=pg.inner_text("#pnlMain"); ok("Sistem Raporu › Bayi Platformu: bayi, ürün, insert tabloları", all(x in tx for x in ["Bayi bazında","Ürün bazında","Insert performansı"]))
    pg.set_viewport_size({"width":390,"height":844})
    for s in ["ayarlar","raporlar","fiyat-yonetimi","insertler"]:
        pg.goto(F+"#/"+s); W(300); ow=E("document.documentElement.scrollWidth>innerWidth+1"); ok(f"390 px taşma yok: {s}", not ow)
    b.close()
print("\n".join(R)); print("JS:",er or "yok")
