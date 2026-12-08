from playwright.sync_api import sync_playwright
import json
B="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/"
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(viewport={"width":1440,"height":900})
    errs=[]; pg.on("pageerror",lambda e: errs.append(pg.url+" :: "+str(e))); pg.on("console",lambda m: m.type=="error" and errs.append("console "+pg.url+" :: "+m.text))
    pg.route("http*://**",lambda r:r.abort())
    import glob,os
    files=sorted(os.path.basename(f) for f in glob.glob(__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../site"))+"/*.html"))
    for f in files:
        pg.goto(B+f); pg.wait_for_timeout(250)
        h=pg.evaluate("document.querySelector('#app')?.innerText.slice(0,80).replace(/\\n/g,' | ')")
        print(f"{f:28} {h}")
    print("ERR:",errs[:10])
    b.close()
