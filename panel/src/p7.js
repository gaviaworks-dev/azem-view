/* =========================================================
   4 · SİPARİŞ, TEKLİF VE SEVKİYAT
   site şeması: azem-siparisler {no, tarih, durum(ORDER_STEPS), lines, totals, adres, teslimat, odeme, fatura}
   ========================================================= */
const OF = {sekme:"siparis",d:"Tümü",q:"",donem:"",odeme:"",teslimat:"",tip:"",sayfa:1};
/* sipariş kalemini ürünün varsayılan birimine çevir (stok varsayılan birimde tutulur) */
const stokMiktar = (k,u) => u ? Math.max(1,Math.round(k.adet*(k.birim===u.birim?1:((k.birimAdet||1)/(u.adet||1))))) : 0;
P["siparisler"] = m => {
  if(SAYFA_ON.siparisler){ OF.d=SAYFA_ON.siparisler; OF.sekme="siparis"; OF.sayfa=1; delete SAYFA_ON.siparisler; }
  if(SAYFA_AC.siparisler){ const no=SAYFA_AC.siparisler; delete SAYFA_AC.siparisler; setTimeout(()=>siparisDetay(no),50); }
  const ed=duzenleyebilir("siparisler");
  const q=OF.q.toLocaleLowerCase("tr");
  const l=S.siparisler.filter(s=>{
    if(OF.d!=="Tümü"&&s.durum!==OF.d) return false;
    if(OF.donem && (BUGUN-new Date(s.tarih))/864e5>=+OF.donem) return false;
    if(OF.odeme && s.odeme!==OF.odeme) return false;
    if(OF.teslimat && s.teslimat!==OF.teslimat) return false;
    if(OF.tip && cariBul(s.cariId).tip!==OF.tip) return false;
    const c=cariBul(s.cariId); if(q && !(s.no+" "+cariAd(c)+" "+c.ad+" "+c.soyad+" "+c.telefon+" "+(s.kargo.takip||"")+" "+(s.faturaNo||"")).toLocaleLowerCase("tr").includes(q)) return false;
    return true; });
  const p=sayfala(l,OF.sayfa,12); OF.sayfa=p.sayfa;
  const ciro=l.filter(s=>s.durum!=="İptal").reduce((a,s)=>a+sipToplam(s).genel,0);
  m.innerHTML = pageHead("Siparişler",`${S.siparisler.length} sipariş · listelenen ciro ${tlK(ciro)} (KDV dahil) · durum adımları sitedeki “Sipariş Durumu” ile aynı`,
    `<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-yeni>${ico("plus")} Manuel sipariş</button>`:""}`)+
  `<div class="page-tabs">${sekmeHtml("sp",[["siparis","Siparişler","receipt"],["sepet",`Açık sepetler (${S.sepetler.length})`,"cart-arrow-down"]],OF.sekme)}</div>
  <div class="pnl-card">${OF.sekme==="siparis"?`
    <div class="chip-bar">${chipHtml([["Tümü","Tümü",S.siparisler.length],...DURUMLAR.map(d=>[d,d,S.siparisler.filter(s=>s.durum===d).length])],OF.d,"data-od")}</div>
    <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="oQ" placeholder="Sipariş no, üye, telefon, takip veya fatura no" value="${esc(OF.q)}"></div>
      <select class="fsel" id="oDon"><option value="">Tüm tarihler</option>${[["1","Bugün"],["7","Son 7 gün"],["30","Son 30 gün"],["183","Son 6 ay"]].map(([v,t])=>`<option value="${v}" ${OF.donem===v?"selected":""}>${t}</option>`).join("")}</select>
      <select class="fsel" id="oTip"><option value="">Ticari + bireysel</option>${["Ticari","Bireysel"].map(o=>`<option value="${o}" ${OF.tip===o?"selected":""}>${o} siparişler</option>`).join("")}</select>
      <select class="fsel" id="oTes"><option value="">Tüm teslimat yöntemleri</option>${TESLIMATLAR.map(o=>`<option ${OF.teslimat===o?"selected":""}>${o}</option>`).join("")}</select>
      <select class="fsel" id="oOde"><option value="">Tüm ödeme yöntemleri</option>${ODEMELER.map(o=>`<option ${OF.odeme===o?"selected":""}>${o}</option>`).join("")}</select></div>
    <div class="ptable-wrap"><table class="ptable kartla gz4 gz7"><thead><tr><th>Sipariş</th><th>Tarih</th><th>Üye</th><th>Teslimat</th><th class="num">Ürün</th><th class="num">Toplam</th><th>Ödeme</th><th>Durum</th><th></th></tr></thead><tbody>
    ${p.dilim.map(s=>{const t=sipToplam(s),c=cariBul(s.cariId);return `<tr class="tik" data-ac="${s.no}"><td class="t-ana"><b>${s.no}</b>${s.not?` <i class="fa-regular fa-note-sticky mut" title="Not var"></i>`:""}${s.kaynak!=="Web"?` <span class="etk">${esc(s.kaynak)}</span>`:""}</td><td data-l="Tarih">${tarih(s.tarih)}</td><td data-l="Üye"><b>${esc(cariAd(c))}</b><br><small class="mut">${esc(c.tip)} · ${esc(s.adres.ilce)}/${esc(s.adres.il)}</small></td><td data-l="Teslimat"><small>${s.teslimat==="Mağazadan teslim al"?ico("store")+" Mağazadan":ico("truck")+" Kargo"}</small></td><td class="num" data-l="Ürün">${s.kalemler.length}</td><td class="num" data-l="Toplam"><b>${tl(t.genel)}</b>${t.isk?`<br><small class="mut">kupon −${tl(t.isk)}</small>`:""}</td><td data-l="Ödeme"><small>${esc(s.odeme)}</small><br>${pstat(s.odemeDurum,s.odemeDurum==="Ödendi"?"ok":"wait")}</td><td data-l="Durum">${pstat(s.durum,DURUM_STIL[s.durum])}</td><td class="acts"><button class="ka-btn" data-ac="${s.no}" aria-label="Detay">${ico("chevron-right")}</button></td></tr>`;}).join("")}
    </tbody></table>${p.top?"":bosHtml("Filtreye uyan sipariş yok","receipt")}</div>${pagerHtml(p)}`
  :`<div class="pc-body" style="padding-bottom:0"><div class="bilgi-kutu">Sitede sepete eklenip ödemesi tamamlanmayan sepetler (azem-sepet · satır anahtarı <span class="mono">id~birim</span>). Sepet sayacı kalem sayısını gösterir; adet 1–999.</div></div>
    <div class="ptable-wrap"><table class="ptable kartla gz4"><thead><tr><th>Alıcı</th><th>Sepet</th><th class="num">Ara toplam</th><th>Kargo</th><th>Son işlem</th><th></th></tr></thead><tbody>
    ${S.sepetler.map(s=>{const c=s.cariId?cariBul(s.cariId):null, ara=sepetAra(s);return `<tr><td class="t-ana"><b>${esc(c?cariAd(c):"Misafir")}</b><br><small class="mut">${esc(c?telBicim(c.telefon):s.misafir)}</small></td><td data-l="Sepet" style="white-space:normal">${s.satirlar.map(x=>{const u=urunBul(x.urunId);return `<span class="etk" style="margin:2px 2px 2px 0">${x.adet} × ${esc(x.birim)} · ${esc(u?u.ad.slice(0,26):"?")}</span>`;}).join("")}</td><td class="num" data-l="Ara toplam"><b>${tl(ara)}</b></td><td data-l="Kargo">${ara>=S.ayarlar.ucretsizKargo?pstat("Ücretsiz","ok"):`<small class="mut">${tl(S.ayarlar.ucretsizKargo-ara)} kaldı</small>`}</td><td data-l="Son işlem">${once(s.son)}</td><td class="acts">${c&&ed?`<button class="btn btn-ghost btn-xs" data-hatirlat="${s.id}">${ico("envelope")} Hatırlat</button> <button class="btn btn-ghost btn-xs" data-sepsip="${s.id}">${ico("cart-plus")} Siparişe çevir</button>`:""}${ed?`<button class="ka-btn del" data-sepsil="${s.id}" aria-label="Sil">${ico("trash")}</button>`:""}</td></tr>`;}).join("")}
    </tbody></table>${S.sepetler.length?"":bosHtml("Açık sepet yok","cart-shopping")}</div>`}</div>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="sp"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{OF.sekme=b.dataset.ad;yenile();}));
  const qi=$("#oQ"); if(qi){ qi.addEventListener("input",()=>{OF.q=qi.value;OF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#oQ");n.focus();n.setSelectionRange(c,c);});
    $("#oDon").addEventListener("change",e=>{OF.donem=e.target.value;OF.sayfa=1;yenile();}); $("#oOde").addEventListener("change",e=>{OF.odeme=e.target.value;OF.sayfa=1;yenile();}); $("#oTes").addEventListener("change",e=>{OF.teslimat=e.target.value;OF.sayfa=1;yenile();}); $("#oTip").addEventListener("change",e=>{OF.tip=e.target.value;OF.sayfa=1;yenile();}); }
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-od]"); if(c){OF.d=c.dataset.od;OF.sayfa=1;return yenile();}
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){OF.sayfa=+pg.dataset.sayfa;return yenile();}
    const a=t.closest("[data-ac]"); if(a) return siparisDetay(a.dataset.ac);
    if(t.closest("[data-yeni]")) return manuelSiparis();
    const h=t.closest("[data-hatirlat]"); if(h){ const s=S.sepetler.find(x=>x.id===h.dataset.hatirlat); log("Sepet hatırlatma","siparisler",cariAd(cariBul(s.cariId))); return toast("Hatırlatma e-postası gönderildi","envelope"); }
    const sp=t.closest("[data-sepsip]"); if(sp){ const s=S.sepetler.find(x=>x.id===sp.dataset.sepsip); return manuelSiparis({cariId:s.cariId,kalemler:s.satirlar.map(x=>{const u=urunBul(x.urunId),v=u.secenekler.find(y=>y.tip===x.birim)||u.secenekler.find(y=>y.tip===u.birim);return {urunId:u.id,ad:u.ad,birim:v.tip,birimAdet:v.adet,adet:x.adet,fiyat:v.fiyat,kdv:u.kdv};}),not:"Açık sepetten dönüştürüldü",kaynak:"Açık sepet",sonra:()=>{ S.sepetler=S.sepetler.filter(x=>x!==s); }}); }
    const ss=t.closest("[data-sepsil]"); if(ss){ S.sepetler=S.sepetler.filter(x=>x.id!==ss.dataset.sepsil); toast("Sepet kaydı silindi","trash"); return yenile(); }
    if(t.closest("[data-csv]")) return csvIndir("siparisler",["Sipariş no","Tarih","Üye","Üyelik tipi","Telefon","Durum","Teslimat","Teslimat adresi","Ödeme","Ödeme durumu","Fatura tipi","Fatura firma","Vergi dairesi","Vergi/TC no","Ürün kalemi","Ara toplam","Kupon","Kupon indirimi","Kargo","Toplam (KDV dahil)","İçindeki KDV","Kargo firması","Takip no","Fatura no"],l.map(s=>{const t2=sipToplam(s),c2=cariBul(s.cariId);return [s.no,tarih(s.tarih),cariAd(c2),c2.tip,c2.telefon,s.durum,s.teslimat,s.teslimat==="Mağazadan teslim al"?S.ayarlar.magazaAdres:adresMetin(s.adres),s.odeme,s.odemeDurum,s.fatura.tip,s.fatura.firma,s.fatura.vergiDairesi,s.fatura.vergiNo,s.kalemler.length,t2.ara,s.kupon?s.kupon.kod:"",t2.isk,t2.kargo,t2.genel,t2.kdv,s.kargo.firma,s.kargo.takip,s.faturaNo];}));
  };
};
function sepetAra(s){ return r2(s.satirlar.reduce((a,x)=>{ const u=urunBul(x.urunId); const v=u&&u.secenekler.find(y=>y.tip===x.birim); return a+(v?v.fiyat*x.adet:0); },0)); }
function ozetHtml(s){
  const t=sipToplam(s), magaza=s.teslimat==="Mağazadan teslim al";
  return `<table class="ozet-tablo"><tr><td>Ara Toplam (${s.kalemler.length} ürün)</td><td>${tl(t.ara)}</td></tr>${t.isk?`<tr><td>Kupon İndirimi${s.kupon?` <span class="etk mono">${esc(s.kupon.kod)}</span>`:""}</td><td>−${tl(t.isk)}</td></tr>`:""}${t.puan?`<tr><td>Puan kullanımı <span class="etk">${sayi(Math.round(t.puan/(S.puanAyar.deger||1)))} puan</span></td><td>−${tl(t.puan)}</td></tr>`:""}<tr><td>${magaza?"Teslimat":"Kargo"}</td><td>${t.kargo?tl(t.kargo):"Ücretsiz"}</td></tr>${s.hediye?`<tr><td>${ico("gift")} Hediye: ${esc(s.hediye.ad)}</td><td>0,00 ₺</td></tr>`:""}<tr class="top"><td>Toplam</td><td>${tl(t.genel)}</td></tr><tr><td class="mut" style="font-size:12px">Fiyatlara KDV dahildir · içindeki KDV</td><td class="mut" style="font-size:12px">${tl(t.kdv)}</td></tr>${s.puanKazan?`<tr><td class="mut" style="font-size:12px">Bu siparişle kazanılan</td><td class="mut" style="font-size:12px">${sayi(s.puanKazan)} puan${S.puanHar&&S.puanHar.some(h=>h.sipNo===s.no&&h.tur==="Kazanım")?" ✓":" (teslimde)"}</td></tr>`:""}</table>`;
}
function siparisDetay(no){
  const s=S.siparisler.find(x=>x.no===no); if(!s) return toast("Sipariş bulunamadı","circle-exclamation");
  const ed=duzenleyebilir("siparisler")||duzenleyebilir("sevkiyat");
  const c=cariBul(s.cariId); let kal=JSON.parse(JSON.stringify(s.kalemler));
  const adimlar=DURUMLAR.slice(0,5), idx=adimlar.indexOf(s.durum), magaza=s.teslimat==="Mağazadan teslim al";
  const duzenlenir=ed&&s.durum==="Aktarım bekliyor";
  const gecici=()=>({...s,kalemler:kal,kargoBedeli:kargoKural(s.teslimat,kal.reduce((a,k)=>a+k.adet*k.fiyat,0))});
  const kalemHtml=()=>`<table class="kalem-tbl"><thead><tr><th>Ürün</th><th>Birim</th><th class="num">Adet</th><th class="num">Birim fiyat</th><th class="num">Tutar</th>${duzenlenir?"<th></th>":""}</tr></thead><tbody>
    ${kal.map((k,i)=>`<tr><td style="white-space:normal"><b>${esc(k.ad)}</b></td><td><span class="etk">${esc(kalemBirim(k))}</span></td><td class="num">${duzenlenir?`<input class="finput" type="number" min="1" max="999" value="${k.adet}" data-kadet="${i}" aria-label="Adet">`:k.adet}</td><td class="num">${tl(k.fiyat)} <small class="mut">/ ${esc(k.birim)}</small></td><td class="num"><b>${tl(k.adet*k.fiyat)}</b></td>${duzenlenir?`<td><button type="button" class="ka-btn del" data-ksil="${i}" ${kal.length<2?"disabled":""} aria-label="Kalemi çıkar">${ico("xmark")}</button></td>`:""}</tr>`).join("")}</tbody></table><div style="margin-top:12px">${ozetHtml(gecici())}</div>`;
  const adrKart=(baslik,a)=>`<div class="bilgi-kutu" style="margin:0"><b>${baslik}</b><br>${esc(a.baslik||"")} · ${esc((a.ad||"")+" "+(a.soyad||""))} · ${esc(telBicim(a.telefon||""))}<br>${esc(adresMetin(a))}</div>`;
  cekmece({baslik:`Sipariş ${s.no}`,alt:`${tarih(s.tarih)} · ${esc(cariAd(c))} · ${esc(s.kaynak)}`,genis:true,
    govde:`<form id="spF" novalidate>
      ${s.durum==="İptal"?`<div class="bilgi-kutu hata">${ico("ban")} Bu sipariş iptal edildi. Sitede müşteri bu siparişi “İptal” olarak görmez; site tarafına iptal durumu eklenmeli.</div>`:`${s.durum==="Sorunlu / İade"?`<div class="bilgi-kutu hata">${ico("triangle-exclamation")} <b>Sorunlu / İade</b> · ${esc(s.kargo.sorun||"neden girilmedi")}${s.kargo.not?" · "+esc(s.kargo.not):""}${s.kargo.depo?" · depoya iade alındı":""}</div>`:`<div class="adimlar">${adimlar.map((d,i)=>`<div class="adim ${i<=idx?"ok":""} ${i===idx?"simdi":""}"><i>${i<idx?"✓":i+1}</i>${d}</div>`).join("")}</div>`}`}
      <div class="fgrid">${frow("Sipariş durumu",sel("durum",DURUMLAR.filter(d=>!magaza||!YOLDA.includes(d)),s.durum,ed?"":"disabled"),{ipucu:"İlk 5 adım müşterinin Kargo takip ve Sipariş detayı zaman çizelgesidir; 1–5 arası adımları anlaşmalı kargo kullanıcısı da sitedeki Kargo operasyon ekranından ilerletir"})+(s.durum==="Aktarım bekliyor"?frow("Depo hazırlığı",sel("hazirlik",HAZIRLIK,s.hazirlik||"Bekliyor",ed?"":"disabled"),{ipucu:"Sitede görünmez · depo iş akışı"}):"")}${frow("Ödeme durumu",sel("odemeDurum",["Bekliyor","Ödendi","Cari hesaba işlendi","Kısmi","İade"],s.odemeDurum,ed?"":"disabled"))}</div>
      ${faturaEksik(c).length?kbBant("uyari",`<b>Fatura bilgisi eksik:</b> ${esc(faturaEksik(c).join(", "))}. Fatura kesilmeden önce üye kartından tamamlayın. <button type="button" class="pc-link" data-cari="${c.id}" style="padding:0">Üye kartı</button>`):""}${sinirKontrol(kal,c.tip).length?kbBant("uyari","<b>Sipariş sınırı dışında:</b> "+sinirKontrol(kal,c.tip).map(esc).join(" · ")):""}
      <div class="fsec">Üye</div>
      <dl class="kv" style="margin:0 0 16px"><dt>Üye</dt><dd><button type="button" class="pc-link" data-cari="${c.id}" style="padding:0">${esc(cariAd(c))}</button> ${pstat(c.tip+" Üyelik","brand")}</dd><dt>Ad soyad</dt><dd>${esc(c.ad+" "+c.soyad)} · ${esc(telBicim(c.telefon))}</dd><dt>E-posta</dt><dd>${esc(c.email)}</dd></dl>
      <div class="fsec">Teslimat, ödeme ve fatura</div>
      <dl class="kv" style="margin:0 0 12px"><dt>Teslimat</dt><dd>${esc(s.teslimat)}</dd><dt>Ödeme</dt><dd>${esc(s.odeme)}${s.odeme==="Havale / EFT"?' <small class="mut">· banka bilgisi onaydan sonra paylaşılır</small>':""}</dd><dt>Fatura</dt><dd>${esc(s.fatura.tip)}${s.fatura.tip==="Ticari"?` · ${esc(s.fatura.firma)} · ${esc(s.fatura.vergiDairesi)} VD · ${esc(s.fatura.vergiNo)}`:""}</dd></dl>
      <div class="dash-eq" style="margin-bottom:16px">${magaza?`<div class="bilgi-kutu" style="margin:0"><b>Mağazadan teslim</b><br>${esc(S.ayarlar.magazaAdres)}</div>`:adrKart("Teslimat Adresi",s.adres)}${s.faturaAyni?`<div class="bilgi-kutu" style="margin:0"><b>Fatura Adresi</b><br><span class="mut">Teslimat adresiyle aynı</span></div>`:adrKart("Fatura Adresi",s.fatura.adres)}</div>
      <div class="fsec">Ürünler (${kal.length})</div><div id="kalemK" class="ptable-wrap">${kalemHtml()}</div>
      ${magaza?"":`<div class="fsec" style="margin-top:18px">Kargo</div>
      <div class="fgrid-3">${frow("Kargo / taşıyıcı",sel("kfirma",[["","Seçin"],...S.ayarlar.kargolar.filter(k=>k.aktif).map(k=>k.ad)],s.kargo.firma,ed?"":"disabled"))}${frow("Takip no",inp("ktakip",s.kargo.takip,{ph:"Takip numarası",ro:!ed}))}${frow("Sevk tarihi",inp("ksevk",s.kargo.sevk?s.kargo.sevk.slice(0,10):"",{tip:"date",ro:!ed}))}</div>
      <div class="fgrid">${frow("Sorun nedeni",sel("ksorun",[["","—"],...S.kargoAyar.sorunlar],s.kargo.sorun||"",ed?"":"disabled"),{ipucu:"Sorunlu / İade durumunda zorunlu"})}${frow("Teslim alan",inp("kalan",s.kargo.teslimAlan||"",{ro:!ed,ph:"Teslimde kargo kullanıcısı doldurur"}))}</div>`}
      <div class="fsec">Fatura / irsaliye ${SITE_YOK}</div>
      <div class="fgrid">${frow("Fatura no",inp("faturaNo",s.faturaNo,{ph:"e-Fatura / e-Arşiv no",ro:!ed}))}${frow("İrsaliye no",inp("irsaliye",s.irsaliye,{ph:"e-İrsaliye no",ro:!ed}))}</div>
      ${frow("İç not (depo / muhasebe)",txt("not",s.not,2,"Müşteriye görünmez"))}
      <div class="fsec">Geçmiş</div><ul class="zaman">${s.gecmis.map(g=>`<li>${esc(g.m)}<small>${tarih(g.t)}</small></li>`).join("")}</ul>
    </form>`,
    alt_cubuk:`<span class="sol"><button class="btn btn-ghost btn-sm" data-yazdir>${ico("print")} Yazdır</button>${ed&&s.durum!=="İptal"&&s.durum!=="Teslim edildi"?`<button class="btn btn-ghost btn-sm" data-iptal style="color:var(--danger)">${ico("ban")} İptal et</button>`:""}</span><button class="btn btn-ghost btn-sm" data-kapat>Kapat</button>${ed?`<button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`:""}`,
    acilis:cek=>{
      const f=$("#spF",cek);
      if(!ed) f.querySelector("[name=not]").readOnly=true;
      cek.addEventListener("input",e=>{ const i=e.target.dataset.kadet; if(i!==undefined){ kal[+i].adet=Math.min(999,Math.max(1,parseInt(e.target.value)||1)); const y=$("#kalemK"); const pos=e.target.selectionStart; y.innerHTML=kalemHtml(); const n=y.querySelector(`[data-kadet="${i}"]`); n.focus(); try{n.setSelectionRange(pos,pos);}catch(_){} } });
      cek.addEventListener("click",e=>{ const t=e.target;
        const ks=t.closest("[data-ksil]"); if(ks&&!ks.disabled){ kal.splice(+ks.dataset.ksil,1); $("#kalemK").innerHTML=kalemHtml(); }
        const cr=t.closest("[data-cari]"); if(cr){ cariForm(cr.dataset.cari); }
        if(t.closest("[data-yazdir]")) window.print();
        if(t.closest("[data-iptal]")) onayla({baslik:`${s.no} iptal edilsin mi?`,metin:"Düşülen stoklar geri alınır.",ok:"Siparişi iptal et",govde:frow("İptal nedeni",sel("neden",["Müşteri talebi","Ödeme alınamadı","Ürün tedarik edilemedi","Mükerrer sipariş","Diğer"],"Müşteri talebi"))}).then(md=>{
          if(!md) return; const v=formVeri(md); siparisStokIade(s); s.durum="İptal"; s.gecmis.unshift({t:nowIso(),m:"İptal edildi · "+v.neden+" · "+AKTIF_KUL[AKTIF_ROL]}); log("Sipariş iptal","siparisler",s.no+" · "+v.neden,"uyari"); cekKapat(); toast(s.no+" iptal edildi","ban"); yenile(); });
        if(t.closest("[data-kaydet]")){
          const v=formVeri(f);
          if(YOLDA.includes(v.durum)&&!magaza&&!v.kfirma){ f.kfirma.closest(".frow").classList.add("has-error"); return toast("Kargocuya aktarmak için taşıyıcı seçin","truck"); }
          if(magaza&&YOLDA.includes(v.durum)) return toast("Mağazadan teslim siparişi kargoya verilemez","store");
          if(v.durum==="Sorunlu / İade"&&!v.ksorun) return toast("Sorunlu / İade için sorun nedeni seçin","circle-exclamation");
          const eski=s.durum, eskiI=DURUMLAR.indexOf(eski), yeniI=DURUMLAR.indexOf(v.durum);
          if(v.durum!=="İptal"&&eski!=="İptal"&&yeniI<eskiI&&!confirmGeri(eski,v.durum)) return;
          if(v.durum==="İptal"&&eski!=="İptal") siparisStokIade(s);
          if(eski==="Aktarım bekliyor"&&yeniI>=1&&yeniI<=5) siparisStokDus(s,kal);
          if(eskiI>=1&&eskiI<=5&&v.durum==="Aktarım bekliyor") siparisStokIade(s);
          if(v.hazirlik) s.hazirlik=v.hazirlik;
          s.kalemler=kal; s.kargoBedeli=gecici().kargoBedeli; s.durum=v.durum; if(v.durum==="Teslim edildi") puanKazanimYaz(s); if(v.durum==="İptal"&&S.puanHar){ const kz=S.puanHar.filter(h=>h.sipNo===s.no&&h.tur==="Kazanım").reduce((a,h)=>a+h.puan,0); if(kz>0) S.puanHar.unshift({id:uid("ph"),t:nowIso(),cariId:s.cariId,tur:"İade",puan:-kz,sipNo:s.no,not:"İptal · kazanılan puan geri alındı"}); } s.odemeDurum=v.odemeDurum; s.not=v.not; s.faturaNo=v.faturaNo; s.irsaliye=v.irsaliye;
          if(!magaza){ s.kargo={...s.kargo,firma:v.kfirma,takip:v.ktakip||(YOLDA.includes(v.durum)&&!s.kargo.takip?"AZK"+String(Date.now()).slice(-7):s.kargo.takip),sevk:v.ksevk?new Date(v.ksevk).toISOString():(v.durum==="Kargocuya aktarıldı"&&!s.kargo.sevk?nowIso():s.kargo.sevk),sorun:v.ksorun||"",teslimAlan:v.kalan||s.kargo.teslimAlan||""}; }
          if(eski!==s.durum){ s.gecmis.unshift({t:nowIso(),m:`${eski} → ${s.durum} · ${AKTIF_KUL[AKTIF_ROL]}`}); log("Sipariş durumu","siparisler",`${s.no} · ${eski} → ${s.durum}`,s.durum==="İptal"?"uyari":"bilgi"); }
          else log("Sipariş güncellendi","siparisler",s.no);
          cekKapat(); toast("Sipariş kaydedildi"); yenile();
        }
      });
    }});
}
function confirmGeri(a,b){ toast(`Durum geri alınamaz (${a} → ${b}). Gerekirse iptal edip yeni sipariş açın.`,"circle-exclamation"); return false; }
function siparisStokDus(s,kal){ kal.forEach(k=>{ const u=urunBul(k.urunId); if(u&&u.stokTakip){ const mk=stokMiktar(k,u), once=u.stok; u.stok=Math.max(0,u.stok-mk); k.dusen=(k.dusen||0)+(once-u.stok); u.satis+=k.adet; S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:u.id,tip:"Çıkış",adet:mk,aciklama:"Sipariş "+s.no,kullanici:"Sistem"}); } });
  if(s.hediye) String(s.hediye.urunId||"").split(",").filter(Boolean).forEach(id=>{ const hu=urunBul(id); if(hu&&hu.stokTakip){ hu.stok=Math.max(0,hu.stok-1); S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:hu.id,tip:"Çıkış",adet:1,aciklama:"Hediye · sipariş "+s.no,kullanici:"Sistem"}); } }); s.stokDusuldu=true; }
