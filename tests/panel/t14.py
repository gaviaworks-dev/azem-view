# Sepet Fırsatları modülü: bireysel + bayi ayarları, elle ürün listesi, önizleme, kurallar, yetki, 390 px
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html")); R=[]
def ok(ad,c,x=""): R.append(("OK " if c else "HATA ")+ad+(" · "+str(x) if x and not c else ""))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(viewport={"width":1440,"height":900}); pg.route("http*://**",lambda r:r.abort())
    er=[]; pg.on("pageerror",lambda e:er.append(str(e))); E=pg.evaluate; W=lambda n=300: pg.wait_for_timeout(n)
    pg.goto(F+"#/kontrol-paneli"); W()
    ok("menüde Sepet Fırsatları", pg.locator('#saMenu [data-git="sepet-firsatlari"], .sa-menu [data-git="sepet-firsatlari"], a[href="#/sepet-firsatlari"]').count()>0 or "Sepet Fırsatları" in pg.inner_text("body"))
    pg.goto(F+"#/sepet-firsatlari"); W(400)
    n=E("document.querySelectorAll('#pnlMain .kalem-tbl tbody tr').length"); ok(f"bireysel önizleme ({n} ürün)", n==8)
    ok("önizlemede elle seçilenler önce", E("document.querySelector('#pnlMain .kalem-tbl tbody tr td:nth-child(4)').innerText").startswith("Elle"))
    ok("otomatikler indirim nedeniyle", "İndirim %" in pg.inner_text("#pnlMain .kalem-tbl"))
    # ürün ekle, sırala, çıkar
    E("const s=document.querySelector('#sfUr'); s.value=s.options[5].value"); pg.click("[data-sfekle]"); W()
    ok("elle ürün eklendi (3)", E("document.querySelectorAll('.sf-liste li').length")==3)
    yeni=E("SFF.taslak.urunler[2]"); pg.click('[data-sfup="2"]'); W(); ok("yukarı taşındı", E("SFF.taslak.urunler[1]")==yeni)
    pg.click('[data-sfsil="1"]'); W(); ok("çıkarıldı", E("SFF.taslak.urunler.length")==2 and yeni not in E("SFF.taslak.urunler"))
    # kurallar
    E("const f=document.querySelector('#sfF'); f.adet.value='30'"); pg.click("[data-sfkaydet]"); W(); ok("en fazla 16 kuralı", E("S.ayarlar.sepetFirsat.bireysel.adet")==8)
    E("const f=document.querySelector('#sfF'); f.adet.value='6'; f.kaynak.value='otomatik'; f.kaynak.dispatchEvent(new Event('change',{bubbles:true}))"); W()
    ok("kaynak otomatik: elle ürün önizlemede yok", "Elle seçildi" not in pg.inner_text("#pnlMain .kalem-tbl") and E("document.querySelectorAll('#pnlMain .kalem-tbl tbody tr').length")==6)
    a0=E("S.audit.length"); pg.click("[data-sfkaydet]"); W()
    A=E("S.ayarlar.sepetFirsat.bireysel"); ok("kaydedildi (otomatik, 6) + denetim", A["kaynak"]=="otomatik" and A["adet"]==6 and E("S.audit.length")==a0+1)
    E("const f=document.querySelector('#sfF'); f.kaynak.value='elle'; f.kaynak.dispatchEvent(new Event('change',{bubbles:true}))"); W()
    for i in range(E("SFF.taslak.urunler.length")): pg.click('[data-sfsil="0"]'); W(150)
    pg.click("[data-sfkaydet]"); W(); ok("“yalnız elle” boş listeyle kaydedilmiyor", E("S.ayarlar.sepetFirsat.bireysel.kaynak")=="otomatik")
    # bayi sekmesi
    pg.goto(F+"#/kontrol-paneli"); W(); E("SFF.taslak=null"); pg.goto(F+"#/sepet-firsatlari"); W(300)
    pg.click('[data-sekmeler="sf"] [data-ad="bayi"]'); W(400)
    tx=pg.inner_text("#pnlMain .kalem-tbl"); ok("bayi önizleme: insert ve özel fiyat nedenleri", "Insert:" in tx and "Müşteriye özel fiyat" in tx, tx[:300])
    ok("Yıldız (Altın) Black Burn'ü görür", "Black Burn" in tx)
    kid=E("S.cariler.find(c=>c.kod==='AZM-2210').id"); E(f"const s=document.querySelector('#sfCari'); s.value='{kid}'; s.dispatchEvent(new Event('change',{{bubbles:true}}))"); W(400)
    tx2=pg.inner_text("#pnlMain .kalem-tbl"); ok("Kuzey (Büfe) Black Burn'ü görmez, Yıldız'a özel fiyatı görmez", "Black Burn" not in tx2 and "Müşteriye özel fiyat" not in tx2, tx2[:300])
    E("const f=document.querySelector('#sfF'); f.aktif.checked=false; f.aktif.dispatchEvent(new Event('change',{bubbles:true}))"); W(); pg.click("[data-sfkaydet]"); W()
    ok("bayi sepetinde kapatıldı, bireysel etkilenmedi", not E("S.ayarlar.sepetFirsat.bayi.aktif") and E("S.ayarlar.sepetFirsat.bireysel.aktif"))
    # yetki: Bayi temsilcisi salt görüntüler
    E("AKTIF_ROL='Bayi / Müşteri Temsilcisi'"); pg.goto(F+"#/kontrol-paneli"); W(); pg.goto(F+"#/sepet-firsatlari"); W(300)
    ok("Bayi temsilcisi: kaydet / ekle yok", pg.locator("[data-sfkaydet],[data-sfekle]").count()==0)
    E("AKTIF_ROL='Yönetici'")
    pg.set_viewport_size({"width":390,"height":844}); pg.goto(F+"#/kontrol-paneli"); W(); pg.goto(F+"#/sepet-firsatlari"); W(400)
    ok("390 px taşma yok", not E("document.documentElement.scrollWidth>innerWidth+1"))
    b.close()
print("\n".join(R)); print("JS:",er or "yok")
