# Responsive denetimi: dar/orta genişlikler + dokunma hedefi + iOS yakınlaştırma + kabuk
import re
from playwright.sync_api import sync_playwright
exec(open("hiza.py").read().split("with sync_playwright")[0])   # F, OLC
W=[320,360,414,600,834,1180]
EK=r"""(()=>{ const h=[], m=document.querySelector('#pnlMain'), dar=innerWidth<=834;
 const ad=e=>{ const t=(e.innerText||e.getAttribute('aria-label')||e.name||e.className||'').trim().replace(/\s+/g,' ').slice(0,36); return e.tagName.toLowerCase()+'"'+t+'"'; };
 if(dar){ m.querySelectorAll('button,a.btn,.chip,.ia-btn,input:not([type=checkbox]):not([type=radio]),select').forEach(e=>{ if(!e.offsetParent||e.closest('.toggle')) return; const r=e.getBoundingClientRect(); if(r.height<32) h.push('KÜÇÜK HEDEF '+Math.round(r.height)+'px '+ad(e)); });
   m.querySelectorAll('input:not([type=checkbox]):not([type=radio]):not([type=file]),select,textarea').forEach(e=>{ if(e.offsetParent&&parseFloat(getComputedStyle(e).fontSize)<16) h.push('iOS YAKINLAŞTIRIR '+getComputedStyle(e).fontSize+' '+ad(e)); }); }
 const tb=document.querySelector('.pnl-top,.topbar,header'); if(tb&&tb.scrollWidth>tb.clientWidth+1) h.push('ÜST BAR TAŞIYOR');
 return [...new Set(h)]; })()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    errs=[]; pg.on("pageerror",lambda e: errs.append(str(e)))
    pg.goto(F); pg.wait_for_timeout(200)
    mods=pg.evaluate("MODULLER.map(m=>m[0])")+["izin-gruplari","guvenlik","oturumlar"]; sonuc={}
    for w in W:
        pg.set_viewport_size({"width":w,"height":800})
        for s in mods:
            pg.evaluate(f"location.hash='#/{s}'"); pg.wait_for_timeout(70)
            tabs=pg.evaluate("[...document.querySelectorAll('#pnlMain [data-sekmeler] .sa-form-tab')].map(t=>t.dataset.ad)") or [None]
            for t in tabs:
                if t: pg.evaluate(f"document.querySelector('#pnlMain [data-sekmeler] .sa-form-tab[data-ad=\"{t}\"]').click()"); pg.wait_for_timeout(70)
                for x in pg.evaluate(OLC)+pg.evaluate(EK):
                    k=re.sub(r'\d+px','Npx',x) if x.startswith(("KÜÇÜK","iOS")) else x
                    sonuc.setdefault(f"{s}{'/'+t if t else ''}",{}).setdefault(k,set()).add(w)
            if tabs!=[None]: pg.evaluate("location.hash='#/kontrol-paneli'"); pg.wait_for_timeout(40)
    b.close()
tur={}
for k,v in sonuc.items():
    for x,ws in v.items(): tur.setdefault(x.split(" ")[0]+" "+x.split(" ")[1] if x.startswith(("KÜÇÜK","iOS")) else x.split(" ")[0],[]).append((k,x,sorted(ws)))
for t,l in tur.items():
    print(f"== {t}: {len(l)}"); [print("  ",k,x,ws) for k,x,ws in l[:12]]
print("JS:",errs or "yok")