function siparisStokIade(s){ if(!s.stokDusuldu&&!YOLDA.includes(s.durum)) return; s.kalemler.forEach(k=>{ const u=urunBul(k.urunId); if(u&&u.stokTakip){ const mk=k.dusen!=null?k.dusen:stokMiktar(k,u); k.dusen=0; u.stok+=mk; S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:u.id,tip:"Giriş",adet:mk,aciklama:"İptal / geri alma "+s.no,kullanici:"Sistem"}); } });
  if(s.hediye) String(s.hediye.urunId||"").split(",").filter(Boolean).forEach(id=>{ const hu=urunBul(id); if(hu&&hu.stokTakip) hu.stok+=1; });
  if(s.puanKullan&&S.puanHar&&!S.puanHar.some(h=>h.sipNo===s.no&&h.tur==="İade")){ S.puanHar.unshift({id:uid("ph"),t:nowIso(),cariId:s.cariId,tur:"İade",puan:Math.round(s.puanKullan/(S.puanAyar.deger||1)),sipNo:s.no,not:"İptal · kullanılan puan iade"}); }
  s.stokDusuldu=false; }
function yeniSipNo(){ const d=new Date(), p="AZ"+String(d.getFullYear()).slice(2)+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"-"; let n; do{ n=p+String(1000+Math.floor(Math.random()*9000)); }while(S.siparisler.some(s=>s.no===n)); return n; } /* sitedeki biçim: AZyymmdd-#### */
function kuponDogrula(kod,ara,kalemler,cari,sepetsiz=false){
  const k=S.kuponlar.find(x=>x.kod===String(kod||"").trim().toUpperCase()); const bugun=BUGUN.toISOString().slice(0,10);
  if(!k) return {hata:"Kupon kodu geçersiz."};
  if(!k.aktif||bugun<k.bas||bugun>k.bit) return {hata:"Kupon kodu geçersiz."};
  if(k.limit&&k.kullanim>=k.limit) return {hata:"Kupon kullanım limiti doldu."};
  if(cari&&k.kim&&k.kim!=="Tümü"&&cari.tip!==k.kim) return {hata:k.kim==="Ticari"?"Bu kupon yalnız bayi hesaplarında geçerli.":"Bu kupon yalnız bireysel üyelerde geçerli."};
  if(cari&&k.kisiLimit&&S.siparisler.filter(s=>s.cariId===cari.id&&s.kupon&&s.kupon.kod===k.kod&&s.durum!=="İptal").length>=k.kisiLimit) return {hata:"Bu üye kuponu kullanım hakkını doldurdu."};
  if(ara<k.minTutar) return {hata:`Kupon için en az ${tl(k.minTutar)} sepet gerekli.`};
  let taban=ara;
  if(k.kapsam==="Kategori") taban=kalemler.filter(x=>{const u=urunBul(x.urunId);return u&&u.kat.some(id=>katBul(id)&&katBul(id).k.ad===k.hedef);}).reduce((a,x)=>a+x.adet*x.fiyat,0);
  if(k.kapsam==="Marka") taban=kalemler.filter(x=>{const u=urunBul(x.urunId);return u&&u.marka===k.hedef;}).reduce((a,x)=>a+x.adet*x.fiyat,0);
  if(k.kapsam==="Ürün") taban=kalemler.filter(x=>x.urunId===k.hedef).reduce((a,x)=>a+x.adet*x.fiyat,0);
  if(sepetsiz&&k.kapsam!=="Tüm Ürünler") return {kupon:k,tutar:0};
  if(!taban) return {hata:"Sepette kupon kapsamında ürün yok."};
  return {kupon:k,tutar:r2(Math.min(taban,k.tip==="Yüzde"?taban*k.deger/100:k.deger))};
}
function manuelSiparis(onDeger){
  let kal=onDeger?onDeger.kalemler.map(k=>({...k})):[], kupon=null;
  const satir=()=>kal.length?kal.map((k,i)=>`<tr><td style="white-space:normal">${esc(k.ad)}</td><td><span class="etk">${esc(kalemBirim(k))}</span></td><td class="num"><input class="finput" type="number" min="1" max="999" value="${k.adet}" data-madet="${i}" aria-label="Adet"></td><td class="num">${tl(k.fiyat)}</td><td class="num">${tl(k.adet*k.fiyat)}</td><td><button type="button" class="ka-btn del" data-msil="${i}" aria-label="Çıkar">${ico("xmark")}</button></td></tr>`).join(""):`<tr><td colspan="6" class="mut">Ürün ekleyin</td></tr>`;
  const urunOps=S.urunler.filter(satilabilir).map(u=>`<option value="${esc(u.id)}">${esc(u.ad)}</option>`).join("");
  cekmece({baslik:"Manuel sipariş",alt:"Telefon / WhatsApp / saha siparişi · müşteri Hesabım › Siparişlerim'de görür",genis:true,
    govde:`<form id="msF" novalidate>${frow("Üye",`<select class="finput" name="cari" data-zorunlu><option value="">Üye seçin</option>${S.cariler.filter(c=>c.durum==="Aktif").map(c=>`<option value="${c.id}" ${onDeger&&onDeger.cariId===c.id?"selected":""}>${esc(cariAd(c))} · ${esc(telBicim(c.telefon))}</option>`).join("")}</select>`,{z:true})}
      <div class="fgrid">${frow("Teslimat yöntemi",sel("teslimat",TESLIMATLAR.filter(t=>S.ayarlar.teslimat[t]),"Standart kargo"))}<div class="frow" id="msAdresK"><label>Teslimat adresi</label><select class="finput" name="adres" id="msAdres"><option value="">Önce üye seçin</option></select></div></div>
      <div class="fgrid">${frow("Ödeme",`<select class="finput" name="odeme" id="msOdeme">${ODEMELER.filter(o=>S.ayarlar.odeme[o]).map(o=>`<option value="${o}">${o}</option>`).join("")}</select>`)}${frow("Fatura",sel("faturaTip",["Bireysel","Ticari"],"Ticari"))}</div>
      <div class="fsec">Ürünler</div>
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap"><select class="finput" id="msUrun" style="flex:2;min-width:200px"><option value="">Ürün seçin…</option>${urunOps}</select><select class="finput" id="msCesit" style="flex:1;min-width:150px"><option value="">Satış çeşidi</option></select><button type="button" class="btn btn-ghost btn-sm" data-mekle>${ico("plus")} Ekle</button></div>
      <div class="ptable-wrap"><table class="kalem-tbl"><thead><tr><th>Ürün</th><th>Birim</th><th class="num">Adet</th><th class="num">Fiyat</th><th class="num">Tutar</th><th></th></tr></thead><tbody id="msK">${satir()}</tbody></table></div>
      <div class="fgrid" style="margin-top:14px;grid-template-columns:1fr auto;align-items:end"><div class="frow" style="margin:0"><label>Kupon Kodu</label><input class="finput" id="msKupon" style="text-transform:uppercase" placeholder="HOSGELDIN"><span class="ferr" id="msKuponH" style="display:block"></span></div><button type="button" class="btn btn-ghost btn-sm" data-kupon style="height:44px;margin-bottom:${0}px">Kupon Uygula</button></div>
      <div id="msT" style="margin-top:12px"></div>${frow("İç not",txt("not",onDeger?onDeger.not:"",2))}</form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Siparişi Tamamla</button>`,
    acilis:cek=>{ const f=$("#msF",cek);
      const adresCiz=()=>{ const c=cariBul(f.cari.value); $("#msAdres").innerHTML=c?c.adresler.map(a=>`<option value="${a.id}" ${a.varsayilan?"selected":""}>${esc(a.baslik)} · ${esc(a.ilce)}/${esc(a.il)}${a.varsayilan?" (Varsayılan)":""}</option>`).join(""):'<option value="">Önce üye seçin</option>'; if(c) f.faturaTip.value=c.tip; };
      const tesCiz=()=>{ const mg=f.teslimat.value==="Mağazadan teslim al"; $("#msAdresK").style.display=mg?"none":""; [...$("#msOdeme").options].forEach(o=>{ if(o.value==="Kapıda ödeme"){ o.disabled=mg; o.textContent=mg?"Kapıda Ödeme (Mağazadan teslimde kullanılamaz)":"Kapıda ödeme"; } }); if(mg&&$("#msOdeme").value==="Kapıda ödeme") $("#msOdeme").selectedIndex=0; top(); };
      const cesitCiz=()=>{ const u=urunBul($("#msUrun").value); $("#msCesit").innerHTML=u?u.secenekler.filter(s=>s.aktif&&s.fiyat>0).map(s=>`<option value="${s.tip}" ${s.tip===u.varsayilan?"selected":""}>${s.tip}${s.tip!=="Adet"?" ("+s.adet+" Adet)":""} · ${tl(s.fiyat)}</option>`).join(""):'<option value="">Satış çeşidi</option>'; };
      const top=()=>{ const ara=r2(kal.reduce((a,k)=>a+k.adet*k.fiyat,0)); if(kupon){ const r=kuponDogrula(kupon.kod,ara,kal,cariBul(f.cari.value)); if(r.hata){ kupon=null; $("#msKuponH").textContent=r.hata; } else kupon={kod:r.kupon.kod,tutar:r.tutar}; }
        $("#msT").innerHTML=ozetHtml({kalemler:kal,kupon,teslimat:f.teslimat.value}); };
      const ciz=()=>{ $("#msK").innerHTML=satir(); top(); };
      adresCiz(); tesCiz(); top();
      f.cari.addEventListener("change",()=>{ adresCiz(); top(); }); f.teslimat.addEventListener("change",tesCiz); $("#msUrun").addEventListener("change",cesitCiz);
      cek.addEventListener("input",e=>{ const i=e.target.dataset.madet; if(i!==undefined){ kal[+i].adet=Math.min(999,Math.max(1,parseInt(e.target.value)||1)); top(); } });
      cek.addEventListener("click",e=>{ const t=e.target;
        if(t.closest("[data-mekle]")){ const u=urunBul($("#msUrun").value); if(!u) return toast("Ürün seçin","circle-exclamation"); const v=u.secenekler.find(s=>s.tip===$("#msCesit").value); if(!v) return; const var_=kal.find(k=>k.urunId===u.id&&k.birim===v.tip); if(var_) var_.adet=Math.min(999,var_.adet+1); else kal.push({urunId:u.id,ad:u.ad,birim:v.tip,birimAdet:v.adet,adet:Math.max(1,u.moq||1),fiyat:v.fiyat,kdv:u.kdv}); ciz(); }
        const s=t.closest("[data-msil]"); if(s){ kal.splice(+s.dataset.msil,1); ciz(); }
        if(t.closest("[data-kupon]")){ const kod=$("#msKupon").value.trim().toUpperCase(); if(!kod) return; const ara=r2(kal.reduce((a,k)=>a+k.adet*k.fiyat,0)); const r=kuponDogrula(kod,ara,kal,cariBul(f.cari.value)); $("#msKuponH").textContent=r.hata||""; kupon=r.hata?null:{kod:r.kupon.kod,tutar:r.tutar}; top(); if(!r.hata) toast("Kupon uygulandı: −"+tl(r.tutar),"ticket"); }
        if(t.closest("[data-kaydet]")){ if(!zorunluKontrol(f)) return; if(!kal.length) return toast("En az bir ürün ekleyin","circle-exclamation");
          const v=formVeri(f), c=cariBul(v.cari), mg=v.teslimat==="Mağazadan teslim al";
          if(!mg&&!c.adresler.length) return onayla({baslik:"Devam Etmek İçin Adres Girin",metin:"Üyenin kayıtlı adresi yok. Üye kartından adres ekleyin.",ok:"Tamam",tehlike:false,ikon:"location-dot"});
          if(v.faturaTip==="Ticari"&&(!c.firma||!c.vergiDairesi||!vergiGecerli(c.vergiNo))) return toast("Ticari fatura için üyede Firma Adı, Vergi Dairesi ve 10/11 haneli Vergi/TC No olmalı","circle-exclamation");
          const sh=sinirKontrol(kal,c.tip); if(sh.length&&!f.dataset.sinirOk){ const tam=yetki("siparisler")>=3, kb=t.closest("[data-kaydet]");
            return onayla({baslik:"Sipariş sınırı dışında",metin:sh.map(esc).join("<br>")+(tam?"<br><br>Yönetici olarak bu sipariş için sınırı aşabilirsiniz; denetim izine yazılır.":"<br><br>Adetleri düzeltin ya da yöneticiye onaylatın."),ok:tam?"Yine de oluştur":"Tamam",tehlike:tam,ikon:"scale-balanced"}).then(ok=>{ if(ok&&tam){ f.dataset.sinirOk="1"; log("Sınırı aştı","siparisler","Sipariş sınırı onaylı aşıldı · "+sh.join(" · "),"uyari"); kb.click(); } }); }
          if(c.tip!=="Ticari"&&(v.teslimat==="Azem aracıyla teslim"||v.odeme==="Cari hesap (vadeli)")) return toast("Azem aracıyla teslim ve cari hesap yalnız bayi (ticari) üyelerde kullanılır","circle-exclamation");
          if(c.tip==="Ticari") kal.forEach(k=>{ if(!k.bayi){ k.fiyat=r2(k.fiyat*(1-(c.iskonto??S.ayarlar.bayiIskonto)/100)); k.bayi=true; } });
          if(v.odeme==="Cari hesap (vadeli)"){ const tt=r2(kal.reduce((a,k)=>a+k.adet*k.fiyat,0)+kargoKural(v.teslimat,kal.reduce((a,k)=>a+k.adet*k.fiyat,0))), kalan=(c.limit||0)+Math.min(0,c.bakiye||0); if(!c.acikHesap||tt>kalan) return toast(`Cari limit yetersiz · kalan ${tl(Math.max(0,kalan))}, sipariş ${tl(tt)}`,"circle-exclamation"); }
          const fe=faturaEksik(c); if(S.ayarlar.uyelik.faturaZorunlu&&fe.length) return onayla({baslik:"Fatura bilgisi eksik",metin:`Siparişin faturası kesilebilmesi için üye kartında tamamlayın: <b>${esc(fe.join(", "))}</b>.`,ok:"Üye kartını aç",tehlike:false,ikon:"file-circle-exclamation"}).then(ok=>ok&&cariForm(c.id));
          const adres={...(c.adresler.find(a=>a.id===v.adres)||c.adresler.find(a=>a.varsayilan)||{})};
          const no=yeniSipNo(); const ara=kal.reduce((a,k)=>a+k.adet*k.fiyat,0);
          const yeni={no,tarih:nowIso(),cariId:c.id,kalemler:kal,durum:"Aktarım bekliyor",teslimat:v.teslimat,adres,faturaAyni:true,
            fatura:{tip:v.faturaTip,firma:v.faturaTip==="Ticari"?c.firma:"",vergiDairesi:v.faturaTip==="Ticari"?c.vergiDairesi:"",vergiNo:v.faturaTip==="Ticari"?c.vergiNo:"",adres:{...adres}},
            odeme:v.odeme,odemeDurum:"Bekliyor",kupon,kargoBedeli:kargoKural(v.teslimat,ara),kargo:{firma:"",takip:"",sevk:""},faturaNo:"",irsaliye:"",not:v.not,kaynak:onDeger&&onDeger.kaynak?onDeger.kaynak:"Panel (telefon)",
            gecmis:[{t:nowIso(),m:"Panelden oluşturuldu · "+AKTIF_KUL[AKTIF_ROL]+(onDeger&&onDeger.kaynak?" · "+onDeger.kaynak:"")}]};
          if(kupon){ const k=S.kuponlar.find(x=>x.kod===kupon.kod); if(k) k.kullanim++; }
          { const hp=hediyeUygun(c.tip,ara,yeni.tarih.slice(0,10));
            if(hp.length){ yeni.hediye={promoId:hp.map(h=>h.id).join(","),urunId:hp.map(h=>h.urunId).filter(Boolean).join(","),ad:hp.map(h=>h.hediyeAd).join(", "),adet:hp.length}; yeni.gecmis.unshift({t:nowIso(),m:`Hediye eklendi · ${yeni.hediye.ad}`}); }
            const pk=Math.floor(kal.reduce((a,k)=>{ const u=urunBul(k.urunId); return a+(u&&u.puan?k.adet*u.puan*((k.birimAdet||1)/(u.adet||1)):0); },0)); if(pk&&S.puanAyar.aktif&&S.puanAyar.tipler[c.tip]) yeni.puanKazan=pk; }
          if(v.odeme==="Cari hesap (vadeli)"){ const g=sipToplam(yeni).genel; c.bakiye=r2((c.bakiye||0)-g); (c.hareket=c.hareket||[]).push({t:nowIso().slice(0,10),a:"Sipariş "+no+" (vadeli)",b:g,c:0}); yeni.odemeDurum="Cariye yazıldı"; }
          S.siparisler.unshift(yeni); log("Sipariş oluşturuldu","siparisler",`${no} · ${cariAd(c)} · ${tl(sipToplam(yeni).genel)}`); onDeger&&onDeger.sonra&&onDeger.sonra(no);
          cekKapat(); toast(no+" oluşturuldu","receipt"); if(AKTIF_SAYFA!=="siparisler") git("siparisler"); else yenile(); }
      }); }});
}

