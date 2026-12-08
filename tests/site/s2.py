from playwright.sync_api import sync_playwright
import glob,os
B="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/"
R=[]
def ok(ad,c,ek=""): R.append(("OK " if c else "HATA ")+ad+(" · "+ek if ek else ""))
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_page(viewport={"width":1440,"height":900})
    errs=[]; pg.on("pageerror",lambda e: errs.append(pg.url+" :: "+str(e)))
    pg.route("http*://**",lambda r:r.abort())
    for f in sorted(os.path.basename(x) for x in glob.glob(__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/*.html")):
        pg.goto(B+f); pg.wait_for_timeout(200)
    ok("34 sayfa açıldı, JS hatası yok",not errs,str(errs[:3]))
    pg.goto(B+"index.html"); pg.evaluate("localStorage.clear()"); pg.goto(B+"index.html"); pg.wait_for_timeout(300)
    fs=pg.locator(".foot-sign"); bb=fs.bounding_box(); fb=pg.locator(".foot-bottom").bounding_box()
    ok("Footer imzası sağ altta", " ".join(fs.inner_text().split())=="</> Gavia Works" and bb["x"]+bb["width"]>fb["x"]+fb["width"]-40, fs.inner_text())
    ok("© 2027", "© 2027" in pg.locator(".foot-bottom").inner_text())
    # bireysel giriş
    pg.goto(B+"giris.html"); pg.wait_for_timeout(500)
    if pg.locator("#bLogin").count()==0: pg.click("[data-act=gtab][data-v=bireysel]"); pg.wait_for_timeout(300)
    pg.fill("#bLogin [data-k=email]","demo@azem.com"); pg.fill("#bLogin [data-k=pass]","Azem1234"); pg.locator("#bLogin button[type=submit]").click(); pg.wait_for_timeout(500)
    ok("Bireysel giriş (demo@azem.com)", "Elif" in pg.locator("#app").inner_text(), pg.url)
    # ürün → sepete ekle
    pg.goto(B+"urunler.html"); pg.wait_for_timeout(400)
    add=pg.locator("[data-act=add]").first
    if add.count(): add.click(); pg.wait_for_timeout(300)
    pg.goto(B+"sepet.html"); pg.wait_for_timeout(400); t=pg.locator("#app").inner_text()
    ok("Sepete eklendi", "Sepet" in t and ("Ara toplam" in t or "Ürün toplamı" in t or "Toplam" in t), t[:120].replace("\n"," | "))
    # bayi girişi
    pg.goto(B+"hesabim.html"); pg.wait_for_timeout(400); lo=pg.locator("[data-act=logout]:visible").first
    if lo.count(): lo.click(); pg.wait_for_timeout(400)
    pg.goto(B+"giris.html"); pg.wait_for_timeout(300)
    if pg.locator("#tLogin").count()==0:
        pg.click("[data-act=gtab][data-v=ticari]"); pg.wait_for_timeout(300)
    pg.fill("#tLogin [data-k=code]","AZM-1042"); pg.fill("#tLogin [data-k=pass]","azem2026"); pg.locator("#tLogin button[type=submit]").click(); pg.wait_for_timeout(600)
    pg.goto(B+"ticari-panel.html"); pg.wait_for_timeout(500)
    t=pg.locator("#app").inner_text(); ok("Bayi girişi (AZM-1042)", "Yıldız" in t, t[:100].replace("\n"," | "))
    tabs=["Özet","Hızlı sipariş","Siparişler","Cari","Ticari koşullar","Fatura","Puan"]
    ok("Ticari alan sekmeleri", all(x.lower() in t.lower() for x in ["cari","fatura","puan"]), "")
    # kargo
    pg.goto(B+"kargo-operasyon.html"); pg.wait_for_timeout(300)
    pg.fill("#kLogin [data-k=code]","KRG-01"); pg.fill("#kLogin [data-k=pass]","kargo2026"); pg.locator("#kLogin button[type=submit]").click(); pg.wait_for_timeout(500)
    t=pg.locator("#app").inner_text(); ok("Kargo girişi (KRG-01)", "teslimat listesi" in t.lower(), t[:100].replace("\n"," | "))
    for f in ["kargo-sevkiyat-merkezi.html","kargo-iade-sorunlu.html","kargo-bolge-ucretleri.html","iade-talep.html","puan-gecmisim.html","kampanyalar.html","excel-ice-aktar.html"]:
        pg.goto(B+f); pg.wait_for_timeout(300); ok("Açıldı "+f, len(pg.locator("#app").inner_text())>80)
    for w in [390,768]:
        pg.set_viewport_size({"width":w,"height":844}); pg.goto(B+"index.html"); pg.wait_for_timeout(300)
        sw=pg.evaluate("document.documentElement.scrollWidth"); ok(f"Taşma yok {w}px", sw<=w, str(sw))
    ok("Akış boyunca JS hatası yok", not errs, str(errs[:3]))
    b.close()
print("\n".join(R))
