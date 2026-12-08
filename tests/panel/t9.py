# KURAL testi: masaüstünde çip + arama tek satır (iki ayrı süzgeç satırı yok, 1440'ta alt satıra kayma yok)
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html")); hata=[]
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    pg.goto(F); pg.wait_for_timeout(200); mods=pg.evaluate("MODULLER.map(m=>m[0])")+["izin-gruplari","guvenlik","oturumlar"]
    for w in [1440,1280,1024]:
        pg.set_viewport_size({"width":w,"height":900})
        for s in mods:
            pg.evaluate(f"location.hash='#/{s}'"); pg.wait_for_timeout(110)
            n=pg.evaluate("[...document.querySelectorAll('#pnlMain .sa-form-tab')].length") or 1
            for i in range(n):
                if i: pg.evaluate(f"document.querySelectorAll('#pnlMain .sa-form-tab')[{i}]?.click()"); pg.wait_for_timeout(100)
                r=pg.evaluate("""[...document.querySelectorAll('#pnlMain .filter-bar,#pnlMain .chip-bar')].filter(a=>a.offsetParent).map(a=>{const b=a.nextElementSibling; if(a.querySelector('.chips')&&b&&b.classList.contains('filter-bar')&&b.querySelector('.fb-search')&&!b.classList.contains('fb-acik')) return 'iki satır'; if(a.classList.contains('fb-sar')) return 'sağ grup alt satırda'; const s=a.querySelector('.fb-search'); if(s&&s.offsetWidth>260) return 'arama geniş '+s.offsetWidth; return ''}).filter(Boolean)""")
                if r and not (w<1440 and all(x=="sağ grup alt satırda" for x in r)): hata.append(f"{w} {s}/{i} {r}")
    b.close()
print("\n".join(hata) or "TEK SATIR KURALI TEMİZ")
