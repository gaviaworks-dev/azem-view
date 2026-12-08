/* =========================================================
   7 · VİTRİN (home.js / campaigns.js / detail.js veri yapıları)
   ========================================================= */
const LINK_TUR = [["yok","Bağlantı yok"],["cat","Kategori (slug)"],["product","Ürün (id)"],["match","Ürün adı eşleşmesi (regex)"]];
function linkCoz(l){
  if(!l||l.tur==="yok"||!l.deger) return {ok:true,metin:"Bağlantı yok (tıklanmaz)"};
  if(l.tur==="cat"){ const x=katHepsi().find(y=>y.k.slug===l.deger); return x?{ok:true,metin:"Kategori: "+katYol(katIdYolu(x.k.id))}:{ok:false,metin:"Bu slug ile kategori yok"}; }
  if(l.tur==="product"){ const u=urunBul(l.deger); return u?{ok:true,metin:"Ürün: "+u.ad}:{ok:false,metin:"Bu id ile ürün yok"}; }
  if(l.tur==="match"){ try{ const r=new RegExp(l.deger); const u=S.urunler.find(x=>r.test(x.ad)||r.test(x.ad.toLocaleUpperCase("tr"))); return u?{ok:true,metin:"İlk eşleşen ürün: "+u.ad}:{ok:false,metin:"Hiçbir ürün adı eşleşmiyor"}; }catch(_){ return {ok:false,metin:"Geçersiz ifade"}; } }
  return {ok:false,metin:"?"};
}
function linkAlani(l){
  return `<div class="fgrid" style="grid-template-columns:200px 1fr">${frow("Bağlantı türü",sel("lTur",LINK_TUR,l.tur))}<div class="frow"><label>Hedef</label><input class="finput" name="lDeger" value="${esc(l.deger)}" list="dlHedef" placeholder="slug / ürün id / ifade"><span class="fhint" id="lSonuc"></span></div></div>
    <datalist id="dlHedef"></datalist>`;
}
function linkBagla(kok){
  const t=kok.querySelector("[name=lTur]"), d=kok.querySelector("[name=lDeger]"), dl=kok.querySelector("#dlHedef"), s=kok.querySelector("#lSonuc");
  const ciz=()=>{ dl.innerHTML = t.value==="cat"?katHepsi().map(x=>`<option value="${esc(x.k.slug)}">${esc(x.k.ad)}</option>`).join(""):(t.value==="product"?S.urunler.map(u=>`<option value="${esc(u.id)}">${esc(u.ad)}</option>`).join(""):"");
    d.disabled=t.value==="yok"; const r=linkCoz({tur:t.value,deger:d.value.trim()}); s.innerHTML=t.value==="yok"?"":(r.ok?`<span style="color:var(--ok)">✓ ${esc(r.metin)}</span>`:`<span style="color:var(--danger)">✗ ${esc(r.metin)}</span>`); };
  t.addEventListener("change",ciz); d.addEventListener("input",ciz); ciz();
  return ()=>{ const l={tur:t.value,deger:t.value==="yok"?"":d.value.trim()}; const r=linkCoz(l); if(!r.ok){ toast("Bağlantı hedefi geçersiz: "+r.metin,"circle-exclamation"); return null; } return l; };
}
const linkEt = l => { const r=linkCoz(l); return l.tur==="yok"||!l.deger?'<span class="mut">bağlantı yok</span>':`<span style="color:${r.ok?"inherit":"var(--danger)"}">${esc(r.metin)}</span>`; };

