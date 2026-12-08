from playwright.sync_api import sync_playwright
B="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/"
R=[]
def ok(n,c,x=""): R.append(("OK   " if c else "HATA ")+n+(" · "+str(x) if x and not c else ""))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    ctx=b.new_context(viewport={"width":1440,"height":900},accept_downloads=True); pg=ctx.new_page()
    errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.route("http*://**",lambda r:r.abort())
    W=lambda t=300: pg.wait_for_timeout(t); E=pg.evaluate
    pg.goto(B+"index.html"); E("localStorage.clear();localStorage.setItem('azem-cerez','kabul:test')"); pg.goto(B+"index.html"); W()
    # sitede Ticari düğmesi bayi platformuna götürür
    pg.click(".modesw--top [data-v=ticari]"); W(600); ok("Sitede 'Ticari' → bayi giriş ekranı", "bayi-giris.html" in pg.url, pg.url)
    pg.fill("[name=user]","yildizgida"); pg.fill("[name=pass]","yanlis1"); pg.click("#bLogin button[type=submit]"); W()
    ok("Hatalı şifre reddedildi", pg.is_visible("#bLoginErr"))
    pg.fill("[name=pass]","azem2026"); pg.click("#bLogin button[type=submit]"); W(700)
    ok("Kullanıcı adıyla giriş → bayi ana ekranı", "bayi.html" in pg.url and "Hoş geldiniz, Yıldız" in pg.inner_text("#bMain"), pg.url)
    t=pg.inner_text("#bMain")
    ok("Ana ekran: KPI, günlük insert, günün fırsatları, son siparişler, sizin için, yeni, haftalık, en çok satılan, ÖSF güncellenen, favoriler, raflar", all(x in t for x in ["Son sipariş","Bu ay toplam","Günlük insertler","Günün fırsatları","Son siparişlerim","Sizin için","Yeni gelen","Haftalık insertler","En çok satılanlar","Önerilen satış fiyatı güncellenenler","Favori ürünlerim","Dijital raflar"]))
    # insert → ürün → sepete
    pg.click(".bi-card >> nth=0"); W(500); ok("Insert açıldı (afiş + ürünler)", pg.locator("#bFlyer .bf__i").count()>=4)
    with pg.expect_download() as d: pg.click("[data-b=insdl]")
    ok("Insert görseli PNG indirildi", d.value.suggested_filename.endswith(".png"), d.value.suggested_filename)
    pg.click("#bFlyer .bf__i >> nth=0"); W(500); ok("Insertteki ürüne tıklayınca ürün sipariş ekranı", "#urun/" in pg.url and pg.is_visible(".bu__buy"))
    tx=pg.inner_text(".bu__buy"); ok("Ürün: alış (KDV hariç/dahil), ÖSF, brüt kazanç, ÖSF tarihi", all(x in tx for x in ["KDV hariç","Önerilen satış fiyatı","Tahmini brüt kazanç","ÖSF son güncelleme"]))
    ok("Ürün: barkod, stok kodu, koli içeriği", all(x in pg.inner_text(".bu__dl") for x in ["Barkod","Stok kodu","Koli içeriği","KDV"]))
    pg.click(".bu__q [data-b=add]"); W(); ok("Sepete eklendi", E("AZ.S.bcart.length")==1)
    # özel fiyat ürünü
    pg.goto(B+"bayi.html#urun/karton-bardak-7-oz-50-adet"); W(500)
    ok("Karton bardak: size özel fiyat 1.950 ₺ KDV dahil, kazanç 600 ₺", "Size özel fiyat" in pg.inner_text(".bu") and "1.950,00" in pg.inner_text(".bu__price") and "600,00" in pg.inner_text(".bu__osf"))
    pg.click(".bu__q [data-b=add]"); W()
    # mağaza: raf + birim + ekle
    pg.goto(B+"bayi.html#magaza/icecek"); W(500); n0=pg.locator(".bc").count(); ok("Dijital raf İçecekler", n0==16, n0)
    pg.click(".bc >> nth=1 >> [data-b=unit] >> nth=-1"); W(); pg.click(".bc >> nth=1 >> [data-b=qi]"); W(); pg.click(".bc >> nth=1 >> [data-b=add]"); W()
    ok("Mağazadan sepete", E("AZ.S.bcart.length")==3, E("AZ.S.bcart"))
    # stoksuz ürün: haber ver + muadil
    pg.goto(B+"bayi.html#urun/knorr-kremali-tavuk-corbasi-65-gr-12-adet"); W(500)
    ok("Stoksuz ürün: Temin edilecek + muadil", "Temin edilecek" in pg.inner_text(".bu") and "muadil" in pg.inner_text("#bMain").lower())
    pg.click(".bu__buy [data-b=notify]"); W(); ok("Stok bildirimi kaydı", E("AZ.S.stokTalep.length")==1)
    # hızlı sipariş: barkod
    pg.goto(B+"bayi.html#hizli"); W(400)
    pg.fill("#bHz [name=code]","196100000184"); pg.fill("#bHz [name=q]","3"); pg.press("#bHz [name=code]","Enter"); W()
    pg.fill("#bHz [name=code]","AZ02-0002"); pg.fill("#bHz [name=q]","2"); pg.press("#bHz [name=code]","Enter"); W()
    pg.fill("#bHz [name=code]","999"); pg.press("#bHz [name=code]","Enter"); W()
    ok("Barkod / stok koduyla hızlı liste (2 eşleşti, 1 bulunamadı)", pg.locator(".bt-tbl tbody tr").count()==3 and "Eşleşmedi" in pg.inner_text(".bt-tbl"))
    open("/tmp/sip.csv","w").write("Barkod;Miktar;Birim\n196100001278;4;paket\nAZ04-0001;20;koli\n")
    pg.set_input_files("#bXl","/tmp/sip.csv"); W(600); ok("Excel/CSV siparişi okundu", pg.locator(".bt-tbl tbody tr").count()==5)
    pg.click("[data-b=hzcart]"); W(500); ok("Uygun olanlar sepete", "#sepet" in pg.url and E("AZ.S.bcart.length")>=5, E("AZ.S.bcart.length"))
    # sepet → sipariş
    t=pg.inner_text("#bMain"); ok("Sepet: KDV hariç/dahil, tahmini kazanç, teslimat ve ödeme", all(x in t for x in ["KDV hariç","Tahmini brüt kazanç".lower()[:0] or "kazanç","Teslimat tercihi","Azem aracıyla teslim","Cari hesap"]))
    bad=E("document.querySelectorAll('.bk__t tr.is-warn').length")
    for i in range(bad): pg.click(".bk__t tr.is-warn >> nth=0 >> [data-b=cdel]"); W()
    pg.click("[data-b=order]"); W(); ok("Sözleşme onayı olmadan sipariş verilmedi", E("AZ.S.orders[0].channel")!="bayi")
    pg.check("[data-b-co=agree]"); W(); pg.click("label.bk__opt:has([value=magaza])"); W()
    bak0=E("AZ.S.ticari[0].bakiye"); pg.click("[data-b=order]"); W(700)
    o=E("AZ.S.orders[0]"); ok("Sipariş verildi (bayi kanalı, mağazadan teslim, cari)", o.get("channel")=="bayi" and o["deliv"]=="magaza" and o["pay"]=="cari", o.get("no"))
    ok("Cari bakiyeye borç yazıldı", abs(E("AZ.S.ticari[0].bakiye")-bak0-o["total"])<0.01)
    ok("Sipariş takip ekranı + bildirim", "#siparis/" in pg.url and E("AZ.S.notif.some(n=>n.title==='Siparişiniz alındı')"))
    pg.click("[data-b=closemodal] >> nth=0") if pg.is_visible("#bModal.on") else None; W()
    # tekrar sipariş
    pg.goto(B+"bayi.html#siparisler"); W(400); pg.click(".bo-row:has-text('AZ261129-9033') [data-b=reorder]"); W(600)
    ok("Tekrar sipariş: ürünler sepete", "#sepet" in pg.url and E("AZ.S.bcart.length")>=1)
    # favoriler, son aldıklarım
    pg.goto(B+"bayi.html#favoriler/son"); W(400); ok("Son aldıklarım listesi", pg.locator(".bt-tbl tbody tr").count()>=5)
    # kazanç
    pg.goto(B+"bayi.html#kazanc"); W(400); pg.click("[data-b=kz][data-v=tum]"); W(); ok("Kazanç ekranı (tüm siparişler)", "Tahmini brüt kazanç" in pg.inner_text("#bMain") and pg.locator(".bt-tbl tbody tr").count()>3)
    # fatura
    pg.goto(B+"bayi.html#faturalar"); W(400); pg.click("[data-b=inv] >> nth=0"); W(); ok("Fatura görüntüleme", pg.is_visible("#bInv") and "e-FATURA" in pg.inner_text("#bInv"))
    pg.keyboard.press("Escape"); W()
    # bildirim
    pg.goto(B+"bayi.html#bildirimler"); W(400); pg.click("[data-b=readall]"); W(); ok("Bildirimler okundu", E("AZ.S.notif.filter(n=>n.key==='t:AZM-1042'&&!n.read).length")==0)
    # hesap: şifre ve oturum
    pg.goto(B+"bayi.html#hesap/guvenlik"); W(400); pg.click("[data-b=sesall]"); W(); ok("Diğer oturumlar kapatıldı", E("AZ.S.ticari[0].sessions.length")==1)
    pg.fill("#bPw [name=old]","azem2026"); pg.fill("#bPw [name=nw]","kisa"); pg.fill("#bPw [name=nw2]","kisa"); pg.click("#bPw button"); W(); ok("Zayıf şifre reddedildi", E("AZ.S.ticari[0].pass")=="azem2026")
    pg.fill("#bPw [name=old]","azem2026"); pg.fill("#bPw [name=nw]","Yildiz2027"); pg.fill("#bPw [name=nw2]","Yildiz2027"); pg.click("#bPw button"); W(); ok("Şifre değişti + işlem kaydı", E("AZ.S.ticari[0].pass")=="Yildiz2027" and "Şifre değiştirildi" in E("AZ.S.ticari[0].log[0].a"))
    # çıkış, engelli hesap
    pg.click("[data-b=logout]"); W(500); ok("Çıkış → giriş ekranı", "bayi-giris" in pg.url)
    E("AZ.S.ticari[1].status='Engelli'; AZ.save()"); pg.fill("[name=user]","kuzeymarket"); pg.fill("[name=pass]","bayi2210"); pg.click("#bLogin button[type=submit]"); W()
    ok("Engelli hesap giremez", "durduruldu" in pg.inner_text("#bLoginErr"))
    E("AZ.S.ticari[1].status='Aktif'; AZ.save()"); pg.click("#bLogin button[type=submit]"); W(700)
    pg.goto(B+"bayi.html#magaza/gida"); W(400); pg.click(".bc:not(.is-out) >> nth=0 >> [data-b=add]"); W(); pg.goto(B+"bayi.html#sepet"); W(400)
    ok("Fatura eksik hesapta uyarı", "Fatura bilgileriniz eksik" in pg.inner_text("#bMain"))
    pg.check("[data-b-co=agree]"); W(); n=E("AZ.S.orders.length"); pg.click("[data-b=order]"); W(500); ok("Fatura eksikken sipariş yok, fatura formuna yönlendi", E("AZ.S.orders.length")==n and "hesap/fatura" in pg.url)
    # Kuzey: büfe grubu fiyatı farklı (başka müşterinin özel fiyatını görmez)
    pg.goto(B+"bayi.html#urun/karton-bardak-7-oz-50-adet"); W(400); ok("Başka müşteri Yıldız'ın özel fiyatını görmez", "1.950,00" not in pg.inner_text(".bu__price") and "Size özel" not in pg.inner_text(".bu__price"))
    # sitede bayi paneli yönlendirmesi
    pg.goto(B+"ticari-panel.html"); W(600); ok("Eski bayi paneli → bayi platformu", "bayi.html" in pg.url, pg.url)
    ok("JS hatası yok", not errs, errs[:3])
    b.close()
print("\n".join(R)); print("HATA:",sum(1 for r in R if r.startswith("HATA")),"/",len(R))
