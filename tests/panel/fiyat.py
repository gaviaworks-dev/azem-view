import os,shutil
_SITE=os.path.abspath(os.path.join(os.path.dirname(__file__),"../../site"))
shutil.rmtree("/tmp/sitex",ignore_errors=True); shutil.copytree(_SITE,"/tmp/sitex")
_a=open("/tmp/sitex/app.js").read(); _i=_a.rstrip().rfind("}"); open("/tmp/sitex/app.js","w").write(_a[:_i]+"window.__T={allProducts,lim,unitOf,BASE,calc,S};\n"+_a[_i:])
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    pg.goto("file:///tmp/sitex/index.html"); pg.wait_for_timeout(400)
    site=pg.evaluate("window.__T.BASE.map(p=>[p.id,p.price,p.pts||0,p.old||null,p.code,p.brand])")
    pg.goto("file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))); pg.wait_for_timeout(600)
    pan={r[0]:r for r in pg.evaluate("S.urunler.map(u=>[u.id,u.fiyat,u.puan||0,u.eski||null,u.kod,u.marka])")}
    b.close()
f=[(r,pan.get(r[0])) for r in site if not pan.get(r[0]) or abs(r[1]-pan[r[0]][1])>0.01 or r[2]!=pan[r[0]][2] or r[4]!=pan[r[0]][4]]
print(len(site),"fark",len(f)); [print(x) for x in f[:10]]