/* ---------- Teklif talepleri (sitede "Teklif İste" yok → panel içi kayıt) ---------- */
const TF={d:"Tümü"};
const TEKLIF_STIL={"Yeni":"info","Teklif Verildi":"wait","Kabul Edildi":"ok","Reddedildi":"warm","Siparişe Dönüştü":"brand"};
P["teklifler"] = m => {
  const ed=duzenleyebilir("teklifler");
  const l=S.teklifler.filter(t=>TF.d==="Tümü"||t.durum===TF.d);
  const ttop=t=>t.kalemler.reduce((a,k)=>a+k.adet*k.fiyat*(1-k.iskonto/100),0);
  m.innerHTML = pageHead("Teklif Talepleri",`Toptan fiyat / yıllık anlaşma teklifleri · kaynak: telefon, WhatsApp, gelen kutusu ${SITE_YOK}`,
    `<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-yeni>${ico("plus")} Yeni teklif</button>`:""}`)+
  `<div class="pnl-card"><div class="chip-bar">${chipHtml([["Tümü","Tümü",S.teklifler.length],...Object.keys(TEKLIF_STIL).map(d=>[d,d,S.teklifler.filter(t=>t.durum===d).length])],TF.d,"data-td")}</div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Teklif</th><th>Firma</th><th>Talep</th><th class="num">Ürün</th><th class="num">Teklif (KDV dahil)</th><th>Geçerlilik</th><th>Durum</th><th></th></tr></thead><tbody>
   ${l.map(t=>`<tr class="tik" data-ac="${t.no}"><td class="t-ana"><b>${t.no}</b><br><small class="mut">${once(t.tarih)} · ${esc(t.kaynak)}</small></td><td data-l="Firma"><b>${esc(t.firma)}</b><br><small class="mut">${esc(t.yetkili)}</small></td><td data-l="Talep" style="white-space:normal;max-width:280px"><small>${esc(t.talep)}</small></td><td class="num" data-l="Ürün">${t.kalemler.length}</td><td class="num" data-l="Tutar"><b>${tl(ttop(t))}</b></td><td data-l="Geçerlilik">${tarih(t.gecerlilik,false)}</td><td data-l="Durum">${pstat(t.durum,TEKLIF_STIL[t.durum])}</td><td class="acts"><button class="ka-btn" data-ac="${t.no}">${ico("chevron-right")}</button></td></tr>`).join("")}
   </tbody></table>${l.length?"":bosHtml("Teklif yok","file-signature")}</div></div>`;
  m.onclick=e=>{ const t=e.target; const c=t.closest("[data-td]"); if(c){TF.d=c.dataset.td;return yenile();}
    const a=t.closest("[data-ac]"); if(a) return teklifForm(a.dataset.ac);
    if(t.closest("[data-yeni]")) return teklifForm(null);
    if(t.closest("[data-csv]")) return csvIndir("teklifler",["Teklif no","Tarih","Firma","Yetkili","Telefon","E-posta","Durum","Tutar (KDV dahil)","Geçerlilik","Kaynak"],l.map(x=>[x.no,tarih(x.tarih),x.firma,x.yetkili,x.tel,x.eposta,x.durum,r2(ttop(x)),x.gecerlilik,x.kaynak])); };
};
function teklifForm(no){
  const ed=duzenleyebilir("teklifler"), yeni=!no;
  const t=no?S.teklifler.find(x=>x.no===no):{no:"TKL-"+(Math.max(...S.teklifler.map(x=>+x.no.split("-")[1]))+1),tarih:nowIso(),firma:"",yetkili:"",tel:"",eposta:"",talep:"",kalemler:[],durum:"Yeni",gecerlilik:gunOnce(-14).slice(0,10),not:"",kaynak:"Telefon"};
  let kal=JSON.parse(JSON.stringify(t.kalemler));
  const sat=()=>kal.length?kal.map((k,i)=>`<tr><td style="white-space:normal">${esc(k.ad)}</td><td><span class="etk">${esc(kalemBirim(k))}</span></td><td class="num"><input class="finput" type="number" min="1" value="${k.adet}" data-tadet="${i}" aria-label="Adet"></td><td class="num">${tl(k.fiyat)}</td><td class="num"><input class="finput" type="number" min="0" max="90" step="0.5" value="${k.iskonto}" data-tisk="${i}" aria-label="İskonto" style="width:64px"></td><td class="num"><b>${tl(k.adet*k.fiyat*(1-k.iskonto/100))}</b></td><td><button type="button" class="ka-btn del" data-tsil="${i}">${ico("xmark")}</button></td></tr>`).join(""):`<tr><td colspan="7" class="mut">Kalem yok</td></tr>`;
  const top=()=>{ const a=kal.reduce((s,k)=>s+k.adet*k.fiyat*(1-k.iskonto/100),0), kd=kal.reduce((s,k)=>s+k.adet*k.fiyat*(1-k.iskonto/100)*k.kdv/(100+k.kdv),0); return `<table class="ozet-tablo"><tr class="top"><td>Teklif toplamı (KDV dahil)</td><td>${tl(a)}</td></tr><tr><td class="mut" style="font-size:12px">İçindeki KDV</td><td class="mut" style="font-size:12px">${tl(kd)}</td></tr></table>`; };
  cekmece({baslik:yeni?"Yeni teklif":"Teklif "+t.no,alt:yeni?"":`${esc(t.firma)} · ${tarih(t.tarih)}`,genis:true,
    govde:`<form id="tkF" novalidate><div class="fgrid">${frow("Firma",inp("firma",t.firma,{z:true}),{z:true})}${frow("Yetkili",inp("yetkili",t.yetkili,{z:true}),{z:true})}${frow("Telefon",inp("tel",t.tel,{tip:"tel",ph:"05__ ___ __ __"}))}${frow("E-posta",inp("eposta",t.eposta,{tip:"email"}))}</div>
      ${frow("Talep",txt("talep",t.talep,2))}
      <div class="fgrid-3">${frow("Durum",sel("durum",Object.keys(TEKLIF_STIL),t.durum))}${frow("Geçerlilik tarihi",inp("gecerlilik",t.gecerlilik,{tip:"date"}))}${frow("Kaynak",sel("kaynak",["Telefon","WhatsApp","E-posta","Gelen kutusu","Saha"],t.kaynak))}</div>
      <div class="fsec">Teklif kalemleri</div>
      <div style="display:flex;gap:8px;margin-bottom:12px;flex-wrap:wrap"><select class="finput" id="tkU" style="flex:2;min-width:200px"><option value="">Ürün ekle…</option>${S.urunler.filter(satilabilir).map(u=>`<option value="${esc(u.id)}">${esc(u.ad)} · ${tl(u.fiyat)} / ${esc(u.birim)}</option>`).join("")}</select><button type="button" class="btn btn-ghost btn-sm" data-tekle>${ico("plus")} Ekle</button></div>
      <div class="ptable-wrap"><table class="kalem-tbl"><thead><tr><th>Ürün</th><th>Birim</th><th class="num">Adet</th><th class="num">Liste fiyatı</th><th class="num">İsk. %</th><th class="num">Tutar</th><th></th></tr></thead><tbody id="tkK">${sat()}</tbody></table></div>
      <div id="tkT" style="margin-top:12px">${top()}</div>${frow("Teklif notu (müşteriye)",txt("not",t.not,2,"Ödeme koşulları, teslim süresi…"))}</form>`,
    alt_cubuk:`${!yeni&&ed?`<span class="sol"><button class="btn btn-ghost btn-sm" data-pdf>${ico("print")} Teklif çıktısı</button>${t.durum!=="Siparişe Dönüştü"?`<button class="btn btn-2 btn-sm" data-donustur>${ico("cart-plus")} Siparişe dönüştür</button>`:""}</span>`:""}<button class="btn btn-ghost btn-sm" data-kapat>${ed?"Vazgeç":"Kapat"}</button>${ed?`<button class="btn btn-acc btn-sm" data-kaydet>${ico(t.durum==="Yeni"?"paper-plane":"check")} ${t.durum==="Yeni"&&!yeni?"Kaydet ve teklif gönder":"Kaydet"}</button>`:""}`,
    acilis:cek=>{ const f=$("#tkF",cek); if(!ed) f.querySelectorAll("input,select,textarea,button").forEach(x=>x.disabled=true);
      const ciz=()=>{ $("#tkK").innerHTML=sat(); $("#tkT").innerHTML=top(); };
      cek.addEventListener("input",e=>{ const d=e.target.dataset; if(d.tadet!==undefined) kal[+d.tadet].adet=Math.max(1,+e.target.value||1); if(d.tisk!==undefined) kal[+d.tisk].iskonto=Math.min(90,Math.max(0,+e.target.value||0)); if(d.tadet!==undefined||d.tisk!==undefined) $("#tkT").innerHTML=top(); });
      cek.addEventListener("click",e=>{ const x=e.target;
        if(x.closest("[data-tekle]")){ const u=urunBul($("#tkU").value); if(u&&!kal.some(k=>k.urunId===u.id)){ kal.push({urunId:u.id,ad:u.ad,birim:u.birim,birimAdet:u.adet,adet:Math.max(10,u.moq),fiyat:u.fiyat,iskonto:0,kdv:u.kdv}); ciz(); } }
        const s=x.closest("[data-tsil]"); if(s){ kal.splice(+s.dataset.tsil,1); ciz(); }
        if(x.closest("[data-pdf]")) window.print();
        const kaydet=()=>{ if(!zorunluKontrol(f)) return false; const v=formVeri(f); if(v.tel&&!telGecerli(v.tel)){ toast("Geçerli bir telefon numarası girin (05 ile başlayan 11 hane).","circle-exclamation"); return false; } if(t.durum==="Yeni"&&!yeni&&v.durum==="Yeni") v.durum="Teklif Verildi"; Object.assign(t,v,{kalemler:kal}); if(yeni) S.teklifler.unshift(t); log(yeni?"Teklif oluşturuldu":"Teklif güncellendi","teklifler",`${t.no} · ${t.firma} · ${t.durum}`); return true; };
        if(x.closest("[data-kaydet]")){ if(kaydet()){ cekKapat(); toast(t.durum==="Teklif Verildi"?"Teklif kaydedildi ve e-postayla gönderildi":"Teklif kaydedildi","paper-plane"); yenile(); } }
        if(x.closest("[data-donustur]")){ if(!kaydet()) return; if(!kal.length) return toast("Teklifte ürün yok","circle-exclamation");
          const c=S.cariler.find(cc=>cc.durum==="Aktif"&&(cc.firma===t.firma||(t.tel&&cc.telefon===t.tel.replace(/\D/g,""))));
          if(!c){ return onayla({baslik:"Üye bulunamadı",metin:`<b>${esc(t.firma)}</b> için aktif üye yok. Sitede sipariş Hesabım'a bağlı olduğu için önce üye kaydı oluşturulsun mu?`,ok:"Üye oluştur",tehlike:false,ikon:"building-user"}).then(ok=>{ if(ok){ const [ad,...soy]=t.yetkili.split(" "); cariForm(null,{tip:"Ticari",firma:t.firma,ad,soyad:soy.join(" "),telefon:t.tel.replace(/\D/g,""),email:t.eposta}); } }); }
          manuelSiparis({cariId:c.id,kalemler:kal.map(k=>({urunId:k.urunId,ad:k.ad,birim:k.birim,birimAdet:k.birimAdet,adet:k.adet,fiyat:r2(k.fiyat*(1-k.iskonto/100)),kdv:k.kdv})),not:"Teklif "+t.no+" üzerinden",kaynak:"Teklif "+t.no,sonra:no2=>{ t.durum="Siparişe Dönüştü"; t.not=(t.not?t.not+"\n":"")+"Sipariş: "+no2; }}); }
      }); }});
}

