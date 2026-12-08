from playwright.sync_api import sync_playwright
import sys
B="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/"
OUT="/tmp/bayi-shots/"; __import__("os").makedirs(OUT,exist_ok=True)
import os; os.makedirs(OUT,exist_ok=True)
ROUTES=["ana","insertler","insertler/haftalik","magaza","magaza/ambalaj","magaza/yeni","urun/karton-bardak-7-oz-50-adet","urun/knorr-kremali-tavuk-corbasi-65-gr-12-adet","hizli","sepet","siparisler","siparis/AZ261129-9033","favoriler","favoriler/son","kazanc","faturalar","cari","bildirimler","hesap","hesap/fatura","hesap/guvenlik","hesap/kayit"]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    for W,H,tag in [(1440,900,"d"),(390,844,"m")]:
        pg=b.new_page(viewport={"width":W,"height":H})
        errs=[]; pg.on("pageerror",lambda e: errs.append(pg.url+" :: "+str(e))); pg.on("console",lambda m: errs.append("CONSOLE "+m.text) if m.type=="error" and "ERR_FILE_NOT_FOUND" not in m.text and "net::" not in m.text else None)
        pg.route("http*://**",lambda r:r.abort())
        pg.goto(B+"index.html"); pg.evaluate("localStorage.clear()")
        pg.goto(B+"bayi-giris.html"); pg.wait_for_timeout(300)
        if tag=="d": pg.screenshot(path=OUT+"login-d.png")
        pg.fill("#bLogin [name=user]","yildizgida"); pg.fill("#bLogin [name=pass]","azem2026"); pg.click("#bLogin button[type=submit]"); pg.wait_for_timeout(700)
        print(tag,"after login",pg.url)
        ins=pg.evaluate("[...document.querySelectorAll('.bi-card')].map(a=>a.getAttribute('href'))")
        for r in ROUTES+([ins[0][1:]] if ins else []):
            pg.goto(B+"bayi.html#"+r); pg.wait_for_timeout(350)
            sw=pg.evaluate("document.documentElement.scrollWidth")
            if sw>W+1: errs.append(f"OVERFLOW {tag} {r} {sw}")
            n=r.replace("/","_")
            if r in ("ana","magaza","urun/karton-bardak-7-oz-50-adet","sepet","kazanc") or r.startswith("insert/"): pg.screenshot(path=OUT+f"{n}-{tag}.png", full_page=(tag=="d" and r!="ana"))
        print(tag,"errors:",len(errs)); [print("  ",e[:300]) for e in errs[:15]]
        pg.close()
    b.close()
