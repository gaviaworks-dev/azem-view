# 1) veri bütünlüğü  2) her kayıt için çekmece açılışı  3) rol x sayfa  4) tıklama taraması (fuzz)
from playwright.sync_api import sync_playwright
F="file://"+__import__("os").path.abspath(__import__("os").path.join(__import__("os").path.dirname(__file__),"../../panel/dist/azem-toptan-panel.html"))
errs=[]; out=[]
INV = r"""
(()=>{ const h=[];
 const ids=new Set(S.urunler.map(u=>u.id)); if(ids.size!==S.urunler.length) h.push("ürün id tekrar");
 const kod=new Set(S.urunler.map(u=>u.kod)); if(kod.size!==S.urunler.length-1) h.push("barkod tekrar (sitede bilinen tek tekrar: 196100000759)");
 S.urunler.forEach(u=>{ if(u.secenekler.length!==3) h.push("çeşit sayısı "+u.id); const v=u.secenekler.find(s=>s.tip===u.varsayilan); if(!v||!v.aktif) h.push("varsayılan pasif "+u.id); if(u.fiyat!==v.fiyat) h.push("senk "+u.id); if(!u.kat.every(k=>katBul(k))) h.push("kategori yok "+u.id); });
 S.siparisler.forEach(s=>{ if(!/^AZ\d{6}-\d{4}$/.test(s.no)) h.push("no biçimi "+s.no); if(!DURUMLAR.includes(s.durum)) h.push("durum "+s.no); if(!cariBul(s.cariId)) h.push("üye yok "+s.no);
   s.kalemler.forEach(k=>{ if(!urunBul(k.urunId)) h.push("kalem ürünü yok "+s.no); if(!["Adet","Paket","Koli"].includes(k.birim)) h.push("birim "+s.no); });
   const t=sipToplam(s); if(Math.abs(t.genel-(t.ara-t.isk-(t.puan||0)+t.kargo))>0.01||t.genel<0) h.push("toplam "+s.no); if(s.hediye&&(String(s.hediye.urunId||"").split(",").filter(Boolean).some(id=>!urunBul(id))||String(s.hediye.promoId).split(",").some(id=>!S.hediyeler.find(x=>x.id===id)))) h.push("hediye bağı "+s.no); if(s.kargo&&s.kargo.kurye&&!S.kullanicilar.some(k=>k.ad===s.kargo.kurye)) h.push("kurye yok "+s.no);
   if(s.teslimat==="Mağazadan Teslim Al"&&t.kargo) h.push("mağazada kargo "+s.no);
   if(s.teslimat==="Mağazadan Teslim Al"&&s.odeme==="Kapıda Ödeme") h.push("mağaza+kapıda "+s.no);
   if(!ODEMELER.includes(s.odeme)) h.push("ödeme "+s.no); if(!TESLIMATLAR.includes(s.teslimat)) h.push("teslimat "+s.no);
   if(Math.abs(t.kargo-kargoKural(s.teslimat,t.ara))>0.01) h.push("kargo kuralı "+s.no+" "+t.kargo+"/"+kargoKural(s.teslimat,t.ara));
   if(s.teslimat==="Azem aracıyla teslim"&&cariBul(s.cariId).tip!=="Ticari") h.push("araç bireysel "+s.no); if(s.odeme==="Cari hesap (vadeli)"&&cariBul(s.cariId).tip!=="Ticari") h.push("cari bireysel "+s.no); });
 if(S.siparisler.filter(s=>s.siteDemo).length!==16) h.push("site demo sipariş sayısı");
 if(!S.siparisler.some(s=>s.no==="AZ261127-5512"&&cariBul(s.cariId).email==="demo@azem.com")) h.push("demo sipariş Elif"); if(!S.cariler.some(c=>c.kod==="AZM-1042")||!S.cariler.some(c=>c.kod==="AZM-2210")) h.push("bayi kodları"); if(S.iadeler.length<2||S.iadeler.some(r=>!cariBul(r.cariId))) h.push("iade bağı");
 const tel=new Set(); S.cariler.forEach(c=>{ if(!telGecerli(c.telefon)) h.push("tel "+c.id); if(tel.has(c.telefon)) h.push("tel tekrar "+c.id); tel.add(c.telefon); if(!epostaGecerli(c.email)) h.push("eposta "+c.id);
   if(c.tip==="Ticari"&&c.kod!=="AZM-2210"&&!vergiGecerli(c.vergiNo)) h.push("vergi "+c.id); if(c.adresler.filter(a=>a.varsayilan).length!==1) h.push("varsayılan adres "+c.id); c.favoriler.forEach(f=>{ if(!urunBul(f)) h.push("favori "+c.id); }); });
 [...S.vitrin.slaytlar,...S.vitrin.promolar,...S.vitrin.vitrinGorselleri].forEach(v=>{ const r=linkCoz(v.link); if(!r.ok) h.push("link "+(v.baslik||v.alt)+": "+r.metin); });
 S.vitrin.raflar.forEach(r=>r.urunler.forEach(id=>{ if(!urunBul(id)) h.push("raf ürünü "+id); }));
 const sl=katHepsi().map(x=>x.k.slug); ["turk-kahvesi-93","maden-suyu-15","camasir-suyu"].forEach(s=>{ if(!sl.includes(s)) h.push("slug "+s); });
 if(S.ayarlar.ucretsizKargo!==10000||S.ayarlar.kargoUcret!==149.9||S.ayarlar.aracUcret!==249.9||S.ayarlar.aracEsik!==5000||S.ayarlar.bayiIskonto!==6) h.push("kargo sabitleri");
 if(!urunBul("eti-burcak-biskuvi-sade-131-gr-24-adet")||S.urunler.length!==93) h.push("katalog 93");
 ["cerez-politikasi","uyelik-sozlesmesi","mesafeli-satis-sozlesmesi","kvkk","iptal-ve-iade","gizlilik-politikasi","acik-riza-metni"].forEach(id=>{ if(!S.yasal.some(p=>p.id===id)) h.push("yasal "+id); });
 ["hakkimizda","azem-kart","iletisim","musteri-hizmetleri","iade","sss"].forEach(id=>{ if(!S.sayfalar.some(p=>p.id===id)) h.push("sayfa "+id); });
 S.cariler.forEach(c=>{ if(c.tip==="Ticari"&&c.giris&&c.giris.kullanici&&S.cariler.filter(x=>x.giris&&x.giris.kullanici===c.giris.kullanici).length>1) h.push("kullanıcı adı tekrar "+c.giris.kullanici); }); if(S.puanHar.some(x=>!cariBul(x.cariId))) h.push("puan hareketi sahipsiz"); [...new Set(S.puanHar.map(x=>x.cariId))].forEach(id=>{ if(puanBakiye(id)<0) h.push("eksi puan "+id); });
 S.kullanicilar.forEach(k=>{ if(k.durum!=="Çöpte"&&!ROLLER.includes(k.rol)) h.push("kullanıcı rolü yok "+k.ad); });
 if(!S.kullanicilar.some(k=>k.rol==="Yönetici"&&k.durum==="Aktif")) h.push("aktif yönetici yok");
 ROLLER.forEach(r=>{ if(!S.yetki[r]) h.push("yetki yok "+r); if(!rolBul(r)) h.push("rol kaydı yok "+r); });
 return h; })()
"""
with sync_playwright() as p:
    b=p.chromium.launch(executable_path="/usr/bin/google-chrome",args=["--no-sandbox"])
    pg=b.new_page(viewport={"width":1440,"height":900}); pg.route("http*://**",lambda r:r.abort())
    pg.on("pageerror",lambda e: errs.append("PAGEERR "+str(e)))
    pg.on("dialog",lambda d:(errs.append("DIALOG "+d.message),d.dismiss()))
    W=lambda t=120: pg.wait_for_timeout(t)
    pg.goto(F); W()
    inv=pg.evaluate(INV); out.append(f"[1] Veri bütünlüğü: {'OK' if not inv else inv}")
    # 2) her kayıt çekmecesi
    n=pg.evaluate("""(()=>{ let n=0, hata=[]; const dene=(ad,f)=>{ try{ f(); n++; cekKapat(); }catch(e){ hata.push(ad+": "+e.message); } };
      S.urunler.forEach(u=>dene("ürün "+u.id,()=>urunForm(u.id))); S.siparisler.forEach(s=>dene("sipariş "+s.no,()=>siparisDetay(s.no)));
      S.cariler.forEach(c=>dene("üye "+c.id,()=>cariForm(c.id))); S.teklifler.forEach(t=>dene("teklif "+t.no,()=>teklifForm(t.no)));
      katHepsi().forEach(x=>dene("kategori "+x.k.id,()=>katForm(x.k.id))); S.vitrin.slaytlar.forEach(o=>dene("slayt",()=>vitrinForm(o,"slaytlar")));
      S.vitrin.promolar.forEach(o=>dene("promo",()=>vitrinForm(o,"promolar"))); S.vitrin.raflar.forEach((o,i)=>dene("raf",()=>rafForm(i))); S.vitrin.vitrinGorselleri.forEach((o,i)=>dene("showcase",()=>vitrinGorselForm(i)));
      S.kullanicilar.forEach(k=>dene("kullanıcı "+k.id,()=>kullaniciForm(k.id,false))); S.roller.forEach(r=>dene("rol "+r.ad,()=>rolForm(r.ad))); S.izinGruplari.forEach(g=>dene("ig "+g.id,()=>igForm(g)));
      S.entegrasyonlar.forEach(x=>dene("ent "+x.id,()=>entegrasyonForm(x))); S.yasal.forEach(d=>dene("yasal "+d.id,()=>yasalForm(d))); S.sayfalar.forEach(p=>dene("sayfa "+p.id,()=>sayfaForm(p)));
      S.audit.slice(0,20).forEach(a=>dene("audit "+a.req,()=>denetimKayit(a))); dene("profil",()=>profilForm()); dene("davet",()=>davetForm()); dene("onay kayıtları",()=>onayKayitlariAc()); dene("loglar",()=>sistemLoglari());
      dene("manuel",()=>manuelSiparis()); dene("stok hareket",()=>stokHareketForm()); dene("yeni ürün",()=>urunForm(null)); dene("yeni üye",()=>cariForm(null)); dene("yeni teklif",()=>teklifForm(null));
      return {n,hata}; })()""")
    out.append(f"[2] Çekmece açılışı: {n['n']} kayıt · hata: {n['hata'] or 'yok'}")
    # 3) rol x sayfa
    rx={'n':0,'h':[]}
    for r in pg.evaluate("ROLLER"):
        pg.evaluate(f"AKTIF_ROL={r!r}; rolCiz();")
        for mid in pg.evaluate("MODULLER.map(m=>m[0])"):
            e0=len(errs); pg.evaluate(f"location.hash='#/{mid}'"); W(60)
            if len(errs)>e0: rx['h'].append(r+"/"+mid+": "+errs[-1]); 
            rx['n']+=1
    pg.evaluate("AKTIF_ROL='Yönetici'; rolCiz(); location.hash='#/kontrol-paneli'"); W()
    out.append(f"[3] Rol × sayfa: {rx['n']} render · hata: {rx['h'] or 'yok'}")
    # 4) tıklama taraması
    pages=pg.evaluate("MODULLER.map(m=>m[0])")+["izin-gruplari","guvenlik","oturumlar"]; tik=0
    for s in pages:
        pg.goto(F+"#/"+s); pg.reload(); W(200)
        cnt=pg.evaluate("document.querySelectorAll('#pnlMain button:not([disabled]), #pnlMain .chip').length")
        for i in range(min(cnt,70)):
            try:
                if not pg.evaluate("location.hash").endswith(s): pg.evaluate(f"location.hash='#/{s}'"); W()
                ok=pg.evaluate(f"(()=>{{const b=[...document.querySelectorAll('#pnlMain button:not([disabled]), #pnlMain .chip')][{i}]; if(!b||!b.offsetParent) return false; if(b.closest('[data-cikis]')) return false; b.click(); return true;}})()")
                if not ok: continue
                tik+=1; W(90)
                # açılan çekmecede sekmeleri ve butonları gez
                if pg.evaluate("document.querySelector('#kbCekmece.open')!==null") and i<8:
                    pg.evaluate("""(()=>{ const c=document.querySelector('#kbCekmece'); [...c.querySelectorAll('.sa-form-tab')].forEach(t=>t.click()); [...c.querySelectorAll('button[type=button]:not([data-sil]):not([data-psil])')].slice(0,12).forEach(b=>{ try{ if(!b.disabled) b.click(); }catch(e){} }); })()"""); W(60)
                pg.evaluate("(()=>{ if(document.querySelector('#saModalOv.open')) document.querySelector('[data-m=\"0\"]').click(); })()")
                pg.keyboard.press("Escape"); W(40)
                pg.evaluate("(()=>{ if(document.querySelector('#saModalOv.open')) document.querySelector('[data-m=\"0\"]').click(); cekKapat(); })()")
            except Exception as e:
                errs.append(f"TIK {s}#{i}: {str(e)[:120]}")
    out.append(f"[4] Tıklama taraması: {tik} tıklama, {len(pages)} sayfa")
    inv2=pg.evaluate(INV); out.append(f"[5] Tarama sonrası veri bütünlüğü: {'OK' if not inv2 else inv2[:8]}")
    b.close()
print("\n".join(out)); print("HATALAR:", errs[:30] or "yok")