const VF={sekme:"slider"};
P["vitrin"] = m => {
  const ed=duzenleyebilir("vitrin"), V=S.vitrin;
  const sira=(tip,i,n)=>ed?`<div style="display:flex;flex-direction:column;gap:2px"><button class="ka-btn" data-vy="${tip}:${i}" ${i===0?"disabled":""} aria-label="Yukarı">${ico("arrow-up")}</button><button class="ka-btn" data-va="${tip}:${i}" ${i===n-1?"disabled":""} aria-label="Aşağı">${ico("arrow-down")}</button></div>`:"<div></div>";
  const islem=(tip,i,aktif,tglAttr="vtgl")=>`<div style="display:flex;gap:4px;align-items:center">${ed?`${tgl("",aktif,`data-${tglAttr}="${tip}:${i}" aria-label="Yayın"`)}<button class="ka-btn" data-vduz="${tip}:${i}">${ico("pen")}</button><button class="ka-btn del" data-vsil="${tip}:${i}">${ico("trash")}</button>`:""}</div>`;
  const onz=(o,metin)=>`<div class="slayt-onz ${o.gorsel?"resimli":""}">${o.gorsel?`<img src="${o.gorsel}" alt="">`:esc(metin)}</div>`;
  const sekmeler={
    slider:()=>`<div class="bilgi-kutu">Ana sayfa slider'ı 6 sn'de bir geçer, üzerine gelince durur. <b>Panel</b> türü metin + buton gösterir; <b>Banner</b> türü masaüstü/mobil görsel ve alt metinle çalışır. Kampanyalar sayfası yalnızca görseli olan <b>Banner</b>'ları listeler.</div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:12px">${ed?`<button class="btn btn-acc btn-sm" data-vekle="slaytlar">${ico("plus")} Slayt ekle</button>`:""}</div>
      ${V.slaytlar.map((s,i,l)=>`<div class="slayt-k">${sira("slaytlar",i,l.length)}${onz(s,s.tip==="panel"?s.baslik:s.alt)}<div style="min-width:0"><b style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis">${i+1}. ${esc(s.tip==="panel"?s.baslik:s.alt)}</b><small class="mut">${s.tip==="panel"?"Panel · "+esc(s.ust||"—"):"Banner"} · ${linkEt(s.link)}</small><div style="margin-top:4px">${s.aktif?pstat("Yayında","ok"):pstat("Kapalı","warm")} ${s.tip==="banner"&&!s.gorsel?pstat("Görsel yok · kampanyalar sayfasında görünmez","wait"):""}</div></div>${islem("slaytlar",i,s.aktif)}</div>`).join("")||bosHtml("Slayt yok","panorama")}`,
    promo:()=>`<div class="bilgi-kutu">Ana sayfada yatay ray olarak ve Kampanyalar sayfasında kart olarak gösterilir. Bağlantı yoksa kart tıklanmaz.</div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:12px">${ed?`<button class="btn btn-acc btn-sm" data-vekle="promolar">${ico("plus")} Kart ekle</button>`:""}</div>
      ${V.promolar.map((s,i,l)=>`<div class="slayt-k">${sira("promolar",i,l.length)}${onz(s,s.baslik)}<div style="min-width:0"><b>${i+1}. ${esc(s.baslik)}</b> <span class="etk">${esc(s.buton)}</span> <span class="etk">${s.sigdir==="contain"?"sığdır":"doldur"}</span><br><small class="mut">${linkEt(s.link)}</small><div style="margin-top:4px">${s.aktif?pstat("Yayında","ok"):pstat("Kapalı","warm")}</div></div>${islem("promolar",i,s.aktif)}</div>`).join("")}`,
    duyuru:()=>`<div class="bilgi-kutu">Üst duyuru bandında mesajlar 4,5 sn'de bir döner.</div><div class="duyuru-onz" style="margin-bottom:14px">${esc((V.duyurular.find(d=>d.aktif)||{metin:"(aktif duyuru yok)"}).metin)}</div>
      ${V.duyurular.map((d,i,l)=>`<div class="slayt-k" style="grid-template-columns:auto 1fr auto">${sira("duyurular",i,l.length)}<input class="finput" data-dmetin="${i}" value="${esc(d.metin)}" ${ed?"":"disabled"} aria-label="Duyuru ${i+1}">${islem("duyurular",i,d.aktif).replace(/<button class="ka-btn" data-vduz[^>]*>.*?<\/button>/,"")}</div>`).join("")}
      ${ed?`<div style="display:flex;gap:8px;margin-top:6px"><button class="btn btn-ghost btn-sm" data-dekle>${ico("plus")} Duyuru ekle</button><button class="btn btn-acc btn-sm" data-dkaydet>${ico("check")} Kaydet</button></div>`:""}`,
    raf:()=>`<div class="bilgi-kutu">Ana sayfa sırası: Raf 1 · Vitrin görseli 1 · Raf 2 · Vitrin görseli 2 · Raf 3 · Raf 4. Fiyatı 0 olan ürünler rafta gösterilmez.</div>
      <div style="display:flex;justify-content:flex-end;margin-bottom:12px">${ed?`<button class="btn btn-acc btn-sm" data-rafekle>${ico("plus")} Raf ekle</button>`:""}</div>
      ${V.raflar.map((r,i,l)=>{ const ids=rafUrunleri(r); const gizli=r.urunler.filter(id=>{const u=urunBul(id);return !u||!satilabilir(u);}).length; return `<div class="slayt-k" style="grid-template-columns:auto 1fr auto">${sira("raflar",i,l.length)}<div><b>Raf ${i+1} · ${esc(r.baslik)}</b> ${pstat(RAF_KAYNAK[r.kaynak]+(r.kaynak==="manuel"?" · "+r.urunler.length:""),r.kaynak==="manuel"?"brand":"info")} ${gizli?pstat(gizli+" ürün sitede görünmez (fiyatsız/pasif)","wait"):""}<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${ids.map(id=>{const u=urunBul(id);return u?`<span class="etk">${esc(u.ad.slice(0,34))}</span>`:"";}).join("")}</div></div><div>${ed?`<button class="ka-btn" data-rafduz="${i}">${ico("pen")}</button><button class="ka-btn del" data-rafsil="${i}">${ico("trash")}</button>`:""}</div></div>`; }).join("")}`,
    gorsel:()=>`<div class="bilgi-kutu">Raflar arasındaki tam genişlik görsel alanlar (showcase). Gizli olan atlanır.</div>
      ${V.vitrinGorselleri.map((s,i)=>`<div class="slayt-k" style="grid-template-columns:120px 1fr auto">${onz(s,s.alt)}<div><b>Vitrin görseli ${i+1}</b> <span class="etk mono">${esc(s.oran)}</span><br><small>${esc(s.alt)}</small><br><small class="mut">${linkEt(s.link)}</small><div style="margin-top:4px">${s.gizli?pstat("Gizli","warm"):pstat("Yayında","ok")} ${!s.gorsel?pstat("Görsel yok","wait"):""}</div></div>${ed?`<div style="display:flex;gap:4px;align-items:center">${tgl("",!s.gizli,`data-sctgl="${i}" aria-label="Yayın"`)}<button class="ka-btn" data-scduz="${i}">${ico("pen")}</button></div>`:""}</div>`).join("")}`,
    firsat:()=>{ const F=V.firsat, u=urunBul(F.urunId); return `<div class="bilgi-kutu uyari">${ico("circle-info")} Üst bardaki “Bugünün Fırsatı” düğmesi ve hikâye şeridindeki FIRSAT halkasının sitede veri kaynağı yok; şu an her zaman boş metni gösteriyor. Buradaki kayıt sitenin bu alana bağlanması için hazırlandı ${SITE_YOK}</div>
      <form id="frF">${tglRow("aktif",F.aktif,"Bugünün Fırsatı yayında")}<div class="fgrid">${frow("Fırsat ürünü",`<select class="finput" name="urunId"><option value="">Seçin</option>${S.urunler.filter(satilabilir).map(x=>`<option value="${esc(x.id)}" ${x.id===F.urunId?"selected":""}>${esc(x.ad)}</option>`).join("")}</select>`)}${frow("İndirim",`<div class="inp-suffix">${inp("indirim",F.indirim,{tip:"number",ek:'min="1" max="90"'})}<span>%</span></div>`)}${frow("Başlangıç",inp("bas",F.bas,{tip:"datetime-local"}))}${frow("Bitiş",inp("bit",F.bit,{tip:"datetime-local"}))}</div>
      ${frow("Fırsat yokken gösterilen metin",inp("bosMetin",F.bosMetin))}<div class="bilgi-kutu" id="frOz">${u?`${esc(u.ad)} · ${tl(u.fiyat)} → <b>${tl(u.fiyat*(1-F.indirim/100))}</b>`:"Ürün seçilmedi"}</div>${ed?`<button type="button" class="btn btn-acc btn-sm" data-frkaydet>${ico("check")} Kaydet</button>`:""}</form>`; },
    diger:()=>`<div class="fsec" style="margin-top:0">Güven bandı (4 madde)</div><div class="guven-onz" style="margin-bottom:12px">${V.guven.map(g=>`<div>${ico(g.ico)}${esc(g.metin)}</div>`).join("")}</div>
      <form id="digF">${V.guven.map((g,i)=>`<div class="fgrid" style="grid-template-columns:180px 1fr">${frow("İkon "+(i+1),sel("gi"+i,["shield-halved","truck-fast","tags","medal","headset","credit-card","rotate-left","box","award","clock"],g.ico))}${frow("Metin",inp("gm"+i,g.metin))}</div>`).join("")}
      <div class="fsec" style="margin-top:12px">E-bülten bölümü</div>${tglRow("bAktif",V.bulten.aktif,"Yayında")}<div class="fgrid">${frow("Başlık",inp("bBaslik",V.bulten.baslik))}${frow("Buton",inp("bButon",V.bulten.buton))}</div>${frow("Metin",txt("bMetin",V.bulten.metin,2))}
      <div class="fsec" style="margin-top:12px">Ürün sayfası yan banner</div>${tglRow("yAktif",V.yanBanner.aktif,"Yayında","Bağlantısız görsel; alt metinle")}${frow("Alt metin",inp("yAlt",V.yanBanner.alt))}<div class="frow">${yukleAlani("yYuk",false)}<div id="yOnz" style="margin-top:8px">${V.yanBanner.gorsel?`<img src="${V.yanBanner.gorsel}" style="max-height:80px">`:""}</div></div>
      ${ed?`<button type="button" class="btn btn-acc btn-sm" data-digkaydet>${ico("check")} Kaydet</button>`:""}</form>`
  };
  m.innerHTML = pageHead("Vitrin ve Banner","Ana sayfa, Kampanyalar sayfası ve ürün sayfası vitrin alanları",
    `<a class="btn btn-ghost btn-sm" href="https://gaviaworks-dev.github.io/azemtoptan/" target="_blank" rel="noopener">${ico("arrow-up-right-from-square")} Siteyi aç</a>`)+
  `<div class="page-tabs">${sekmeHtml("vt",[["slider","Ana slider","panorama"],["promo","Promosyon kartları","rectangle-ad"],["duyuru","Duyuru bandı","bullhorn"],["raf","Ürün rafları","layer-group"],["gorsel","Vitrin görselleri","image"],["firsat","Bugünün Fırsatı","bolt"],["diger","Güven bandı, bülten, yan banner","shield-halved"]],VF.sekme)}</div>
  <div class="pnl-card"><div class="pc-body">${sekmeler[VF.sekme]()}</div></div>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="vt"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{VF.sekme=b.dataset.ad;yenile();}));
  let yanG=V.yanBanner.gorsel; yukleBagla($("#yYuk"),l=>{ yanG=l[0].src; S.medya.unshift({...l[0],kullanim:["yan banner"]}); $("#yOnz").innerHTML=`<img src="${yanG}" style="max-height:80px">`; });
  const fr=$("#frF"); if(fr) fr.addEventListener("input",()=>{ const v=formVeri(fr), u=urunBul(v.urunId); $("#frOz").innerHTML=u?`${esc(u.ad)} · ${tl(u.fiyat)} → <b>${tl(u.fiyat*(1-(v.indirim||0)/100))}</b>`:"Ürün seçilmedi"; });
  const parse=s=>{ const [t,i]=s.split(":"); return [V[t],+i,t]; };
  m.onclick=e=>{ const t=e.target;
    const y=t.closest("[data-vy],[data-va]"); if(y&&!y.disabled){ const [l,i]=parse(y.dataset.vy||y.dataset.va); const j=y.dataset.vy?i-1:i+1; [l[i],l[j]]=[l[j],l[i]]; log("Vitrin sırası","vitrin",(l[j].baslik||l[j].alt||l[j].metin)); return yenile(); }
    const d=t.closest("[data-vduz]"); if(d){ const [l,i,tip]=parse(d.dataset.vduz); return vitrinForm(l[i],tip); }
    const ek=t.closest("[data-vekle]"); if(ek) return vitrinForm(null,ek.dataset.vekle);
    const s=t.closest("[data-vsil]"); if(s){ const [l,i]=parse(s.dataset.vsil); const ad=l[i].baslik||l[i].alt||l[i].metin; return onayla({baslik:`"${ad}" kaldırılsın mı?`,metin:"Öğe vitrinden kaldırılır.",ok:"Kaldır"}).then(ok=>{ if(ok){ log("Vitrin öğesi silindi","vitrin",ad,"uyari"); l.splice(i,1); yenile(); } }); }
    if(t.closest("[data-dekle]")){ V.duyurular.push({id:uid("d"),metin:"Yeni duyuru",aktif:true}); return yenile(); }
    if(t.closest("[data-dkaydet]")){ $$("[data-dmetin]",m).forEach(x=>V.duyurular[+x.dataset.dmetin].metin=x.value.trim()); V.duyurular=V.duyurular.filter(x=>x.metin); log("Duyuru bandı","vitrin",V.duyurular.length+" mesaj"); toast("Duyurular kaydedildi"); return yenile(); }
    if(t.closest("[data-rafekle]")) return rafForm(null);
    const rd=t.closest("[data-rafduz]"); if(rd) return rafForm(+rd.dataset.rafduz);
    const rs=t.closest("[data-rafsil]"); if(rs){ const r=V.raflar[+rs.dataset.rafsil]; return onayla({baslik:`"${r.baslik}" rafı silinsin mi?`,metin:"Raf ana sayfadan kaldırılır.",ok:"Sil"}).then(ok=>{ if(ok){ V.raflar.splice(+rs.dataset.rafsil,1); log("Raf silindi","vitrin",r.baslik); yenile(); } }); }
    const sc=t.closest("[data-scduz]"); if(sc) return vitrinGorselForm(+sc.dataset.scduz);
    if(t.closest("[data-frkaydet]")){ const v=formVeri(fr); if(v.aktif&&!v.urunId) return toast("Fırsat ürünü seçin","circle-exclamation"); if(v.bas&&v.bit&&v.bit<v.bas) return toast("Bitiş, başlangıçtan önce olamaz","circle-exclamation"); Object.assign(V.firsat,{aktif:v.aktif,urunId:v.urunId,indirim:Math.min(90,Math.max(1,v.indirim||1)),bas:v.bas,bit:v.bit,bosMetin:v.bosMetin}); log("Bugünün Fırsatı","vitrin",V.firsat.aktif?(urunBul(v.urunId)||{}).ad:"kapalı"); toast("Bugünün Fırsatı kaydedildi","bolt"); return yenile(); }
    if(t.closest("[data-digkaydet]")){ const v=formVeri($("#digF")); V.guven=V.guven.map((g,i)=>({ico:v["gi"+i],metin:v["gm"+i]})); Object.assign(V.bulten,{aktif:v.bAktif,baslik:v.bBaslik,buton:v.bButon,metin:v.bMetin}); Object.assign(V.yanBanner,{aktif:v.yAktif,alt:v.yAlt,gorsel:yanG}); if(V.yanBanner.aktif&&!V.yanBanner.gorsel) toast("Yan banner için görsel yükleyin","circle-exclamation"); log("Vitrin alanları","vitrin","güven bandı / bülten / yan banner"); toast("Kaydedildi"); return yenile(); }
  };
  m.onchange=e=>{ const g=e.target.dataset.vtgl; if(g){ const [l,i]=parse(g); l[i].aktif=e.target.checked; log("Vitrin yayın","vitrin",(l[i].baslik||l[i].alt||l[i].metin)+" · "+(l[i].aktif?"açık":"kapalı")); toast(l[i].aktif?"Yayına alındı":"Yayından kaldırıldı"); return yenile(); }
    const sg=e.target.dataset.sctgl; if(sg!==undefined){ V.vitrinGorselleri[+sg].gizli=!e.target.checked; log("Vitrin görseli","vitrin",V.vitrinGorselleri[+sg].alt); yenile(); } };
};
const RAF_KAYNAK={manuel:"Manuel",satis:"Otomatik · en çok satanlar",goruntulenme:"Otomatik · en çok görüntülenenler"};
function rafUrunleri(r){ if(r.kaynak==="manuel") return r.urunler.filter(id=>{const u=urunBul(id);return u&&satilabilir(u);}); const k=r.kaynak==="satis"?"satis":"goruntulenme"; return [...S.urunler].filter(satilabilir).sort((a,b)=>b[k]-a[k]).slice(0,10).map(u=>u.id); }
function vitrinForm(o,tip){
  const yeni=!o, sl=tip==="slaytlar";
  o=o||(sl?{id:uid("sl"),tip:"banner",ust:"",baslik:"",metin:"",buton:"",alt:"",gorsel:"",gorselMobil:"",link:{tur:"yok",deger:""},aktif:true}:{id:uid("p"),baslik:"",buton:"İncele",gorsel:"",sigdir:"cover",link:{tur:"yok",deger:""},aktif:true});
  let gorsel=o.gorsel, gorselMobil=o.gorselMobil||"";
  cekmece({baslik:(yeni?"Yeni ":"")+(sl?"slayt":"promosyon kartı"),alt:sl?"D.hero kaydı":"D.promos kaydı",
    govde:`<form id="vF" novalidate>${sl?frow("Tür",sel("tip",[["panel","Panel (üst başlık, başlık, metin, buton)"],["banner","Banner (masaüstü + mobil görsel)"]],o.tip)):""}
      <div id="vPanel">${sl?frow("Üst başlık (eyebrow)",inp("ust",o.ust,{ph:"Özel Fırsat %30 İndirim"})):""}${frow("Başlık",inp("baslik",o.baslik,{ph:sl?"":"Kart başlığı"}),{z:true})}${sl?frow("Metin",txt("metin",o.metin,2)):""}${frow("Buton metni (cta)",inp("buton",o.buton,{ph:sl?"Keşfetmek İçin Tıklayın":"İncele"}))}${sl?"":frow("Görsel yerleşimi",sel("sigdir",[["cover","Doldur (cover)"],["contain","Sığdır (contain)"]],o.sigdir))}</div>
      <div id="vBanner">${frow("Alt metin (erişilebilirlik)",inp("alt",o.alt,{ph:"365 Gün Avantajlı Fiyatlar"}),{z:true,hata:"Banner için alt metin zorunludur."})}</div>
      ${linkAlani(o.link)}
      <div class="frow"><label id="vGorselEt">Görsel</label>${yukleAlani("vYuk",false)}<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn btn-ghost btn-xs" data-havuz="m">${ico("images")} Havuzdan seç</button><button type="button" class="btn btn-ghost btn-xs" data-gkaldir="m">${ico("xmark")} Kaldır</button></div><div id="vOnz" style="margin-top:10px"></div></div>
      ${sl?`<div class="frow" id="vMobil"><label>Mobil görsel (dikey · fill.tall)</label>${yukleAlani("vYukM",false)}<div style="display:flex;gap:8px;margin-top:8px"><button type="button" class="btn btn-ghost btn-xs" data-gkaldir="t">${ico("xmark")} Kaldır</button></div><div id="vOnzM" style="margin-top:10px"></div></div>`:""}
      ${tglRow("aktif",o.aktif,"Yayında")}</form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#vF",c); const linkAl=linkBagla(f);
      const tipCiz=()=>{ const panel=!sl||f.tip.value==="panel"; $("#vPanel").style.display=panel?"":"none"; $("#vBanner").style.display=panel?"none":""; if(sl) $("#vMobil").style.display=panel?"none":"";
        f.baslik.toggleAttribute("data-zorunlu",panel); f.alt.toggleAttribute("data-zorunlu",!panel); $("#vGorselEt").textContent=panel?(sl?"Görsel (sağ taraf)":"Kart görseli (600×400)"):"Masaüstü görsel (geniş · fill.wide · 1920×700)"; onz(); };
      const onz=()=>{ const v=formVeri(f), panel=!sl||v.tip==="panel";
        $("#vOnz").innerHTML=`<div class="slayt-onz ${gorsel&&!panel?"resimli":""}" style="width:100%;font-size:14px;padding:${gorsel&&!panel?0:"18px"};display:flex;gap:12px;align-items:center">${gorsel&&!panel?`<img src="${gorsel}" alt="">`:`<div style="flex:1">${sl&&v.ust?`<span style="font-size:11px;opacity:.8">${esc(v.ust)}</span><br>`:""}${esc(panel?(v.baslik||"Başlık"):(v.alt||"Alt metin"))}${sl&&v.metin?`<br><span style="font-weight:500;font-size:12px;opacity:.85">${esc(v.metin)}</span>`:""}${v.buton&&panel?`<br><span style="display:inline-block;margin-top:8px;background:#fff;color:#1a114d;padding:4px 10px;border-radius:6px;font-size:11px">${esc(v.buton)}</span>`:""}</div>${gorsel?`<img src="${gorsel}" alt="" style="width:30%;max-height:90px;object-fit:${v.sigdir==="contain"?"contain":"cover"};border-radius:6px">`:""}`}</div>`;
        if(sl) $("#vOnzM").innerHTML=gorselMobil?`<img src="${gorselMobil}" alt="" style="max-height:120px;border-radius:8px">`:'<span class="fhint">Mobil görsel yoksa masaüstü görsel kullanılır.</span>'; };
      if(sl) f.tip.addEventListener("change",tipCiz); f.addEventListener("input",onz); tipCiz();
      yukleBagla($("#vYuk",c),l=>{ gorsel=l[0].src; S.medya.unshift({...l[0],kullanim:["vitrin"]}); onz(); });
      if(sl) yukleBagla($("#vYukM",c),l=>{ gorselMobil=l[0].src; S.medya.unshift({...l[0],kullanim:["vitrin mobil"]}); onz(); });
      c.addEventListener("click",e=>{ const t=e.target;
        if(t.closest("[data-havuz]")) medyaSec(true).then(l=>{ if(l&&l[0]){ gorsel=l[0].src; onz(); } });
        const gk=t.closest("[data-gkaldir]"); if(gk){ if(gk.dataset.gkaldir==="t") gorselMobil=""; else gorsel=""; onz(); }
        if(t.closest("[data-kaydet]")){ if(!zorunluKontrol(f)) return; const l=linkAl(); if(!l) return; const v=formVeri(f); delete v.lTur; delete v.lDeger;
          Object.assign(o,v,{link:l,gorsel},sl?{gorselMobil}:{}); if(yeni) S.vitrin[tip].push(o); log(yeni?"Vitrin öğesi eklendi":"Vitrin öğesi güncellendi","vitrin",o.baslik||o.alt); cekKapat(); toast("Vitrin kaydedildi"); yenile(); }
      }); }});
}
function vitrinGorselForm(i){
  const o=S.vitrin.vitrinGorselleri[i]; let gorsel=o.gorsel;
  cekmece({baslik:"Vitrin görseli "+(i+1),alt:"D.showcases kaydı",govde:`<form id="scF" novalidate>${frow("Alt metin",inp("alt",o.alt,{z:true}),{z:true})}${frow("En-boy oranı",inp("oran",o.oran,{ph:"1150 / 200"}),{ipucu:"Genişlik / yükseklik"})}${linkAlani(o.link)}<div class="frow"><label>Görsel</label>${yukleAlani("scYuk",false)}<div id="scOnz" style="margin-top:8px">${gorsel?`<img src="${gorsel}" style="max-height:90px">`:""}</div></div>${tglRow("goster",!o.gizli,"Yayında")}</form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#scF",c), linkAl=linkBagla(f); yukleBagla($("#scYuk",c),l=>{ gorsel=l[0].src; S.medya.unshift({...l[0],kullanim:["showcase"]}); $("#scOnz").innerHTML=`<img src="${gorsel}" style="max-height:90px">`; });
      c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const l=linkAl(); if(!l) return; const v=formVeri(f); if(!/^\d+\s*\/\s*\d+$/.test(v.oran)) return toast("Oran “genişlik / yükseklik” biçiminde olmalı","circle-exclamation"); Object.assign(o,{alt:v.alt,oran:v.oran,link:l,gorsel,gizli:!v.goster}); log("Vitrin görseli","vitrin",o.alt); cekKapat(); toast("Kaydedildi"); yenile(); }); }});
}
function rafForm(i){
  const yeni=i===null, r=yeni?{id:uid("r"),baslik:"",kaynak:"manuel",urunler:[]}:S.vitrin.raflar[i]; let sec=new Set(r.urunler);
  cekmece({baslik:yeni?"Yeni ürün rafı":esc(r.baslik),alt:"D.shelves kaydı",genis:true,
    govde:`<form id="rF">${frow("Raf başlığı",inp("baslik",r.baslik,{z:true}),{z:true})}${frow("Ürün kaynağı",sel("kaynak",Object.entries(RAF_KAYNAK),r.kaynak))}
      <div id="rSec"><div class="fsec">Ürünler (<span id="rSay">${sec.size}</span> seçili · yalnızca satılabilir ürünler)</div><div class="fb-search" style="max-width:none;margin-bottom:10px">${ico("magnifying-glass")}<input type="search" id="rQ" placeholder="Ürün ara"></div><div class="secim-izgara" id="rL" style="max-height:380px;overflow:auto">${S.urunler.filter(satilabilir).map(u=>`<button type="button" class="secim-k ${sec.has(u.id)?"is-on":""}" data-ru="${esc(u.id)}" data-ad="${esc(u.ad.toLocaleLowerCase("tr"))}"><span class="ka-ico">${ico(urunIco(u))}</span><span style="white-space:normal;line-height:1.25">${esc(u.ad)}</span><i class="fa-solid fa-check tik"></i></button>`).join("")}</div></div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#rF",c); const gor=()=>$("#rSec").style.display=f.kaynak.value==="manuel"?"":"none"; gor(); f.kaynak.addEventListener("change",gor);
      $("#rQ").addEventListener("input",e=>{ const q=e.target.value.toLocaleLowerCase("tr"); $$("[data-ru]",c).forEach(b=>b.style.display=b.dataset.ad.includes(q)?"":"none"); });
      c.addEventListener("click",e=>{ const b=e.target.closest("[data-ru]"); if(b){ sec.has(b.dataset.ru)?sec.delete(b.dataset.ru):sec.add(b.dataset.ru); b.classList.toggle("is-on"); $("#rSay").textContent=sec.size; }
        if(e.target.closest("[data-kaydet]")){ if(!zorunluKontrol(f)) return; const v=formVeri(f); if(v.kaynak==="manuel"&&!sec.size) return toast("Manuel rafa en az bir ürün seçin","circle-exclamation"); Object.assign(r,{baslik:v.baslik,kaynak:v.kaynak,urunler:[...sec]}); if(yeni) S.vitrin.raflar.push(r); log("Raf kaydedildi","vitrin",r.baslik); cekKapat(); toast("Raf kaydedildi"); yenile(); } }); }});
}