/* ---------- Sevkiyat ve kargo ---------- */
const SVF={d:"bek",q:"",sayfa:1,sec:new Set()};
/* Sevkiyat: sitedeki ST[0..5] akışı · Aktarım bekliyor (depo) → Kargocuya aktarıldı → Teslim alındı → Dağıtımda → Teslim edildi / Sorunlu-İade */
P["sevkiyat"] = m => {
  const ed=duzenleyebilir("sevkiyat"), Sp=S.siparisler.filter(s=>s.durum!=="İptal");
  const mg=s=>s.teslimat==="Mağazadan teslim al";
  const grup={bek:Sp.filter(s=>s.durum==="Aktarım bekliyor"&&!mg(s)),yol:Sp.filter(s=>YOLDA.includes(s.durum)),sor:Sp.filter(s=>s.durum==="Sorunlu / İade"),
    mag:Sp.filter(s=>mg(s)&&s.durum==="Aktarım bekliyor"),tes:Sp.filter(s=>s.durum==="Teslim edildi")};
  const SEK=[["bek","Aktarım bekliyor"],["yol","Yolda"],["sor","Sorunlu / İade"],["mag","Mağazadan teslim"],["tes","Teslim edildi"]];
  const q=SVF.q.toLocaleLowerCase("tr");
  const l=grup[SVF.d].filter(s=>{ const c=cariBul(s.cariId); return !q||(s.no+" "+cariAd(c)+" "+(s.kargo.takip||"")+" "+s.adres.il+" "+s.adres.ilce+" "+bolgeOf(s)).toLocaleLowerCase("tr").includes(q); })
    .sort((a,b)=>SVF.d==="tes"?(b.kargo.sevk||b.tarih).localeCompare(a.kargo.sevk||a.tarih):a.tarih.localeCompare(b.tarih));
  const p=sayfala(l,SVF.sayfa,10); SVF.sayfa=p.sayfa;
  const gecikme=s=>Math.floor((BUGUN-new Date(s.tarih))/864e5)>S.ayarlar.gonderimMax;
  const secOk=SVF.d==="bek"&&ed;
  const en=S.entegrasyonlar.find(x=>x.id==="en1");
  m.innerHTML = pageHead("Sevkiyat ve Kargo",`Depodan anlaşmalı kargoya ve Azem araçlarına aktarım · ${S.ayarlar.gonderimMin}-${S.ayarlar.gonderimMax} iş günü içinde kargoya teslim · kargo kullanıcıları durumu sitedeki Kargo operasyon ekranından ilerletir`,`<button class="btn btn-ghost btn-sm" data-git="kargo-operasyon">${ico("truck-ramp-box")} Kargo Operasyonu</button><button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} Sevkiyat listesi CSV</button>`)+
  `<div class="kpi-grid">${kpi("box",grup.bek.length,"Aktarım bekliyor (depoda)",`${grup.bek.filter(s=>s.hazirlik==="Hazır").length} hazır · ${grup.bek.filter(gecikme).length} süreyi aştı`,grup.bek.some(gecikme)?"warm":"wait")}${kpi("truck-fast",grup.yol.length,"Yolda",`${Sp.filter(s=>s.durum==="Dağıtımda").length} dağıtımda`,"info")}${kpi("triangle-exclamation",grup.sor.length,"Sorunlu / İade",`${grup.sor.filter(s=>s.kargo.depo).length} depoya iade alındı`,grup.sor.length?"warm":"ok","kargo-operasyon")}${kpi("store",grup.mag.length,"Mağazadan teslim bekleyen",esc(S.ayarlar.magazaAdres),"")}</div>
  ${en&&en.durum==="Hata"&&SVF.d==="bek"?kbBant("uyari",`<b>${esc(en.ad)}</b> yanıt vermiyor; aktarılan gönderiler kuyruğa alınır ve takip numarası bağlantı düzelince gelir.`):""}
  <section class="pnl-card"><div class="filter-bar">${chipHtml(SEK.map(([v,t])=>[v,t,grup[v].length]),SVF.d,"data-svd")}</div>
   <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="svQ" placeholder="Sipariş no, üye, takip no, ilçe, bölge" value="${esc(SVF.q)}"></div></div>
   ${secOk?`<div class="toplu-bar ${SVF.sec.size?"open":""}"><b>${SVF.sec.size} sipariş seçili</b><button class="btn btn-acc btn-xs" data-svtoplu>${ico("right-left")} Seçilenleri kargocuya aktar</button><button class="btn btn-ghost btn-xs" data-svtemizle style="margin-left:auto">${ico("xmark")} Seçimi kaldır</button></div>`:""}
   <div class="ptable-wrap"><table class="ptable kartla ${secOk?"gz4":"gz3"}"><thead><tr>${secOk?`<th style="width:40px"><input type="checkbox" data-svtum ${p.dilim.length&&p.dilim.every(s=>SVF.sec.has(s.no))?"checked":""} aria-label="Sayfadakilerin hepsini seç"></th>`:""}<th>Sipariş</th><th>Alıcı · teslimat</th><th class="say">Adet · ağırlık</th><th>${SVF.d==="mag"?"Teslim noktası":"Taşıyıcı · takip no"}</th><th>Durum</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${p.dilim.map(s=>{ const c=cariBul(s.cariId), t=sipToplam(s), gec=SVF.d==="bek"&&gecikme(s); return `<tr class="${SVF.sec.has(s.no)?"is-secili":""}">${secOk?`<td class="t-sec"><input type="checkbox" data-svsec="${s.no}" ${SVF.sec.has(s.no)?"checked":""} aria-label="${s.no} seç"></td>`:""}<td class="t-ana"><div class="rcp-id"><div class="rcp-name"><button class="pc-link" data-sip="${s.no}" style="padding:0">${s.no}</button> <span class="etk">${c.tip}</span></div><span class="rcp-by">${tarih(s.tarih)} · ${once(s.tarih)}</span></div></td>
     <td data-l="Alıcı"><b>${esc(cariAd(c))}</b><br><small class="mut">${mg(s)?"Mağazadan teslim":esc(s.adres.ilce)+" / "+esc(s.adres.il)+" · "+bolgeOf(s)}</small></td>
     <td class="say" data-l="Adet">${t.koli}<br><small class="mut">${gramajMetin(siparisAgirlik(s))}</small></td>
     <td data-l="${SVF.d==="mag"?"Teslim noktası":"Taşıyıcı"}">${mg(s)?`<small>${esc(S.ayarlar.magazaAdres)}</small>`:(s.kargo.firma?`${esc(s.kargo.firma)}${s.kargo.arac?` · ${esc(s.kargo.arac)}`:""}${s.kargo.takip?`<br><small class="mono mut">${esc(s.kargo.takip)}</small>`:""}${s.kargo.aktarim&&s.kargo.aktarim.durum==="Kuyrukta"?`<br><small style="color:var(--warn)">${ico("clock")} aktarım kuyrukta</small>`:""}`:`<span class="mut">${esc(s.teslimat)}</span>`)}${s.hediye?`<br><small class="mut">${ico("gift")} ${esc(s.hediye.ad)}</small>`:""}</td>
     <td data-l="Durum">${gec?`<span class="dur"><span class="status-dot" data-state="hata"></span>Süre aşıldı</span>`:`<span class="dur"><span class="status-dot" data-state="${{"Aktarım bekliyor":"uyari","Teslim edildi":"","Sorunlu / İade":"hata"}[s.durum]??"zamanli"}"></span>${esc(s.durum)}</span>`}${s.durum==="Aktarım bekliyor"?`<br><small class="mut">Depo: ${esc(s.hazirlik||"Bekliyor")}</small>`:""}${s.durum==="Sorunlu / İade"?`<br><small style="color:var(--danger)">${esc(s.kargo.sorun||"")}</small>`:""}</td>
     <td class="acts"><span class="row-acts">${iaBtn("eye","Sipariş detayı",`data-sip="${s.no}"`)}${ed&&SVF.d==="bek"?`<button class="btn btn-2 btn-xs" data-kargola="${s.no}">${ico("right-left")} Kargocuya aktar</button>`:""}${ed&&SVF.d==="mag"?`<button class="btn btn-ghost btn-xs" data-teslim="${s.no}">${ico("circle-check")} Teslim edildi</button>`:""}${ed&&SVF.d==="sor"?`<button class="btn btn-ghost btn-xs" data-git="kargo-operasyon">${ico("truck-ramp-box")} Çöz</button>`:""}</span></td></tr>`; }).join("")}
   </tbody></table>${p.top?"":bosHtml({bek:"Aktarım bekleyen sipariş yok",yol:"Yolda sipariş yok",sor:"Sorunlu gönderi yok",mag:"Bekleyen mağaza teslimi yok",tes:"Teslim edilen sipariş yok"}[SVF.d],"check")}</div>${pagerHtml(p)}
   <p class="kb-alt-not">“Kargocuya aktar” siparişi anlaşmalı kargoya (takip no AZK… kargo API'sinden gelir) ya da bayi siparişlerinde Azem aracına verir; sipariş sitedeki kargo kullanıcısının teslimat listesine düşer. Teslim alındı, Dağıtımda, Teslim edildi ve Sorunlu / İade adımlarını kargo kullanıcısı işaretler; müşteri hepsini Kargo takip sayfasında görür.</p></section>`;
  const qi=$("#svQ"); qi.addEventListener("input",()=>{SVF.q=qi.value;SVF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#svQ");n.focus();n.setSelectionRange(c,c);});
  m.onchange=e=>{ const n=e.target.dataset&&e.target.dataset.svsec; if(n){ e.target.checked?SVF.sec.add(n):SVF.sec.delete(n); yenile(); } };
  m.onclick=e=>{ const t=e.target;
    const ch=t.closest("[data-svd]"); if(ch){ SVF.d=ch.dataset.svd; SVF.sayfa=1; SVF.sec.clear(); return yenile(); }
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ SVF.sayfa=+pg.dataset.sayfa; return yenile(); }
    const sp=t.closest("[data-sip]"); if(sp) return siparisDetay(sp.dataset.sip);
    const kg=t.closest("[data-kargola]"); if(kg) return kargoAktarForm([kg.dataset.kargola]);
    if(t.closest("[data-svtoplu]")) return kargoAktarForm([...SVF.sec]);
    if(t.closest("[data-svtemizle]")){ SVF.sec.clear(); return yenile(); }
    const ka=t.closest("[data-svtum]"); if(ka){ const hepsi=p.dilim.every(s=>SVF.sec.has(s.no)); p.dilim.forEach(s=>hepsi?SVF.sec.delete(s.no):SVF.sec.add(s.no)); return yenile(); }
    const ts=t.closest("[data-teslim]"); if(ts){ const s=S.siparisler.find(x=>x.no===ts.dataset.teslim); siparisStokDus(s,s.kalemler); s.durum="Teslim edildi"; puanKazanimYaz(s); s.gecmis.unshift({t:nowIso(),m:"Mağazadan teslim edildi · "+AKTIF_KUL[AKTIF_ROL]}); log("Teslim etti","sevkiyat",s.no+" · mağazadan"); toast(s.no+" teslim edildi","circle-check"); return yenile(); }
    if(t.closest("[data-csv]")) return csvIndir("sevkiyat",["Sipariş","Tarih","Alıcı","İl","İlçe","Bölge","Teslimat","Taşıyıcı","Takip","Durum","Adet","Ağırlık (kg)","Tahsilat"],l.map(s=>[s.no,tarih(s.tarih),cariAd(cariBul(s.cariId)),s.adres.il,s.adres.ilce,bolgeOf(s),s.teslimat,s.kargo.firma,s.kargo.takip,s.durum,sipToplam(s).koli,r2(siparisAgirlik(s)/1000),s.odeme==="Kapıda ödeme"?sipToplam(s).genel:0]));
  };
};
/* =========================================================
   5 · ÜYELER / CARİ (kayit-ol.html + hesabim.html şeması)
   ========================================================= */
const CF={d:"Tümü",q:"",sayfa:1};
P["cariler"] = m => {
  if(SAYFA_ON.cariler){ CF.d=SAYFA_ON.cariler; CF.sayfa=1; delete SAYFA_ON.cariler; }
  if(SAYFA_AC.cariler){ const id=SAYFA_AC.cariler; delete SAYFA_AC.cariler; setTimeout(()=>cariForm(id),50); }
  const ed=duzenleyebilir("cariler");
  const q=CF.q.toLocaleLowerCase("tr");
  const l=S.cariler.filter(c=>{ if(CF.d==="Fatura eksik"){ if(!faturaEksik(c).length) return false; } else if(CF.d==="Borçlu"){ if(c.bakiye>=0) return false; } else if(["Bireysel","Ticari"].includes(CF.d)){ if(c.tip!==CF.d) return false; } else if(CF.d==="Bayi"){ if(c.segment!=="Bayi") return false; } else if(CF.d!=="Tümü"&&c.durum!==CF.d) return false;
    return !q||(cariAd(c)+" "+c.ad+" "+c.soyad+" "+c.vergiNo+" "+c.email+" "+c.telefon+" "+c.il).toLocaleLowerCase("tr").includes(q); });
  l.sort((a,b)=>(b.durum==="Onay Bekliyor")-(a.durum==="Onay Bekliyor"));
  const p=sayfala(l,CF.sayfa,12); CF.sayfa=p.sayfa;
  const borc=S.cariler.filter(c=>c.bakiye<0).reduce((a,c)=>a+c.bakiye,0);
  const sipSay=c=>S.siparisler.filter(s=>s.cariId===c.id).length;
  m.innerHTML = pageHead("Üyeler / Cari Hesaplar",`${S.cariler.length} üye · ${S.cariler.filter(c=>c.tip==="Ticari").length} ticari · ${S.cariler.filter(c=>c.tip==="Bireysel").length} bireysel · giriş telefon + şifre ile`,`<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV</button>${ed?`<button class="btn btn-acc btn-sm" data-yeni>${ico("user-plus")} Yeni üye</button>`:""}`)+
  `<div class="kpi-grid">${kpi("users",S.cariler.filter(c=>c.durum==="Aktif").length,"Aktif üye",`${S.cariler.filter(c=>(BUGUN-new Date(c.kayit))/864e5<30).length} yeni (30 gün)`,"info")}${kpi("user-clock",S.cariler.filter(c=>c.durum==="Onay Bekliyor").length,"Onay bekleyen ticari üyelik",S.ayarlar.ticariOnay?"Ticari üyelik onayı açık":"Onay kapalı · otomatik aktif","wait")}${kpi("scale-unbalanced",tl(-borc),"Toplam alacak (cari)",`${S.cariler.filter(c=>c.bakiye<0).length} üye`,"warm")}${kpi("envelope-open-text",S.cariler.filter(c=>c.tercihler.kampanya).length,"Kampanya iletisi izni","İletişim Tercihleri","")}</div>
  <div class="pnl-card"><div class="chip-bar">${chipHtml([["Tümü","Tümü",S.cariler.length],["Onay Bekliyor","Onay bekleyen",S.cariler.filter(c=>c.durum==="Onay Bekliyor").length],["Ticari","Ticari",S.cariler.filter(c=>c.tip==="Ticari").length],["Bireysel","Bireysel",S.cariler.filter(c=>c.tip==="Bireysel").length],["Bayi","Bayi",S.cariler.filter(c=>c.segment==="Bayi").length],["Borçlu","Borçlu",S.cariler.filter(c=>c.bakiye<0).length],["Fatura eksik","Fatura eksik",S.cariler.filter(c=>faturaEksik(c).length).length],["Pasif","Pasif",S.cariler.filter(c=>c.durum==="Pasif").length]],CF.d,"data-cd")}</div>
   <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="cQ" placeholder="Ad, firma, telefon, e-posta, vergi no" value="${esc(CF.q)}"></div></div>
   <div class="ptable-wrap"><table class="ptable kartla gz3 gz6"><thead><tr><th>Üye</th><th>Üyelik</th><th>Vergi</th><th>İl</th><th class="num">Sipariş</th><th class="num">Favori</th><th class="num">Bakiye</th><th>Durum</th><th></th></tr></thead><tbody>
   ${p.dilim.map(c=>`<tr class="tik" data-ac="${c.id}"><td class="t-ana"><b>${esc(cariAd(c))}</b>${c.demo?' <span class="etk">Örnek hesap</span>':""}<br><small class="mut">${esc(c.ad+" "+c.soyad)} · ${esc(telBicim(c.telefon))}</small></td><td data-l="Üyelik">${pstat(c.tip,c.tip==="Ticari"?"info":"")}${c.segment!=="Standart"?` <span class="etk">${esc(c.segment)}</span>`:""}</td><td data-l="Vergi">${c.tip==="Ticari"?`<small>${esc(c.vergiDairesi)} VD</small><br><span class="mono">${esc(c.vergiNo)}</span>`:'<span class="mut">—</span>'}</td><td data-l="İl">${esc(c.il)}</td><td class="num" data-l="Sipariş">${sipSay(c)}</td><td class="num" data-l="Favori">${c.favoriler.length}</td><td class="num" data-l="Bakiye">${c.tip==="Ticari"?`<b style="color:${c.bakiye<0?"var(--danger)":"var(--ok)"}">${tl(c.bakiye)}</b>`:'<span class="mut">—</span>'}</td><td data-l="Durum">${pstat(c.durum,c.durum==="Aktif"?"ok":(c.durum==="Pasif"?"warm":"wait"))}${faturaEksik(c).length?`<br><small style="color:var(--warn)" title="${esc(faturaEksik(c).join(", "))}">${ico("file-circle-exclamation")} fatura eksik</small>`:""}</td>
     <td class="acts">${c.durum==="Onay Bekliyor"&&ed?`<button class="btn btn-2 btn-xs" data-onay="${c.id}">${ico("check")} Onayla</button><button class="ka-btn del" data-red="${c.id}" title="Reddet">${ico("xmark")}</button>`:`<button class="ka-btn" data-ac="${c.id}">${ico("chevron-right")}</button>`}</td></tr>`).join("")}
   </tbody></table>${p.top?"":bosHtml("Üye bulunamadı","users")}</div>${pagerHtml(p)}</div>`;
  const qi=$("#cQ"); qi.addEventListener("input",()=>{CF.q=qi.value;CF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#cQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-cd]"); if(c){CF.d=c.dataset.cd;CF.sayfa=1;return yenile();}
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){CF.sayfa=+pg.dataset.sayfa;return yenile();}
    const o=t.closest("[data-onay]"); if(o){ e.stopPropagation(); const x=cariBul(o.dataset.onay);
      if(x.tip==="Ticari"){ const fe=faturaEksik(x); if(fe.length) return onayla({baslik:"Fatura bilgileri eksik",metin:`Hesabı açmadan önce tamamlayın: <b>${esc(fe.join(", "))}</b>.`,ok:"Üye kartını aç",tehlike:false,ikon:"file-circle-exclamation"}).then(ok=>ok&&cariForm(x.id)); return ticariHesapAc(x); }
      x.durum="Aktif"; log("Üyelik onaylandı","cariler",cariAd(x)); toast(cariAd(x)+" onaylandı · bilgilendirme e-postası gönderildi","user-check"); return yenile(); }
    const r=t.closest("[data-red]"); if(r){ e.stopPropagation(); const x=cariBul(r.dataset.red); return onayla({baslik:"Başvuru reddedilsin mi?",metin:`<b>${esc(cariAd(x))}</b> ticari üyelik başvurusu reddedilecek ve hesap pasife alınacak.`,ok:"Reddet",govde:frow("Gerekçe (e-postaya eklenir)",inp("g","",{ph:"Eksik vergi bilgisi, bölge dışı…"}))}).then(md=>{ if(md){ x.durum="Pasif"; log("Üyelik reddedildi","cariler",cariAd(x)+" · "+(formVeri(md).g||"-"),"uyari"); yenile(); } }); }
    const a=t.closest("[data-ac]"); if(a) return cariForm(a.dataset.ac);
    if(t.closest("[data-yeni]")) return cariForm(null);
    if(t.closest("[data-csv]")) return csvIndir("uyeler",["Üyelik tipi","Segment","Ad","Soyad","Firma","Faaliyet alanı","Telefon","E-posta","İl","İlçe","Vergi dairesi","Vergi/TC no","Adres sayısı","Favori","Kampanya izni","SMS izni","Üyelik+KVKK onayı","Açık rıza","Bakiye","Limit","Vade","Durum","Kayıt"],l.map(x=>[x.tip,x.segment,x.ad,x.soyad,x.firma,x.faaliyet,x.telefon,x.email,x.il,x.ilce,x.vergiDairesi,x.vergiNo,x.adresler.length,x.favoriler.length,x.tercihler.kampanya?"Evet":"Hayır",x.tercihler.sms?"Evet":"Hayır",tarih(x.onaylar.uyelikKvkk),x.onaylar.acikRiza?tarih(x.onaylar.acikRiza):"Yok",x.bakiye,x.limit,x.vade,x.durum,tarih(x.kayit,false)]));
  };
};
const ilSec = (name,val,ek="") => `<select class="finput" name="${name}" ${ek}><option value="">İl Seçiniz</option>${ILLER.map(i=>`<option ${i===val?"selected":""}>${i}</option>`).join("")}</select>`;
function cariForm(id,on){
  const ed=duzenleyebilir("cariler"), yeni=!id;
  const c=id?cariBul(id):Object.assign({id:"c"+(S.cariler.length+1)+"-"+Date.now()%10000,tip:"Ticari",segment:"Standart",ad:"",soyad:"",firma:"",faaliyet:"",ilce:"",il:"",vergiDairesi:"",vergiNo:"",telefon:"",email:"",adresler:[],favoriler:[],tercihler:{kampanya:false,siparis:true,eposta:true,sms:false,telefon:false},onaylar:{uyelikKvkk:nowIso(),acikRiza:null},bakiye:0,limit:0,vade:0,durum:"Aktif",demo:false,kayit:nowIso(),sonGiris:null,not:"",fatura:{},giris:{kullanici:"",durum:"Oluşturulmadı",sifreT:null},alt:[],acikHesap:false,fiyatListesi:"Liste fiyatı"},on||{}); const hesapAcSonra=!!(on&&on.hesapAc); delete c.hesapAc;
  if(!c) return toast("Üye bulunamadı","circle-exclamation");
  let adresler=JSON.parse(JSON.stringify(c.adresler)), favs=[...c.favoriler];
  const sip=S.siparisler.filter(s=>s.cariId===c.id);
  const adrHtml=()=>adresler.length?adresler.map((a,i)=>`<div class="slayt-k" style="grid-template-columns:1fr auto"><div><b>${esc(a.baslik)}</b> ${a.varsayilan?pstat("Varsayılan","brand"):""}<br><small>${esc(a.ad+" "+a.soyad)} · ${esc(telBicim(a.telefon))}</small><br><small class="mut">${esc(adresMetin(a))}</small></div><div style="display:flex;gap:4px;align-items:center">${a.varsayilan?"":`<button type="button" class="btn btn-ghost btn-xs" data-avars="${i}">Varsayılan Yap</button>`}<button type="button" class="ka-btn" data-aduz="${i}" aria-label="Düzenle">${ico("pen")}</button><button type="button" class="ka-btn del" data-asil="${i}" aria-label="Sil">${ico("trash")}</button></div></div>`).join(""):bosHtml("Kayıtlı adresiniz bulunmuyor","location-dot");
  const favHtml=()=>favs.length?`<div class="act-list">${favs.map(id2=>{const u=urunBul(id2);return u?`<div class="act-row" style="padding-left:0;padding-right:0"><span class="act-ico">${ico(urunIco(u))}</span><span class="act-info"><b>${esc(u.ad)}</b><small>${u.fiyat>0?tl(u.fiyat)+" / "+esc(u.birim):"Fiyat bilgisi yok"}</small></span><button type="button" class="ka-btn del" data-fsil="${esc(id2)}" aria-label="Favoriden çıkar">${ico("heart-crack")}</button></div>`:"";}).join("")}</div>`:bosHtml("Favorilerinizde ürün bulunmuyor","heart");
  cekmece({baslik:yeni?"Yeni üye":esc(cariAd(c)),alt:yeni?"Sitedeki Kayıt Ol formuyla aynı alanlar":`${esc(c.tip)} Üyelik · kayıt ${tarih(c.kayit,false)} · ${sip.length} sipariş${c.demo?" · Örnek hesap (demo)":""}`,genis:true,p0:true,
    govde:`<form id="crF" novalidate>${sekmeHtml("cr",[["profil","Profil Bilgileri","id-card"],["adres",`Adresler (${adresler.length})`,"location-dot"],["siparis",`Siparişler (${sip.length})`,"receipt"],["favori",`Favoriler (${favs.length})`,"heart"],["tercih","İletişim Tercihleri","bell"],["hesap","Hesap ve onaylar","user-lock"],["cari","Cari / ticari","scale-balanced"]],"profil")}<div style="padding:20px 22px">
     ${c.durum==="Onay Bekliyor"?`<div class="bilgi-kutu uyari">${ico("user-clock")} Ticari üyelik onay bekliyor. Bilgileri kontrol edip “Onayla” ile aktif edin.</div>`:""}
     ${pane("cr","profil","profil",`<div class="frow"><label>Üyelik tipi</label><div style="display:flex;gap:8px">${["Bireysel","Ticari"].map(t=>`<label class="chip ${c.tip===t?"is-on":""}" style="cursor:pointer"><input type="radio" name="tip" value="${t}" ${c.tip===t?"checked":""} style="margin:0 6px 0 0">${t} Üyelik</label>`).join("")}</div></div>
       <div class="fsec">Kişisel bilgiler</div>
       <div class="fgrid">${frow("Adınız",inp("ad",c.ad,{z:true}),{z:true,hata:"Adınız alanı zorunludur."})}${frow("Soyadınız",inp("soyad",c.soyad,{z:true}),{z:true,hata:"Soyadınız alanı zorunludur."})}${frow("E-Posta",inp("email",c.email,{tip:"email",z:true}),{z:true,hata:"E-Posta alanı zorunludur."})}${frow("Telefon",inp("telefon",telBicim(c.telefon),{tip:"tel",z:true,ph:"05__ ___ __ __"}),{z:true,hata:"Telefon alanı zorunludur.",ipucu:"Giriş bu numara ile yapılır"})}</div>
       <div id="ticariAlan"><div class="fsec">Firma bilgileri</div>
       <div class="fgrid">${frow("Şirket",inp("firma",c.firma),{z:true,hata:"Şirket alanı zorunludur."})}${frow("Faaliyet Alanı",inp("faaliyet",c.faaliyet,{ek:'maxlength="100"'}),{z:true,hata:"Faaliyet Alanı en az 5 karakter olmalıdır."})}${frow("İl",ilSec("il",c.il),{z:true,hata:"İl seçiniz."})}${frow("İlçe Yazınız",inp("ilce",c.ilce,{ek:'maxlength="255"'}),{z:true,hata:"İlçe Yazınız en az 3 karakter olmalıdır."})}${frow("Vergi Dairesi",inp("vergiDairesi",c.vergiDairesi,{ek:'maxlength="100"'}),{z:true,hata:"Vergi Dairesi en az 3 karakter olmalıdır."})}${frow("Vergi Num. / TC Num.",inp("vergiNo",c.vergiNo,{ek:'inputmode="numeric" maxlength="11"'}),{z:true,hata:"Vergi/TC 10 ya da 11 hane olmalıdır."})}${frow("Fatura adresi",((n)=>`<select class="finput" name="${n}"><option value="">${c.adresler.length?"Adres seçin":"Önce Adresler sekmesinden adres ekleyin"}</option>${c.adresler.map(a=>`<option value="${a.id}" ${(c.fatura||{}).adresId===a.id?"selected":""}>${esc(a.baslik)} · ${esc(a.ilce+"/"+a.il)}</option>`).join("")}</select>`)("faturaAdres_t"),{z:true,ipucu:"Fatura bu adrese kesilir"})}</div>${tglRow("eFatura",(c.fatura||{}).eFatura,"e-Fatura mükellefi","Kapalıysa e-Arşiv faturası kesilir")}</div>
       <div id="bireyselAlan"><div class="fgrid">${frow("İl",ilSec("il_b",c.il))}${frow("İlçe",inp("ilce_b",c.ilce))}</div>
       <div class="fsec">Fatura bilgileri ${S.ayarlar.uyelik.faturaZorunlu?'<span class="etk">kayıtta zorunlu</span>':""}</div>
       <div class="fgrid">${frow("TC Kimlik No",inp("tckn",(c.fatura||{}).tckn||"",{ek:'inputmode="numeric" maxlength="11"',ph:"11 hane"}),{z:S.ayarlar.uyelik.faturaZorunlu,hata:"Geçerli bir TC kimlik numarası girin.",ipucu:"e-Arşiv faturası için"})}${frow("Fatura adresi",((n)=>`<select class="finput" name="${n}"><option value="">${c.adresler.length?"Adres seçin":"Önce Adresler sekmesinden adres ekleyin"}</option>${c.adresler.map(a=>`<option value="${a.id}" ${(c.fatura||{}).adresId===a.id?"selected":""}>${esc(a.baslik)} · ${esc(a.ilce+"/"+a.il)}</option>`).join("")}</select>`)("faturaAdres_b"),{z:S.ayarlar.uyelik.faturaZorunlu})}</div></div>`)}
     ${pane("cr","adres","profil",`<div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px"><b id="adrSay">${adresler.length} Kayıtlı Adres</b><button type="button" class="btn btn-ghost btn-sm" data-aekle>${ico("plus")} Adres Ekle</button></div><div id="adrL">${adrHtml()}</div><div id="adrForm"></div>`)}
     ${pane("cr","siparis","profil",sip.length?`<div class="ptable-wrap"><table class="kalem-tbl"><thead><tr><th>Sipariş No</th><th>Tarih</th><th class="num">Toplam</th><th>Durum</th></tr></thead><tbody>${sip.map(s=>`<tr><td><button type="button" class="pc-link" data-csip="${s.no}" style="padding:0">${s.no}</button></td><td>${tarih(s.tarih,false)}</td><td class="num">${tl(sipToplam(s).genel)}</td><td>${pstat(s.durum,DURUM_STIL[s.durum])}</td></tr>`).join("")}</tbody></table></div>`:bosHtml("Henüz siparişiniz bulunmuyor","receipt"))}
     ${pane("cr","favori","profil",`<div id="favL">${favHtml()}</div>`)}
     ${pane("cr","tercih","profil",`<div class="fsec" style="margin-top:0">Bildirim Tercihleri</div>${tglRow("t_kampanya",c.tercihler.kampanya,"Kampanyalar ve Yenilikler")}${tglRow("t_siparis",c.tercihler.siparis,"Siparişlerim ve Üyeliğim")}<div class="fsec" style="margin-top:14px">İletişim Kanalları</div>${tglRow("t_eposta",c.tercihler.eposta,"E-posta",c.email)}${tglRow("t_sms",c.tercihler.sms,"SMS",telBicim(c.telefon))}${tglRow("t_telefon",c.tercihler.telefon,"Telefon",telBicim(c.telefon))}<p class="fhint">Üye bu tercihleri Hesabım › İletişim Tercihleri'nden değiştirir (azem-tercihler). Kampanya e-postası/SMS'i yalnızca izinli üyelere gider.</p>`)}
     ${pane("cr","hesap","profil",`<dl class="kv"><dt>Giriş</dt><dd>${c.tip==="Ticari"?(c.giris&&c.giris.kullanici?`Bayi kodu <b class="mono">${esc(c.giris.kullanici)}</b> + şifre · ${esc(c.giris.durum)}`:"Bayi hesabı henüz açılmadı · bayi kodunu Azem verir"):`Telefon ${esc(telBicim(c.telefon))} ya da e-posta + kendi belirlediği şifre`}</dd>${c.tip==="Ticari"&&c.giris&&c.giris.sifreT?`<dt>Şifre</dt><dd>${c.giris.durum==="Geçici şifre"?"Geçici şifre "+tarih(c.giris.sifreT)+" gönderildi · ilk girişte değiştirecek":"Son değişiklik "+tarih(c.giris.sifreT,false)}</dd>`:""}<dt>Son giriş</dt><dd>${c.sonGiris?once(c.sonGiris):"—"}</dd><dt>Üyelik Sözleşmesi + KVKK</dt><dd>${c.onaylar.uyelikKvkk?pstat("Kabul · "+tarih(c.onaylar.uyelikKvkk),"ok"):pstat("Yok","warm")}</dd><dt>Açık Rıza Metni</dt><dd>${c.onaylar.acikRiza?pstat("Kabul · "+tarih(c.onaylar.acikRiza),"ok"):pstat("Onay vermedi (opsiyonel)","")}</dd></dl>
       <div style="margin-top:14px">${frow("Hesap durumu",sel("durum",["Aktif","Onay Bekliyor","Pasif"],c.durum))}</div>
       ${!yeni&&ed?(c.tip==="Ticari"?`<button type="button" class="btn btn-ghost btn-sm" data-thesap>${ico("key")} ${c.giris&&c.giris.kullanici?"Yeni geçici şifre oluştur":"Bayi hesabı aç (bayi kodu + geçici şifre)"}</button>`:`<button type="button" class="btn btn-ghost btn-sm" data-sifre>${ico("key")} Şifre yenileme bağlantısı gönder (e-posta)</button>`):""}`)}
     ${pane("cr","cari","profil",`${c.tip==="Ticari"?`<div class="bilgi-kutu">${ico("circle-info")} Bayi kodu <b class="mono">${esc(c.kod||"—")}</b> · bayi bu bilgileri sitede Ticari alan › Cari hareketler ve Ticari koşullar sekmelerinde görür. Panelde bakiye eksi = bayinin borcu (sitede “Bakiye (borç)” artı gösterilir).</div>`:`<div class="bilgi-kutu uyari">${ico("circle-info")} Bireysel üyede cari hesap kullanılmaz ${SITE_YOK}</div>`}
       <div class="kpi-grid k3">${kpi("scale-balanced",tl(c.bakiye),"Güncel bakiye",c.bakiye<0?"Alacak":"Borç yok",c.bakiye<0?"warm":"ok")}${kpi("gauge",c.limit?Math.round(Math.max(0,-c.bakiye)/c.limit*100)+"%":"—","Limit kullanımı","","")}${kpi("receipt",tlK(sip.filter(s=>s.durum!=="İptal").reduce((a,s)=>a+sipToplam(s).genel,0)),"Toplam ciro","","info")}</div>
       <div class="fgrid">${frow("Segment",sel("segment",["Standart","Bayi","Kurumsal Anlaşmalı"],c.segment))}${frow("Cari limit",`<div class="inp-suffix">${inp("limit",c.limit,{tip:"number",ek:'min="0" step="1000"'})}<span>₺</span></div>`)}${frow("Ödeme vadesi",`<div class="inp-suffix">${inp("vade",c.vade,{tip:"number",ek:'min="0"'})}<span>gün</span></div>`)}${frow("Bayi iskontosu",`<div class="inp-suffix">${inp("iskonto",c.iskonto??"",{tip:"number",ek:'min="0" max="50" step="0.5"',ph:String(S.ayarlar.bayiIskonto)})}<span>%</span></div>`)}</div>
       ${(c.hareket||[]).length?`<div class="fsec">Cari ekstre</div><table class="kalem-tbl"><thead><tr><th>Tarih</th><th>Açıklama</th><th class="num">Borç</th><th class="num">Alacak</th></tr></thead><tbody>${c.hareket.slice().reverse().map(h=>`<tr><td>${esc(h.t)}</td><td>${esc(h.a)}</td><td class="num">${h.b?tl(h.b):""}</td><td class="num">${h.c?tl(h.c):""}</td></tr>`).join("")}</tbody></table>`:""}
       ${frow("İç not",txt("not",c.not,2))}
       ${!yeni&&ed?`<div class="fsec">Cari hareket</div><div class="fgrid-3">${frow("Tür",`<select class="finput" id="thTur"><option value="tahsilat">Tahsilat (bakiye +)</option><option value="borc">Borç / fatura (bakiye −)</option></select>`)}${frow("Tutar",`<div class="inp-suffix"><input class="finput" type="number" id="thTutar" min="0" step="0.01"><span>₺</span></div>`)}<div class="frow"><label>&nbsp;</label><button type="button" class="btn btn-2 btn-sm" data-tahsilat style="height:44px">${ico("plus")} Hareket ekle</button></div></div>`:""}`)}
    </div></form>`,
    alt_cubuk:`${!yeni&&ed&&c.durum==="Onay Bekliyor"?`<span class="sol"><button class="btn btn-2 btn-sm" data-conay>${ico("user-check")} Onayla</button></span>`:""}<button class="btn btn-ghost btn-sm" data-kapat>${ed?"Vazgeç":"Kapat"}</button>${ed?`<button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`:""}`,
    acilis:cek=>{ const f=$("#crF",cek); if(!ed) f.querySelectorAll("input,select,textarea,button:not(.sa-form-tab):not([data-csip])").forEach(x=>x.disabled=true);
      const tipCiz=()=>{ const tic=f.querySelector("[name=tip]:checked").value==="Ticari"; $("#ticariAlan").style.display=tic?"":"none"; $("#bireyselAlan").style.display=tic?"none":"";
        $$("#ticariAlan .finput",f).forEach(x=>tic&&x.name!=="faturaAdres_t"?x.setAttribute("data-zorunlu",""):x.removeAttribute("data-zorunlu")); $$("#bireyselAlan .finput",f).forEach(x=>{ if(x.name==="tckn") (!tic&&S.ayarlar.uyelik.faturaZorunlu)?x.setAttribute("data-zorunlu",""):x.removeAttribute("data-zorunlu"); }); $$("[name=tip]",f).forEach(r=>r.closest(".chip").classList.toggle("is-on",r.checked)); };
      tipCiz(); $$("[name=tip]",f).forEach(r=>r.addEventListener("change",tipCiz));
      const adrCiz=()=>{ $("#adrL").innerHTML=adrHtml(); $("#adrSay").textContent=adresler.length+" Kayıtlı Adres"; $("#adrForm").innerHTML="";
        ["faturaAdres_t","faturaAdres_b"].forEach(n=>{ const se=f[n]; if(!se) return; const cur=se.value||((adresler.find(a=>a.varsayilan)||adresler[0]||{}).id||""); se.innerHTML=`<option value="">${adresler.length?"Adres seçin":"Önce Adresler sekmesinden adres ekleyin"}</option>`+adresler.map(a=>`<option value="${a.id}" ${a.id===cur?"selected":""}>${esc(a.baslik)} · ${esc(a.ilce+"/"+a.il)}</option>`).join(""); }); };
      const adrForm=i=>{ const a=i===null?{id:uid("a"),baslik:"",ad:f.ad.value,soyad:f.soyad.value,telefon:f.telefon.value.replace(/\D/g,""),il:"",ilce:"",mahalle:"",adres:"",varsayilan:!adresler.length}:adresler[i];
        $("#adrForm").innerHTML=`<div class="pnl-card" style="padding:16px;margin-top:12px"><b>${i===null?"Yeni Adres":"Adresi Düzenle"}</b><div id="aF" style="margin-top:12px"><div class="fgrid">${frow("Adres Başlığı",inp("aBaslik",a.baslik,{z:true,ph:"Depo, Şube…"}),{z:true})}${frow("Telefon",inp("aTelefon",telBicim(a.telefon),{tip:"tel",z:true}),{z:true,hata:"Geçerli bir telefon numarası girin (05 ile başlayan 11 hane)."})}${frow("Ad",inp("aAd",a.ad,{z:true}),{z:true})}${frow("Soyad",inp("aSoyad",a.soyad,{z:true}),{z:true})}${frow("İl",ilSec("aIl",a.il,"data-zorunlu"),{z:true,hata:"İl seçiniz."})}${frow("İlçe",inp("aIlce",a.ilce,{z:true}),{z:true})}</div>${frow("Mahalle",inp("aMahalle",a.mahalle,{z:true}),{z:true})}${frow("Adres",txt("aAdres",a.adres,2))}<div style="display:flex;gap:8px;justify-content:flex-end"><button type="button" class="btn btn-ghost btn-sm" data-aiptal>Vazgeç</button><button type="button" class="btn btn-2 btn-sm" data-akaydet="${i===null?"":i}">Kaydet</button></div></div></div>`;
        $("#aF").querySelector("[name=aAdres]").setAttribute("data-zorunlu",""); $("#aF [name=aBaslik]").focus(); };
      cek.addEventListener("click",e=>{ const t=e.target;
        if(t.closest("[data-aekle]")) adrForm(null);
        const ad_=t.closest("[data-aduz]"); if(ad_) adrForm(+ad_.dataset.aduz);
        if(t.closest("[data-aiptal]")) $("#adrForm").innerHTML="";
        const ak=t.closest("[data-akaydet]"); if(ak){ const af=$("#aF"); if(!zorunluKontrol(af)) return; const v=formVeri(af); if(!telGecerli(v.aTelefon)){ af.querySelector("[name=aTelefon]").closest(".frow").classList.add("has-error"); return; }
          const a={baslik:v.aBaslik,ad:v.aAd,soyad:v.aSoyad,telefon:v.aTelefon.replace(/\D/g,""),il:v.aIl,ilce:v.aIlce,mahalle:v.aMahalle,adres:v.aAdres};
          if(ak.dataset.akaydet===""){ adresler.push({id:uid("a"),varsayilan:!adresler.length,...a}); toast("Adres kaydedildi","location-dot"); } else { Object.assign(adresler[+ak.dataset.akaydet],a); toast("Adres güncellendi","location-dot"); } adrCiz(); }
        const av=t.closest("[data-avars]"); if(av){ adresler.forEach((a,i)=>a.varsayilan=i===+av.dataset.avars); adrCiz(); toast("Varsayılan adres güncellendi","location-dot"); }
        const as=t.closest("[data-asil]"); if(as){ const i=+as.dataset.asil; onayla({baslik:"Adres silinsin mi?",metin:esc(adresler[i].baslik),ok:"Sil"}).then(ok=>{ if(!ok) return; const v=adresler[i].varsayilan; adresler.splice(i,1); if(v&&adresler.length) adresler[0].varsayilan=true; adrCiz(); toast("Adres silindi","trash"); }); }
        const fs=t.closest("[data-fsil]"); if(fs){ favs=favs.filter(x=>x!==fs.dataset.fsil); $("#favL").innerHTML=favHtml(); toast("Ürün favorilerden çıkarıldı","heart-crack"); }
        const cs=t.closest("[data-csip]"); if(cs) siparisDetay(cs.dataset.csip);
        if(t.closest("[data-thesap]")){ const fe=faturaEksik(c); if(fe.length) return toast("Önce fatura bilgilerini tamamlayıp kaydedin: "+fe.join(", "),"circle-exclamation"); return ticariHesapAc(c,false); }
        if(t.closest("[data-sifre]")){ log("Şifre yenileme bağlantısı","cariler",cariAd(c)); toast("Şifre yenileme bağlantısı "+c.email+" adresine gönderildi","key"); }
        if(t.closest("[data-tahsilat]")){ const tu=Number($("#thTutar").value)||0; if(tu<=0) return toast("Tutar girin","circle-exclamation"); const tur=$("#thTur").value; c.bakiye=r2(c.bakiye+(tur==="tahsilat"?tu:-tu)); (c.hareket=c.hareket||[]).push({t:nowIso().slice(0,10),a:tur==="tahsilat"?"Tahsilat (panel)":"Borç kaydı (panel)",b:tur==="tahsilat"?0:tu,c:tur==="tahsilat"?tu:0}); log(tur==="tahsilat"?"Tahsilat girildi":"Borç kaydı","cariler",`${cariAd(c)} · ${tl(tu)}`,"kritik"); toast("Cari hareket kaydedildi · bakiye "+tl(c.bakiye),"scale-balanced"); cariForm(c.id); setTimeout(()=>$('[data-sekmeler="cr"] [data-ad="cari"]')?.click(),40); }
        if(t.closest("[data-conay]")){ c.durum="Aktif"; log("Üyelik onaylandı","cariler",cariAd(c)); cekKapat(); toast(cariAd(c)+" onaylandı","user-check"); yenile(); }
        if(t.closest("[data-kaydet]")){ if(!zorunluKontrol(f)) return; const v=formVeri(f), tic=v.tip==="Ticari";
          const hata=(ad,msg)=>{ const r=f[ad].closest(".frow"); r.classList.add("has-error"); if(!r.querySelector(".ferr")) r.insertAdjacentHTML("beforeend",'<span class="ferr"></span>'); r.querySelector(".ferr").textContent=msg; $('[data-sekmeler="cr"] [data-ad="profil"]',cek).click(); return false; };
          if(!epostaGecerli(v.email)) return hata("email","Email adresi uygun formatta değil !");
          const tel=v.telefon.replace(/\D/g,""); if(!telGecerli(tel)) return hata("telefon","Geçerli bir telefon numarası girin (05 ile başlayan 11 hane).");
          if(S.cariler.some(x=>x!==c&&x.telefon===tel)) return hata("telefon","Bu telefon numarasıyla kayıtlı üye var (giriş telefonu benzersiz olmalı).");
          if(tic){ if(v.faaliyet.length<5) return hata("faaliyet","Faaliyet Alanı en az 5 karakter olmalıdır."); if(v.ilce.length<3) return hata("ilce","İlçe Yazınız en az 3 karakter olmalıdır."); if(v.vergiDairesi.length<3) return hata("vergiDairesi","Vergi Dairesi en az 3 karakter olmalıdır."); if(!vergiGecerli(v.vergiNo)) return hata("vergiNo","Vergi/TC 10 ya da 11 hane olmalıdır."); }
          const U=S.ayarlar.uyelik, fAdr=tic?v.faturaAdres_t:v.faturaAdres_b, adrVar=adresler.some(a=>a.id===fAdr);
          if(U.faturaZorunlu){ if(!tic&&U.tcknZorunlu&&!tcknGecerli(v.tckn)) return hata("tckn","Geçerli bir TC kimlik numarası girin.");
            if(!adresler.length){ $('[data-sekmeler="cr"] [data-ad="adres"]',cek).click(); return toast("Fatura için en az bir adres ekleyin","circle-exclamation"); }
            if(!adrVar) return hata(tic?"faturaAdres_t":"faturaAdres_b","Fatura adresi seçin."); }
          Object.assign(c,{tip:v.tip,ad:v.ad,soyad:v.soyad,email:v.email,telefon:tel,firma:tic?v.firma:"",faaliyet:tic?v.faaliyet:"",il:tic?v.il:v.il_b,ilce:tic?v.ilce:v.ilce_b,vergiDairesi:tic?v.vergiDairesi:"",vergiNo:tic?v.vergiNo:"",
            fatura:tic?{unvan:v.firma,vd:v.vergiDairesi,vkn:v.vergiNo,adresId:adrVar?fAdr:((adresler.find(a=>a.varsayilan)||adresler[0]||{}).id||""),eFatura:v.eFatura}:{adSoyad:v.ad+" "+v.soyad,tckn:(v.tckn||"").replace(/\D/g,""),adresId:adrVar?fAdr:((adresler.find(a=>a.varsayilan)||adresler[0]||{}).id||"")},
            adresler,favoriler:favs,tercihler:{kampanya:v.t_kampanya,siparis:v.t_siparis,eposta:v.t_eposta,sms:v.t_sms,telefon:v.t_telefon},durum:v.durum,segment:v.segment,limit:v.limit||0,vade:v.vade||0,iskonto:v.iskonto===""||v.iskonto==null?c.iskonto:Number(v.iskonto),not:v.not}); if(c.tip==="Ticari") c.fiyatListesi=`Bayi fiyatı · %${c.iskonto??S.ayarlar.bayiIskonto} iskonto`;
          if(!c.giris||(!tic&&c.giris.durum==="Oluşturulmadı")) c.giris={kullanici:"",durum:tic?"Oluşturulmadı":"Aktif",sifreT:tic?null:nowIso(),olusturan:tic?"":"Panel · şifre belirleme bağlantısı"}; c.alt=c.alt||[];
          if(yeni){ S.cariler.unshift(c); log("Üye eklendi","cariler",cariAd(c)); } else log("Üye güncellendi","cariler",cariAd(c));
          if(yeni&&tic&&hesapAcSonra){ cekKapat(); yenile(); return ticariHesapAc(c); }
          cekKapat(); toast("Bilgileriniz güncellendi"); if(AKTIF_SAYFA==="cariler") yenile(); else menuCiz(); }
      }); }});
}
