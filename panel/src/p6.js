/* =========================================================
   3 · ÜRÜN VE KATALOG (B2B)
   ========================================================= */
const UF = {q:"",kat:"",marka:"",stok:"Tümü",sayfa:1,sec:new Set(),sira:"yeni"};
function urunFiltre(){
  const q=UF.q.toLocaleLowerCase("tr");
  let l=S.urunler.filter(u=>{
    if(q && !(u.ad+" "+u.kod+" "+u.sku+" "+u.marka).toLocaleLowerCase("tr").includes(q)) return false;
    if(UF.kat && !u.kat.includes(UF.kat) && !(UF.kat==="__yok" && !u.kat.length)) return false;
    if(UF.marka && u.marka!==UF.marka) return false;
    if(UF.stok==="Pasif") return !u.aktif;
    if(UF.stok==="Fiyatsız") return u.aktif&&!satilabilir(u);
    if(UF.stok!=="Tümü" && stokDurum(u)!==UF.stok) return false;
    return true;
  });
  const s={yeni:()=>0,ad:(a,b)=>a.ad.localeCompare(b.ad,"tr"),fiyatA:(a,b)=>a.fiyat-b.fiyat,fiyatZ:(a,b)=>b.fiyat-a.fiyat,satis:(a,b)=>b.satis-a.satis,gor:(a,b)=>b.goruntulenme-a.goruntulenme,stok:(a,b)=>a.stok-b.stok}[UF.sira];
  return l.sort(s);
}
P["urunler"] = m => {
  if(SAYFA_ON.urunler){ UF.stok=SAYFA_ON.urunler; delete SAYFA_ON.urunler; UF.sayfa=1; }
  if(SAYFA_AC.urunler){ const id=SAYFA_AC.urunler; delete SAYFA_AC.urunler; setTimeout(()=>urunForm(id),50); }
  const ed=duzenleyebilir("urunler");
  const l=urunFiltre(), p=sayfala(l,UF.sayfa,12); UF.sayfa=p.sayfa;
  const say=d=>S.urunler.filter(u=>d==="Tümü"||(d==="Pasif"?!u.aktif:(d==="Fiyatsız"?u.aktif&&!satilabilir(u):stokDurum(u)===d))).length;
  const markalar=[...new Set(S.urunler.map(u=>u.marka))].sort((a,b)=>a.localeCompare(b,"tr"));
  const tumSecili=p.dilim.length&&p.dilim.every(u=>UF.sec.has(u.id));
  m.innerHTML = pageHead("Ürünler",`${S.urunler.length} SKU · ${S.urunler.filter(u=>u.aktif).length} aktif · stok değeri ${tlK(S.urunler.reduce((a,u)=>a+u.stok*u.fiyat,0))}`,
    `${ed?`<button class="btn btn-ghost btn-sm" data-ice>${ico("file-excel")} Excel ile aktar</button>`:""}<button class="btn btn-ghost btn-sm" data-xdisa>${ico("file-excel")} Excel</button><button class="btn btn-ghost btn-sm" data-disa>${ico("file-arrow-down")} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-yeni>${ico("plus")} Yeni ürün</button>`:""}`)+
  `<div class="pnl-card">
    <div class="chip-bar">${chipHtml(["Tümü","Stokta","Kritik","Tükendi","Fiyatsız","Pasif"].map(d=>[d,d==="Fiyatsız"?"Fiyatsız (sitede satılamaz)":d,say(d)]),UF.stok,"data-sf")}</div>
    <div class="filter-bar">
      <div class="fb-search">${ico("barcode")}<input type="search" id="uQ" placeholder="Ürün adı, barkod, SKU veya marka" value="${esc(UF.q)}"></div>
      <select class="fsel" id="uKat"><option value="">Tüm kategoriler</option><option value="__yok" ${UF.kat==="__yok"?"selected":""}>Kategorisiz</option>${katSecenekler(UF.kat)}</select>
      <select class="fsel" id="uMarka"><option value="">Tüm markalar</option>${markalar.map(x=>`<option ${x===UF.marka?"selected":""}>${esc(x)}</option>`).join("")}</select>
      <select class="fsel" id="uSira">${[["yeni","En yeni"],["satis","En çok satanlar"],["gor","En çok görüntülenen"],["ad","Ada göre A–Z"],["fiyatA","Ucuzdan pahalıya"],["fiyatZ","Pahalıdan ucuza"],["stok","Stok (azdan çoğa)"]].map(([v,t])=>`<option value="${v}" ${UF.sira===v?"selected":""}>${t}</option>`).join("")}</select>
    </div>
    <div class="toplu-bar ${UF.sec.size&&ed?"open":""}" id="topluBar"><b>${UF.sec.size} ürün seçili</b>
      <button class="btn btn-ghost btn-xs" data-toplu="fiyat">${ico("tags")} Fiyat güncelle</button>
      <button class="btn btn-ghost btn-xs" data-toplu="stok">${ico("warehouse")} Stok artır/azalt</button>
      <button class="btn btn-ghost btn-xs" data-toplu="kat">${ico("folder-tree")} Kategori taşı</button>
      <button class="btn btn-ghost btn-xs" data-toplu="aktif">${ico("eye")} Aktif yap</button>
      <button class="btn btn-ghost btn-xs" data-toplu="pasif">${ico("eye-slash")} Pasif yap</button>
      <button class="btn btn-ghost btn-xs" data-toplu="sil">${ico("trash")} Sil</button>
      <button class="btn btn-ghost btn-xs" data-toplu="temizle" style="margin-left:auto">${ico("xmark")} Seçimi kaldır</button></div>
    <div class="ptable-wrap"><table class="ptable kartla gz${ed?5:4}"><thead><tr>${ed?`<th style="width:40px"><input type="checkbox" id="uTum" ${tumSecili?"checked":""} aria-label="Sayfadakileri seç"></th>`:""}<th>Ürün</th><th class="c-gizle">Barkod / SKU</th><th class="c-gizle">Kategori</th><th>Satış çeşitleri</th><th class="num">Fiyat (KDV dahil)</th><th>Stok / durum</th><th>Aktif</th><th></th></tr></thead><tbody>
    ${p.dilim.map(u=>{ const sd=stokDurum(u), oran=Math.min(100,u.stok/(u.kritik*6)*100);
      return `<tr class="${UF.sec.has(u.id)?"is-secili":""}">${ed?`<td class="t-sec"><input type="checkbox" data-sec="${u.id}" ${UF.sec.has(u.id)?"checked":""} aria-label="Seç"></td>`:""}
      <td class="t-ana"><div class="t-urun"><span class="u-img">${urunImg(u)}</span><span><b>${esc(u.ad)}</b><small>${esc(u.marka)} · <span class="mono">${u.kod}</span> · ♥ ${S.cariler.filter(c=>c.favoriler.includes(u.id)).length} · ${sayi(u.goruntulenme)} görüntülenme${u.oneCikan?" · ★":""}</small></span></div></td>
      <td class="c-gizle" data-l="Barkod"><span class="mono">${u.kod}</span><br><small class="mut">${u.sku}</small></td>
      <td class="c-gizle" data-l="Kategori" style="max-width:200px"><small>${esc(katYol(u.kat))}</small></td>
      <td data-l="Çeşitler">${u.secenekler.filter(s=>s.aktif).map(s=>`<span class="etk" style="${s.tip===u.varsayilan?"border-color:var(--acc);color:var(--acc-ink)":""}${s.fiyat>0?"":";opacity:.5"}">${s.tip}${s.tip!=="Adet"?" "+s.adet:""}</span>`).join(" ")}</td>
      <td class="num" data-l="Fiyat">${u.fiyat>0?`<b>${tl(u.fiyat)}</b> <small class="mut">/ ${esc(u.birim)}</small>`:pstat("Fiyat yok","warm")}${u.eski?`<br><small class="mut" style="text-decoration:line-through">${tl(u.eski)}</small>`:""}</td>
      <td data-l="Stok"><div class="stok-bar ${sd==="Kritik"?"kr":(sd==="Tükendi"?"yok":"")}"><span class="sb"><i style="width:${oran}%"></i></span><b>${u.stok}</b></div><div style="margin-top:5px">${pstat(sd,stokStil[sd])}</div></td>
      <td data-l="Aktif">${tgl("",u.aktif,`data-aktif="${u.id}" ${ed?"":"disabled"} aria-label="Aktif"`)}</td>
      <td class="acts"><button class="ka-btn" data-duz="${u.id}" title="${ed?"Düzenle":"Görüntüle"}">${ico(ed?"pen":"eye")}</button>${ed?`<button class="ka-btn" data-kop="${u.id}" title="Kopyala">${ico("copy")}</button><button class="ka-btn del" data-sil="${u.id}" title="Sil">${ico("trash")}</button>`:""}</td></tr>`;}).join("")}
    </tbody></table>${p.top?"":bosHtml("Filtreye uyan ürün yok","box-open")}</div>${pagerHtml(p)}</div>`;
  const qi=$("#uQ"); qi.addEventListener("input",()=>{UF.q=qi.value;UF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#uQ");n.focus();n.setSelectionRange(c,c);});
  $("#uKat").addEventListener("change",e=>{UF.kat=e.target.value;UF.sayfa=1;yenile();});
  $("#uMarka").addEventListener("change",e=>{UF.marka=e.target.value;UF.sayfa=1;yenile();});
  $("#uSira").addEventListener("change",e=>{UF.sira=e.target.value;yenile();});
  m.onclick = e => {
    const t=e.target;
    const c=t.closest("[data-sf]"); if(c){UF.stok=c.dataset.sf;UF.sayfa=1;return yenile();}
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){UF.sayfa=+pg.dataset.sayfa;return yenile();}
    if(t.closest("[data-yeni]")) return urunForm(null);
    if(t.closest("[data-disa]")) return urunCsv(l);
    if(t.closest("[data-ice]")) return git("urun-aktarim");
    if(t.closest("[data-xdisa]")){ XL.indir("azem-urunler-"+new Date().toISOString().slice(0,10)+".xlsx",urunXlsx(l)); return toast(l.length+" ürün Excel'e aktarıldı","file-excel"); }
    const d=t.closest("[data-duz]"); if(d) return urunForm(d.dataset.duz);
    const k=t.closest("[data-kop]"); if(k){ const u=urunBul(k.dataset.kop), y=JSON.parse(JSON.stringify(u)); let n=2; while(urunBul(u.id+"-kopya"+(n>2?n:""))) n++; y.id=u.id+"-kopya"+(n>2?n:""); y.ad=u.ad+" (kopya)"; y.sku=u.sku+"-K"; y.kod="K"+Date.now().toString().slice(-10); y.satis=0; y.goruntulenme=0; y.aktif=false; y.stok=0; S.urunler.unshift(y); log("Ürün kopyalandı","urunler",u.ad); toast("Kopya pasif olarak oluşturuldu","copy"); return urunForm(y.id); }
    const s=t.closest("[data-sil]"); if(s) return urunSil([s.dataset.sil]);
    const tb=t.closest("[data-toplu]"); if(tb) return topluIslem(tb.dataset.toplu);
  };
  m.onchange = e => {
    const t=e.target;
    if(t.id==="uTum"){ p.dilim.forEach(u=>t.checked?UF.sec.add(u.id):UF.sec.delete(u.id)); return yenile(); }
    if(t.dataset.sec){ t.checked?UF.sec.add(t.dataset.sec):UF.sec.delete(t.dataset.sec); return yenile(); }
    if(t.dataset.aktif){ const u=urunBul(t.dataset.aktif); u.aktif=t.checked; log("Ürün durumu","urunler",u.ad+" · "+(u.aktif?"aktif":"pasif")); toast(u.aktif?"Ürün yayında":"Ürün pasif yapıldı",u.aktif?"eye":"eye-slash"); return yenile(); }
  };
};
function urunCsv(l){ const sf=(u,t)=>{const s=u.secenekler.find(x=>x.tip===t);return s&&s.aktif?s.fiyat:"";}, sa=(u,t)=>{const s=u.secenekler.find(x=>x.tip===t);return s&&s.aktif&&t!=="Adet"?s.adet:"";};
  csvIndir("urunler",["Barkod","Ürün id","SKU","Ürün","Kısa ad","Marka","Kategori","Varsayılan çeşit","Adet fiyatı","Paket fiyatı","Paket içi adet","Koli fiyatı","Koli içi adet","Eski fiyat","KDV","Stok","Kritik eşik","Stok durumu","Sitede satılabilir","Aktif","Satış","Görüntülenme"],l.map(u=>[u.kod,u.id,u.sku,u.ad,u.kisa,u.marka,katYol(u.kat),u.varsayilan,sf(u,"Adet"),sf(u,"Paket"),sa(u,"Paket"),sf(u,"Koli"),sa(u,"Koli"),u.eski??"",u.kdv,u.stok,u.kritik,stokDurum(u),satilabilir(u)?"Evet":"Hayır",u.aktif?"Evet":"Hayır",u.satis,u.goruntulenme])); }
function urunIce(){
  const fi=$("#csvInput"); fi.value="";
  fi.onchange = () => { const f=fi.files[0]; if(!f) return; const fr=new FileReader(); fr.onload=()=>{
    try{
      const rows=csvOku(fr.result); let g=0,y=0;
      const sayiOku=v=>{ const x=parseFloat(String(v??"").replace(/\./g,"").replace(",",".")); return isNaN(x)?null:x; };
      rows.forEach(r=>{ const kod=r["barkod"]||r["kod"]; if(!kod) return; let u=S.urunler.find(x=>x.kod===kod);
        if(!u && (r["ürün"]||r["urun"])){ const ad=r["ürün"]||r["urun"]; const vars=["Adet","Paket","Koli"].includes(r["varsayılan çeşit"])?r["varsayılan çeşit"]:"Koli";
          u=urunSenk({id:slug(ad)+(urunBul(slug(ad))?"-"+kod.slice(-4):""),ad,kisa:r["kısa ad"]||"",marka:r["marka"]||"",kod,sku:r["sku"]||"",varsayilan:vars,secenekler:secenekKur(vars,parseInt(r[vars.toLocaleLowerCase("tr")+" içi adet"])||1,0),eski:null,kdv:parseInt(r["kdv"])||20,moq:1,kademe:[],stok:0,kritik:parseInt(r["kritik eşik"])||10,raf:"",stokTakip:true,aktif:false,kat:[],satis:0,goruntulenme:0,gorsel:[],oneCikan:false,rozet:"",aciklama:""});
          S.urunler.unshift(u); y++; } else if(u) g++; else return;
        ["Adet","Paket","Koli"].forEach(t=>{ const f=sayiOku(r[t.toLocaleLowerCase("tr")+" fiyatı"]); const s=u.secenekler.find(x=>x.tip===t); if(f!==null){ s.fiyat=f; s.aktif=f>0||s.aktif; s.kaynak="Azem"; } const a=parseInt(r[t.toLocaleLowerCase("tr")+" içi adet"]); if(t!=="Adet"&&a>1) s.adet=a; });
        const st=parseInt(r["stok"]); if(!isNaN(st)) u.stok=st; urunSenk(u); });
      log("CSV içe aktarma","urunler",`${g} güncellendi · ${y} yeni (pasif)`,"kritik"); toast(`${g} ürün güncellendi, ${y} yeni ürün pasif eklendi`,"file-import"); yenile();
    }catch(err){ toast("CSV okunamadı: "+err.message,"circle-exclamation"); }
  }; fr.readAsText(f,"utf-8"); };
  onayla({baslik:"CSV ile toplu içe aktar",metin:"Sütunlar (CSV dışa aktarımla aynı): <b>Barkod; Ürün; Marka; Varsayılan çeşit; Adet fiyatı; Paket fiyatı; Paket içi adet; Koli fiyatı; Koli içi adet; KDV; Stok</b>. Barkodu eşleşen ürünün fiyat/stoku güncellenir, yeni barkodlar pasif ürün olarak eklenir. Ayraç ; veya ,",ok:"Dosya seç",tehlike:false,ikon:"file-import"}).then(v=>v&&fi.click());
}
function urunSil(ids){
  const ad=ids.length===1?`"${urunBul(ids[0]).ad}"`:ids.length+" ürün";
  const sipte=S.siparisler.some(s=>!["Teslim edildi","İptal"].includes(s.durum)&&s.kalemler.some(k=>ids.includes(k.urunId)));
  onayla({baslik:ad+" silinsin mi?",metin:(sipte?"Açık siparişlerde bu ürün(ler) var; sipariş kalemleri korunur. ":"")+"Silinen ürün sitede ve raporlarda görünmez. Geri alınamaz.",ok:"Sil"}).then(ok=>{
    if(!ok) return; S.urunler=S.urunler.filter(u=>!ids.includes(u.id)); ids.forEach(i=>UF.sec.delete(i));
    log("Ürün silindi","urunler",ad,"uyari"); cekKapat(); toast(ad+" silindi","trash"); yenile(); });
}
function topluIslem(t){
  const ids=[...UF.sec], ul=ids.map(urunBul).filter(Boolean);
  if(t==="temizle"){ UF.sec.clear(); return yenile(); }
  if(t==="sil") return urunSil(ids);
  if(t==="aktif"||t==="pasif"){ ul.forEach(u=>u.aktif=t==="aktif"); log("Toplu durum","urunler",ul.length+" ürün · "+t); toast(ul.length+" ürün "+(t==="aktif"?"aktif":"pasif")+" yapıldı"); UF.sec.clear(); return yenile(); }
  if(t==="fiyat") return onayla({baslik:"Toplu fiyat güncelleme",metin:`${ul.length} ürünün tüm satış çeşidi fiyatları (Adet/Paket/Koli) güncellenecek. Tutar seçilirse varsayılan çeşide uygulanır, diğerleri orantılanır.`,ok:"Uygula",tehlike:false,ikon:"tags",
    govde:`<div class="fgrid">${frow("İşlem",sel("yon",[["art","Artır"],["azal","Azalt"]],"art"))}${frow("Tür",sel("tur",[["yuzde","Yüzde (%)"],["tutar","Tutar (₺)"]],"yuzde"))}</div>${frow("Değer",inp("deger","5",{tip:"number",ek:'min="0" step="0.01"'}),{ipucu:"Eski fiyat “üstü çizili” olarak saklansın mı?"})}${tglRow("eski",false,"Eski fiyatı indirim olarak göster","Yalnızca azaltmada")}<div class="bilgi-kutu" id="fOnz" style="margin-top:12px"></div>`}).then(mdl=>{
      if(!mdl) return; const v=formVeri(mdl), d=Number(v.deger)||0, isaret=v.yon==="art"?1:-1;
      ul.forEach(u=>{ const e=u.fiyat; u.secenekler.forEach(s=>{ if(s.fiyat>0) s.fiyat=Math.max(0,r2(v.tur==="yuzde"?s.fiyat*(1+isaret*d/100):s.fiyat+isaret*d*(s.tip===u.varsayilan?1:(s.adet||1)/(u.adet||1)))); }); urunSenk(u); if(v.eski&&isaret<0) u.eski=e; });
      log("Toplu fiyat güncelleme","urunler",`${ul.length} ürün · ${v.yon==="art"?"+":"−"}${d}${v.tur==="yuzde"?"%":" ₺"}`,"kritik"); toast(ul.length+" ürünün fiyatı güncellendi","tags"); UF.sec.clear(); yenile(); })
    .then(()=>{}), setTimeout(()=>{ const md=$("#saModal"), on=()=>{ const v=formVeri(md), d=Number(v.deger)||0, u=ul[0]; if(!u) return; const yeni=v.tur==="yuzde"?u.fiyat*(1+(v.yon==="art"?1:-1)*d/100):u.fiyat+(v.yon==="art"?1:-1)*d; $("#fOnz").innerHTML=`Örnek: <b>${esc(u.ad)}</b> ${tl(u.fiyat)} → <b>${tl(Math.max(0,yeni))}</b>`; }; md.oninput=on; on(); },20);
  if(t==="stok") return onayla({baslik:"Toplu stok güncelleme",metin:`${ul.length} ürün için stok hareketi oluşturulacak.`,ok:"Uygula",tehlike:false,ikon:"warehouse",
    govde:`<div class="fgrid">${frow("Hareket",sel("tip",[["Giriş","Stok artır (Giriş)"],["Çıkış","Stok azalt (Çıkış)"],["Sabitle","Stoku sabitle"]],"Giriş"))}${frow("Adet",inp("adet","10",{tip:"number",ek:'min="0"'}))}</div>${frow("Açıklama",inp("aciklama","Toplu stok işlemi"))}`}).then(mdl=>{
      if(!mdl) return; const v=formVeri(mdl), a=Math.max(0,Number(v.adet)||0);
      ul.forEach(u=>{ const once=u.stok; u.stok = v.tip==="Giriş"?u.stok+a:(v.tip==="Çıkış"?Math.max(0,u.stok-a):a); S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:u.id,tip:v.tip==="Sabitle"?"Düzeltme":v.tip,adet:v.tip==="Sabitle"?u.stok-once:(v.tip==="Giriş"?a:-a),aciklama:v.aciklama,kullanici:AKTIF_KUL[AKTIF_ROL]}); });
      log("Toplu stok","stok",`${ul.length} ürün · ${v.tip} ${a}`,"kritik"); toast("Stoklar güncellendi","warehouse"); UF.sec.clear(); yenile(); });
  if(t==="kat") return onayla({baslik:"Kategoriye taşı",metin:`${ul.length} ürün seçilen kategoriye taşınacak.`,ok:"Taşı",tehlike:false,ikon:"folder-tree",
    govde:frow("Hedef kategori",`<select class="finput" name="kat">${katSecenekler("")}</select>`)}).then(mdl=>{
      if(!mdl) return; const v=formVeri(mdl); const yol=katIdYolu(v.kat); ul.forEach(u=>u.kat=yol); log("Toplu kategori taşıma","urunler",`${ul.length} ürün → ${katYol(yol)}`); toast(ul.length+" ürün taşındı","folder-tree"); UF.sec.clear(); yenile(); });
}
const SITE_YOK = `<span class="etk" title="Bu alan sitede henüz gösterilmiyor; site tarafına eklenmesi gerekir" style="margin-left:6px;color:var(--warn);border-color:#f3dcb4;background:var(--warn-tint)">sitede yok</span>`;
const kat0Ad = u => { const k=u.kat&&u.kat[0]&&katBul(u.kat[0]); return k?`<span class="etk">${esc(k.k.ad)}</span>`:""; };
function urunForm(id){
  const ed=duzenleyebilir("urunler");
  const yeni=!id, u=id?urunBul(id):urunSenk({id:"",ad:"",kisa:"",marka:"",kod:"",sku:"AZM-"+(1000+S.urunler.length+1),varsayilan:"Koli",secenekler:secenekKur("Koli",12,0),moq:1,eski:null,kdv:20,kademe:[],stok:0,kritik:10,raf:"",stokTakip:true,aktif:true,kat:[],satis:0,goruntulenme:0,gorsel:[],oneCikan:false,rozet:"",aciklama:""});
  if(!u) return toast("Ürün bulunamadı","circle-exclamation");
  let kademe=JSON.parse(JSON.stringify(u.kademe)), gorsel=[...u.gorsel], sec=JSON.parse(JSON.stringify(u.secenekler)), vars=u.varsayilan;
  const secHtml=()=>`<table class="kalem-tbl" style="min-width:600px"><thead><tr><th>Satış çeşidi</th><th>Sitede</th><th class="num">İçerik</th><th class="num">Fiyat (KDV dahil)</th><th>Kaynak</th><th>Varsayılan</th><th>Sitedeki etiket</th></tr></thead><tbody>
    ${sec.map((s,i)=>`<tr><td><b>${s.tip}</b></td><td>${tgl("",s.aktif,`data-saktif="${i}" aria-label="${s.tip} sitede"`)}</td>
      <td class="num">${s.tip==="Adet"?"1 adet":`<input class="finput" type="number" min="2" value="${s.adet||""}" data-sadet="${i}" aria-label="${s.tip} içi adet" style="width:80px"> adet`}</td>
      <td class="num"><input class="finput" type="number" min="0" step="0.01" value="${s.fiyat}" data-sfiyat="${i}" aria-label="${s.tip} fiyatı" style="width:110px"></td>
      <td>${pstat(s.kaynak,s.kaynak==="Azem"?"brand":"")}</td>
      <td><input type="radio" name="vars" value="${s.tip}" ${vars===s.tip?"checked":""} ${s.aktif?"":"disabled"} aria-label="Varsayılan"></td>
      <td><small class="mut">${!s.aktif?"Seçilemez":(s.fiyat>0?(s.tip==="Adet"?"Adet Fiyatı":`${s.tip} Fiyatı (${s.adet||"?"} Adet)`)+(s.tip!=="Adet"&&s.adet?` · Adet: ${tl(s.fiyat/s.adet)}`:""):"Fiyat bilgisi yok")}</small></td></tr>`).join("")}</tbody></table>`;
  const kademeHtml=()=>kademe.map((k,i)=>`<div class="kademe-satir"><div class="inp-suffix"><input class="finput" type="number" min="1" value="${k.min}" data-kmin="${i}" aria-label="Minimum adet"><span>${esc(vars.toLocaleLowerCase("tr"))}+</span></div><div class="inp-suffix"><input class="finput" type="number" min="0" max="90" step="0.5" value="${k.oran}" data-koran="${i}" aria-label="İskonto"><span>%</span></div><span class="kd-sonuc fhint" data-ksonuc="${i}"></span><button type="button" class="ka-btn del" data-ksil="${i}" aria-label="Kademeyi sil">${ico("xmark")}</button></div>`).join("");
  const galeriHtml=()=>gorsel.length?`<div class="galeri-mini">${gorsel.map((g,i)=>`<div class="medya-k"><div class="mk-img"><img src="${g}" alt=""></div>${i===0?`<span class="pstat brand mk-kapak">Kapak</span>`:`<button type="button" class="ka-btn mk-kapak" data-gkapak="${i}" title="Kapak yap" style="background:#fff;opacity:1">${ico("star")}</button>`}<button type="button" class="ka-btn del mk-sil" data-gsil="${i}" aria-label="Kaldır">${ico("xmark")}</button></div>`).join("")}</div>`:`<p class="fhint" style="margin-top:12px">Görsel yok · sitede "Görsel yok" yer tutucusu ve kutu ikonu gösterilir.</p>`;
  const sipSay=S.siparisler.filter(s=>s.kalemler.some(k=>k.urunId===u.id)).length;
  const favSay=S.cariler.filter(c=>c.favoriler.includes(u.id)).length;
  cekmece({baslik:yeni?"Yeni ürün":esc(u.ad),alt:yeni?"Toptan katalog kaydı":`${u.kod||"barkodsuz"} · ${sipSay} siparişte · ${favSay} favori · ${sayi(u.goruntulenme)} görüntülenme`,genis:true,p0:true,
    govde:`<form id="urF" novalidate>${sekmeHtml("ur",[["genel","Genel","circle-info"],["fiyat","Satış çeşitleri ve fiyat","tags"],["stok","Stok","warehouse"],["sinir","Sınır ve puan","scale-balanced"],["gorsel","Görseller","images"],["vitrin","Vitrin ve SEO","star"]],"genel")}
      <div style="padding:20px 22px">
      ${pane("ur","genel","genel",`${frow("Ürün adı (sourceName)",inp("ad",u.ad,{z:true,ph:"Örn. ÇAYKUR Rize 500 gr"}),{z:true})}
        ${frow("Kısa ad (short)",inp("kisa",u.kisa,{ph:"Ürün sayfasında başlık altındaki kısa açıklama"}))}
        <div class="fgrid">${frow("Marka",`<input class="finput" name="marka" list="mrkL" value="${esc(u.marka)}" data-zorunlu><datalist id="mrkL">${S.markalar.map(b=>`<option value="${esc(b.ad)}">`).join("")}</datalist>`,{z:true})}${frow("Kategori (en derin)",`<select class="finput" name="kat" data-zorunlu><option value="">Seçin</option>${katSecenekler(u.kat[u.kat.length-1])}</select>`,{z:true,ipucu:"Sitede konum (breadcrumb), benzer ürünler ve “Birlikte Alınan” bu yoldan üretilir"})}</div>
        <div class="fgrid">${frow("Barkod / kod",inp("kod",u.kod,{z:true,ph:"196100000000"}),{z:true,hata:"Barkod zorunlu ve benzersiz olmalı"})}${frow("Stok kodu (SKU)",inp("sku",u.sku,{z:true}),{z:true})}</div>
        ${frow("Ürün adresi (id)",inp("pid",u.id||"",{ph:"otomatik: ürün adından"}),{ipucu:`azemtoptan.com/urun.html?u=<b id="pidOn">${esc(u.id||"…")}</b>`})}
        ${frow("Açıklama (Açıklama sekmesi)",txt("aciklama",u.aciklama,4))}
        ${tglRow("aktif",u.aktif,"Satışta (aktif)","Pasif ürün sitede listelenmez")}`)}
      ${pane("ur","fiyat","genel",`<div class="bilgi-kutu">Sitede ürün sayfasında “Satış çeşidi” olarak Adet · Paket (N Adet) · Koli gösterilir. Fiyatlar <b>KDV dahildir</b>. Fiyatı 0 olan çeşit “Fiyat bilgisi yok” olarak pasif görünür; hiç fiyatı olmayan ürün sitede satılamaz.</div>
        <div class="ptable-wrap" id="secK">${secHtml()}</div>
        <div style="display:flex;gap:8px;margin:10px 0 18px;flex-wrap:wrap"><button type="button" class="btn btn-ghost btn-xs" data-turet>${ico("wand-magic-sparkles")} Adet / Paket fiyatını varsayılandan türet</button></div>
        <div class="fgrid">${frow("Eski fiyat (varsayılan çeşit, üstü çizili)",`<div class="inp-suffix">${inp("eski",u.eski??"",{tip:"number",ek:'min="0" step="0.01"'})}<span>₺</span></div>`)}${frow("KDV oranı (fatura)",sel("kdv",[["0","%0"],["1","%1"],["10","%10"],["20","%20"]],u.kdv))}</div>
        <div class="fsec">Bayi Platformu · ÖSF ve satış koşulu</div>
        <div class="fgrid">${frow("Önerilen satış fiyatı (ÖSF, KDV dahil)",`<div class="inp-suffix">${inp("osf",u.osf??"",{tip:"number",ek:'min="0" step="0.05"'})}<span>₺</span></div>`,{ipucu:`Tavsiye niteliğindedir, zorunlu satış fiyatı değildir${u.osfT?" · son güncelleme "+tarih(u.osfT+"T12:00",false):""}`})}${frow("ÖSF birimi (raftaki satış birimi)",sel("osfU",[["adet","Adet"],["paket","Paket"]],u.osfU||S.ayarlar.ticari.osfBirim||"adet"))}</div>
        ${tglRow("ozelSatis",!!(u.ozelSatis&&u.ozelSatis.aktif),"Özel satış koşulu var (sigara, tekel vb.)","Bayi Platformu'nda ürün kartında uyarı gösterilir; yalnız izinli müşteri gruplarına satılır")}
        <div class="fgrid">${frow("Koşul notu",inp("ozelNot",(u.ozelSatis&&u.ozelSatis.not)||"",{ph:"Tekel satış belgesi olan bayilere satılır"}))}${frow("Satılabilecek gruplar",`<div style="display:flex;gap:12px;flex-wrap:wrap;padding-top:6px">${S.musteriGruplari.map(g=>`<label><input type="checkbox" name="og_${g.id}" ${u.ozelSatis&&(u.ozelSatis.gruplar||[]).includes(g.id)?"checked":""}> ${esc(g.ad)}</label>`).join("")}</div>`)}</div>
        <div class="frow"><label>Satılabilecek müşteriler (müşteri seçerek)</label>${musteriSecici("ozelMus",(u.ozelSatis&&u.ozelSatis.musteriler)||[])}<span class="fhint">Koşul açıkken: seçilen gruplar ve müşteriler alabilir; ikisi de boşsa bütün bayiler alabilir, yalnız uyarı gösterilir.</span></div>
        <div class="fsec">B2B kuralları ${SITE_YOK}</div>
        ${frow("Minimum sipariş (MOQ)",`<div class="inp-suffix">${inp("moq",u.moq,{tip:"number",ek:'min="1"'})}<span>birim</span></div>`,{ipucu:"Sitede sepet adedi şu an 1–999 aralığında; MOQ kontrolü eklenmeli"})}
        <div class="frow"><label>Kademeli fiyat (adet arttıkça iskonto)</label><div id="kademeL">${kademeHtml()}</div><button type="button" class="btn btn-ghost btn-xs" data-kekle style="align-self:flex-start">${ico("plus")} Kademe ekle</button></div>`)}
      ${pane("ur","stok","genel",`<div class="bilgi-kutu uyari">${ico("circle-info")} Sitede stok kontrolü ve stok durumu gösterimi yok; satış yalnızca fiyata bağlı. Stok burada iç takip içindir ${SITE_YOK}</div>
        <div class="fgrid-3">${frow("Mevcut stok",`<div class="inp-suffix">${inp("stok",u.stok,{tip:"number",ek:'min="0"'})}<span id="stokBirim">${esc(vars.toLocaleLowerCase("tr"))}</span></div>`,{ipucu:"Varsayılan satış çeşidi biriminde · değişiklik stok hareketi olur"})}${frow("Kritik stok eşiği",inp("kritik",u.kritik,{tip:"number",ek:'min="0"'}))}${frow("Depo / raf",inp("raf",u.raf,{ph:"R1-12"}))}</div>
        ${tglRow("stokTakip",u.stokTakip,"Stok takibi","Kapalıysa siparişte stok düşülmez")}
        <div class="fsec" style="margin-top:16px">Son hareketler</div>
        <div class="ptable-wrap"><table class="kalem-tbl"><thead><tr><th>Tarih</th><th>Tip</th><th class="num">Adet</th><th>Açıklama</th></tr></thead><tbody>${S.stokHar.filter(h=>h.urunId===u.id).slice(0,6).map(h=>`<tr><td>${tarih(h.tarih)}</td><td>${pstat(h.tip,h.tip==="Giriş"?"ok":(h.tip==="Çıkış"?"info":"wait"))}</td><td class="num">${h.adet>0&&h.tip!=="Çıkış"?"+":""}${h.tip==="Çıkış"?-Math.abs(h.adet):h.adet}</td><td>${esc(h.aciklama)}</td></tr>`).join("")||`<tr><td colspan="4" class="mut">Hareket yok</td></tr>`}</tbody></table></div>`)}
      ${pane("ur","sinir","genel",`<div class="fsec" style="margin-top:0">Gramaj / hacim</div>
        <div class="fgrid">${frow("Birim gramajı (1 adet)",`<div style="display:flex;gap:6px">${inp("gramaj",u.gramaj||"",{tip:"number",ek:'min="0" step="0.1"',ph:"örn. 1000"})}${sel("gramajTur",[["g","gram (gr)"],["ml","mililitre (ml)"]],u.gramajTur||"g",'style="width:150px"')}</div>`,{ipucu:`Sitede “Birim Gramaj (g/ml)” · ad: <b>${(()=>{const g=gramajCoz(u.ad);return g?gramajMetin(g.deger,g.tur):"okunamadı";})()}</b>${u.gramajTahmini?" · gramaj tahmini, doğrulayın":""}`})}<div class="frow"><label>Sitedeki sipariş sınırı</label><div class="bilgi-kutu" id="snOnz" style="margin:0"></div></div></div>
        <div class="fsec">Sipariş sınırı ${kat0Ad(u)}</div>
        ${frow("Sınır kaynağı",sel("sinirMod",[["kategori","Kategori sınırı (Site Ayarları › Sipariş Sınırları)"],["ozel","Bu ürüne özel ticari sınır (Excel'deki Min/Maks Sipariş)"],["yok","Sınır yok"]],u.sinir?u.sinir.mod:"kategori"))}
        <div class="fgrid" id="snOzel">${frow("Ticari en az",`<div class="inp-suffix">${inp("tMin",u.sinir&&u.sinir.mod==="ozel"?u.sinir.tMin/1000:"",{tip:"number",ek:'min="0" step="0.1"'})}<span>kg</span></div>`)}${frow("Ticari en fazla",`<div class="inp-suffix">${inp("tMax",u.sinir&&u.sinir.mod==="ozel"?u.sinir.tMax/1000:"",{tip:"number",ek:'min="0.1" step="0.1"'})}<span>kg</span></div>`,{ipucu:"Bireysel üst sınır kategori sınırını aşamaz"})}</div>
        <div class="fsec">Puan</div>
        ${frow("Bu ürünün puanı",`<div class="inp-suffix">${inp("puan",u.puan||"",{tip:"number",ek:'min="0" step="1"',ph:"0 = puan yok"})}<span id="pnBirim">puan / ${esc(vars.toLocaleLowerCase("tr"))}</span></div>`,{ipucu:`1 puan = ${tl(S.puanAyar.deger)} · teslimatta hesaba geçer, sepette TL olarak düşülür`})}`)}
      ${pane("ur","gorsel","genel",`<p class="fhint" style="margin-top:0">Galeri: birden fazla görselde küçük resim sekmeleri ve “1/N” sayacı; büyütmede 2x dosya kullanılır, kaynak boyutundan büyük çizilmez.</p>${yukleAlani("urYukle")}<div style="margin-top:10px"><button type="button" class="btn btn-ghost btn-xs" data-havuz>${ico("images")} Medya havuzundan seç</button></div><div id="galeri">${galeriHtml()}</div>`)}
      ${pane("ur","vitrin","genel",`${tglRow("oneCikan",u.oneCikan,"Öne çıkan ürün","Vitrin › Ürün raflarında hızlı seçim için işaretler")}
        ${frow("Ürün rozeti",sel("rozet",[["","Yok"],"Yeni","Fırsat","Çok Satan","Sınırlı Stok"],u.rozet),{ipucu:"Ürün kartında rozet alanı sitede yok"})}
        ${frow("Sayfa başlığı",inp("seo",u.seo||"",{ph:(u.ad||"Ürün")+" | Azem Toptan"}),{ipucu:"Boşsa sitede: ürün adı + “| Azem Toptan” · meta açıklama: ürün adı + “— Azem Toptan”"})}`)}
      </div></form>`,
    alt_cubuk:`${!yeni&&ed?`<span class="sol"><button class="btn btn-ghost btn-sm" data-sil style="color:var(--danger)">${ico("trash")} Sil</button></span>`:""}<button class="btn btn-ghost btn-sm" data-kapat>${ed?"Vazgeç":"Kapat"}</button>${ed?`<button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`:""}`,
    acilis:c=>{
      const f=$("#urF",c); musteriSeciciBagla(c);
      if(!ed) f.querySelectorAll("input,select,textarea,button:not(.sa-form-tab)").forEach(x=>x.disabled=true);
      const vf=()=>(sec.find(s=>s.tip===vars)||{fiyat:0}).fiyat;
      const kCiz=()=>{ $("#kademeL").innerHTML=kademeHtml(); oz(); };
      const sCiz=()=>setTimeout(sCizNow,0);
      const sCizNow=()=>{ if(!document.body.contains(f)) return; $("#secK").innerHTML=secHtml(); $("#stokBirim").textContent=vars.toLocaleLowerCase("tr"); oz(); };
      const oz=()=>{ kademe.forEach((k,i)=>{ const s=c.querySelector(`[data-ksonuc="${i}"]`); if(s) s.innerHTML=`${tl(vf()*(1-k.oran/100))} / ${esc(vars.toLocaleLowerCase("tr"))}`; }); };
      f.ad.addEventListener("input",()=>{ if(yeni){ f.pid.value=slug(f.ad.value); $("#pidOn").textContent=f.pid.value||"…"; } });
      f.pid.addEventListener("input",()=>$("#pidOn").textContent=f.pid.value||"…");
      f.addEventListener("input",e=>{ const t=e.target, d=t.dataset;
        if(d.kmin) kademe[+d.kmin].min=+t.value; if(d.koran) kademe[+d.koran].oran=+t.value;
        if(d.sfiyat!==undefined){ sec[+d.sfiyat].fiyat=Math.max(0,r2(+t.value||0)); sec[+d.sfiyat].kaynak="Azem"; }
        if(d.sadet!==undefined) sec[+d.sadet].adet=Math.max(0,parseInt(t.value)||0);
        oz(); });
      f.addEventListener("change",e=>{ const t=e.target;
        if(t.dataset.saktif!==undefined){ sec[+t.dataset.saktif].aktif=t.checked; if(!t.checked&&vars===sec[+t.dataset.saktif].tip){ const a=sec.find(s=>s.aktif); vars=a?a.tip:vars; } sCiz(); }
        else if(t.name==="vars"){ vars=t.value; sCiz(); }
        else if(t.dataset.sfiyat!==undefined||t.dataset.sadet!==undefined) sCiz();
      });
      const snCiz=()=>{ if(!document.body.contains(f)) return; const sm=f.sinirMod.value; $("#snOzel").style.display=sm==="ozel"?"":"none"; const tmp={...u,secenekler:sec,gramaj:Number(f.gramaj.value)||0,gramajTur:f.gramajTur.value,sinir:{mod:sm,tMin:(Number(f.tMin.value)||0)*1000,tMax:(Number(f.tMax.value)||0)*1000},varsayilan:vars}; const t=sinirHesap(tmp,"Ticari"), b=sinirHesap(tmp,"Bireysel"), w=x=>x.birim.toLocaleLowerCase("tr"); $("#snOnz").innerHTML=t?`Ticari <b>${sayi(t.minQ)}–${sayi(t.maxQ)} ${w(t)}</b> <small class="mut">(${gramajMetin(t.mn)}–${gramajMetin(t.mx)})</small><br>Bireysel en fazla <b>${sayi(b.maxQ)} ${w(b)}</b><br><small class="mut">${esc(t.kaynak)} · 1 ${w(t)} = ${gramajMetin(t.ug,tmp.gramajTur)}</small>`:`<b>Sınırsız</b><br><small class="mut">${sm==="yok"?"Bu üründe sınır kapalı":(!tmp.gramaj?"Gramaj girilmedi":"Kategori sınırı tanımsız")}</small>`; const pb=$("#pnBirim"); if(pb) pb.textContent="puan / "+vars.toLocaleLowerCase("tr"); };
      f.addEventListener("input",snCiz); f.addEventListener("change",()=>setTimeout(snCiz,0)); snCiz();
      oz();
      const gCiz=()=>$("#galeri").innerHTML=galeriHtml();
      yukleBagla($("#urYukle"),l=>{ l.forEach(x=>{ S.medya.unshift({...x,kullanim:[u.id||"yeni ürün"]}); gorsel.push(x.src); }); gCiz(); toast(l.length+" görsel eklendi","image"); });
      c.addEventListener("click",e=>{
        const t=e.target;
        if(t.closest("[data-turet]")){ const v=sec.find(s=>s.tip===vars); if(!v||!v.fiyat) return toast("Önce varsayılan çeşide fiyat girin","circle-exclamation");
          const birimF=v.fiyat/(v.adet||1); sec.forEach(s=>{ if(s.tip==="Koli"&&s.tip!==vars) return; if(s.tip!==vars){ if(s.tip==="Paket"&&!s.adet) return; s.fiyat=r2(birimF*(s.tip==="Adet"?1:s.adet)); s.aktif=true; s.kaynak="Türetilmiş"; } }); sCiz(); toast("Fiyatlar türetildi (Koli türetilmez)","wand-magic-sparkles"); }
        if(t.closest("[data-kekle]")){ const son=kademe[kademe.length-1]; kademe.push({min:son?son.min*2:10,oran:son?son.oran+2:3}); kCiz(); }
        const ks=t.closest("[data-ksil]"); if(ks){ kademe.splice(+ks.dataset.ksil,1); kCiz(); }
        const gs=t.closest("[data-gsil]"); if(gs){ gorsel.splice(+gs.dataset.gsil,1); gCiz(); }
        const gk=t.closest("[data-gkapak]"); if(gk){ const [x]=gorsel.splice(+gk.dataset.gkapak,1); gorsel.unshift(x); gCiz(); }
        if(t.closest("[data-havuz]")) medyaSec(false).then(l=>{ if(l){ l.forEach(x=>{ gorsel.push(x.src); if(!x.kullanim.includes(u.id)) x.kullanim.push(u.id); }); gCiz(); } });
        if(t.closest("[data-sil]")) urunSil([u.id]);
        if(t.closest("[data-kaydet]")){
          if(!zorunluKontrol(f)) return;
          const v=formVeri(f), pid=slug(v.pid||v.ad);
          const hata=(alan,msg,sekme="genel")=>{ const r=f[alan].closest(".frow"); r.classList.add("has-error"); if(!r.querySelector(".ferr")) r.insertAdjacentHTML("beforeend",'<span class="ferr"></span>'); r.querySelector(".ferr").textContent=msg; $(`[data-sekmeler="ur"] [data-ad="${sekme}"]`,c).click(); };
          if(S.urunler.some(x=>x!==u&&x.kod===v.kod)) return hata("kod","Bu barkod başka bir üründe kayıtlı");
          if(S.urunler.some(x=>x!==u&&x.id===pid)) return hata("pid","Bu ürün adresi kullanılıyor");
          if(!sec.some(s=>s.aktif)) return toast("En az bir satış çeşidi sitede açık olmalı","circle-exclamation");
          if(v.sinirMod==="ozel"&&!(Number(v.tMax)>0&&Number(v.tMin)>=0&&Number(v.tMin)<Number(v.tMax))){ $('[data-sekmeler="ur"] [data-ad="sinir"]',c).click(); return toast("Ticari sınırda en az, en fazladan küçük olmalı","circle-exclamation"); }
          const ad=sec.find(s=>s.aktif&&s.tip!=="Adet"&&!(s.adet>1)); if(ad){ $('[data-sekmeler="ur"] [data-ad="fiyat"]',c).click(); return toast(`${ad.tip} için içerik adedi girin (en az 2)`,"circle-exclamation"); }
          const eskiF=u.fiyat, eskiS=u.stok, eskiId=u.id;
          const osfY=v.osf===""||v.osf==null?null:r2(Number(v.osf)); if(!yeni&&osfY!==null&&osfY!==u.osf){ S.fiyatGecmis.unshift({t:nowIso(),urunId:u.id,tur:"ÖSF",eski:u.osf??null,yeni:osfY,kim:AKTIF_KUL[AKTIF_ROL],not:"Ürün formu"}); u.osfT=nowIso().slice(0,10); }
          if(!yeni&&sec.find(s=>s.tip===vars)&&u.fiyat!==sec.find(s=>s.tip===vars).fiyat) S.fiyatGecmis.unshift({t:nowIso(),urunId:u.id,tur:"Liste",eski:u.fiyat,yeni:sec.find(s=>s.tip===vars).fiyat,kim:AKTIF_KUL[AKTIF_ROL],not:"Ürün formu"});
          if(yeni&&osfY!==null) u.osfT=nowIso().slice(0,10);
          u.osf=osfY; u.osfU=v.osfU||S.ayarlar.ticari.osfBirim||"adet"; u.ozelSatis={aktif:!!v.ozelSatis,not:v.ozelNot||"",gruplar:S.musteriGruplari.filter(g=>v["og_"+g.id]).map(g=>g.id),musteriler:musteriSecilen(f,"ozelMus")};
          Object.assign(u,{id:pid,ad:v.ad,kisa:v.kisa,marka:v.marka,kod:v.kod,sku:v.sku,aciklama:v.aciklama,aktif:v.aktif,secenekler:sec,varsayilan:vars,moq:v.moq||1,eski:v.eski||null,kdv:Number(v.kdv),
            stok:Math.max(0,v.stok||0),kritik:v.kritik||0,raf:v.raf,stokTakip:v.stokTakip,oneCikan:v.oneCikan,rozet:v.rozet,seo:v.seo,kat:katIdYolu(v.kat),
            kademe:kademe.filter(k=>k.min>0).sort((a,b)=>a.min-b.min),gorsel,gramaj:Number(v.gramaj)||0,gramajTur:v.gramajTur||"g",sinir:{mod:v.sinirMod,tMin:v.sinirMod==="ozel"?Math.round((Number(v.tMin)||0)*1000):0,tMax:v.sinirMod==="ozel"?Math.round((Number(v.tMax)||0)*1000):0},puan:Math.max(0,Math.floor(Number(v.puan)||0))});
          urunSenk(u);
          if(eskiId&&eskiId!==u.id){ /* adres değişti: tüm bağlı kayıtları taşı */
            S.siparisler.forEach(s=>s.kalemler.forEach(k=>{ if(k.urunId===eskiId) k.urunId=u.id; }));
            S.cariler.forEach(cr=>cr.favoriler=cr.favoriler.map(x=>x===eskiId?u.id:x));
            S.vitrin.raflar.forEach(r=>r.urunler=r.urunler.map(x=>x===eskiId?u.id:x));
            S.vitrin.promolar.concat(S.vitrin.slaytlar).forEach(p=>{ if(p.link.tur==="product"&&p.link.deger===eskiId) p.link.deger=u.id; });
            S.stokHar.forEach(h=>{ if(h.urunId===eskiId) h.urunId=u.id; });
            log("Ürün adresi değişti","urunler",`${eskiId} → ${u.id} · bağlantılar güncellendi`,"uyari"); }
          if(!S.markalar.some(b=>b.ad===u.marka)) S.markalar.push({id:uid("b"),ad:u.marka,slug:slug(u.marka),aktif:true,logo:"",aciklama:""});
          if(yeni){ S.urunler.unshift(u); log("Ürün eklendi","urunler",u.ad); }
          else{
            if(eskiF!==u.fiyat) log("Fiyat güncellendi","urunler",`${u.ad} · ${u.varsayilan} ${tl(eskiF)} → ${tl(u.fiyat)}`,"kritik");
            log("Ürün güncellendi","urunler",u.ad);
          }
          if(eskiS!==u.stok&&!yeni){ S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:u.id,tip:"Düzeltme",adet:u.stok-eskiS,aciklama:"Ürün kartından düzeltme",kullanici:AKTIF_KUL[AKTIF_ROL]}); log("Stok düzeltme","stok",`${u.ad} · ${eskiS} → ${u.stok}`,"kritik"); }
          cekKapat(); toast(yeni?"Ürün eklendi":"Ürün kaydedildi"); yenile();
        }
      });
    }});
}

/* =========================================================
   MARKALAR
   ========================================================= */
P["markalar"] = m => {
  const ed=duzenleyebilir("markalar");
  const l=[...S.markalar].sort((a,b)=>a.ad.localeCompare(b.ad,"tr"));
  const satSay=b=>S.urunler.filter(u=>u.marka===b.ad&&satilabilir(u)).length;
  const harf=b=>{ const h=b.ad[0].toLocaleUpperCase("tr"); return /[A-ZÇĞİÖŞÜ]/.test(h)?h:"Diğer"; };
  m.innerHTML = pageHead("Markalar",`${l.length} marka · sitede ${l.filter(b=>b.aktif&&satSay(b)>0).length} marka listeleniyor (markalar.html, A–Z gruplu)`,`<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-yeni>${ico("plus")} Yeni marka</button>`:""}`)+
  `<div class="pnl-card"><div class="pc-body" style="padding-bottom:0"><div class="bilgi-kutu">Sitede yalnızca <b>satılabilir (fiyatı 0'dan büyük) ürünü olan</b> markalar listelenir; çipte “Marka (ürün sayısı)” yazar ve <span class="mono">kategori.html?marka=&lt;slug&gt;</span> adresine gider.</div></div>
  <div class="ptable-wrap"><table class="ptable kartla gz1 gz3"><thead><tr><th>Harf</th><th>Marka</th><th>Slug</th><th class="num">Ürün</th><th class="num">Satılabilir</th><th>Sitede</th><th>Aktif</th><th></th></tr></thead><tbody>
  ${l.map(b=>{const ur=S.urunler.filter(u=>u.marka===b.ad), ss=satSay(b);return `<tr><td data-l="Harf"><span class="kb-sira-no">${harf(b)}</span></td><td class="t-ana"><div class="t-urun"><span class="u-img">${b.logo?`<img src="${b.logo}" alt="">`:`<b style="font-size:12px">${esc(b.ad.slice(0,2))}</b>`}</span><span><b>${esc(b.ad)}</b><small>${esc(b.aciklama||"—")}</small></span></div></td><td data-l="Slug"><span class="mono">${esc(b.slug)}</span></td><td class="num" data-l="Ürün"><button class="pc-link" data-mrk="${esc(b.ad)}">${ur.length}</button></td><td class="num" data-l="Satılabilir">${ss}</td><td data-l="Sitede">${b.aktif&&ss?pstat("Listeleniyor","ok"):pstat(ss?"Pasif":"Satılabilir ürün yok","wait")}</td><td data-l="Aktif">${tgl("",b.aktif,`data-ba="${b.id}" ${ed?"":"disabled"}`)}</td><td class="acts">${ed?`<button class="ka-btn" data-duz="${b.id}">${ico("pen")}</button><button class="ka-btn del" data-sil="${b.id}" ${ur.length?"disabled title='Ürünü olan marka silinemez'":""}>${ico("trash")}</button>`:""}</td></tr>`;}).join("")}
  </tbody></table></div></div>`;
  const form=b=>{ const yeni=!b; b=b||{id:uid("b"),ad:"",slug:"",aktif:true,logo:"",aciklama:""}; let logo=b.logo;
    cekmece({baslik:yeni?"Yeni marka":esc(b.ad),govde:`<form id="mF" novalidate>${frow("Marka adı",inp("ad",b.ad,{z:true}),{z:true})}${frow("Slug",inp("slug",b.slug,{ph:"otomatik"}),{ipucu:"kategori.html?marka=<slug>"})}${frow("Açıklama",txt("aciklama",b.aciklama,2))}
      <div class="frow"><label>Logo ${SITE_YOK}</label>${yukleAlani("mYuk",false)}<div id="mLogo" style="margin-top:10px">${logo?`<img src="${logo}" alt="" style="max-height:60px">`:""}</div></div>${tglRow("aktif",b.aktif,"Aktif","Pasif marka markalar sayfasında ve marka filtresinde görünmez")}</form>`,
      alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
      acilis:c=>{ const f=$("#mF",c); f.ad.addEventListener("input",()=>{ if(yeni) f.slug.value=slug(f.ad.value); });
        yukleBagla($("#mYuk",c),l2=>{ logo=l2[0].src; S.medya.unshift({...l2[0],kullanim:["marka"]}); $("#mLogo").innerHTML=`<img src="${logo}" alt="" style="max-height:60px">`; });
        c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f); const eski=b.ad; const sl=slug(v.slug||v.ad);
          if(S.markalar.some(x=>x!==b&&(x.ad.toLocaleLowerCase("tr")===v.ad.toLocaleLowerCase("tr")||x.slug===sl))) return toast("Bu ad veya slug başka markada var","circle-exclamation");
          Object.assign(b,{ad:v.ad,slug:sl,aciklama:v.aciklama,aktif:v.aktif,logo}); if(!yeni&&eski!==b.ad) S.urunler.filter(u=>u.marka===eski).forEach(u=>u.marka=b.ad);
          if(yeni) S.markalar.push(b); log(yeni?"Marka eklendi":"Marka güncellendi","markalar",b.ad); cekKapat(); toast("Marka kaydedildi"); yenile(); }); }}); };
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-yeni]")) return form(null);
    if(t.closest("[data-csv]")) return csvIndir("markalar",["Marka","Slug","Ürün sayısı","Satılabilir ürün","Sitede","Aktif"],l.map(b=>[b.ad,b.slug,S.urunler.filter(u=>u.marka===b.ad).length,satSay(b),b.aktif&&satSay(b)?"Evet":"Hayır",b.aktif?"Evet":"Hayır"]));
    const d=t.closest("[data-duz]"); if(d) return form(S.markalar.find(b=>b.id===d.dataset.duz));
    const mk=t.closest("[data-mrk]"); if(mk){ UF.marka=mk.dataset.mrk; UF.sayfa=1; return git("urunler"); }
    const s=t.closest("[data-sil]"); if(s&&!s.disabled){ const b=S.markalar.find(x=>x.id===s.dataset.sil); onayla({baslik:`"${b.ad}" silinsin mi?`,metin:"Marka listeden kaldırılır.",ok:"Sil"}).then(ok=>{ if(ok){ S.markalar=S.markalar.filter(x=>x!==b); log("Marka silindi","markalar",b.ad,"uyari"); yenile(); } }); } };
  m.onchange=e=>{ const t=e.target; const b=S.markalar.find(x=>x.id===t.dataset.ba); if(!b) return; b.aktif=t.checked; log("Marka güncellendi","markalar",b.ad+" · "+(b.aktif?"aktif":"pasif")); toast("Kaydedildi"); yenile(); };
};

