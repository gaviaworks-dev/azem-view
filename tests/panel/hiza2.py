from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))
OLC=r"""(()=>{ const h=[]; const c=document.querySelector('#kbCekmece'); if(!c) return h; const cr=c.getBoundingClientRect();
 const ad=e=>e.tagName.toLowerCase()+'"'+(e.innerText||e.getAttribute('aria-label')||e.name||'').trim().replace(/\s+/g,' ').slice(0,36)+'"';
 c.querySelectorAll('.ptable-wrap').forEach(w=>{ if(w.offsetParent&&w.scrollWidth>w.clientWidth+1) h.push('KAYDIRMA '+w.scrollWidth+'>'+w.clientWidth+' '+ad(w.querySelector('th')||w)); });
 c.querySelectorAll('button,input,select,textarea,.pstat,.etk,label,b').forEach(e=>{ if(!e.offsetParent) return; const w=e.closest('.ptable-wrap,.sa-form-tabs,.chips'); if(w&&w.scrollWidth>w.clientWidth) return; const q=e.getBoundingClientRect(); if(q.width&&(q.right>cr.right+1||q.left<cr.left-1)) h.push('KESİLİYOR '+ad(e)); });
 c.querySelectorAll('button,.pstat').forEach(e=>{ if(e.offsetParent&&e.scrollWidth>e.clientWidth+2) h.push('METİN SIĞMIYOR '+ad(e)); });
 const g=c.querySelector('.kb-kap-govde'); if(g&&g.scrollWidth>g.clientWidth+1) h.push('GÖVDE YATAY TAŞIYOR '+g.scrollWidth);
 return [...new Set(h)]; })()"""
ACIL=[("ürün","urunForm(S.urunler.find(u=>u.secenekler.filter(s=>s.aktif).length>1).id)"),("sipariş","siparisDetay(S.siparisler.find(s=>s.durum==='Aktarım bekliyor').no)"),
 ("sipariş-teslim","siparisDetay(S.siparisler.find(s=>s.durum==='Teslim edildi').no)"),("üye","cariForm('c2')"),("teklif","teklifForm('TKL-2026140')"),
 ("manuel","manuelSiparis({cariId:'c1',kalemler:S.siparisler[3].kalemler,not:''})"),("kategori","katForm(S.kats[0].id)"),("slayt","vitrinForm(S.vitrin.slaytlar[0],'slaytlar')"),
 ("banner","vitrinForm(S.vitrin.slaytlar[2],'slaytlar')"),("promo","vitrinForm(S.vitrin.promolar[0],'promolar')"),("raf","rafForm(0)"),("showcase","vitrinGorselForm(0)"),("stok","stokHareketForm()"),("marka","(()=>{location.hash='#/markalar';})()"),
 ("ek-kullanici","kullaniciForm('k1',false)"),("ek-rol","rolForm('Satış / Teklif Sorumlusu')"),("ek-profil","profilForm()"),("ek-hediye","hediyeForm(S.hediyeler[0])"),("ek-yasal","yasalForm(S.yasal[0])"),
 ("ek-sayfa","sayfaForm(S.sayfalar.find(p=>p.id==='sss'))"),("ek-uye-bireysel","cariForm('c3')"),("ek-ent","entegrasyonForm(S.entegrasyonlar[0])"),("ek-davet","davetForm()"),("ek-denetim","denetimKayit(S.audit[0])"),("ek-ticari-onz","(()=>{location.hash='#/ticari-alan';setTimeout(()=>document.querySelector('[data-tagor]').click(),150)})()")]
MOD=[("m-kargo","kargoAktarForm([S.siparisler.find(s=>s.durum==='Aktarım bekliyor'&&s.teslimat!=='Mağazadan teslim al').no])"),("m-ticari","ticariHesapAc(S.cariler[1])"),("m-kdurum","kargoDurumForm(S.siparisler.find(s=>s.durum==='Dağıtımda').no)"),("m-iade","iadeIlerle('IT-1007',2)"),("m-puan","(()=>{location.hash='#/puan';setTimeout(()=>{document.querySelector('[data-sekmeler=pn] [data-ad=uye]').click();setTimeout(()=>document.querySelector('[data-pman]').click(),100)},150)})()")]
MOLC=r"""(()=>{ const h=[], m=document.querySelector('#saModal'); if(!m||!m.offsetParent) return ['MODAL AÇILMADI']; const r=m.getBoundingClientRect(); if(r.left<0||r.right>innerWidth+1) h.push('MODAL EKRANDAN TAŞIYOR '+Math.round(r.width)); if(m.scrollWidth>m.clientWidth+1) h.push('MODAL İÇİ YATAY TAŞIYOR'); m.querySelectorAll('button,input,select').forEach(e=>{ if(!e.offsetParent) return; const q=e.getBoundingClientRect(); if(q.right>r.right+1) h.push('KESİLİYOR '+e.tagName+(e.name||e.innerText||'').slice(0,20)); }); return h; })()"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"]); pg=b.new_page(); pg.route("http*://**",lambda r:r.abort())
    er=[]; pg.on("pageerror",lambda e:er.append(str(e)))
    n=0
    for w in [1440,1024,390,320]:
        pg.set_viewport_size({"width":w,"height":900}); pg.goto(F); pg.wait_for_timeout(200)
        for ad,js in ACIL:
            if ad=="marka": continue
            pg.evaluate("cekKapat()"); pg.wait_for_timeout(50); pg.evaluate(js); pg.wait_for_timeout(350)
            tabs=pg.evaluate("[...document.querySelectorAll('#kbCekmece .sa-form-tab')].map(t=>t.dataset.ad)") or [None]
            for t in tabs:
                if t: pg.evaluate(f"document.querySelector('#kbCekmece .sa-form-tab[data-ad=\"{t}\"]').click()"); pg.wait_for_timeout(60)
                for x in pg.evaluate(OLC): n+=1; print(f"{w:5} {ad+('/'+t if t else ''):22} {x}")
        for ad,js in MOD:
            pg.evaluate("cekKapat(); document.querySelectorAll('#saModalOv.open [data-m=\"0\"]').forEach(b=>b.click())"); pg.wait_for_timeout(120); pg.evaluate(js); pg.wait_for_timeout(500)
            for x in pg.evaluate(MOLC): n+=1; print(f"{w:5} {ad:22} {x}")
            pg.evaluate("document.querySelectorAll('#saModalOv.open [data-m=\"0\"]').forEach(b=>b.click())"); pg.wait_for_timeout(150)
        # modallar
        for js in ["onayla({baslik:'x',metin:'y',govde:frow('a',inp('a','x'))})","medyaSec"]:
            pass
    print("TOPLAM:",n,"JS:",er or "yok"); b.close()
