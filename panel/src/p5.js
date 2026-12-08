/* =========================================================
   KABUK · menü, yönlendirme, arama, bildirim, rol
   ========================================================= */
const P = {};   /* sayfa kayıt defteri */
const MENU = [
  ["Satış Merkezi",[["kontrol-paneli","Kontrol Paneli","gauge-high"]]],
  ["Katalog",[["kategoriler","Kategoriler","sitemap"],["urunler","Ürünler","boxes-stacked"],["markalar","Markalar","copyright"],["urun-aktarim","Excel ile Aktarım","file-excel"],["stok","Stok ve Envanter","warehouse"],["medya","Medya Havuzu","images"]]],
  ["Sipariş ve Sevkiyat",[["siparisler","Siparişler","cart-shopping"],["teklifler","Teklif Talepleri","file-signature"],["sevkiyat","Sevkiyat ve Kargo","truck-fast"],["iade-talepleri","İade ve Değişim","rotate-left"],["kargo-operasyon","Kargo Operasyonu","truck-ramp-box"]]],
  ["Üyeler",[["cariler","Üyeler / Cari","users"],["ticari-alan","Ticari Müşteri Alanı","building-user"],["musteri-gruplari","Müşteri Grupları","layer-group"]]],
  ["Bayi Platformu",[["fiyat-yonetimi","Fiyat ve ÖSF","tags"],["insertler","Insert Yönetimi","newspaper"]]],
  ["Vitrin ve Pazarlama",[["vitrin","Vitrin ve Banner","panorama"],["kampanyalar","Kampanya ve Kupon","ticket"],["sepet-firsatlari","Sepet Fırsatları","bolt"],["hediye-promosyon","Hediye Promosyonları","gift"],["puan","Puan Sistemi","coins"],["bulten","E-Bülten","envelope-open-text"]]],
  ["İletişim",[["gelen-kutusu","Gelen Kutusu","inbox"]]],
  ["Sistem",[["kullanicilar","Kullanıcılar","users-gear"],["roller","Roller ve Yetki","user-shield"],["ayarlar","Site Ayarları","sliders"],["entegrasyonlar","Entegrasyonlar","plug"],["yasal-metinler","Yasal Metinler","file-contract"],["sayfalar","Sayfalar","file-lines"],["raporlar","Sistem Raporu","chart-pie"],["site-istatistikleri","Site İstatistikleri","chart-line"],["denetim","Denetim İzi","clipboard-list"],["sistem-sagligi","Sistem Sağlığı","heart-pulse"],["site-esleme","Site Veri Eşlemesi","right-left"]]]
];
const sayac = {
  "siparisler":()=>S.siparisler.filter(s=>s.durum==="Aktarım bekliyor").length,
  "teklifler":()=>S.teklifler.filter(t=>t.durum==="Yeni").length,
  "cariler":()=>S.cariler.filter(c=>c.durum==="Onay Bekliyor").length,
  "kargo-operasyon":()=>S.siparisler.filter(s=>s.durum==="Sorunlu / İade"&&!(s.kargo&&s.kargo.depo)).length,
  "iade-talepleri":()=>(S.iadeler||[]).filter(r=>r.st===0).length,
  "stok":()=>S.urunler.filter(u=>u.aktif&&u.stok<=u.kritik).length,
  "gelen-kutusu":()=>S.mesajlar.filter(m=>m.durum==="Yeni").length,
  "insertler":()=>(S.insertler||[]).filter(I=>I.taslak).length
};
let AKTIF_SAYFA = "kontrol-paneli";
/* menü grupları katlanır (Dada .sa-msec) · aktif sayfanın grubu açık kalır */
let KAPALI_GRUP = new Set(); try{ KAPALI_GRUP=new Set(JSON.parse(localStorage.getItem("azem-menu-kapali")||"[]")); }catch(_){}
const ALT_SAYFA = {"izin-gruplari":"roller","guvenlik":"roller","oturumlar":"kullanicilar"};
function menuCiz(){
  const aktifId = ALT_SAYFA[AKTIF_SAYFA]||AKTIF_SAYFA;
  $("#saNav").innerHTML = MENU.map(([g,ls])=>{
    const gor = ls.filter(([id])=>yetki(id)>0); if(!gor.length) return "";
    const aktif = gor.some(([id])=>id===aktifId), kapali = !aktif && KAPALI_GRUP.has(g);
    return `<div class="sa-mgrp ${aktif?"is-aktif":""} ${kapali?"is-kapali":""}"><button type="button" class="sa-msec" data-grup="${esc(g)}" aria-expanded="${!kapali}"><span>${esc(g)}</span><i class="fa-solid fa-chevron-down"></i></button><div class="sa-mgrp-list">${gor.map(([id,ad,i])=>{ const n=sayac[id]?sayac[id]():0;
      return `<a class="sa-mlink ${id===aktifId?"is-active":""}" href="#/${id}" ${id===aktifId?'aria-current="page"':""} title="${esc(ad)}">${ico(i)}<span>${esc(ad)}</span>${n?`<span class="pl-cnt">${n}</span>`:""}</a>`;}).join("")}</div></div>`;
  }).join("");
}
function menuAc(ac){ $("#saMenu").classList.toggle("open",ac); $("#pnlOverlay").classList.toggle("open",ac); }
$("#pnlBurger").addEventListener("click",()=>menuAc(true));
$("#pnlOverlay").addEventListener("click",()=>menuAc(false));
$("#saNav").addEventListener("click",e=>{ if(e.target.closest(".sa-mlink")) menuAc(false);
  const g=e.target.closest("[data-grup]"); if(g&&!g.parentElement.classList.contains("is-aktif")){ const ad=g.dataset.grup; KAPALI_GRUP.has(ad)?KAPALI_GRUP.delete(ad):KAPALI_GRUP.add(ad); try{ localStorage.setItem("azem-menu-kapali",JSON.stringify([...KAPALI_GRUP])); }catch(_){} menuCiz(); } });
/* menü daraltma (ikon şeridi 76px) */
try{ if(localStorage.getItem("azem-menu-dar")==="1") document.documentElement.classList.add("kb-dar"); }catch(_){}
$("#saDivider").addEventListener("click",()=>{ const d=document.documentElement.classList.toggle("kb-dar"); $("#saDivider").setAttribute("aria-label",d?"Menüyü genişlet":"Menüyü daralt"); try{ localStorage.setItem("azem-menu-dar",d?"1":"0"); }catch(_){} });