/* =========================================================
   KAMPANYA VE KUPON (sepet.html "Kupon Kodu" alanı)
   ========================================================= */
const KPF={sekme:"kupon"};
P["kampanyalar"] = m => {
  const ed=duzenleyebilir("kampanyalar");
  const bugun=BUGUN.toISOString().slice(0,10);
  const gecerli=k=>k.aktif&&k.bas<=bugun&&k.bit>=bugun;
  m.innerHTML = pageHead("Kampanya ve Kupon","Sepet kuponları, kampanya kuralları ve kargo kuralı",ed?`<button class="btn btn-acc btn-sm" data-yeni>${ico("plus")} ${KPF.sekme==="kupon"?"Yeni kupon":"Yeni kural"}</button>`:"")+
  `<div class="kpi-grid">${kpi("ticket",S.kuponlar.filter(gecerli).length,"Geçerli kupon","Sepet › Kupon Kodu","info")}${kpi("percent",S.kampanyalar.filter(gecerli).length,"Aktif kampanya kuralı","","")}${kpi("truck",tl(S.ayarlar.ucretsizKargo),"Ücretsiz kargo eşiği",`Altı: ${tl(S.ayarlar.kargoUcret)}`,"ok","ayarlar")}${kpi("chart-simple",sayi(S.kuponlar.reduce((a,k)=>a+k.kullanim,0)),"Toplam kupon kullanımı","","")}</div>
  <div class="page-tabs">${sekmeHtml("kp",[["kupon","Kuponlar","ticket"],["kural","Kampanya kuralları","percent"],["sayfa","Kampanyalar sayfası","rectangle-ad"]],KPF.sekme)}</div>
  <div class="pnl-card">${KPF.sekme==="kupon"?`<div class="pc-body" style="padding-bottom:0"><div class="bilgi-kutu uyari">${ico("circle-info")} Kuponlar bireysel sitenin sepetinde ve Bayi Platformu sepetinde geçerlidir: süre, en az tutar, kapsam, kişi başı kullanım ve üyelik türü (bireysel / bayi) kontrol edilir. Yazılımda doğrulama sunucuda yapılır (POST /sepet/dogrula).</div></div>
    <div class="ptable-wrap"><table class="ptable kartla gz3 gz5"><thead><tr><th>Kod</th><th>İndirim</th><th>Kapsam</th><th class="num">Min. sepet</th><th>Tarih</th><th class="num">Kullanım</th><th>Durum</th><th>Aktif</th><th></th></tr></thead><tbody>
    ${S.kuponlar.map(k=>`<tr><td class="t-ana"><b class="mono">${esc(k.kod)}</b></td><td data-l="İndirim">${pstat(k.tip==="Yüzde"?"%"+k.deger:tl(k.deger),"brand")}</td><td data-l="Kapsam">${esc(k.kapsam)}${k.hedef?`<br><small class="mut">${esc(k.hedef)}</small>`:""}</td><td class="num" data-l="Min. sepet">${k.minTutar?tl(k.minTutar):"—"}</td><td data-l="Tarih"><small>${tarih(k.bas,false)} – ${tarih(k.bit,false)}</small></td><td class="num" data-l="Kullanım">${sayi(k.kullanim)}${k.limit?" / "+k.limit:""}</td><td data-l="Durum">${gecerli(k)?pstat("Geçerli","ok"):pstat(k.aktif?(k.bit<bugun?"Süresi doldu":"Başlamadı"):"Pasif","warm")}</td><td data-l="Aktif">${tgl("",k.aktif,`data-ka="kupon:${k.id}" ${ed?"":"disabled"}`)}</td><td class="acts">${ed?`<button class="ka-btn" data-duz="${k.id}">${ico("pen")}</button><button class="ka-btn del" data-sil="${k.id}">${ico("trash")}</button>`:""}</td></tr>`).join("")}
    </tbody></table></div>
    <div class="pc-body"><div class="fsec" style="margin-top:0">Kupon test et</div><div style="display:flex;gap:8px;flex-wrap:wrap"><input class="finput" id="ktKod" placeholder="Kod" style="max-width:180px;text-transform:uppercase"><div class="inp-suffix" style="max-width:200px"><input class="finput" id="ktTutar" type="number" placeholder="Sepet ara toplamı" value="5000"><span>₺</span></div><button class="btn btn-ghost btn-sm" data-ktest>Kupon Uygula</button><span id="ktSonuc" class="fhint" style="align-self:center"></span></div></div>`
  :KPF.sekme==="kural"?`<div class="pc-body" style="padding-bottom:0"><div class="bilgi-kutu uyari">${ico("circle-info")} Otomatik kampanya kuralları (yüzde, X Al Y Öde) için sitede hesaplama motoru yok; kurallar sepete yansımaz ${SITE_YOK}</div></div>
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Kural</th><th>Tür</th><th>Kapsam</th><th>Tarih</th><th class="num">Kullanım</th><th>Durum</th><th>Aktif</th><th></th></tr></thead><tbody>
    ${S.kampanyalar.map(k=>`<tr><td class="t-ana"><b>${esc(k.ad)}</b></td><td data-l="Tür">${pstat(k.tip==="Yüzde"?"%"+k.deger:(k.tip==="Tutar"?tl(k.deger):k.deger+" Al/Öde"),"brand")}</td><td data-l="Kapsam">${esc(k.kapsam)}${k.hedef?`<br><small class="mut">${esc(k.hedef)}</small>`:""}</td><td data-l="Tarih"><small>${tarih(k.bas,false)} – ${tarih(k.bit,false)}</small></td><td class="num" data-l="Kullanım">${sayi(k.kullanim)}</td><td data-l="Durum">${gecerli(k)?pstat("Yayında","ok"):pstat(k.aktif?"Tarih dışı":"Pasif","warm")}</td><td data-l="Aktif">${tgl("",k.aktif,`data-ka="kural:${k.id}" ${ed?"":"disabled"}`)}</td><td class="acts">${ed?`<button class="ka-btn" data-duz="${k.id}">${ico("pen")}</button><button class="ka-btn del" data-sil="${k.id}">${ico("trash")}</button>`:""}</td></tr>`).join("")}
    </tbody></table>${S.kampanyalar.length?"":bosHtml("Kural yok","percent")}</div>`
  :`<div class="pc-body"><div class="bilgi-kutu">kampanyalar.html yalnızca iki şeyi gösterir: görseli olan <b>Banner</b> slaytları ve <b>Promosyon kartları</b>. Tarih, sayaç ve indirim oranı göstermez.</div>
    <dl class="kv"><dt>Banner'lar</dt><dd>${S.vitrin.slaytlar.filter(s=>s.tip==="banner"&&s.aktif).length} aktif · ${S.vitrin.slaytlar.filter(s=>s.tip==="banner"&&s.aktif&&s.gorsel).length} görselli (sitede görünür)</dd><dt>Promosyon kartları</dt><dd>${S.vitrin.promolar.filter(p=>p.aktif).length} aktif</dd><dt>Bugünün Fırsatı</dt><dd>${S.vitrin.firsat.aktif?pstat("Tanımlı","ok"):esc(S.vitrin.firsat.bosMetin)}</dd></dl>
    <div style="display:flex;gap:8px;margin-top:14px"><button class="btn btn-ghost btn-sm" data-git="vitrin">${ico("panorama")} Vitrin ve Banner'a git</button></div></div>`}</div>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="kp"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{KPF.sekme=b.dataset.ad;yenile();}));
  const hedefOps=kp=>kp==="Kategori"?katHepsi().map(x=>x.k.ad):(kp==="Marka"?S.markalar.map(b=>b.ad):(kp==="Ürün"?S.urunler.filter(satilabilir).map(u=>u.id):[""]));
  const kuponForm=k=>{ const yeni=!k; k=k||{id:uid("kp"),kod:"",tip:"Tutar",deger:100,minTutar:0,kapsam:"Tüm Ürünler",hedef:"",bas:bugun,bit:gunOnce(-30).slice(0,10),limit:0,kisiLimit:1,kullanim:0,aktif:true};
    cekmece({baslik:yeni?"Yeni kupon":esc(k.kod),alt:"Sepet › Kupon Kodu",govde:`<form id="kpF" novalidate>${frow("Kupon kodu",inp("kod",k.kod,{z:true,ph:"HOSGELDIN",ek:'style="text-transform:uppercase" maxlength="20"'}),{z:true,ipucu:"Harf ve rakam, boşluksuz"})}
      <div class="fgrid">${frow("İndirim türü",sel("tip",[["Tutar","Sabit tutar (₺)"],["Yüzde","Yüzde (%)"]],k.tip))}${frow("Değer",inp("deger",k.deger,{tip:"number",z:true,ek:'min="1"'}),{z:true})}${frow("Kapsam",sel("kapsam",["Tüm Ürünler","Kategori","Marka","Ürün"],k.kapsam))}${frow("Geçerli üyelik",sel("kim",[["Tümü","Bireysel ve bayi"],["Bireysel","Yalnız bireysel"],["Ticari","Yalnız bayi (Bayi Platformu)"]],k.kim||"Tümü"))}<div class="frow"><label>Hedef</label><select class="finput" name="hedef" id="kpH">${hedefOps(k.kapsam).map(h=>`<option ${h===k.hedef?"selected":""}>${esc(h)}</option>`).join("")}</select></div>${frow("Minimum sepet (ara toplam)",`<div class="inp-suffix">${inp("minTutar",k.minTutar,{tip:"number",ek:'min="0"'})}<span>₺</span></div>`)}${frow("Toplam kullanım limiti",inp("limit",k.limit,{tip:"number",ek:'min="0"'}),{ipucu:"0 = sınırsız"})}${frow("Üye başına kullanım",inp("kisiLimit",k.kisiLimit,{tip:"number",ek:'min="0"'}))}<div></div>${frow("Başlangıç",inp("bas",k.bas,{tip:"date",z:true}),{z:true})}${frow("Bitiş",inp("bit",k.bit,{tip:"date",z:true}),{z:true})}</div>${tglRow("aktif",k.aktif,"Aktif")}</form>`,
      alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
      acilis:c=>{ const f=$("#kpF",c); f.kapsam.addEventListener("change",()=>{ $("#kpH").innerHTML=hedefOps(f.kapsam.value).map(h=>`<option>${esc(h)}</option>`).join(""); });
        c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f); v.kod=v.kod.toUpperCase().replace(/\s/g,"");
          if(!/^[A-Z0-9ÇĞİÖŞÜ]{3,20}$/.test(v.kod)) return toast("Kod 3–20 harf/rakam olmalı","circle-exclamation");
          if(S.kuponlar.some(x=>x!==k&&x.kod===v.kod)) return toast("Bu kupon kodu kullanılıyor","circle-exclamation");
          if(v.bit<v.bas) return toast("Bitiş, başlangıçtan önce olamaz","circle-exclamation"); if(v.tip==="Yüzde"&&v.deger>90) return toast("Yüzde en fazla 90 olabilir","circle-exclamation");
          Object.assign(k,v,{deger:v.deger||0,minTutar:v.minTutar||0,limit:v.limit||0,kisiLimit:v.kisiLimit||0}); if(yeni) S.kuponlar.unshift(k); log(yeni?"Kupon oluşturuldu":"Kupon güncellendi","kampanyalar",k.kod); cekKapat(); toast("Kupon kaydedildi","ticket"); yenile(); }); }}); };
  const kuralForm=k=>{ const yeni=!k; k=k||{id:uid("kr"),ad:"",tip:"Yüzde",deger:10,kapsam:"Tüm Ürünler",hedef:"",minTutar:0,bas:bugun,bit:gunOnce(-30).slice(0,10),aktif:true,kullanim:0};
    cekmece({baslik:yeni?"Yeni kampanya kuralı":esc(k.ad),alt:"Otomatik indirim kuralı",govde:`<form id="krF" novalidate>${frow("Kural adı",inp("ad",k.ad,{z:true}),{z:true})}<div class="fgrid">${frow("Tür",sel("tip",["Yüzde","Tutar","X Al Y Öde"],k.tip))}${frow("Değer",inp("deger",k.deger,{z:true,ph:"10 · 500 · 10/9"}),{z:true})}${frow("Kapsam",sel("kapsam",["Tüm Ürünler","Kategori","Marka"],k.kapsam))}<div class="frow"><label>Hedef</label><select class="finput" name="hedef" id="krH">${hedefOps(k.kapsam).map(h=>`<option ${h===k.hedef?"selected":""}>${esc(h)}</option>`).join("")}</select></div>${frow("Başlangıç",inp("bas",k.bas,{tip:"date",z:true}),{z:true})}${frow("Bitiş",inp("bit",k.bit,{tip:"date",z:true}),{z:true})}</div>${tglRow("aktif",k.aktif,"Aktif")}</form>`,
      alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
      acilis:c=>{ const f=$("#krF",c); f.kapsam.addEventListener("change",()=>{ $("#krH").innerHTML=hedefOps(f.kapsam.value).map(h=>`<option>${esc(h)}</option>`).join(""); });
        c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f); if(v.tip==="X Al Y Öde"&&!/^\d+\/\d+$/.test(v.deger)) return toast("X Al Y Öde değeri 10/9 biçiminde olmalı","circle-exclamation"); if(v.bit<v.bas) return toast("Bitiş, başlangıçtan önce olamaz","circle-exclamation");
          Object.assign(k,v,{deger:v.tip==="X Al Y Öde"?v.deger:Number(v.deger)||0}); if(yeni) S.kampanyalar.unshift(k); log(yeni?"Kampanya kuralı eklendi":"Kampanya kuralı güncellendi","kampanyalar",k.ad); cekKapat(); toast("Kural kaydedildi","percent"); yenile(); }); }}); };
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-yeni]")) return KPF.sekme==="kupon"?kuponForm(null):kuralForm(null);
    const d=t.closest("[data-duz]"); if(d) return KPF.sekme==="kupon"?kuponForm(S.kuponlar.find(k=>k.id===d.dataset.duz)):kuralForm(S.kampanyalar.find(k=>k.id===d.dataset.duz));
    const s=t.closest("[data-sil]"); if(s){ const kup=KPF.sekme==="kupon", l=kup?S.kuponlar:S.kampanyalar, k=l.find(x=>x.id===s.dataset.sil); return onayla({baslik:`"${kup?k.kod:k.ad}" silinsin mi?`,metin:"Geçmiş siparişler etkilenmez.",ok:"Sil"}).then(ok=>{ if(ok){ l.splice(l.indexOf(k),1); log(kup?"Kupon silindi":"Kural silindi","kampanyalar",kup?k.kod:k.ad,"uyari"); yenile(); } }); }
    if(t.closest("[data-ktest]")){ const r=kuponDogrula($("#ktKod").value,Number($("#ktTutar").value)||0,[],null,true); $("#ktSonuc").innerHTML=r.hata?`<span style="color:var(--danger)">${esc(r.hata)}</span>`:(r.kupon.kapsam==="Tüm Ürünler"?`<span style="color:var(--ok)">Kupon İndirimi −${tl(r.tutar)}</span>`:`<span style="color:var(--ok)">Kod geçerli · ${esc(r.kupon.kapsam)} kapsamlı (sepet içeriğine göre hesaplanır)</span>`); }
  };
  m.onchange=e=>{ const v=e.target.dataset.ka; if(!v) return; const [tur,id]=v.split(":"); const k=(tur==="kupon"?S.kuponlar:S.kampanyalar).find(x=>x.id===id); k.aktif=e.target.checked; log("Kampanya/kupon durumu","kampanyalar",(k.kod||k.ad)+" · "+(k.aktif?"aktif":"pasif")); toast("Kaydedildi"); yenile(); };
};

