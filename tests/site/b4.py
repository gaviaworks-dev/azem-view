# Özel satış koşulu: Altın bayi (Yıldız) alabilir, Büfe grubu (Kuzey) alamaz
from playwright.sync_api import sync_playwright
B="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/"; R=[]
def ok(n,c): R.append(("OK   " if c else "HATA ")+n)
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for w in (1440,390):
        pg=b.new_page(viewport={"width":w,"height":900}); er=[]; pg.on("pageerror",lambda e: er.append(str(e))); pg.route("http*://**",lambda r:r.abort())
        E=pg.evaluate; W=lambda t=400: pg.wait_for_timeout(t)
        pg.goto(B+"bayi-giris.html"); E("localStorage.clear()"); pg.goto(B+"bayi-giris.html"); W()
        def giris(u,s):
            pg.goto(B+"bayi-giris.html"); W(); pg.fill("[name=user]",u); pg.fill("[name=pass]",s); pg.click("#bLogin button[type=submit]"); W(700)
        giris("yildizgida","azem2026"); pg.goto(B+"bayi.html#urun/black-burn-enerji-icecegi-1-lt"); W(600)
        t=pg.inner_text(".bu"); ok(f"{w} Yıldız: koşul uyarısı görünür", "Özel satış koşulu" in t)
        ok(f"{w} Yıldız: sepete ekleyebilir", pg.locator(".bu__q [data-b=add]").count()==1)
        pg.click(".bu__q [data-b=add]"); W(); ok(f"{w} Yıldız: sepete girdi", E("AZ.S.bcart.some(x=>x.id==='black-burn-enerji-icecegi-1-lt')"))
        E("AZ.S.bcart=[];AZ.save()"); E("document.querySelector('[data-b=logout]')?.click()"); W()
        E("AZ.S.user=null;AZ.save()")
        giris("kuzeymarket","bayi2210"); pg.goto(B+"bayi.html#urun/black-burn-enerji-icecegi-1-lt"); W(600)
        ok(f"{w} Kuzey: ekle düğmesi yok", pg.locator(".bu__q [data-b=add]").count()==0 and "Özel satış koşulu" in pg.inner_text(".bu"))
        pg.goto(B+"bayi.html#magaza/icecek"); W(600)
        ok(f"{w} Kuzey: rafta 'Hesabınıza satışa kapalı'", "Hesabınıza satışa kapalı" in pg.inner_text("#bMain"))
        ow=E("document.documentElement.scrollWidth>innerWidth+1"); ok(f"{w} taşma yok", not ow)
        ok(f"{w} JS hatası yok", not er); pg.close()
    b.close()
print("\n".join(R))
