# KURAL testi: masaüstü/dizüstünde (1024+) hiçbir tablo kart yığınına dönmemeli
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html")); bul=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    pg.goto(F); pg.wait_for_timeout(200)
    mods=pg.evaluate("MODULLER.map(m=>m[0])")+["izin-gruplari","guvenlik","oturumlar"]
    for w in [1440,1280,1024]:
        pg.set_viewport_size({"width":w,"height":900})
        for s in mods:
            pg.evaluate(f"location.hash='#/{s}'"); pg.wait_for_timeout(120)
            n=pg.evaluate("[...document.querySelectorAll('#pnlMain .sa-form-tab')].length") or 1
            for i in range(n):
                if i: pg.evaluate(f"document.querySelectorAll('#pnlMain .sa-form-tab')[{i}]?.click()"); pg.wait_for_timeout(100)
                r=pg.evaluate("""[...document.querySelectorAll('#pnlMain table.kartla')].filter(t=>t.offsetParent&&t.querySelector('tbody tr')&&getComputedStyle(t.querySelector('tbody tr')).display==='block').map(t=>(t.closest('.pnl-card').querySelector('.pc-title')?.textContent||'?').trim())""")
                if r: bul.append(f"{w} {s}/{i} {r}")
    b.close()
print("\n".join(bul) or "KART YIĞINI YOK")