function git(id){ location.hash = "#/"+id; }
function yonlendir(){
  const id = (location.hash.replace(/^#\//,"")||"kontrol-paneli").split("?")[0];
  AKTIF_SAYFA = P[id]?id:"kontrol-paneli";
  if(yetki(AKTIF_SAYFA)===0){ const ilk=MODULLER.find(([m])=>yetki(m)>0); if(ilk && ilk[0]!==AKTIF_SAYFA){ AKTIF_SAYFA=ilk[0]; history.replaceState(null,"","#/"+ilk[0]); } }
  const m = $("#pnlMain");
  const ad = (MENU.flatMap(g=>g[1]).find(x=>x[0]===AKTIF_SAYFA)||[,"Panel"])[1];
  document.title = ad+" · Azem Toptan Yönetim Paneli";
  menuCiz();
  if(yetki(AKTIF_SAYFA)===0){ m.innerHTML = pageHead(ad,"Erişim yok")+yetkisizHtml(); return; }
  m.onclick=null; m.onchange=null; P[AKTIF_SAYFA](m); filtreBirlestir(m);
  m.scrollTop=0; window.scrollTo(0,0);
}
window.addEventListener("hashchange",()=>{ cekKapat(); yonlendir(); });
/* KURAL: masaüstünde çip satırı ile arama/süzgeç satırı tek satır olur; arama sağda ve dar. Dar kartta alt satıra kayar */
function filtreBirlestir(kok){ kok.querySelectorAll(".filter-bar,.chip-bar").forEach(a=>{ const b=a.nextElementSibling;
  if(!a.isConnected||!b||!b.classList.contains("filter-bar")||!a.querySelector(".chips")||a.querySelector(".fb-search")||!b.querySelector(".fb-search")) return;
  const sag=document.createElement("div"); sag.className="fb-sag"; while(b.firstChild) sag.appendChild(b.firstChild);
  /* seçim kutuları sağda tek "Süzgeç" düğmesinin açılır panelinde toplanır */
  const secler=[...sag.children].filter(x=>x.matches("select,.fsel,.kb-secim")||x.querySelector&&x.querySelector(":scope>select"));
  if(secler.length&&!sag.querySelector("[data-filtre]")){ const aktifSay=secler.filter(x=>{ const se=x.matches("select")?x:x.querySelector("select"); return se&&se.selectedIndex>0; }).length;
    const kap=document.createElement("div"); kap.className="fb-sec"; kap.innerHTML=`<button type="button" class="chip ${aktifSay?"is-on":""}" data-fbsec aria-expanded="false">${ico("sliders")} Süzgeç${aktifSay?`<span class="ch-cnt">${aktifSay}</span>`:""}</button><div class="fb-pop" role="dialog" aria-label="Süzgeç"></div>`;
    const pop=kap.querySelector(".fb-pop"); secler.forEach(x=>pop.appendChild(x)); sag.appendChild(kap);
    if(FB_ACIK===AKTIF_SAYFA){ kap.classList.add("is-acik"); kap.firstChild.setAttribute("aria-expanded","true"); } }
  a.classList.remove("chip-bar"); a.classList.add("filter-bar","fb-birlesik"); a.appendChild(sag); b.remove(); });
  kok.querySelectorAll(".filter-bar").forEach(a=>{ const sr=a.querySelector(":scope>.fb-search"); if(a.querySelector(":scope>.chips")&&sr){ a.classList.add("fb-birlesik"); const sag=document.createElement("div"); sag.className="fb-sag"; [...a.children].filter(x=>x!==a.querySelector(":scope>.chips")).forEach(x=>sag.appendChild(x)); a.appendChild(sag); } }); filtreOlc(kok); }
/* çipler sığmıyorsa (çok süzgeçli ekranlar) sağ grup kendi satırına, sağa yaslı iner */
function filtreOlc(kok=document){ kok.querySelectorAll(".fb-birlesik").forEach(a=>{ a.classList.remove("fb-sar"); const c=a.querySelector(":scope>.chips"); if(c&&c.clientWidth<c.scrollWidth*0.7) a.classList.add("fb-sar"); else if(c) c.classList.toggle("kayar",c.scrollWidth>c.clientWidth+2); }); }
let FB_ACIK="";
document.addEventListener("click",e=>{ const b=e.target.closest("[data-fbsec]"); const kap=document.querySelector(".fb-sec.is-acik");
  if(b){ const k=b.parentElement, ac=!k.classList.contains("is-acik"); if(kap&&kap!==k) kap.classList.remove("is-acik"); k.classList.toggle("is-acik",ac); b.setAttribute("aria-expanded",ac); FB_ACIK=ac?AKTIF_SAYFA:""; return; }
  if(kap&&!e.target.closest(".fb-pop")){ kap.classList.remove("is-acik"); FB_ACIK=""; } });
document.addEventListener("keydown",e=>{ if(e.key==="Escape"){ const k=document.querySelector(".fb-sec.is-acik"); if(k){ k.classList.remove("is-acik"); FB_ACIK=""; } } });
let _fo; window.addEventListener("resize",()=>{ clearTimeout(_fo); _fo=setTimeout(()=>filtreOlc(),120); });
function yenile(){ const y=window.scrollY; const m=$("#pnlMain"); m.onclick=null; m.onchange=null; P[AKTIF_SAYFA](m); filtreBirlestir(m); menuCiz(); bildirimCiz(); window.scrollTo(0,y); }
document.addEventListener("click",e=>{ const g=e.target.closest("[data-git]"); if(g){ e.preventDefault(); const [s,q]=g.dataset.git.split("?"); if(q) SAYFA_ON[s]=q; if(s===AKTIF_SAYFA){ yenile(); } else git(s); } });
const SAYFA_ON = {}; /* sayfaya filtre ön-ayarı: data-git="urunler?Kritik" */

/* açılır menüler */
function ddBagla(btn,menu){
  $(btn).addEventListener("click",e=>{ e.stopPropagation(); const ac=!$(menu).classList.contains("open"); $$(".pnl-menu.open").forEach(x=>x.classList.remove("open")); $$("[aria-haspopup][aria-expanded=true]").forEach(x=>x.setAttribute("aria-expanded","false")); $(menu).classList.toggle("open",ac); $(btn).setAttribute("aria-expanded",ac); });
}
ddBagla("#rolBtn","#rolMenu"); ddBagla("#bellBtn","#bellMenu"); ddBagla("#meBtn","#meMenu");
document.addEventListener("click",e=>{ if(!e.target.closest(".pnl-menu")){ $$(".pnl-dd .pnl-menu.open").forEach(x=>x.classList.remove("open")); $$(".pnl-dd [aria-expanded=true]").forEach(x=>x.setAttribute("aria-expanded","false")); } if(!e.target.closest(".pnl-search")) $("#gSres").classList.remove("open"); });
document.addEventListener("click",e=>{ const p=e.target.closest("[data-profil]"); if(p){ $("#meMenu").classList.remove("open"); profilForm(); } });
document.addEventListener("click",e=>{ if(e.target.closest("[data-cikis]")){ e.preventDefault(); $("#meMenu").classList.remove("open"); onayla({baslik:"Çıkış yapılsın mı?",metin:"Prototipte oturum kapatılmaz; gerçek sistemde giriş ekranına dönülür.",ok:"Çıkış",tehlike:false,ikon:"arrow-right-from-bracket"}).then(v=>v&&toast("Oturum kapatıldı (prototip)","arrow-right-from-bracket")); } });

function rolCiz(){
  $("#rolMenu").innerHTML = `<div style="padding:8px 10px;font-size:11px;color:var(--muted);text-transform:uppercase;letter-spacing:.08em;font-weight:700">Prototip rol değiştirici</div>`+ROLLER.map(r=>`<button class="mi ${r===AKTIF_ROL?"is-on":""}" data-rol="${esc(r)}">${ico(r===AKTIF_ROL?"circle-dot":"circle")} ${esc(r)}</button>`).join("");
  $("#rolAd").textContent = AKTIF_ROL; $("#meRol").textContent = AKTIF_ROL;
  const kul=AKTIF_KUL[AKTIF_ROL]||"Prototip Kullanıcı";
  $(".pnl-me .pnl-av").textContent = kul.split(" ").map(x=>x[0]).join("").slice(0,2);
  $(".pnl-me-t b").textContent = kul;
}
$("#rolMenu").addEventListener("click",e=>{ const b=e.target.closest("[data-rol]"); if(!b) return; AKTIF_ROL=b.dataset.rol; $("#rolMenu").classList.remove("open"); rolCiz(); toast("Rol: "+AKTIF_ROL,"user-shield"); yonlendir(); });

/* bildirim merkezi */
function bildirimUret(){
  const b=[];
  S.siparisler.filter(s=>s.durum==="Aktarım bekliyor").forEach(s=>b.push({id:"bs-"+s.no,ikon:"cart-shopping",cls:"info",metin:`Yeni sipariş <b>${s.no}</b> · ${esc(cariAd(cariBul(s.cariId)))} · ${tl(sipToplam(s).genel)}`,t:s.tarih,git:"siparisler",ac:s.no}));
  S.urunler.filter(u=>u.aktif&&u.stok<=u.kritik).slice(0,6).forEach(u=>b.push({id:"bk-"+u.id+"-"+(u.stok<=0?0:1),ikon:"triangle-exclamation",cls:u.stok<=0?"warm":"wait",metin:`${u.stok<=0?"Stok tükendi":"Kritik stok"}: <b>${esc(u.ad)}</b> (${u.stok} ${esc(u.birim.toLocaleLowerCase("tr"))})`,t:gunOnce(0,8),git:"stok"}));
  S.mesajlar.filter(m=>m.durum==="Yeni").forEach(m=>b.push({id:"bm-"+m.id,ikon:"inbox",cls:"brand",metin:`Yeni ${esc(m.tip.toLocaleLowerCase("tr"))} talebi · <b>${esc(m.firma||m.ad)}</b>`,t:m.tarih,git:"gelen-kutusu",ac:m.id}));
  S.cariler.filter(c=>c.durum==="Onay Bekliyor").forEach(c=>b.push({id:"bc-"+c.id,ikon:"user-clock",cls:"wait",metin:`Ticari üyelik onay bekliyor: <b>${esc(cariAd(c))}</b>`,t:c.kayit,git:"cariler",ac:c.id}));
  return b.sort((a,b)=>b.t.localeCompare(a.t));
}
const ICO_STIL = {info:"background:var(--info-tint);color:var(--info)",warm:"background:var(--danger-tint);color:var(--danger)",wait:"background:var(--warn-tint);color:var(--warn)",brand:"background:var(--marka-tint-2);color:var(--marka)"};
function bildirimCiz(){
  const b=bildirimUret(); const yeni=b.filter(x=>!S.bildirimOkundu.has(x.id)).length;
  $("#bellSay").textContent=yeni; $("#bellSay").style.display=yeni?"":"none";
  $("#bellMenu").innerHTML=`<div class="bl-head"><b>Bildirimler ${yeni?`<span class="pstat info" style="margin-left:6px">${yeni} yeni</span>`:""}</b><button data-hepsi>Tümünü okundu say</button></div>
    <div class="bl-list">${b.length?b.map(x=>`<button class="bl-item ${S.bildirimOkundu.has(x.id)?"":"is-yeni"}" data-bl="${x.id}"><span class="kb-bld-ico" style="${ICO_STIL[x.cls]}">${ico(x.ikon)}</span><span><p>${x.metin}</p><small>${once(x.t)}</small></span></button>`).join(""):bosHtml("Bildirim yok","bell-slash")}</div>
    <div class="bl-foot"><a class="pc-link" href="#/denetim">Tüm hareketleri gör</a></div>`;
  $("#bellMenu").onclick = e => {
    e.stopPropagation();
    if(e.target.closest("[data-hepsi]")){ b.forEach(x=>S.bildirimOkundu.add(x.id)); bildirimCiz(); return; }
    const it=e.target.closest("[data-bl]"); if(!it) return;
    const x=b.find(y=>y.id===it.dataset.bl); S.bildirimOkundu.add(x.id); $("#bellMenu").classList.remove("open"); bildirimCiz();
    if(x.ac) SAYFA_AC[x.git]=x.ac; if(AKTIF_SAYFA===x.git) yenile(); else git(x.git);
  };
}
const SAYFA_AC = {}; /* sayfa açılınca açılacak kayıt */

/* global arama */
let srSec=-1;
function aramaYap(q){
  const k=q.toLocaleLowerCase("tr"), r=[];
  if(k.length<2){ $("#gSres").classList.remove("open"); return; }
  S.urunler.filter(u=>(u.ad+" "+u.kod+" "+u.sku+" "+u.marka).toLocaleLowerCase("tr").includes(k)).slice(0,6).forEach(u=>r.push(["Ürünler","box",`${esc(u.ad)} <span class="mut mono">${u.kod}</span>`,"urunler",u.id]));
  S.siparisler.filter(s=>(s.no+" "+cariAd(cariBul(s.cariId))).toLocaleLowerCase("tr").includes(k)).slice(0,5).forEach(s=>r.push(["Siparişler","cart-shopping",`${s.no} · ${esc(cariAd(cariBul(s.cariId)))}`,"siparisler",s.no]));
  S.cariler.filter(c=>(cariAd(c)+" "+c.ad+" "+c.soyad+" "+c.vergiNo+" "+c.telefon+" "+c.email).toLocaleLowerCase("tr").includes(k)).slice(0,5).forEach(c=>r.push(["Üyeler","building-user",`${esc(cariAd(c))} <span class="mut">· ${esc(c.ad+" "+c.soyad)}</span>`,"cariler",c.id]));
  katHepsi().filter(x=>x.k.ad.toLocaleLowerCase("tr").includes(k)).slice(0,4).forEach(x=>r.push(["Kategoriler","sitemap",esc(x.k.ad),"kategoriler",x.k.id]));
  MENU.flatMap(g=>g[1]).filter(m=>m[1].toLocaleLowerCase("tr").includes(k)&&yetki(m[0])>0).forEach(m=>r.push(["Modüller",m[2],esc(m[1]),m[0],null]));
  let grp=""; srSec=-1;
  $("#gSres").innerHTML = r.length ? r.map((x,i)=>{ const h=(x[0]!==grp?`<div class="sr-grp">${x[0]}</div>`:""); grp=x[0]; return h+`<button data-sr="${i}" role="option">${ico(x[1])}<span>${x[2]}</span></button>`; }).join("") : `<div class="bos" style="padding:20px">Sonuç yok</div>`;
  $("#gSres").classList.add("open");
  $("#gSres").onclick = e => { const b=e.target.closest("[data-sr]"); if(!b) return; const x=r[+b.dataset.sr]; $("#gSres").classList.remove("open"); $("#gSearch").value=""; if(x[4]) SAYFA_AC[x[3]]=x[4]; if(AKTIF_SAYFA===x[3]) yenile(); else git(x[3]); };
}
$("#gSearch").addEventListener("input",e=>aramaYap(e.target.value.trim()));
$("#gSearch").addEventListener("keydown",e=>{
  const bt=$$("#gSres [data-sr]"); if(!bt.length) return;
  if(e.key==="ArrowDown"||e.key==="ArrowUp"){ e.preventDefault(); srSec=(srSec+(e.key==="ArrowDown"?1:-1)+bt.length)%bt.length; bt.forEach((b,i)=>b.classList.toggle("is-on",i===srSec)); bt[srSec].scrollIntoView({block:"nearest"}); }
  if(e.key==="Enter"){ e.preventDefault(); (bt[srSec]||bt[0]).click(); }
  if(e.key==="Escape"){ $("#gSres").classList.remove("open"); }
});
document.addEventListener("keydown",e=>{ if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){ e.preventDefault(); $("#gSearch").focus(); } });

/* =========================================================
   1 · KONTROL PANELİ
   ========================================================= */
let DASH_DONEM = 7;
function grafikCiz(veri,onceki,etiketler){
  const W=720,H=240,pl=54,pr=12,pt=14,pb=28, n=veri.length;
  const mx=Math.max(...veri,...onceki)*1.1, x=i=>pl+i*(W-pl-pr)/(n-1), y=v=>pt+(H-pt-pb)*(1-v/mx);
  const yol=a=>a.map((v,i)=>(i?"L":"M")+x(i).toFixed(1)+" "+y(v).toFixed(1)).join(" ");
  const grid=[0,.25,.5,.75,1].map(f=>{const v=mx*f;return `<line class="ax" x1="${pl}" x2="${W-pr}" y1="${y(v)}" y2="${y(v)}" ${f?'stroke-dasharray="2 4"':""}/><text x="${pl-8}" y="${y(v)+4}" text-anchor="end">${v>=1000?Math.round(v/1000)+"B":Math.round(v)}</text>`;}).join("");
  const xet=etiketler.map((t,i)=>(i%Math.ceil(n/7)===0||i===n-1)?`<text x="${x(i)}" y="${H-8}" text-anchor="${i===n-1?"end":(i===0?"start":"middle")}">${t}</text>`:"").join("");
  const hov=veri.map((v,i)=>`<rect class="hov" x="${x(i)-(W-pl-pr)/(n-1)/2}" y="${pt}" width="${(W-pl-pr)/(n-1)}" height="${H-pt-pb}" data-i="${i}"/>`).join("");
  return `<svg class="grafik" viewBox="0 0 ${W} ${H}" role="img" aria-label="Ciro grafiği"><defs><linearGradient id="grAlan" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#3662a2" stop-opacity=".22"/><stop offset="1" stop-color="#3662a2" stop-opacity="0"/></linearGradient></defs>
    ${grid}${xet}<path class="ln2" d="${yol(onceki)}"/><path class="ar" d="${yol(veri)} L${x(n-1)} ${y(0)} L${x(0)} ${y(0)} Z"/><path class="ln" d="${yol(veri)}"/>
    <circle class="pt" r="4" cx="${x(n-1)}" cy="${y(veri[n-1])}"/><g class="g-hover"></g>${hov}</svg>`;
}
P["kontrol-paneli"] = m => {
  const d=DASH_DONEM, son=S.satis30.slice(-d), onc=S.satisOnce30.slice(-d);
  const ciro=son.reduce((a,b)=>a+b,0), ciroO=onc.reduce((a,b)=>a+b,0), fark=Math.round((ciro-ciroO)/ciroO*100);
  const bekleyen=S.siparisler.filter(s=>s.durum==="Aktarım bekliyor");
  const onayCari=S.cariler.filter(c=>c.durum==="Onay Bekliyor").length + S.mesajlar.filter(x=>x.tip==="Bayilik"&&x.durum!=="Yanıtlandı").length;
  const kritik=S.urunler.filter(u=>u.aktif&&u.stok<=u.kritik);
  const donemSip=S.siparisler.filter(s=>s.durum!=="İptal"&&(BUGUN-new Date(s.tarih))/864e5<d);
  const ortSepet=donemSip.length?donemSip.reduce((a,s)=>a+sipToplam(s).genel,0)/donemSip.length:0;
  const ortKoli=donemSip.length?donemSip.reduce((a,s)=>a+sipToplam(s).koli,0)/donemSip.length:0;
  const sevk=S.siparisler.filter(s=>YOLDA.includes(s.durum)).length, haz=S.siparisler.filter(s=>s.durum==="Aktarım bekliyor"&&s.hazirlik==="Hazırlanıyor").length, sorun=S.siparisler.filter(s=>s.durum==="Sorunlu / İade").length;
  const etk=Array.from({length:30},(_,i)=>{const t=new Date(BUGUN);t.setDate(t.getDate()-29+i);return t.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit"});}).slice(-d);
  /* kategori bazlı satış (sipariş kalemlerinden) */
  const katSatis={}; S.siparisler.filter(s=>s.durum!=="İptal").forEach(s=>s.kalemler.forEach(k=>{const u=urunBul(k.urunId); const a=u&&u.kat[0]?katBul(u.kat[0]).k.ad:"Diğer"; katSatis[a]=(katSatis[a]||0)+k.adet*k.fiyat;}));
  const katL=Object.entries(katSatis).sort((a,b)=>b[1]-a[1]); const katMx=katL.length?katL[0][1]:1;
  const durSay=DURUMLAR.map(dr=>[dr,S.siparisler.filter(s=>s.durum===dr).length]);
  const enCok=[...S.urunler].sort((a,b)=>b.satis-a.satis).slice(0,5);
  m.innerHTML = pageHead("Kontrol Paneli",`${BUGUN.toLocaleDateString("tr-TR",{weekday:"long",day:"numeric",month:"long",year:"numeric"})} · Toptan satış özeti`,
    chipHtml([["1","Bugün"],["7","7 Gün"],["30","30 Gün"]],String(d),"data-donem")+`<button class="btn btn-ghost btn-sm" data-dash-csv>${ico("file-arrow-down")} Rapor indir</button>`)+
  `<div class="kpi-grid">
    ${kpi("turkish-lira-sign",tlK(ciro),d===1?"Bugünkü ciro":`Son ${d} gün ciro`,(fark>=0?"+%":"−%")+Math.abs(fark)+" önceki döneme göre","info","raporlar")}
    ${kpi("cart-shopping",bekleyen.length,"Aktarım bekleyen sipariş (depoda)",`${bekleyen.filter(s=>(BUGUN-new Date(s.tarih))/864e5<1).length} bugün · ${haz} hazırlanıyor`,"wait","siparisler?Aktarım bekliyor")}
    ${kpi("user-clock",onayCari,"Onay bekleyen ticari üyelik / bayilik talebi","En eski: "+once(S.cariler.filter(c=>c.durum==="Onay Bekliyor").map(c=>c.kayit).sort()[0]||nowIso()),"","cariler?Onay Bekliyor")}
    ${kpi("triangle-exclamation",kritik.length,"Kritik stok altındaki SKU",`${kritik.filter(u=>u.stok<=0).length} tükendi · ${S.urunler.filter(u=>u.aktif&&!satilabilir(u)).length} fiyatsız (sitede satılamaz)`,"warm","stok?Kritik")}
  </div>
  <div class="kpi-grid">
    ${kpi("basket-shopping",tl(ortSepet),"Ortalama sipariş tutarı (KDV dahil)",`${donemSip.length} sipariş`,"")}
    ${kpi("box",ortKoli.toLocaleString("tr-TR",{maximumFractionDigits:1}),"Sipariş başına ortalama kalem adedi","","")}
    ${kpi("truck-fast",sevk,"Yolda (kargocuda / dağıtımda)",`${sorun} sorunlu / iade`,sorun?"warm":"ok","sevkiyat")}
    ${kpi("inbox",S.mesajlar.filter(x=>x.durum==="Yeni").length+S.teklifler.filter(t=>t.durum==="Yeni").length,"Yeni form ve teklif talebi",`${S.sepetler.length} açık sepet`,"info","gelen-kutusu")}
  </div>
  <div class="dash-2">
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("chart-line")} Satış grafiği</span><div class="g-lejant"><span><i></i>Bu dönem</span><span><i class="d"></i>Önceki dönem</span></div></div>
      <div class="pc-body"><div class="g-kap" id="gKap">${grafikCiz(d===1?S.satis30.slice(-7):son,d===1?S.satisOnce30.slice(-7):onc,d===1?etk.concat().slice(-7):etk)}<div class="g-tip" id="gTip"></div></div>${d===1?'<div class="fhint" style="margin-top:8px">Günlük görünümde son 7 günün eğrisi gösterilir.</div>':""}</div></div>
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("chart-bar")} Kategoriye göre satış</span><button class="pc-link" data-git="raporlar">Rapor</button></div>
      <div class="pc-body"><div class="dagilim">${katL.map(([a,v])=>`<div class="dg-satir"><span title="${esc(a)}">${esc(a)}</span><div class="dg-bar"><i style="width:${(v/katMx*100).toFixed(1)}%"></i></div><b>${tlK(v)}</b></div>`).join("")}</div></div></div>
  </div>
  <div class="dash-2">
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("receipt")} Son toptan siparişler</span><button class="pc-link" data-git="siparisler">Tümü</button></div>
      <div class="ptable-wrap"><table class="ptable kartla dar-ok"><thead><tr><th>Sipariş</th><th>Cari</th><th class="num c-gizle">Koli</th><th class="num">Tutar</th><th>Durum</th></tr></thead><tbody>
      ${S.siparisler.slice(0,7).map(s=>{const t=sipToplam(s);return `<tr class="tik" data-sip="${s.no}"><td class="t-ana" data-l="Sipariş"><b>${s.no}</b><br><small class="mut">${once(s.tarih)}</small></td><td data-l="Cari">${esc(cariAd(cariBul(s.cariId)))}</td><td class="num c-gizle" data-l="Koli">${t.koli}</td><td class="num" data-l="Tutar"><b>${tl(t.genel)}</b></td><td data-l="Durum">${pstat(s.durum,DURUM_STIL[s.durum])}</td></tr>`;}).join("")}
      </tbody></table></div></div>
    <div class="stack">
      <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("truck-ramp-box")} Sevkiyat durumu</span><button class="pc-link" data-git="sevkiyat">Sevkiyat</button></div>
        <div class="pc-body"><div class="dagilim">${durSay.map(([a,n])=>`<div class="dg-satir"><span>${a}</span><div class="dg-bar"><i style="width:${n/S.siparisler.length*100}%;${a==="İptal"?"background:var(--danger)":(a==="Teslim edildi"?"background:var(--ok)":"")}"></i></div><b>${n}</b></div>`).join("")}</div></div></div>
      <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("server")} Sistem durumu</span><button class="pc-link" data-git="sistem-sagligi">Sistem Sağlığı</button></div><div class="pc-body" style="padding-top:8px;padding-bottom:8px">
        ${S.entegrasyonlar.slice(0,4).map(e=>`<div class="sd-satir"><span>${ico(e.ico)}${esc(e.ad)}</span>${e.durum==="Bağlı"?pstat("Çalışıyor","ok dot"):pstat(e.durum,e.durum==="Hata"?"warm dot":"dot")}</div>`).join("")}
        <div class="sd-satir"><span>${ico("rotate")}Stok senkronizasyonu</span>${pstat("12 dk önce","ok dot")}</div>
        <div class="sd-satir"><span>${ico("screwdriver-wrench")}Bakım modu</span>${S.ayarlar.bakim?pstat("Açık","wait dot"):pstat("Kapalı","ok dot")}</div></div></div>
    </div>
  </div>
  <div class="dash-3">
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("triangle-exclamation")} Kritik stok</span><button class="pc-link" data-git="stok?Kritik">Stok</button></div><div class="act-list">
      ${kritik.slice(0,6).map(u=>`<button class="act-row" data-urun="${u.id}"><span class="act-ico" style="${u.stok<=0?ICO_STIL.warm:ICO_STIL.wait}">${ico(urunIco(u))}</span><span class="act-info"><b>${esc(u.ad)}</b><small>${u.kod} · eşik ${u.kritik}</small></span><span class="act-val" style="color:${u.stok<=0?"var(--danger)":"var(--warn)"}">${u.stok}</span></button>`).join("")||bosHtml("Kritik stok yok","check")}</div></div>
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("fire")} En çok satanlar</span><button class="pc-link" data-git="urunler">Ürünler</button></div><div class="act-list">
      ${enCok.map((u,i)=>`<button class="act-row" data-urun="${u.id}"><span class="skor">${i+1}</span><span class="act-info"><b>${esc(u.ad)}</b><small>${esc(u.marka)} · ${esc(u.birim)} (${u.adet})</small></span><span class="act-val">${sayi(u.satis)}</span></button>`).join("")}</div></div>
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("inbox")} Talepler ve başvurular</span><button class="pc-link" data-git="gelen-kutusu">Gelen kutusu</button></div><div class="act-list">
      ${S.mesajlar.filter(x=>x.durum!=="Yanıtlandı").slice(0,6).map(x=>`<button class="act-row" data-mesaj="${x.id}"><span class="act-ico">${ico(x.tip==="Bayilik"?"handshake":(x.tip==="Toptan Fiyat"?"tags":"envelope"))}</span><span class="act-info"><b>${esc(x.konu)}</b><small>${esc(x.firma||x.ad)} · ${esc(x.tip)}</small></span><span class="act-time">${once(x.tarih)}</span></button>`).join("")}</div></div>
  </div>`;
  /* etkileşim */
  m.querySelectorAll("[data-donem]").forEach(b=>b.addEventListener("click",()=>{DASH_DONEM=+b.dataset.donem;yenile();}));
  m.querySelector("[data-dash-csv]").addEventListener("click",()=>csvIndir("kontrol-paneli-ozet",["Gösterge","Değer"],[["Dönem (gün)",d],["Ciro",ciro],["Önceki dönem ciro",ciroO],["Bekleyen sipariş",bekleyen.length],["Onay bekleyen cari/bayi",onayCari],["Kritik stok SKU",kritik.length],["Ortalama sepet",r2(ortSepet)],["Kargoda",sevk],...katL.map(([a,v])=>["Kategori · "+a,r2(v)])]));
  m.querySelectorAll("[data-sip]").forEach(r=>r.addEventListener("click",()=>siparisDetay(r.dataset.sip)));
  m.querySelectorAll("[data-urun]").forEach(r=>r.addEventListener("click",()=>urunForm(r.dataset.urun)));
  m.querySelectorAll("[data-mesaj]").forEach(r=>r.addEventListener("click",()=>{SAYFA_AC["gelen-kutusu"]=r.dataset.mesaj;git("gelen-kutusu");}));
  const gk=$("#gKap"), tip=$("#gTip"), dv=d===1?S.satis30.slice(-7):son, de=d===1?etk.slice(-7):etk, dov=d===1?S.satisOnce30.slice(-7):onc;
  gk.addEventListener("mousemove",e=>{ const r=e.target.closest(".hov"); if(!r){tip.style.display="none";return;} const i=+r.dataset.i; const b=gk.getBoundingClientRect(), rb=r.getBoundingClientRect();
    tip.innerHTML=`<b>${de[i]}</b> · ${tl(dv[i])}<br><span style="opacity:.7">Önceki: ${tl(dov[i])}</span>`; tip.style.left=(rb.left-b.left+rb.width/2)+"px"; tip.style.top=(e.clientY-b.top)+"px"; tip.style.display="block"; });
  gk.addEventListener("mouseleave",()=>tip.style.display="none");
};

/* =========================================================
   2 · KATEGORİ YÖNETİMİ (referans .kb-agac + .kb-sira-satir + .kb-cekmece)
   ========================================================= */
const KF = {q:"",d:"Tümü",siraUst:""};
const IKONLAR = ["bottle-water","lemon","mug-hot","mug-saucer","droplet","glass-water","cow","cookie-bite","cookie","cake-candles","candy-cane","seedling","wheat-awn","bread-slice","bowl-food","cubes-stacked","bottle-droplet","jar","cube","pepper-hot","bowl-rice","cheese","plate-wheat","spray-can-sparkles","shirt","sink","broom","trash-can","toilet-paper","hand-sparkles","box-tissue","pump-soap","sun","spray-can","kit-medical","hand-holding-droplet","shower","tooth","house","scroll","utensils","battery-full","couch","paw","lightbulb","bug","hammer","fire","tree","bag-shopping","baby","plug","kitchen-set","box","tags","star"];
P["kategoriler"] = m => {
  if(SAYFA_AC.kategoriler){ const id=SAYFA_AC.kategoriler; delete SAYFA_AC.kategoriler; setTimeout(()=>katForm(id),50); }
  const ed=duzenleyebilir("kategoriler");
  const tum=katHepsi(); const q=KF.q.toLocaleLowerCase("tr");
  const eslesir = k => (!q || k.ad.toLocaleLowerCase("tr").includes(q) || k.alt.some(eslesir)) && (KF.d==="Tümü" || (KF.d==="Aktif"?k.aktif:!k.aktif) || k.alt.some(eslesir));
  const aksiyon = (k,derin) => ed?`<span class="ka-acts">${derin<2?`<button class="ka-btn" data-kat-ekle="${k.id}" title="Alt kategori ekle">${ico("plus")}</button>`:""}<button class="ka-btn" data-kat-duz="${k.id}" title="Düzenle">${ico("pen")}</button><button class="ka-btn" data-kat-tgl="${k.id}" title="${k.aktif?"Pasif yap":"Aktif yap"}">${ico(k.aktif?"eye":"eye-slash")}</button><button class="ka-btn del" data-kat-sil="${k.id}" title="Sil">${ico("trash")}</button></span>`:"";
  const meta = (k) => `<span class="ka-meta">${k.kdv!==null&&k.kdv!==undefined?`<span class="etk">KDV %${k.kdv}</span>`:""}${k.iskonto?`<span class="etk">İsk. %${k.iskonto}</span>`:""}<span class="etk" title="Ürün sayısı">${ico("box")} ${katUrunSay(k.id)}</span>${k.aktif?"":pstat("Pasif","warm")}</span>`;
  const agac = S.kats.filter(eslesir).map(a=>`<details ${q||KF.d!=="Tümü"?"open":""} data-kid="${a.id}"><summary><i class="fa-solid fa-chevron-right ka-ok"></i><span class="ka-renk" style="--kat:${a.renk}"></span><span class="ka-ico">${ico(a.ico)}</span><span class="ka-ad ${a.aktif?"":"pasif"}">${esc(a.ad)} <small class="mut">· ${a.alt.length} alt</small></span>${meta(a)}${aksiyon(a,0)}</summary>
      <ul>${a.alt.filter(eslesir).map(b=>`<li>${b.alt.length?`<details ${q?"open":""}><summary><i class="fa-solid fa-chevron-right ka-ok"></i><span class="ka-ico">${ico(b.ico)}</span><span class="ka-ad ${b.aktif?"":"pasif"}">${esc(b.ad)}</span>${meta(b)}${aksiyon(b,1)}</summary>
        <div class="ka-grp">${b.alt.filter(eslesir).map(c=>`<span class="etk ${c.aktif?"":"pasif"}">${esc(c.ad)} <small class="mut">${katUrunSay(c.id)}</small>${ed?`<button data-kat-duz="${c.id}" title="Düzenle">${ico("pen")}</button><button data-kat-sil="${c.id}" title="Çıkar">${ico("xmark")}</button>`:""}</span>`).join("")}${ed?`<button class="btn btn-ghost btn-xs" data-kat-ekle="${b.id}">${ico("plus")} Ürün grubu</button>`:""}</div></details>`
        :`<div class="ka-satir"><span class="ka-ico">${ico(b.ico)}</span><span class="ka-ad ${b.aktif?"":"pasif"}">${esc(b.ad)}</span>${meta(b)}${aksiyon(b,1)}</div>`}</li>`).join("")}</ul></details>`).join("");
  const ustSec = KF.siraUst && katBul(KF.siraUst) ? katBul(KF.siraUst).k : null;
  const siraListe = ustSec ? ustSec.alt : S.kats;
  m.innerHTML = pageHead("Kategoriler",`${S.kats.length} ana kategori · ${tum.filter(x=>x.derin===1).length} alt kategori · ${tum.filter(x=>x.derin===2).length} ürün grubu`,
    `<button class="btn btn-ghost btn-sm" data-kat-csv>${ico("file-arrow-down")} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-kat-ekle="">${ico("plus")} Yeni kategori</button>`:""}`)+
  `<div class="dash-2">
    <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("sitemap")} Kategori ağacı</span><div style="display:flex;gap:6px"><button class="pc-link" data-hepsini="1">Tümünü aç</button><span class="mut">·</span><button class="pc-link" data-hepsini="0">Kapat</button></div></div>
      <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="katQ" placeholder="Kategori ara" value="${esc(KF.q)}"></div>${chipHtml([["Tümü","Tümü",tum.length],["Aktif","Aktif",tum.filter(x=>x.k.aktif).length],["Pasif","Pasif",tum.filter(x=>!x.k.aktif).length]],KF.d,"data-kd")}</div>
      <div class="pc-body" style="padding:12px"><div class="kb-agac" id="katAgac">${agac||bosHtml("Eşleşen kategori yok","folder-open")}</div></div></div>
    <div class="stack">
      <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("arrow-down-up-across-line")} Sıralama</span></div>
        <div class="pc-body"><div class="frow"><label>Sıralanacak düzey</label><select class="finput" id="siraUst"><option value="">Ana kategoriler (menü sırası)</option>${S.kats.map(k=>`<option value="${k.id}" ${KF.siraUst===k.id?"selected":""}>${esc(k.ad)} › alt kategoriler</option>`).join("")}${S.kats.flatMap(k=>k.alt.filter(b=>b.alt.length>1)).map(b=>`<option value="${b.id}" ${KF.siraUst===b.id?"selected":""}>${esc(b.ad)} › ürün grupları</option>`).join("")}</select></div>
        <div data-siralanir id="siraListe">${siraListe.map((k,i)=>`<div class="kb-sira-satir" draggable="${ed}" data-sira="${k.id}"><button class="kb-tutamac" aria-label="Sürükle" ${ed?"":"disabled"}>${ico("grip-vertical")}</button><span class="kb-sira-no">${i+1}</span><span class="ka-ad ${k.aktif?"":"pasif"}">${esc(k.ad)}</span>${ed?`<button class="ka-btn" data-yukari="${i}" ${i===0?"disabled":""} aria-label="Yukarı">${ico("arrow-up")}</button><button class="ka-btn" data-asagi="${i}" ${i===siraListe.length-1?"disabled":""} aria-label="Aşağı">${ico("arrow-down")}</button>`:""}</div>`).join("")}</div>
        <p class="fhint" style="margin:12px 0 0">Sürükle-bırak veya oklarla sıralayın; sıra sitedeki mega menü, kategori çubuğu ve "Popüler Kategoriler" sırasını belirler.</p></div></div>
      <div class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("grip")} Sitede nasıl görünür</span></div>
        <div class="pc-body"><dl class="kv" style="grid-template-columns:150px 1fr"><dt>Popüler Kategoriler</dt><dd>Ana sayfada tüm aktif ana kategoriler (${S.kats.filter(k=>k.aktif).length}) bu sırayla, kategori görseli veya ikonuyla</dd><dt>Hikâye şeridi</dt><dd>Ürünü olan alt kategoriler (${S.kats.flatMap(k=>k.alt).filter(b=>katUrunSay(b.id)>0).length}) · ilk sırada "Bugünün Fırsatı"</dd><dt>Mega menü</dt><dd>Ana › alt (ikonlu) › 3. düzey panel · mobilde akordeon çekmece</dd><dt>Liste sayfası</dt><dd>Üstte ana kategori çubuğu, ürünü olan alt kırılımlar "Ad (sayı)" chip'i</dd><dt>Bağlantı</dt><dd><span class="mono">kategori.html?k=&lt;slug&gt;</span></dd></dl></div></div>
    </div></div>`;
  /* olaylar */
  const qi=$("#katQ"); qi.addEventListener("input",()=>{KF.q=qi.value;const p=qi.selectionStart;yenile();const n=$("#katQ");n.focus();n.setSelectionRange(p,p);});
  m.querySelectorAll("[data-kd]").forEach(b=>b.addEventListener("click",()=>{KF.d=b.dataset.kd;yenile();}));
  m.querySelectorAll("[data-hepsini]").forEach(b=>b.addEventListener("click",()=>$$("#katAgac details").forEach(d=>d.open=b.dataset.hepsini==="1")));
  m.onclick=katTikla;
  $("#siraUst").addEventListener("change",e=>{KF.siraUst=e.target.value;yenile();});
  m.querySelector("[data-kat-csv]").addEventListener("click",()=>csvIndir("kategoriler",["ID","Düzey","Ana","Alt","Ürün grubu","Slug","İkon","KDV","İskonto","Aktif","Ürün sayısı"],katHepsi().map(x=>{const y=katIdYolu(x.k.id).map(id=>katBul(id).k.ad);return [x.k.id,x.derin+1,y[0]||"",y[1]||"",y[2]||"",x.k.slug,x.k.ico,x.k.kdv??"",x.k.iskonto,x.k.aktif?"Evet":"Hayır",katUrunSay(x.k.id)];})));
  /* sürükle-bırak */
  const sl=$("#siraListe"); let tas=null;
  const sirala=(from,to)=>{ if(to<0||to>=siraListe.length||from===to) return; const [x]=siraListe.splice(from,1); siraListe.splice(to,0,x); log("Kategori sırası","kategoriler",(ustSec?ustSec.ad+" › ":"")+x.ad+" · "+(from+1)+" → "+(to+1)); toast("Sıralama kaydedildi","arrow-down-up-across-line"); yenile(); };
  sl.addEventListener("dragstart",e=>{tas=e.target.closest("[data-sira]");tas&&tas.classList.add("is-tasiniyor");e.dataTransfer.effectAllowed="move";});
  sl.addEventListener("dragover",e=>{e.preventDefault();$$(".kb-sira-satir",sl).forEach(x=>x.classList.remove("ust"));const h=e.target.closest("[data-sira]");h&&h!==tas&&h.classList.add("ust");});
  sl.addEventListener("dragend",()=>{$$(".kb-sira-satir",sl).forEach(x=>x.classList.remove("ust","is-tasiniyor"));});
  sl.addEventListener("drop",e=>{e.preventDefault();const h=e.target.closest("[data-sira]");if(!h||!tas)return;const ids=siraListe.map(k=>k.id);sirala(ids.indexOf(tas.dataset.sira),ids.indexOf(h.dataset.sira));});
  sl.addEventListener("click",e=>{const u=e.target.closest("[data-yukari]"),a=e.target.closest("[data-asagi]");if(u)sirala(+u.dataset.yukari,+u.dataset.yukari-1);if(a)sirala(+a.dataset.asagi,+a.dataset.asagi+1);});
};
function katTikla(e){
  const b=e.target.closest("[data-kat-ekle],[data-kat-duz],[data-kat-tgl],[data-kat-sil]"); if(!b) return;
  e.preventDefault(); e.stopPropagation();
  if(b.dataset.katEkle!==undefined) return katForm(null,b.dataset.katEkle||null);
  if(b.dataset.katDuz) return katForm(b.dataset.katDuz);
  if(b.dataset.katTgl){ const k=katBul(b.dataset.katTgl).k; k.aktif=!k.aktif; log("Kategori durumu","kategoriler",k.ad+" · "+(k.aktif?"aktif":"pasif")); toast(k.ad+" "+(k.aktif?"aktif":"pasif")+" yapıldı",k.aktif?"eye":"eye-slash"); return yenile(); }
  if(b.dataset.katSil) return katSil(b.dataset.katSil);
}
function katForm(id,ustId=null){
  const x=id?katBul(id):null, k=x?x.k:{ad:"",slug:"",ico:ustId?katBul(ustId).k.ico:"box",aciklama:"",kdv:null,iskonto:0,aktif:true,menu:true,populer:false,seo:"",alt:[]};
  const ust=x?(x.ust?x.ust.id:""):(ustId||"");
  let katGorsel=k.gorsel||"";
  const ustSecenek=`<option value="">— Ana kategori (en üst düzey) —</option>`+katSecenekler(ust,true,id);
  cekmece({baslik:id?"Kategoriyi düzenle":"Yeni kategori",alt:id?katYol(katIdYolu(id)):(ust?katYol(katIdYolu(ust))+" › yeni":"Ana kategori"),
    govde:`<form id="katF" novalidate>
      ${frow("Üst kategori",`<select class="finput" name="ust">${ustSecenek}</select>`,{ipucu:"Ana › Alt kategori › Ürün grubu (en fazla 3 düzey)"})}
      ${frow("Kategori adı",inp("ad",k.ad,{z:true,ph:"Örn. Dökme Çay"}),{z:true})}
      ${frow("Bağlantı (slug)",inp("slug",k.slug,{ph:"otomatik"}),{ipucu:"azemtoptan.com/kategori.html?k=<b id='slugOn'>"+esc(k.slug||"…")+"</b>"})}
      <div class="frow"><label>İkon (Font Awesome Solid)</label><div style="display:flex;gap:10px;align-items:center"><span class="ka-ico" id="icoOn" style="width:44px;height:44px;font-size:18px">${ico(k.ico)}</span><select class="finput" name="ico">${IKONLAR.map(i=>`<option ${i===k.ico?"selected":""}>${i}</option>`).join("")}</select></div><span class="fhint">Eşleşmeyen alt kategoriler üst kategorinin ikonunu kullanır.</span></div>
      ${frow("Açıklama",txt("aciklama",k.aciklama,3,"Kategori sayfası üst açıklaması"))}
      <div class="fsec">Ticari varsayılanlar</div>
      <div class="fgrid">${frow("Varsayılan KDV",sel("kdv",[["","Üst kategoriden devral"],["0","%0"],["1","%1"],["10","%10"],["20","%20"]],k.kdv===null||k.kdv===undefined?"":k.kdv))}${frow("Kategori iskontosu",`<div class="inp-suffix">${inp("iskonto",k.iskonto,{tip:"number",ek:'min="0" max="90" step="0.5"'})}<span>%</span></div>`)}</div>
      <div class="fsec">Görünürlük</div>
      ${tglRow("aktif",k.aktif,"Aktif","Pasif kategori ve ürünleri sitede listelenmez")}
      ${tglRow("menu",k.menu,"Menüde göster","Üst menü ve mobil kategori çekmecesi")}
      <div class="frow" style="margin-top:12px"><label>Kategori görseli (Popüler Kategoriler / hikâye şeridi)</label>${yukleAlani("katYuk",false)}<div id="katGorsel" style="margin-top:8px">${k.gorsel?`<img src="${k.gorsel}" alt="" style="max-height:72px;border-radius:8px">`:'<span class="fhint">Görsel yoksa ikon gösterilir.</span>'}</div></div>
      <div class="fsec" style="margin-top:16px">SEO</div>
      ${frow("Sayfa başlığı",inp("seo",k.seo,{ph:(k.ad||"Kategori")+" Toptan Fiyatları | Azem Toptan"}))}
    </form>`,
    alt_cubuk:`${id?`<span class="sol"><button class="btn btn-ghost btn-sm" data-sil style="color:var(--danger)">${ico("trash")} Sil</button></span>`:""}<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{
      const f=$("#katF",c);
      f.ad.addEventListener("input",()=>{ if(!id||!k.slug){ f.slug.value=slug(f.ad.value); $("#slugOn").textContent=f.slug.value||"…"; } });
      f.slug.addEventListener("input",()=>$("#slugOn").textContent=f.slug.value||"…");
      f.ico.addEventListener("change",()=>$("#icoOn").innerHTML=ico(f.ico.value));
      yukleBagla($("#katYuk",c),l=>{ katGorsel=l[0].src; S.medya.unshift({...l[0],kullanim:["kategori"]}); $("#katGorsel").innerHTML=`<img src="${katGorsel}" alt="" style="max-height:72px;border-radius:8px">`; });
      c.querySelector("[data-sil]")?.addEventListener("click",()=>katSil(id));
      c.querySelector("[data-kaydet]").addEventListener("click",()=>{
        if(!zorunluKontrol(f)) return;
        const v=formVeri(f);
        const hedefUst=v.ust?katBul(v.ust):null;
        if(hedefUst && hedefUst.derin>=2){ toast("En fazla 3 düzey desteklenir","circle-exclamation"); return; }
        if(id && k.alt.length && hedefUst && hedefUst.derin>=1){ toast("Alt kırılımı olan kategori bu düzeye taşınamaz","circle-exclamation"); return; }
        const kardes=(hedefUst?hedefUst.k.alt:S.kats).filter(y=>y.id!==id);
        if(kardes.some(y=>y.ad.toLocaleLowerCase("tr")===v.ad.toLocaleLowerCase("tr"))){ const r=f.ad.closest(".frow"); r.classList.add("has-error"); r.querySelector(".ferr").textContent="Aynı düzeyde bu adla kategori var"; return; }
        Object.assign(k,{ad:v.ad,slug:v.slug||slug(v.ad),ico:v.ico,aciklama:v.aciklama,kdv:v.kdv===""?null:Number(v.kdv),iskonto:Number(v.iskonto)||0,aktif:v.aktif,menu:v.menu,seo:v.seo,gorsel:katGorsel});
        if(!id){ k.id="k"+(_kid++); k.renk=KAT_RENK[S.kats.length%KAT_RENK.length]; (hedefUst?hedefUst.k.alt:S.kats).push(k); log("Kategori eklendi","kategoriler",katYol(katIdYolu(k.id))); toast("Kategori eklendi","folder-plus"); }
        else{
          const eskiUst=x.ust?x.ust.id:"";
          if(eskiUst!==(v.ust||"")){ const eskiL=x.ust?x.ust.alt:S.kats; eskiL.splice(eskiL.indexOf(k),1); (hedefUst?hedefUst.k.alt:S.kats).push(k);
            S.urunler.filter(u=>u.kat.includes(k.id)).forEach(u=>{ const i=u.kat.indexOf(k.id); u.kat=[...katIdYolu(k.id),...u.kat.slice(i+1)]; }); }
          log("Kategori güncellendi","kategoriler",katYol(katIdYolu(k.id))); toast("Kategori kaydedildi");
        }
        cekKapat(); yenile();
      });
    }});
}
function katSil(id){
  const x=katBul(id), k=x.k, altSay=katHepsi(k.alt).length, urSay=katUrunSay(id);
  const ustAd=x.ust?x.ust.ad:null;
  onayla({baslik:`"${k.ad}" silinsin mi?`,metin:(altSay?`<b>${altSay}</b> alt kırılım da silinecek. `:"")+(urSay?`<b>${urSay}</b> ürün ${ustAd?`üst kategoriye (<b>${esc(ustAd)}</b>)`:"<b>Kategorisiz</b> durumuna"} taşınacak. `:"")+"Bu işlem geri alınamaz.",ok:"Kategoriyi sil"}).then(ok=>{
    if(!ok) return;
    const liste=x.ust?x.ust.alt:S.kats; liste.splice(liste.indexOf(k),1);
    S.urunler.filter(u=>u.kat.includes(id)).forEach(u=>{ u.kat=u.kat.slice(0,u.kat.indexOf(id)); });
    log("Kategori silindi","kategoriler",k.ad+" · "+urSay+" ürün taşındı","uyari");
    cekKapat(); toast(`"${k.ad}" silindi`,"trash"); yenile();
  });
}
/* KURAL: dar ekranda üst bar arama ipucu kısalır (kesik "Panelde…" görünmez) */
(function(){ const i=document.getElementById("gSearch"); if(!i) return; const uzun=i.placeholder; const mq=matchMedia("(max-width:600px)"); const ayarla=()=>{ i.placeholder=mq.matches?"Ara…":uzun; }; ayarla(); mq.addEventListener("change",ayarla); })();
