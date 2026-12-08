# Mobil kabuk: menü, bildirim, profil, rol menüsü, ⋯ menüsü ve süzgeç paneli ekranda kalıyor mu
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html")); h=[]
IC=r"""(sel)=>{ const e=document.querySelector(sel); if(!e) return 'yok'; const r=e.getBoundingClientRect(); if(!r.width) return 'görünmüyor'; return (r.left<-1||r.right>innerWidth+1||r.bottom>innerHeight+400)?('TAŞIYOR '+Math.round(r.left)+'–'+Math.round(r.right)):'ok'; }"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
    for w in [320,390,768]:
        pg.set_viewport_size({"width":w,"height":740}); pg.goto(F+"#/kullanicilar"); pg.wait_for_timeout(300)
        def t(ad,ac,sel):
            pg.evaluate(ac); pg.wait_for_timeout(250); r=pg.evaluate(IC,sel)
            if r!="ok": h.append(f"{w} {ad}: {r}")
            pg.keyboard.press("Escape"); pg.mouse.click(5,w and 700); pg.wait_for_timeout(150)
        t("menü","document.querySelector('.pnl-burger').click()",".sa-menu.open")
        pg.evaluate("document.querySelector('.sa-menu').classList.remove('open'); document.querySelector('.sa-ov,.sa-menu-ov')?.classList.remove('open')")
        t("bildirim","document.querySelector('#bellBtn').click()",".kb-bildirim")
        t("profil","document.querySelector('#meBtn').click()","#meMenu")
        t("rol","document.querySelector('#rolBtn').click()","#rolMenu, .kb-rol-menu")
        pg.goto(F+"#/kullanicilar"); pg.wait_for_timeout(250)
        t("⋯ menü","document.querySelector('[data-kdiger]').click()",".kb-diger-menu")
        pg.goto(F+"#/urunler"); pg.wait_for_timeout(250)
        t("süzgeç paneli","document.querySelector('[data-fbsec]').click()",".fb-sec.is-acik .fb-pop")
        pg.goto(F+"#/teslimatlarim"); pg.wait_for_timeout(250)
        ow=pg.evaluate("document.documentElement.scrollWidth>innerWidth+1"); 
        if ow: h.append(f"{w} teslimatlarım sayfa taşıyor")
    b.close()
print("\n".join(h) or "KABUK VE AÇILIR ÖĞELER EKRANDA", "JS:", er or "yok")
