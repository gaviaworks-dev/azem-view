# ⋯ menüleri: her sayfada her ⋯ düğmesinin her öğesini dene (modal/çekmece varsa kapat)
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html")); errs=[]; n=0
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(viewport={"width":1440,"height":900}); pg.route("http*://**",lambda r:r.abort())
    pg.on("pageerror",lambda e: errs.append(str(e)))
    for s in ["kullanicilar","roller","izin-gruplari","yasal-metinler","sayfalar","denetim","ticari-alan","hediye-promosyon"]:
        pg.goto(F+"#/"+s); pg.reload(); pg.wait_for_timeout(200)
        k=pg.evaluate("document.querySelectorAll('#pnlMain [aria-haspopup]').length")
        for i in range(min(k,6)):
            m=0
            while True:
                pg.evaluate(f"location.hash='#/{s}'"); pg.wait_for_timeout(80)
                ok=pg.evaluate(f"""(()=>{{const b=[...document.querySelectorAll('#pnlMain [aria-haspopup]')][{i}]; if(!b) return -1; b.click(); const it=[...document.querySelectorAll('.kb-diger-menu button:not([disabled])')]; if({m}>=it.length) return -1; if(/Kalıcı/.test(it[{m}].textContent)) return 0; it[{m}].click(); return 1;}})()""")
                if ok==-1: break
                n+=ok; m+=1; pg.wait_for_timeout(120)
                pg.evaluate("(()=>{ const md=document.querySelector('#saModalOv.open'); if(md){ const k=md.querySelector('[name=kod]'); if(k) k.value='123456'; md.querySelector('[data-m=\"0\"]').click(); } cekKapat(); document.querySelector('.kb-diger-menu')?.remove(); })()")
                if m>14: break
    print("menü öğesi:",n,"JS:",errs or "yok")
    b.close()
