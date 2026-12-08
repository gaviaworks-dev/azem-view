# Hizalama taraması: tüm sayfalar × sekmeler × genişlikler
import sys, json
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))
W=[1440,1280,1024,768,390]
OLC=r"""
(()=>{ const h=[]; const m=document.querySelector('#pnlMain');
 const ad=e=>{ const t=(e.innerText||e.getAttribute('aria-label')||e.className||'').trim().replace(/\s+/g,' ').slice(0,40); return e.tagName.toLowerCase()+'"'+t+'"'; };
 if(document.documentElement.scrollWidth>innerWidth+1) h.push('SAYFA TAŞIYOR '+document.documentElement.scrollWidth);
 m.querySelectorAll('.ptable-wrap:not(.kaydir-ok)').forEach(w=>{ if(w.offsetParent&&w.scrollWidth>w.clientWidth+1) h.push('TABLO YATAY KAYDIRMA '+w.scrollWidth+'>'+w.clientWidth+' @'+ad(w.closest('.pnl-card').querySelector('.pc-title')||w)); });
 m.querySelectorAll('.pnl-card').forEach(c=>{ const r=c.getBoundingClientRect(); c.querySelectorAll('button,a,.pstat,.etk,input,select,b,td>*').forEach(e=>{ if(!e.offsetParent) return; const w=e.closest('.ptable-wrap,.chips,.sa-form-tabs,.secim-izgara,.gk-list'); const sinir=w?w.getBoundingClientRect():r; const q=e.getBoundingClientRect(); if(q.width&&(q.right>sinir.right+1||q.left<sinir.left-1)&&!(w&&w.scrollWidth>w.clientWidth)) h.push('KESİLİYOR '+ad(e)); }); });
 m.querySelectorAll('button,.chip,.pstat,.etk,.kpi-num').forEach(e=>{ if(e.offsetParent&&e.scrollWidth>e.clientWidth+2) h.push('METİN SIĞMIYOR '+ad(e)); });
 m.querySelectorAll('.kpi-card').forEach(c=>{ const r=c.getBoundingClientRect(); c.querySelectorAll('*').forEach(e=>{ const q=e.getBoundingClientRect(); if(q.width&&q.right>r.right+1) h.push('KPI TAŞIYOR '+ad(c)); }); });
 return [...new Set(h)]; })()
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    pg.goto(F); pg.wait_for_timeout(200)
    mods=pg.evaluate("MODULLER.map(m=>m[0])")+["izin-gruplari","guvenlik","oturumlar"]; sonuc={}
    for w in W:
        pg.set_viewport_size({"width":w,"height":900})
        for s in mods:
            pg.evaluate(f"location.hash='#/{s}'"); pg.wait_for_timeout(80)
            tabs=pg.evaluate("[...document.querySelectorAll('#pnlMain [data-sekmeler] .sa-form-tab')].map(t=>t.dataset.ad)") or [None]
            for t in tabs:
                if t: pg.evaluate(f"document.querySelector('#pnlMain [data-sekmeler] .sa-form-tab[data-ad=\"{t}\"]').click()"); pg.wait_for_timeout(80)
                for x in pg.evaluate(OLC): sonuc.setdefault(f"{s}{'/'+t if t else ''}",{}).setdefault(x,[]).append(w)
            if tabs!=[None]: pg.evaluate(f"location.hash='#/kontrol-paneli'"); pg.wait_for_timeout(50)
    b.close()
n=0
for k,v in sonuc.items():
    for x,ws in v.items(): n+=1; print(f"{k:28} {str(ws):30} {x}")
print("TOPLAM SORUN:",n)