/* =========================================================
   SİTE VERİ EŞLEMESİ (full-stack için sözleşme)
   ========================================================= */
const ESLEME = [
 /* [sitedeki kaynak (site v4), alan / davranış, panel modülü, durum: tam | panel+ | site-] */
 ["data.js · AZ_CATS","7 kategori · alt kategori (sub) · ikon","Kategoriler","tam"],
 ["data.js · AZ_PRODUCTS (93 ürün)","id, code (barkod), raw (ad), price, opt (Adet / Paket / Koli fiyatı N adet), brand, cat, sub, g, unitG, cnt, est","Ürünler › Genel, Satış çeşitleri, Sınır ve puan (gramaj, tahmini gramaj)","tam"],
 ["app.js · BASE.old / pts / img","Eski fiyat, puan, görsel kodu","Ürünler › Satış çeşitleri, Puan Sistemi, Medya","tam"],
 ["Ürünler","Stok, kritik eşik, raf, stok hareketleri","Stok ve Envanter","panel+"],
 ["Ürünler","Marka logosu, SEO, rozet, kademeli fiyat","Ürünler, Markalar","panel+"],
 ["app.js · LIMITS","Kategori başına gram sınırı: bireysel [0, en fazla], ticari [en az, en fazla] · birime çevrilir","Site Ayarları › Sipariş Sınırları","tam"],
 ["app.js · ürün lim (Excel)","Ürüne özel ticari en az / en fazla (kg)","Ürün › Sınır ve puan · Excel Min/Maks Sipariş (kg)","tam"],
 ["app.js · DEALER_RATE 0.94","Bayi fiyatı = liste × 0,94","Ticari Müşteri Alanı › Kurallar (varsayılan iskonto %6), Üye › Cari / ticari (bayiye özel iskonto)","tam"],
 ["app.js · PT_TL / puan kullanımı","1 puan = 1 TL · sepette ürün toplamına kadar","Puan Sistemi › Kurallar","tam"],
 ["puan-gecmisim · ptsLog","bonus / kazanim / kullanim / sure · bekleyen puan","Puan Sistemi › Hareketler (Kampanya, Kazanım, Kullanım, Süresi doldu) · Üye puanları › Bekleyen","tam"],
 ["puanli-urunler","Puan veren ürünler listesi","Puan Sistemi › Puanlı ürünler","tam"],
 ["app.js · PROMOS","id, title, desc, start, end, min, modes, gift{name, icon, value} · uyan hepsi uygulanır · müşteri hediyeyi reddedebilir","Hediye Promosyonları","tam"],
 ["kampanyalar","Aktif ve yaklaşan promosyonlar","Hediye Promosyonları (Yayında / Planlandı)","tam"],
 ["index · slider (img/b/1–4) ve hikâyeler","Ana sayfa bannerları ve hikâye kısayolları sabit kodlu","Vitrin › Ana slider, Promosyon kartları, Ürün rafları","site-"],
 ["Kampanya ve Kupon","Kupon kodu (bireysel sepet + Bayi Platformu sepeti) · yüzde / X al Y öde kuralları panelde","Kampanya ve Kupon","tam"],
 ["app.js · FREE_SHIP / SHIP","10.000 TL eşik · 149,90 TL standart kargo","Site Ayarları › Satış ve Kargo","tam"],
 ["app.js · DELIV","Standart kargo · Mağazadan teslim al (ücretsiz) · Azem aracıyla teslim (yalnız bayi, 5.000 TL altı 249,90)","Site Ayarları › Teslimat ve Ödeme, Satış ve Kargo","tam"],
 ["odeme · ödeme yöntemleri","Kart · Havale / EFT · Kapıda ödeme · Cari hesap (bayi, limit içinde)","Site Ayarları › Teslimat ve Ödeme · Siparişler (cari limit kontrolü)","tam"],
 ["kargo-bolge-ucretleri · ZONES / WBANDS","4 bölge ücreti · 4 ağırlık bandı ek ücreti","Kargo Operasyonu › Bölge, araç ve ücretler","tam"],
 ["app.js · ST (6 durum)","Aktarım bekliyor · Kargocuya aktarıldı · Teslim alındı · Dağıtımda · Teslim edildi · Sorunlu / İade","Siparişler › Durum, Sevkiyat, Kargo Operasyonu","tam"],
 ["Siparişler","İptal durumu · depo hazırlık adımı (Bekliyor / Hazırlanıyor / Hazır)","Siparişler, Sevkiyat","panel+"],
 ["siparis-detay / kargo-takip","Zaman çizelgesi, takip no (AZK…), koli, ağırlık","Siparişler › Detay","tam"],
 ["kargo-operasyon (KRG-01)","Kargo kullanıcısı girişi, teslimat listesi, bekleyenleri aktar","Kargo Operasyonu › Teslimat listesi, Kargo kullanıcıları","tam"],
 ["kargo-sevkiyat-merkezi · REGION / VEHICLE / dispatches","İlçe → bölge, bölge aracı, çıkış onayı","Kargo Operasyonu › Sevkiyat ve rota","tam"],
 ["kargo-teslimat-detay","Durum, takip no, teslim alan, sorun","Kargo Operasyonu › Durum","tam"],
 ["kargo-iade-sorunlu · PROBLEMS","Yeniden sevk, depoya iade","Kargo Operasyonu › Sorunlu ve iade","tam"],
 ["iade-talep · RET_REASONS / RET_ST","IT-#### talep · tip (İade / Değişim) · neden · gönderim · durum","İade ve Değişim","tam"],
 ["giris · bireysel","E-posta + şifre (en az 8, harf + rakam)","Üyeler · Ticari Müşteri Alanı › Kurallar","tam"],
 ["bayi-giris.html · Bayi Platformu girişi","Kullanıcı adı veya bayi kodu + şifre · Engelli / onay bekleyen hesap giremez · oturumlar kaydedilir","Ticari Müşteri Alanı › Bayi hesapları (kullanıcı adı, engelle, oturumlar ve işlem kaydı)","tam"],
 ["sifremi-unuttum · bayi","Bayi kodu + kayıtlı telefon → talep","Ticari Müşteri Alanı › Şifre talepleri","tam"],
 ["bayi.js · geçici şifre","Bayi ilk girişte şifre değiştirme (kapatılamayan ekran)","Ticari Müşteri Alanı › Kurallar","tam"],
 ["iletisim · bayilik talebi","Firma, yetkili, telefon, mesaj","Gelen Kutusu › Bayilik","tam"],
 ["kayit","Bireysel üyelik: ad, soyad, e-posta, telefon, şifre, onaylar","Üyeler › Profil Bilgileri, Hesap ve onaylar","tam"],
 ["hesabim (bireysel)","Siparişler, adresler, fatura profilleri, favoriler / listeler, puan, iade","Üyeler (adresler, fatura, favoriler, siparişler), Puan, İade","tam"],
 ["bayi.html · Bayi Platformu (ayrı platform)","Ana ekran, Dijital mağaza (raflar), Insert merkezi, Hızlı sipariş (barkod / stok kodu / Excel), Sepet, Siparişler, Favoriler / son aldıklarım, Kazanç ekranı, Faturalar, Cari, Bildirimler, Hesap","Insert Yönetimi · Müşteri Grupları · Fiyat ve ÖSF · Ticari Müşteri Alanı · Siparişler (Ticari süzgeci)","tam"],
 ["bayi.js · ticari alış fiyatı","Müşteriye özel fiyat → grup iskontosu (kategoriye özel oran) → yayındaki insert fiyatı daha düşükse o","Müşteri Grupları ve Özel Fiyatlar","tam"],
 ["bayi.js · ÖSF ve kazanç","osf (KDV dahil, adet / paket), osfT güncelleme tarihi · brüt kazanç = ÖSF (KDV hariç) − alış (KDV hariç), oran maliyete göre","Fiyat ve ÖSF › Fiyatlar · Fiyat geçmişi · Gösterim ayarları","tam"],
 ["bayi.js · insertler","Günlük / haftalık bölümler, gruplar, ürün + kampanya fiyatı + sınır, başlangıç / bitiş, otomatik kaldırma, PNG indirme, WhatsApp paylaşımı","Insert Yönetimi","tam"],
 ["sepet.html + bayi.js · Sepette fırsatlar","Sepet sayfasında ödeme öncesi fırsat ürünleri rafı · bireysel: indirimli ürünler + kargo bedava eşiği · bayi: insert fırsatları + özel fiyatlar","Sepet Fırsatları","tam"],
 ["bayi.js · stok bildirimi","Temin edilecek ürün için “Gelince haber ver”","Stok ve Envanter › Stok bildirimleri","tam"], ["ticari-panel (bayi)","Özet, Hızlı sipariş, Siparişler, Cari hareketler, Ticari koşullar, Fatura bilgileri, Puan, Adres ve fatura defteri, Favoriler / listeler, İade","Ticari Müşteri Alanı › Ticari alan sekmeleri · Üye › Cari / ticari (ekstre)","tam"],
 ["ticari-panel · fatura eksik uyarısı","VKN / yetkili eksikse uyarı (AZM-2210)","Üyeler › “Fatura eksik” filtresi","tam"],
 ["hizli-siparis","Kod / ad ile toplu sepete ekleme","Ticari Müşteri Alanı › Hızlı sipariş (aç / kapat)","tam"],
 ["adres-fatura-defteri · fatProfiles","Birden çok adres ve fatura profili","Üyeler › Adresler, Fatura","tam"],
 ["favoriler-listelerim","Favoriler ve kayıtlı listeler","Üyeler › Favoriler","tam"],
 ["excel-ice-aktar · XCOLS (11 sütun)","Ürün Kodu, Ürün Adı, Kategori, Marka, Birim Gramaj (g/ml), Koli İçi Adet, Min / Maks Sipariş (kg), Fiyat (TL), Puan, Stok","Excel ile Ürün Aktarımı (site şablonu otomatik eşleşir)","tam"],
 ["kurumsal.js · hakkimizda / sss / odeme-guvenligi","Kurumsal sayfalar ve S.S.S.","Sayfalar","tam"],
 ["legal.js · yasal-metinler","KVKK, Mesafeli Satış, Gizlilik, Çerez, Üyelik, İptal ve İade, Açık Rıza","Yasal Metinler","tam"],
 ["Çerez bandı","Çerez onay bandı (Reddet / Kabul Et · azem-cerez) · site ve Bayi Platformu","Site Ayarları › Bakım Modu › Çerez bandı","tam"],
 ["Teklif talepleri","Bayi Platformu sepeti › “Fiyat teklifi iste” · Siparişlerim › Teklif taleplerim","Teklif Talepleri","tam"],
 ["404 / 500 / bakim","Hata ve bakım sayfaları","Site Ayarları › Bakım Modu","tam"],
 ["Sitenin altı","© yılı ve “</> Gavia Works” imzası","Site Ayarları › Footer","tam"],
 ["Sistem","Kullanıcılar, roller, izin grupları, denetim kaydı, güvenlik, sistem sağlığı","Sistem modülleri","panel+"],
];
const ESL_ET = {tam:["Eşleşti","ok"],"panel+":["Panel ek alanı · sitede gösterilmiyor","info"],"site-":["Sitede eksik · site tarafında yapılacak","wait"]};
const EF={d:"Tümü"};
P["site-esleme"] = m => {
  const l=ESLEME.filter(r=>EF.d==="Tümü"||r[3]===EF.d);
  const say=k=>ESLEME.filter(r=>r[3]===k).length;
  m.innerHTML = pageHead("Site Veri Eşlemesi",`azemtoptan sitesindeki her veri yapısının paneldeki karşılığı · ${ESLEME.length} kalem`,`<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV</button>`)+
  `<div class="kpi-grid k3">${kpi("link",say("tam"),"Birebir eşleşen","Sitedeki alanın panelde karşılığı var","ok")}${kpi("plus",say("panel+"),"Panel ek alanı","Panelde yönetilir, sitede henüz gösterilmez","info")}${kpi("triangle-exclamation",say("site-"),"Site tarafında yapılacak","Panel hazır, sitede bağlantı/alan eksik","wait")}</div>
  <div class="pnl-card"><div class="chip-bar">${chipHtml([["Tümü","Tümü",ESLEME.length],["tam","Eşleşti",say("tam")],["panel+","Panel ek alanı",say("panel+")],["site-","Sitede eksik",say("site-")]],EF.d,"data-ed")}</div>
  <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Sitedeki kaynak</th><th>Alan / davranış</th><th>Paneldeki yeri</th><th>Durum</th></tr></thead><tbody>
  ${l.map(r=>`<tr><td class="t-ana" style="white-space:normal;max-width:260px"><b class="mono" style="font-size:12.5px;overflow-wrap:anywhere;white-space:normal;text-overflow:clip;overflow:visible;display:inline">${esc(r[0])}</b></td><td data-l="Alan" style="white-space:normal;max-width:420px">${esc(r[1])}</td><td data-l="Panel">${esc(r[2])}</td><td data-l="Durum">${pstat(ESL_ET[r[3]][0],ESL_ET[r[3]][1])}</td></tr>`).join("")}
  </tbody></table></div></div>`;
  m.onclick=e=>{ const c=e.target.closest("[data-ed]"); if(c){EF.d=c.dataset.ed;return yenile();} if(e.target.closest("[data-csv]")) csvIndir("site-veri-eslemesi",["Sitedeki kaynak","Alan","Panel","Durum"],ESLEME.map(r=>[r[0],r[1],r[2],ESL_ET[r[3]][0]])); };
};
