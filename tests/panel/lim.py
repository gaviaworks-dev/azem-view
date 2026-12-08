import os,shutil
_SITE=os.path.abspath(os.path.join(os.path.dirname(__file__),"../../site"))
shutil.rmtree("/tmp/sitex",ignore_errors=True); shutil.copytree(_SITE,"/tmp/sitex")
_a=open("/tmp/sitex/app.js").read(); _i=_a.rstrip().rfind("}"); open("/tmp/sitex/app.js","w").write(_a[:_i]+"window.__T={allProducts,lim,unitOf,BASE,calc,S};\n"+_a[_i:])
from playwright.sync_api import sync_playwright
import json
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    pg.goto("file:///tmp/sitex/index.html"); pg.wait_for_timeout(400)
    site=pg.evaluate("""(({allProducts,lim,unitOf})=>allProducts().map(p=>{const t=lim(p,'ticari'),bb=lim(p,'bireysel'); return [p.id,t.minQ,t.maxQ,bb.maxQ,t.ug, JSON.stringify(p.units||null).slice(0,80)]}))(window.__T)""")
    pg.goto("file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))); pg.wait_for_timeout(600)
    pan=pg.evaluate("""S.urunler.map(u=>{const t=sinirHesap(u,'Ticari'),bb=sinirHesap(u,'Bireysel');return [u.id,t&&t.minQ,t&&t.maxQ,bb&&bb.maxQ,t&&t.ug,u.varsayilan]})""")
    b.close()
P2={r[0]:r for r in pan}; fark=[]
for r in site:
    q=P2.get(r[0])
    if not q: fark.append(("panelde yok",r[0])); continue
    if r[1:4]!=q[1:4]: fark.append((r[0],"site",r[1:5],"panel",q[1:6]))
print(len(site),len(pan),"fark:",len(fark))
for f in fark[:15]: print(f)
