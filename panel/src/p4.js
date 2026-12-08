/* =========================================================
   ÇEKİRDEK · yardımcılar, kabuk, çekmece, modal, toast, CSV
   ========================================================= */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const esc = v => String(v??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const fTL = new Intl.NumberFormat("tr-TR",{style:"currency",currency:"TRY",minimumFractionDigits:2});
const tl = n => fTL.format(Number(n)||0);
const tlK = n => { n=Number(n)||0; return Math.abs(n)>=1e6 ? (n/1e6).toLocaleString("tr-TR",{maximumFractionDigits:2})+" Mn ₺" : (Math.abs(n)>=1e4 ? (n/1e3).toLocaleString("tr-TR",{maximumFractionDigits:1})+" B ₺" : tl(n)); };
const sayi = n => (Number(n)||0).toLocaleString("tr-TR");
const tarih = (iso,saat=true) => { if(!iso) return "—"; const d=new Date(iso); return d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"})+(saat?"\u00a0"+d.toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}):""); };
const once = iso => { const dk=Math.round((BUGUN-new Date(iso))/60000); if(dk<1) return "şimdi"; if(dk<60) return dk+" dk önce"; const s=Math.round(dk/60); if(s<24) return s+" sa önce"; const g=Math.round(s/24); return g+" gün önce"; };
const nowIso = () => new Date().toISOString();
const uid = p => p+Date.now().toString(36)+Math.floor(Math.random()*1e4);
const ico = n => `<i class="fa-solid fa-${n}"></i>`;
const pstat = (t,c="") => `<span class="pstat ${c}">${esc(t)}</span>`;
const tgl = (name,on,attrs="") => `<label class="toggle"><input type="checkbox" ${name?`name="${name}"`:""} ${on?"checked":""} ${attrs}><span class="toggle-track"></span><span class="toggle-thumb"></span></label>`;
const r2 = n => Math.round(n*100)/100;

/* kategori yardımcıları */
function katHepsi(liste=S.kats,derin=0,ust=null,out=[]){ liste.forEach(k=>{ out.push({k,derin,ust}); katHepsi(k.alt,derin+1,k,out); }); return out; }
function katBul(id){ return katHepsi().find(x=>x.k.id===id); }
function katYol(ids){ return (ids||[]).map(id=>{const x=katBul(id);return x?x.k.ad:"?";}).join(" › ") || "Kategorisiz"; }
function katUrunSay(id){ return S.urunler.filter(u=>u.kat.includes(id)).length; }
function katIdYolu(id){ const yol=[]; let x=katBul(id); while(x){ yol.unshift(x.k.id); x = x.ust?katBul(x.ust.id):null; } return yol; }
function katSecenekler(sec,sadeceYaprakDegil=false,haric=null){
  return katHepsi().filter(x=>!haric||(!katIdYolu(x.k.id).includes(haric))).filter(x=>!sadeceYaprakDegil||x.derin<2)
    .map(x=>`<option value="${x.k.id}" ${x.k.id===sec?"selected":""}>${"— ".repeat(x.derin)}${esc(x.k.ad)}</option>`).join("");
}
const urunBul = id => S.urunler.find(u=>u.id===id);
const cariBul = id => S.cariler.find(c=>c.id===id);
const stokDurum = u => u.stok<=0?"Tükendi":(u.stok<=u.kritik?"Kritik":"Stokta");
const stokStil = {"Stokta":"ok","Kritik":"wait","Tükendi":"warm"};
const urunIco = u => { const x = u.kat[0]?katBul(u.kat[u.kat.length-1]):null; return x?x.k.ico:"box"; };
const urunImg = u => u.gorsel.length ? `<img src="${u.gorsel[0]}" alt="">` : ico(urunIco(u));
/* site ile aynı: fiyatlar KDV dahil · totals {subtotal, shipping, discount, total} */
function sipToplam(s){
  const ara = r2(s.kalemler.reduce((a,k)=>a+k.adet*k.fiyat,0));
  const isk = r2(Math.min(ara, s.kupon?Number(s.kupon.tutar)||0:0));
  const kargo = s.kargoBedeli!==undefined ? s.kargoBedeli : kargoKural(s.teslimat||"Standart kargo", ara);
  const puan = r2(Math.min(ara-isk, s.puanKullan||0));
  const oran = ara?(ara-isk-puan)/ara:0;
  const kdv = r2(s.kalemler.reduce((a,k)=>a+k.adet*k.fiyat*oran*(k.kdv||0)/(100+(k.kdv||0)),0));
  return {ara,isk,puan,kargo,kdv,genel:r2(ara-isk-puan+kargo),koli:s.kalemler.reduce((a,k)=>a+k.adet,0)};
}
const kalemBirim = k => k.birim==="Adet"?"Adet":`${k.birim} (${k.birimAdet||"?"} Adet)`;

/* ---------- denetim kaydı ---------- */
let AKTIF_ROL = "Yönetici";
const AKTIF_KUL = {"Yönetici":"Mehmet Azem","Satış / Teklif Sorumlusu":"Zeynep Satış","Depo / Operasyon":"Emre Depo","Muhasebe / Cari":"Fatma Muhasebe","Bayi / Müşteri Temsilcisi":"Okan Temsilci"};
function log(islem,modul,detay,seviye="bilgi",onceki=null,sonraki=null){ S.audit.unshift({t:nowIso(),kullanici:AKTIF_KUL[AKTIF_ROL]||"Prototip kullanıcı",ip:"88.241.12.40",islem,modul,detay,seviye,req:"req_"+Math.random().toString(16).slice(2,10),onceki,sonraki}); }
S.audit.forEach(a=>{ if(!a.req) a.req="req_"+Math.random().toString(16).slice(2,10); });
/* menüde olmayan alt ekranlar, bağlı oldukları modülün yetkisini kullanır */
const SAYFA_YETKI = {"izin-gruplari":"roller","guvenlik":"roller","oturumlar":"kontrol-paneli"};
const yetki = m => (S.yetki[AKTIF_ROL]||{})[SAYFA_YETKI[m]||m]||0;
const duzenleyebilir = m => yetki(m)>=2;

/* ---------- toast ---------- */
function toast(msg,i="circle-check"){
  const t=document.createElement("div"); t.className="sa-toast"; t.innerHTML=`${ico(i)}<span>${esc(msg)}</span>`;
  $("#toastWrap").appendChild(t); requestAnimationFrame(()=>t.classList.add("show"));
  setTimeout(()=>{t.classList.remove("show");setTimeout(()=>t.remove(),300);},2800);
}

/* ---------- onay penceresi ---------- */
function onayla({baslik,metin,ok="Onayla",tehlike=true,ikon="triangle-exclamation",govde=""}){
  return new Promise(res=>{
    const ov=$("#saModalOv"), m=$("#saModal");
    m.className="sa-modal"+(govde?" genis":""); m.onclick=null; m.oninput=null;
    m.innerHTML=`<h3><span class="m-ico ${tehlike?"":"info"}">${ico(ikon)}</span>${esc(baslik)}</h3><p>${metin}</p>${govde}
      <div class="sa-modal-acts"><button class="btn btn-ghost btn-sm" data-m="0">Vazgeç</button><button class="btn ${tehlike?"btn-danger":"btn-acc"} btn-sm" data-m="1">${esc(ok)}</button></div>`;
    ov.classList.add("open");
    const kapat = v => { ov.classList.remove("open"); ov.onclick=null; document.removeEventListener("keydown",esk); res(v); };
    const esk = e => { if(e.key==="Escape") kapat(false); };
    document.addEventListener("keydown",esk);
    ov.onclick = e => { const b=e.target.closest("[data-m]"); if(b) kapat(b.dataset.m==="1" ? (govde?m:true) : false); else if(e.target===ov) kapat(false); };
    setTimeout(()=>{ const f=m.querySelector("input,select,textarea")||m.querySelector('[data-m="1"]'); f&&f.focus(); },30);
  });
}

/* ---------- çekmece ---------- */
let cekKapanis = null;
function cekmece({baslik,alt="",govde,alt_cubuk="",genis=false,p0=false,acilis}){
  const eski=$("#kbCekmece"); const c=eski.cloneNode(false); eski.replaceWith(c);
  c.className="kb-cekmece"+(genis?" genis":"");
  c.innerHTML=`<div class="kb-kap-bas"><div><h2 id="kbCekBaslik">${baslik}</h2>${alt?`<div class="kb-alt">${alt}</div>`:""}</div><button class="kb-kapat" data-kapat aria-label="Kapat">${ico("xmark")}</button></div>
    <div class="kb-kap-govde ${p0?"p0":""}">${govde}</div>${alt_cubuk?`<div class="kb-kap-alt-cubuk">${alt_cubuk}</div>`:""}`;
  requestAnimationFrame(()=>{ c.classList.add("open"); $("#kbPerde").classList.add("open"); });
  c.querySelectorAll("[data-kapat]").forEach(b=>b.addEventListener("click",cekKapat));
  sekmeBagla(c);
  acilis && acilis(c);
  tabloEtiketle(c); new MutationObserver(()=>tabloEtiketle(c)).observe(c,{childList:true,subtree:true});
  setTimeout(()=>{ const f=c.querySelector(".kb-kap-govde input:not([type=checkbox]):not([type=file]),.kb-kap-govde select,.kb-kap-govde textarea"); f&&f.focus({preventScroll:true}); },280);
  return c;
}
/* tablo hücrelerine sütun başlığını etiket olarak yaz (kart düzeni için) */
function tabloEtiketle(kok){ kok.querySelectorAll("table.kalem-tbl, table.ptable").forEach(t=>{ const b=[...t.querySelectorAll("thead th")].map(th=>th.textContent.trim()); if(!b.length) return; t.querySelectorAll("tbody tr").forEach(tr=>[...tr.children].forEach((td,i)=>{ if(!td.hasAttribute("data-l")&&td.colSpan===1) td.setAttribute("data-l",b[i]||""); })); }); }
function cekKapat(){ $("#kbCekmece").classList.remove("open"); $("#kbPerde").classList.remove("open"); cekKapanis&&cekKapanis(); cekKapanis=null; }
$("#kbPerde").addEventListener("click",cekKapat);
document.addEventListener("keydown",e=>{ if(e.key==="Escape" && $("#kbCekmece").classList.contains("open") && !$("#saModalOv").classList.contains("open")) cekKapat(); });

/* sekmeler (form + sayfa) */
function sekmeBagla(kok){
  kok.querySelectorAll("[data-sekmeler]").forEach(grp=>{
    grp.addEventListener("click",e=>{
      const b=e.target.closest(".sa-form-tab"); if(!b) return;
      grp.querySelectorAll(".sa-form-tab").forEach(x=>{x.classList.toggle("is-on",x===b);x.setAttribute("aria-selected",x===b);});
      const hedef=grp.dataset.sekmeler;
      kok.querySelectorAll(`[data-pane="${hedef}"]`).forEach(p=>p.classList.toggle("is-on",p.dataset.ad===b.dataset.ad));
    });
  });
}
const sekmeHtml = (grp,liste,aktif) => `<div class="sa-form-tabs" data-sekmeler="${grp}" role="tablist">${liste.map(([ad,et,i])=>`<button type="button" class="sa-form-tab ${ad===aktif?"is-on":""}" data-ad="${ad}" role="tab">${i?ico(i):""}${esc(et)}</button>`).join("")}</div>`;
const pane = (grp,ad,aktif,ic) => `<div class="tab-pane ${ad===aktif?"is-on":""}" data-pane="${grp}" data-ad="${ad}">${ic}</div>`;

/* form değerleri */
function formVeri(kok){
  const o={}; kok.querySelectorAll("[name]").forEach(el=>{
    if(el.type==="checkbox") o[el.name]=el.checked; else if(el.type==="radio"){ if(el.checked) o[el.name]=el.value; }
    else if(el.type==="number") o[el.name]=el.value===""?null:Number(el.value); else o[el.name]=el.value.trim();
  }); return o;
}
function zorunluKontrol(kok){
  let ok=true;
  kok.querySelectorAll("[data-zorunlu]").forEach(el=>{
    const r=el.closest(".frow"); const bos=!String(el.value).trim();
    r&&r.classList.toggle("has-error",bos); if(bos) ok=false;
  });
  if(!ok){
    const ilk=kok.querySelector(".frow.has-error"); const p=ilk&&ilk.closest(".tab-pane");
    if(p&&!p.classList.contains("is-on")){ const t=kok.querySelector(`[data-sekmeler="${p.dataset.pane}"] [data-ad="${p.dataset.ad}"]`); t&&t.click(); }
    kok.querySelectorAll(".sa-form-tab").forEach(t=>{ const pp=kok.querySelector(`.tab-pane[data-ad="${t.dataset.ad}"]`); t.classList.toggle("has-error",!!(pp&&pp.querySelector(".frow.has-error"))); });
    toast("Zorunlu alanları doldurun","circle-exclamation");
  }
  return ok;
}
const frow = (et,ic,{z=false,ipucu="",hata="Bu alan zorunludur"}={}) => `<div class="frow"><label>${esc(et)}${z?' <span class="zorunlu">*</span>':""}</label>${ic}${ipucu?`<span class="fhint">${ipucu}</span>`:""}${z?`<span class="ferr">${hata}</span>`:""}</div>`;
const inp = (name,val="",{tip="text",z=false,ph="",ek="",ro=false}={}) => `<input class="finput" type="${tip}" name="${name}" value="${esc(val??"")}" ${z?"data-zorunlu":""} ${ph?`placeholder="${esc(ph)}"`:""} ${ro?"readonly":""} ${ek}>`;
const sel = (name,opts,val,ek="") => `<select class="finput" name="${name}" ${ek}>${opts.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(val)?"selected":""}>${esc(t)}</option>`;}).join("")}</select>`;
const txt = (name,val="",rows=4,ph="") => `<textarea class="ftext" name="${name}" rows="${rows}" ${ph?`placeholder="${esc(ph)}"`:""}>${esc(val)}</textarea>`;
const tglRow = (name,on,baslik,aciklama="") => `<div class="toggle-row"><div><b>${esc(baslik)}</b>${aciklama?`<small>${esc(aciklama)}</small>`:""}</div>${tgl(name,on)}</div>`;

/* ---------- CSV ---------- */
function csvIndir(ad,basliklar,satirlar){
  const q = v => { const s=String(v??""); return /[;"\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s; };
  const icerik = "﻿"+[basliklar,...satirlar].map(r=>r.map(q).join(";")).join("\r\n");
  const a=document.createElement("a"); a.href=URL.createObjectURL(new Blob([icerik],{type:"text/csv;charset=utf-8"}));
  a.download=ad+"-"+new Date().toISOString().slice(0,10)+".csv"; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
  toast(ad+".csv indirildi","file-csv"); log("Dışa aktarma","raporlar",ad+".csv · "+satirlar.length+" satır");
}
function csvOku(metin){
  const satir = metin.replace(/^﻿/,"").split(/\r?\n/).filter(Boolean);
  const ayr = satir[0].includes(";")?";":",";
  const parca = s => { const out=[]; let c="",q=false; for(let i=0;i<s.length;i++){ const ch=s[i]; if(q){ if(ch==='"'&&s[i+1]==='"'){c+='"';i++;} else if(ch==='"') q=false; else c+=ch; } else if(ch==='"') q=true; else if(ch===ayr){out.push(c);c="";} else c+=ch; } out.push(c); return out; };
  const bas = parca(satir[0]).map(x=>x.trim().toLocaleLowerCase("tr"));
  return satir.slice(1).map(s=>{ const p=parca(s); const o={}; bas.forEach((b,i)=>o[b]=(p[i]||"").trim()); return o; });
}

/* ---------- sayfalama ---------- */
function sayfala(liste,sayfa,boy=12){
  const top=liste.length, ss=Math.max(1,Math.ceil(top/boy)); sayfa=Math.min(Math.max(1,sayfa),ss);
  return {dilim:liste.slice((sayfa-1)*boy,sayfa*boy),sayfa,ss,top,bas:top?(sayfa-1)*boy+1:0,son:Math.min(sayfa*boy,top)};
}
function pagerHtml(p){
  if(p.top===0) return "";
  const btn=[]; const ekle=i=>btn.push(`<button class="pg-btn ${i===p.sayfa?"is-on":""}" data-sayfa="${i}">${i}</button>`);
  for(let i=1;i<=p.ss;i++){ if(i===1||i===p.ss||Math.abs(i-p.sayfa)<=1) ekle(i); else if(btn[btn.length-1]!=="…"){ btn.push("…"); } }
  return `<div class="pager"><span class="pager-info">${sayi(p.top)} sonuçtan ${p.bas}–${p.son} · ${p.ss} sayfa</span>${p.ss>1?`<div class="pager-btns"><button class="pg-btn" data-sayfa="${p.sayfa-1}" ${p.sayfa<=1?"disabled":""} aria-label="Önceki">${ico("chevron-left")}</button>${btn.map(b=>b==="…"?'<span class="pg-btn" style="border:0">…</span>':b).join("")}<button class="pg-btn" data-sayfa="${p.sayfa+1}" ${p.sayfa>=p.ss?"disabled":""} aria-label="Sonraki">${ico("chevron-right")}</button></div>`:""}</div>`;
}
const bosHtml = (m="Kayıt bulunamadı",i="inbox") => `<div class="bos">${ico(i)}${esc(m)}</div>`;
const chipHtml = (liste,aktif,attr="data-chip") => `<div class="chips">${liste.map(([v,t,n])=>`<button class="chip ${v===aktif?"is-on":""}" ${attr}="${esc(v)}">${esc(t)}${n!==undefined?`<span class="ch-cnt">${n}</span>`:""}</button>`).join("")}</div>`;
const pageHead = (baslik,alt,aksiyon="") => `<div class="pnl-page-head"><div><h1>${baslik}</h1><div class="ph-sub">${alt}</div></div>${aksiyon?`<div class="ph-actions">${aksiyon}</div>`:""}</div>`;
const kpi = (ikon,num,lbl,delta="",cls="",hedef="") => `<${hedef?`button data-git="${hedef}"`:"div"} class="kpi-card ${cls}"><span class="kpi-ico">${ico(ikon)}</span><div class="kpi-txt"><div class="kpi-num">${num}</div><div class="kpi-lbl">${lbl}</div>${delta?`<div class="kpi-delta ${delta.startsWith("+")?"up":(delta.startsWith("−")?"down":"")}">${delta}</div>`:""}</div></${hedef?"button":"div"}>`;
const yetkisizHtml = () => `<div class="pnl-card"><div class="bos">${ico("lock")}Bu modül için <b>${esc(AKTIF_ROL)}</b> rolünün yetkisi yok.<br><small>Roller ve Yetki ekranından değiştirilebilir.</small></div></div>`;

/* ---------- medya seçici (ürün/vitrin) ---------- */
function dosyaOku(files){ return Promise.all([...files].filter(f=>f.type.startsWith("image/")).map(f=>new Promise(r=>{ const fr=new FileReader(); fr.onload=()=>r({id:uid("md"),ad:f.name,boyut:f.size,tur:f.type,src:fr.result,tarih:nowIso(),kullanim:[]}); fr.readAsDataURL(f); }))); }
function yukleAlani(id,cok=true){ return `<label class="yukle-alan" id="${id}">${ico("cloud-arrow-up")}<b>Görsel yükle</b> veya sürükleyip bırakın<br><small>PNG, JPG, WEBP · önerilen 1200×1200</small><input type="file" accept="image/*" ${cok?"multiple":""}></label>`; }
function yukleBagla(alan,cb){
  if(!alan) return; const inp=alan.querySelector("input");
  inp.addEventListener("change",async()=>{ const l=await dosyaOku(inp.files); inp.value=""; cb(l); });
  ["dragenter","dragover"].forEach(ev=>alan.addEventListener(ev,e=>{e.preventDefault();alan.classList.add("uzerinde");}));
  ["dragleave","drop"].forEach(ev=>alan.addEventListener(ev,e=>{e.preventDefault();alan.classList.remove("uzerinde");}));
  alan.addEventListener("drop",async e=>{ const l=await dosyaOku(e.dataTransfer.files); cb(l); });
}
function medyaSec(tekli=true){
  return new Promise(res=>{
    if(!S.medya.length){ toast("Medya havuzu boş · önce görsel yükleyin","image"); res(null); return; }
    const sec=new Set();
    onayla({baslik:"Medya havuzundan seç",metin:tekli?"Bir görsel seçin.":"Bir veya daha fazla görsel seçin.",ok:"Seç",tehlike:false,ikon:"images",
      govde:`<div class="medya-grid" style="grid-template-columns:repeat(auto-fill,minmax(92px,1fr));max-height:320px;overflow:auto;margin-bottom:16px">${S.medya.map(m=>`<button type="button" class="medya-k" data-ms="${m.id}"><div class="mk-img"><img src="${m.src}" alt=""></div></button>`).join("")}</div>`}).then(m=>{
        if(!m){res(null);return;} res(S.medya.filter(x=>sec.has(x.id)));
      });
    $("#saModal").onclick = (e=>{ const b=e.target.closest("[data-ms]"); if(!b) return; if(tekli){ sec.clear(); $$("[data-ms]",$("#saModal")).forEach(x=>x.classList.remove("is-secili")); } if(sec.has(b.dataset.ms)){sec.delete(b.dataset.ms);b.classList.remove("is-secili");} else {sec.add(b.dataset.ms);b.classList.add("is-secili");} });
  });
}

/* ---------- Dada çekirdek yardımcıları ---------- */
const kbBant = (tip,html,eylem="") => `<div class="kb-bant ${tip}">${ico(tip==="uyari"?"triangle-exclamation":(tip==="tehlike"?"circle-exclamation":(tip==="tamam"?"circle-check":"circle-info")))}<span>${html}</span>${eylem?`<span class="kb-bant-eylem">${eylem}</span>`:""}</div>`;
const iaBtn = (i,etk,attr="",cls="") => `<button type="button" class="ia-btn ${cls}" aria-label="${esc(etk)}" title="${esc(etk)}" ${attr}>${ico(i)}</button>`;
const secim = (id,etk,ops,val) => `<div class="kb-secim etiketli ${val&&val!=="Tümü"&&val!==""?"is-dolu":""}" style="--etk-w:${Math.round(etk.length*7.4)+22}px"><label for="${id}">${esc(etk)}:</label><select id="${id}">${ops.map(o=>{const [v,t]=Array.isArray(o)?o:[o,o];return `<option value="${esc(v)}" ${String(v)===String(val)?"selected":""}>${esc(t)}</option>`;}).join("")}</select></div>`;
const kaydetCubugu = (kim,ne) => `<div class="kb-kaydet" id="kbKaydet"><span class="kk-durum">${ico("circle-check")}<span id="kkMetin">Kaydedildi · ${tarih(ne)} · ${esc(kim)}</span></span><span class="kk-sag"><button type="button" class="btn btn-ghost btn-sm" data-vazgec disabled>Vazgeç</button><button type="button" class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button></span></div>`;
function kirliBagla(form){ const k=$("#kbKaydet"); if(!k) return; form.addEventListener("input",()=>{ k.classList.add("is-kirli"); $("#kkMetin").textContent="Kaydedilmemiş değişiklik var"; k.querySelector("[data-vazgec]").disabled=false; }); form.addEventListener("change",()=>form.dispatchEvent(new Event("input"))); }
/* "⋯ Diğer işlemler" menüsü */
function digerAc(btn,gruplar){
  $$(".kb-diger-menu").forEach(x=>x.remove()); $$(".pnl-menu.open").forEach(x=>x.classList.remove("open"));
  const m=document.createElement("div"); m.className="pnl-menu kb-diger-menu open"; m.setAttribute("role","menu");
  const fn=[]; m.innerHTML=gruplar.filter(g=>g[1].length).map(([baslik,ogeler])=>`<div class="mg">${esc(baslik)}</div>`+ogeler.map(([et,i,f,cls,dis])=>{ fn.push(f); return `<button class="mi ${cls||""}" role="menuitem" data-mi="${fn.length-1}" ${dis?"disabled":""}>${ico(i)} ${esc(et)}</button>`; }).join("")).join("");
  document.body.appendChild(m); btn.setAttribute("aria-expanded","true");
  const r=btn.getBoundingClientRect(), mw=m.offsetWidth, mh=m.offsetHeight;
  m.style.left=Math.max(8,Math.min(innerWidth-mw-8,r.right-mw))+"px"; m.style.top=(r.bottom+mh+8>innerHeight?Math.max(8,r.top-mh-6):r.bottom+6)+"px";
  const kapat=()=>{ m.remove(); btn.setAttribute("aria-expanded","false"); document.removeEventListener("click",dis,true); window.removeEventListener("scroll",kapat,true); };
  const dis=e=>{ if(!m.contains(e.target)&&e.target.closest("[aria-expanded]")!==btn) kapat(); };
  setTimeout(()=>{ document.addEventListener("click",dis,true); window.addEventListener("scroll",kapat,true); },0);
  m.addEventListener("click",e=>{ const b=e.target.closest("[data-mi]"); if(!b||b.disabled) return; kapat(); fn[+b.dataset.mi](); });
}
const sayacAlan = (name,val,max,ph="") => `<div class="sayac-alan"><input class="finput" name="${name}" value="${esc(val||"")}" maxlength="${max}" placeholder="${esc(ph)}" data-sayac="${max}"><span class="sayac">${(val||"").length}/${max}</span></div>`;
const sayacMetin = (name,val,max,rows=3) => `<div class="sayac-alan"><textarea class="ftext" name="${name}" maxlength="${max}" rows="${rows}" data-sayac="${max}">${esc(val||"")}</textarea><span class="sayac">${(val||"").length}/${max}</span></div>`;
document.addEventListener("input",e=>{ const t=e.target; if(t.dataset&&t.dataset.sayac){ const s=t.parentElement.querySelector(".sayac"); if(s) s.textContent=t.value.length+"/"+t.dataset.sayac; } });