/* =========================================================
   6 · STOK VE ENVANTER
   ========================================================= */
const SF = {sekme:"hizli",d:"Tümü",q:"",sayfa:1,tip:"",hsayfa:1,deg:{}};
P["stok"] = m => {
  if(SAYFA_ON.stok){ SF.d=SAYFA_ON.stok; SF.sekme="hizli"; delete SAYFA_ON.stok; }
  const ed=duzenleyebilir("stok");
  const aktif=S.urunler.filter(u=>u.aktif), krt=aktif.filter(u=>stokDurum(u)==="Kritik"), yok=aktif.filter(u=>stokDurum(u)==="Tükendi");
  const q=SF.q.toLocaleLowerCase("tr");
  const l=S.urunler.filter(u=>(SF.d==="Tümü"||stokDurum(u)===SF.d)&&(!q||(u.ad+" "+u.kod+" "+u.sku+" "+u.raf).toLocaleLowerCase("tr").includes(q))).sort((a,b)=>a.stok/Math.max(a.kritik,1)-b.stok/Math.max(b.kritik,1));
  const p=sayfala(l,SF.sayfa,12); SF.sayfa=p.sayfa;
  const hl=S.stokHar.filter(h=>!SF.tip||h.tip===SF.tip); const hp=sayfala(hl,SF.hsayfa,12); SF.hsayfa=hp.sayfa;
  const degSay=Object.keys(SF.deg).length;
  m.innerHTML = pageHead("Stok ve Envanter","Stok giriş/çıkış hareketleri, hızlı güncelleme ve kritik eşik takibi",
    `<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} ${SF.sekme==="hizli"?"Stok listesi":"Hareketler"} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-hareket>${ico("plus")} Stok hareketi</button>`:""}`)+
  `<div class="kpi-grid">${kpi("boxes-stacked",sayi(aktif.length),"Aktif SKU","","info")}${kpi("cubes",sayi(aktif.reduce((a,u)=>a+u.stok,0)),"Toplam stok (koli/paket)",`Değer: ${tlK(aktif.reduce((a,u)=>a+u.stok*u.fiyat,0))}`,"ok")}${kpi("triangle-exclamation",krt.length,"Kritik eşik altında","","wait")}${kpi("ban",yok.length,"Tükenen ürün","Sitede “Tükendi” görünür","warm")}</div>
  ${stokTicariKart()}<div class="page-tabs">${sekmeHtml("st",[["hizli","Hızlı stok güncelleme","bolt"],["hareket","Stok hareketleri","right-left"]],SF.sekme)}</div>
  <div class="pnl-card">
   ${SF.sekme==="hizli"?`<div class="filter-bar"><div class="fb-search">${ico("barcode")}<input type="search" id="sQ" placeholder="Barkod okutun veya ürün/raf arayın" value="${esc(SF.q)}"></div>${chipHtml(["Tümü","Stokta","Kritik","Tükendi"].map(d=>[d,d,S.urunler.filter(u=>d==="Tümü"||stokDurum(u)===d).length]),SF.d,"data-sd")}</div>
    ${degSay&&ed?`<div class="toplu-bar open"><b>${degSay} üründe kaydedilmemiş değişiklik</b><button class="btn btn-ghost btn-xs" data-kaydet-hepsi style="margin-left:auto">${ico("check")} Tümünü kaydet</button><button class="btn btn-ghost btn-xs" data-iptal>${ico("rotate-left")} Geri al</button></div>`:""}
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Ürün</th><th>Raf</th><th class="num">Eşik</th><th>Durum</th><th>Stok</th><th></th></tr></thead><tbody>
    ${p.dilim.map(u=>{const sd=stokDurum(u), dv=SF.deg[u.id];return `<tr><td class="t-ana"><div class="t-urun"><span class="u-img">${urunImg(u)}</span><span><b>${esc(u.ad)}</b><small class="mono">${u.kod} · ${esc(u.birim)}</small></span></div></td><td data-l="Raf">${esc(u.raf||"—")}</td><td class="num" data-l="Eşik">${u.kritik}</td><td data-l="Durum">${pstat(sd,stokStil[sd])}</td>
      <td data-l="Stok"><div style="display:flex;gap:6px;align-items:center;justify-content:flex-end">${ed?`<button class="ka-btn" data-eks="${u.id}" aria-label="Azalt">${ico("minus")}</button><input class="finput" type="number" min="0" value="${dv??u.stok}" data-sinp="${u.id}" style="width:84px;height:34px;border-radius:8px;padding:0 8px;text-align:right;${dv!==undefined?"border-color:var(--acc);background:var(--info-tint)":""}" aria-label="Stok"><button class="ka-btn" data-art="${u.id}" aria-label="Artır">${ico("plus")}</button>`:`<b>${u.stok}</b>`}</div></td>
      <td class="acts">${ed&&dv!==undefined?`<button class="btn btn-2 btn-xs" data-skaydet="${u.id}">Kaydet</button>`:`<button class="ka-btn" data-ukart="${u.id}" title="Ürün kartı">${ico("arrow-up-right-from-square")}</button>`}</td></tr>`;}).join("")}
    </tbody></table>${p.top?"":bosHtml("Ürün yok","box-open")}</div>${pagerHtml(p)}`
   :`<div class="filter-bar">${chipHtml([["","Tümü",S.stokHar.length],["Giriş","Giriş",S.stokHar.filter(h=>h.tip==="Giriş").length],["Çıkış","Çıkış",S.stokHar.filter(h=>h.tip==="Çıkış").length],["Düzeltme","Düzeltme",S.stokHar.filter(h=>h.tip==="Düzeltme").length]],SF.tip,"data-ht")}</div>
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Tarih</th><th>Ürün</th><th>Tip</th><th class="num">Miktar</th><th>Açıklama / belge</th><th>Kullanıcı</th></tr></thead><tbody>
    ${hp.dilim.map(h=>{const u=urunBul(h.urunId);const mik=h.tip==="Çıkış"?-Math.abs(h.adet):h.adet;return `<tr><td data-l="Tarih">${tarih(h.tarih)}</td><td class="t-ana" style="white-space:normal"><b>${esc(u?u.ad:"(silinmiş ürün)")}</b></td><td data-l="Tip">${pstat(h.tip,h.tip==="Giriş"?"ok":(h.tip==="Çıkış"?"info":"wait"))}</td><td class="num" data-l="Miktar"><b style="color:${mik>=0?"var(--ok)":"var(--danger)"}">${mik>0?"+":""}${mik}</b></td><td data-l="Açıklama">${esc(h.aciklama)}</td><td data-l="Kullanıcı">${esc(h.kullanici)}</td></tr>`;}).join("")}
    </tbody></table>${hp.top?"":bosHtml("Hareket yok","right-left")}</div>${pagerHtml(hp)}`}
  </div>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="st"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{SF.sekme=b.dataset.ad;yenile();}));
  const qi=$("#sQ"); if(qi){ qi.addEventListener("input",()=>{SF.q=qi.value;SF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#sQ");n.focus();n.setSelectionRange(c,c);});
    qi.addEventListener("keydown",e=>{ if(e.key==="Enter"){ const u=S.urunler.find(x=>x.kod===qi.value.trim()); if(u){ SF.q=u.kod; yenile(); setTimeout(()=>{const i=$(`[data-sinp="${u.id}"]`); i&&i.select();},30);} } }); }
  const kaydet=id=>{ const u=urunBul(id), yeni=Math.max(0,Number(SF.deg[id])||0), fark=yeni-u.stok; if(fark){ u.stok=yeni; S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:id,tip:fark>0?"Giriş":"Çıkış",adet:Math.abs(fark),aciklama:"Hızlı stok güncelleme",kullanici:AKTIF_KUL[AKTIF_ROL]}); log("Stok güncellendi","stok",`${u.ad} · ${fark>0?"+":""}${fark}`,"kritik"); } delete SF.deg[id]; };
  m.onclick=e=>{ const t=e.target;
    if(stokTicariOlay(t)) return;
    const c=t.closest("[data-sd]"); if(c){SF.d=c.dataset.sd;SF.sayfa=1;return yenile();}
    const ht=t.closest("[data-ht]"); if(ht){SF.tip=ht.dataset.ht;SF.hsayfa=1;return yenile();}
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ if(SF.sekme==="hizli") SF.sayfa=+pg.dataset.sayfa; else SF.hsayfa=+pg.dataset.sayfa; return yenile(); }
    const a=t.closest("[data-art],[data-eks]"); if(a){ const id=a.dataset.art||a.dataset.eks, u=urunBul(id); const v=(SF.deg[id]??u.stok)+(a.dataset.art?1:-1); SF.deg[id]=Math.max(0,v); if(SF.deg[id]===u.stok) delete SF.deg[id]; return yenile(); }
    const sk=t.closest("[data-skaydet]"); if(sk){ kaydet(sk.dataset.skaydet); toast("Stok kaydedildi","warehouse"); return yenile(); }
    if(t.closest("[data-kaydet-hepsi]")){ const n=Object.keys(SF.deg).length; Object.keys(SF.deg).forEach(kaydet); toast(n+" ürünün stoku kaydedildi","warehouse"); return yenile(); }
    if(t.closest("[data-iptal]")){ SF.deg={}; return yenile(); }
    const uk=t.closest("[data-ukart]"); if(uk) return urunForm(uk.dataset.ukart);
    if(t.closest("[data-hareket]")) return stokHareketForm();
    if(t.closest("[data-csv]")) return SF.sekme==="hizli"?csvIndir("stok-listesi",["Barkod","Ürün","Birim","Raf","Stok","Kritik eşik","Durum","Stok değeri"],l.map(u=>[u.kod,u.ad,u.birim,u.raf,u.stok,u.kritik,stokDurum(u),r2(u.stok*u.fiyat)]))
      :csvIndir("stok-hareketleri",["Tarih","Barkod","Ürün","Tip","Miktar","Açıklama","Kullanıcı"],hl.map(h=>{const u=urunBul(h.urunId);return [tarih(h.tarih),u?u.kod:"",u?u.ad:"",h.tip,h.tip==="Çıkış"?-Math.abs(h.adet):h.adet,h.aciklama,h.kullanici];}));
  };
  m.onchange=e=>{ const t=e.target; if(t.dataset.sinp){ const u=urunBul(t.dataset.sinp), v=Math.max(0,parseInt(t.value)||0); if(v===u.stok) delete SF.deg[u.id]; else SF.deg[u.id]=v; setTimeout(yenile,0); } };
};
function stokHareketForm(){
  cekmece({baslik:"Stok hareketi",alt:"Giriş (irsaliye/alım), çıkış (fire/iade) veya sayım düzeltmesi",
    govde:`<form id="shF">${frow("Ürün",`<select class="finput" name="urun" data-zorunlu><option value="">Ürün seçin</option>${S.urunler.map(u=>`<option value="${u.id}">${esc(u.ad)} · ${u.kod}</option>`).join("")}</select>`,{z:true})}
      <div class="fgrid">${frow("Hareket tipi",sel("tip",[["Giriş","Giriş (+)"],["Çıkış","Çıkış (−)"],["Düzeltme","Sayım düzeltmesi (yeni değer)"]],"Giriş"))}${frow("Miktar",inp("adet","",{tip:"number",z:true,ek:'min="0"'}),{z:true})}</div>
      ${frow("Belge / açıklama",inp("aciklama","",{ph:"İrsaliye no, tedarikçi, fire nedeni…"}))}<div class="bilgi-kutu" id="shOz">Ürün seçin.</div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#shF",c); const oz=()=>{ const v=formVeri(f), u=urunBul(v.urun); if(!u){$("#shOz").textContent="Ürün seçin.";return;} const a=v.adet||0; const y=v.tip==="Giriş"?u.stok+a:(v.tip==="Çıkış"?Math.max(0,u.stok-a):a); $("#shOz").innerHTML=`Mevcut: <b>${u.stok}</b> → Yeni: <b>${y}</b> ${esc(u.birim.toLocaleLowerCase("tr"))} ${y<=u.kritik?pstat(y<=0?"Tükenecek":"Kritik eşik altı",y<=0?"warm":"wait"):""}`; };
      f.addEventListener("input",oz); f.addEventListener("change",oz);
      c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f), u=urunBul(v.urun), a=Math.max(0,v.adet||0), once=u.stok;
        u.stok=v.tip==="Giriş"?u.stok+a:(v.tip==="Çıkış"?Math.max(0,u.stok-a):a);
        S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:u.id,tip:v.tip,adet:v.tip==="Düzeltme"?u.stok-once:a,aciklama:v.aciklama||"-",kullanici:AKTIF_KUL[AKTIF_ROL]});
        log("Stok hareketi","stok",`${u.ad} · ${v.tip} · ${once} → ${u.stok}`,"kritik"); cekKapat(); toast("Stok hareketi kaydedildi","warehouse"); yenile(); }); }});
}

/* =========================================================
   MEDYA HAVUZU
   ========================================================= */
const MF={q:""};
P["medya"] = m => {
  const ed=duzenleyebilir("medya");
  const l=S.medya.filter(x=>!MF.q||x.ad.toLocaleLowerCase("tr").includes(MF.q.toLocaleLowerCase("tr")));
  const kb=S.medya.reduce((a,x)=>a+x.boyut,0)/1024;
  m.innerHTML = pageHead("Medya Havuzu",`${S.medya.length} görsel · ${kb>1024?(kb/1024).toFixed(1)+" MB":Math.round(kb)+" KB"} · ürün, vitrin, marka ve kampanya görselleri`,"")+
  `<div class="pnl-card"><div class="pc-body">${ed?yukleAlani("mdYuk"):""}</div>
    <div class="filter-bar" style="border-top:1px solid var(--line)"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="mdQ" placeholder="Dosya adı ara" value="${esc(MF.q)}"></div></div>
    <div class="pc-body">${l.length?`<div class="medya-grid">${l.map(x=>`<div class="medya-k"><div class="mk-img"><img src="${x.src}" alt="${esc(x.ad)}"></div><div class="mk-t"><b title="${esc(x.ad)}">${esc(x.ad)}</b><small>${Math.round(x.boyut/1024)} KB · ${x.kullanim.length?x.kullanim.length+" kullanım":"kullanılmıyor"}</small></div>${ed?`<button class="ka-btn del mk-sil" data-msil="${x.id}" aria-label="Sil">${ico("trash")}</button>`:""}</div>`).join("")}</div>`:bosHtml("Henüz görsel yok · yukarıdan yükleyin (ürün kartında ve vitrinde kullanılabilir)","images")}</div></div>`;
  yukleBagla($("#mdYuk"),l2=>{ S.medya.unshift(...l2); log("Medya yüklendi","medya",l2.length+" görsel"); toast(l2.length+" görsel yüklendi","image"); yenile(); });
  const qi=$("#mdQ"); qi.addEventListener("input",()=>{MF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#mdQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const s=e.target.closest("[data-msil]"); if(!s) return; const x=S.medya.find(y=>y.id===s.dataset.msil);
    onayla({baslik:"Görsel silinsin mi?",metin:x.kullanim.length?`Bu görsel <b>${x.kullanim.length}</b> yerde kullanılıyor; kullanıldığı yerlerden de kaldırılacak.`:"Görsel havuzdan kaldırılacak.",ok:"Sil"}).then(ok=>{ if(!ok) return;
      S.urunler.forEach(u=>u.gorsel=u.gorsel.filter(g=>g!==x.src)); [...S.vitrin.slaytlar,...S.vitrin.promolar].forEach(v=>{ if(v.gorsel===x.src) v.gorsel=""; });
      S.medya=S.medya.filter(y=>y!==x); log("Medya silindi","medya",x.ad,"uyari"); yenile(); }); };
};
