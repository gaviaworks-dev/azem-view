/* =========================================================
   12 · KARGO OPERASYONU + İADE VE DEĞİŞİM (site v4: #kargo, #kargo-sevkiyat-merkezi,
        #kargo-teslimat-detay, #kargo-iade-sorunlu, #kargo-bolge-ucretleri, #iade-talep)
   ========================================================= */
(function kargoVeri(){
  S.kargoAyar = {
    bolgeler:{"Şişli":"Avrupa 1","Beşiktaş":"Avrupa 1","Beyoğlu":"Avrupa 1","Kağıthane":"Avrupa 1","Sarıyer":"Avrupa 1","Bağcılar":"Avrupa 2","Esenler":"Avrupa 2","Güngören":"Avrupa 2","Bahçelievler":"Avrupa 2","Fatih":"Avrupa 2","Kadıköy":"Anadolu","Üsküdar":"Anadolu","Ataşehir":"Anadolu","Ümraniye":"Anadolu"},
    varsayilanBolge:"Avrupa 2",
    araclar:{"Avrupa 1":"34 AZM 101","Avrupa 2":"34 AZM 102","Anadolu":"34 AZM 103","Diğer":"Anlaşmalı kargo"},
    sorunlar:["Adreste bulunamadı","Alıcı teslim almadı","Hasarlı / ezik koli","Eksik ürün","Adres hatalı","İade talebi"],
    kullanicilar:[{kod:"KRG-01",ad:"Anlaşmalı kargo · Şişli şube",sube:"Şişli şube",aktif:true,son:"2026-12-01T08:10:00"},{kod:"KRG-02",ad:"Anlaşmalı kargo · Anadolu aktarma",sube:"Ümraniye aktarma",aktif:false,son:""}],
    sevkler:[{t:"2026-12-01T08:10:00",r:"Avrupa 1",v:"34 AZM 101",n:4,pk:38,by:"KRG-01"},{t:"2026-11-30T08:05:00",r:"Anadolu",v:"34 AZM 103",n:2,pk:14,by:"KRG-01"}],
    bolgeUcret:[["İstanbul Avrupa yakası","1 iş günü","Azem aracı veya kargo",149.90],["İstanbul Anadolu yakası","1–2 iş günü","Kargo",149.90],["Marmara (Kocaeli, Tekirdağ, Bursa…)","2 iş günü","Kargo",179.90],["Diğer iller","2–3 iş günü","Kargo",199.90]].map(([ad,sure,yontem,ucret])=>({ad,sure,yontem,ucret})),
    agirlik:[["0–10 kg",0],["10–30 kg",40],["30–60 kg",90],["60 kg üzeri",160]].map(([ad,ek])=>({ad,ek}))
  };
  const kim=k=>k.startsWith("b:")?S.cariler.find(c=>c.email===k.slice(2)):S.cariler.find(c=>c.kod===k.slice(2));
  S.iadeler=[
    {id:"IT-1007",key:"b:demo@azem.com",t:"2026-11-28T12:00:00",sipNo:"AZ261127-5512",tip:"Değişim",neden:"Hasarlı ürün geldi",yontem:"Anlaşmalı kargo ile (kod verilir)",st:1,kod:"AZR771204",not:"",gecmis:[{t:"2026-11-28T15:20:00",m:"Onaylandı · iade kargo kodu AZR771204"},{t:"2026-11-28T12:00:00",m:"Talep alındı (site)"}]},
    {id:"IT-1003",key:"t:AZM-1042",t:"2026-11-20T12:00:00",sipNo:"AZ261118-6620",tip:"İade (para iadesi)",neden:"Eksik ürün",yontem:"Anlaşmalı kargo ile (kod verilir)",st:3,kod:"AZR760318",not:"Cari hesaba alacak olarak işlendi",tutar:0,gecmis:[{t:"2026-11-24T10:00:00",m:"İade tamamlandı · cari alacak"},{t:"2026-11-22T14:00:00",m:"Ürün teslim alındı (kargo)"},{t:"2026-11-20T16:00:00",m:"Onaylandı"},{t:"2026-11-20T12:00:00",m:"Talep alındı (site)"}]}
  ].map(r=>{ const c=kim(r.key); delete r.key; r.cariId=c?c.id:S.cariler[0].id; const s=S.siparisler.find(x=>x.no===r.sipNo); if(r.tutar===0&&s) r.tutar=r2(sipToplam(s).genel*0.2); return r; });
})();
const RET_ST=["Talep alındı","Onaylandı","Ürün teslim alındı","İade tamamlandı","Reddedildi"];
const RET_NEDEN=["Hasarlı ürün geldi","Yanlış ürün gönderildi","Son kullanma tarihi yakın / geçmiş","Eksik ürün","Vazgeçtim (ambalajı açılmamış)"];
const RET_STIL=["wait","info","info","ok","warm"];
const bolgeOf = s => !s.adres||s.adres.il!=="İstanbul" ? "Diğer" : (S.kargoAyar.bolgeler[s.adres.ilce]||S.kargoAyar.varsayilanBolge);
const kargoPaket = s => Math.max(1,Math.ceil(sipToplam(s).koli/ (s.kalemler.length>3?3:2)));
function durumYaz(s,yeni,not){ const once=s.durum; if(once===yeni) return; if(once==="Aktarım bekliyor"&&yeni!=="İptal") siparisStokDus(s,s.kalemler);
  s.durum=yeni; s.gecmis.unshift({t:nowIso(),m:`${once} → ${yeni}${not?" · "+not:""} · ${AKTIF_KUL[AKTIF_ROL]}`}); if(yeni==="Teslim edildi") puanKazanimYaz(s); }

/* ---------- Kargocuya aktar (Sevkiyat ve sipariş detayından) ---------- */
function kargoAktarForm(nolar){
  const sl=nolar.map(n=>S.siparisler.find(s=>s.no===n)).filter(s=>s&&s.durum==="Aktarım bekliyor"&&s.teslimat!=="Mağazadan teslim al"); if(!sl.length) return toast("Aktarım bekleyen kargo siparişi seçin","circle-exclamation");
  const en=S.entegrasyonlar.find(x=>x.id==="en1"), arac=sl.filter(s=>s.teslimat==="Azem aracıyla teslim"), kar=sl.length-arac.length, hazirDegil=sl.filter(s=>s.hazirlik!=="Hazır").length;
  onayla({baslik:sl.length===1?`${sl[0].no} kargocuya aktarılıyor`:`${sl.length} sipariş kargocuya aktarılıyor`,metin:`${sl.map(s=>s.no).slice(0,6).join(", ")}${sl.length>6?" …":""} · durum “Kargocuya aktarıldı” olur, sipariş kargo kullanıcısının teslimat listesine düşer.`,ok:"Aktar",tehlike:false,ikon:"right-left",
    govde:`${kar?(en&&en.durum==="Bağlı"?kbBant("tamam",`${kar} gönderi <b>${esc(en.saglayici||en.ad)}</b> sistemine aktarılır; takip numarası (AZK…) kargo API'sinden gelir.`):kbBant("uyari",`<b>${esc(en?en.ad:"Kargo API")}</b> şu an hatalı. ${kar} gönderi aktarılır ama takip numarası kuyruğa alınır; bağlantı düzelince kendiliğinden gelir.`)):""}
     ${arac.length?kbBant("bilgi",`${arac.length} bayi siparişi <b>Azem aracıyla</b> gider; araç bölgeye göre atanır (${[...new Set(arac.map(bolgeOf))].map(b=>esc(b)+": "+esc(S.kargoAyar.araclar[b]||"—")).join(", ")}).`):""}
     ${hazirDegil?kbBant("uyari",`${hazirDegil} siparişin depo hazırlığı “Hazır” değil. Aktarınca hazırlık “Hazır” işaretlenir.`):""}
     ${frow("Kargo kullanıcısına not",inp("not","",{ph:"İsteğe bağlı · teslim saati, kapı kodu…"}))}`}).then(md=>{
    if(!md) return; const v=formVeri(md); let kuyruk=0;
    sl.forEach(s=>{ const b=bolgeOf(s), ar=s.teslimat==="Azem aracıyla teslim";
      if(ar) s.kargo={firma:"Azem aracı",arac:S.kargoAyar.araclar[b]||"",takip:"",sevk:nowIso(),paket:kargoPaket(s),not:v.not};
      else if(en&&en.durum==="Bağlı"){ const tk="AZK"+String(Math.floor(1e6+Math.random()*9e6)); s.kargo={firma:"Anlaşmalı kargo",takip:tk,sevk:nowIso(),paket:kargoPaket(s),aktarim:{durum:"Aktarıldı",t:nowIso()},not:v.not}; en.son=nowIso(); }
      else { s.kargo={firma:"Anlaşmalı kargo",takip:"",sevk:nowIso(),paket:kargoPaket(s),aktarim:{durum:"Kuyrukta",t:nowIso()},not:v.not}; kuyruk++; }
      s.hazirlik="Hazır"; durumYaz(s,"Kargocuya aktarıldı",s.kargo.firma+(s.kargo.arac?" "+s.kargo.arac:"")+(s.kargo.takip?" "+s.kargo.takip:""));
      log("Kargocuya aktardı","sevkiyat",`${s.no} · ${s.kargo.firma}${s.kargo.arac?" · "+s.kargo.arac:""} · ${b}`); });
    if(kuyruk) S.saglik.kuyruklar.forEach(k=>{ if(k[1]==="kargo") k[2]+=kuyruk; });
    SVF.sec&&SVF.sec.clear(); toast(kuyruk?`${sl.length} sipariş aktarıldı · ${kuyruk} takip no kuyrukta`:`${sl.length} sipariş kargocuya aktarıldı`,"right-left"); yenile(); });
}

/* ---------- Kargo Operasyonu ---------- */
const KOF={sekme:"liste",d:"Tümü",b:"Tümü",q:"",sayfa:1,sp:"Tümü"};
P["kargo-operasyon"] = m => {
  const ed=duzenleyebilir("kargo-operasyon"), K=S.kargoAyar;
  const kargoda=S.siparisler.filter(s=>s.teslimat!=="Mağazadan teslim al"&&s.durum!=="İptal"&&s.durum!=="Aktarım bekliyor");
  const BOL=[...new Set([...Object.values(K.bolgeler),K.varsayilanBolge,"Diğer"])];
  const say=d=>kargoda.filter(s=>s.durum===d).length;
  const sorunlu=S.siparisler.filter(s=>s.durum==="Sorunlu / İade"), iadeAcik=S.iadeler.filter(r=>r.st===1||r.st===2);
  const SEK=[["liste","Teslimat listesi","list-check"],["rota","Sevkiyat ve rota","route"],["sorun","Sorunlu ve iade","triangle-exclamation"],["kul","Kargo kullanıcıları","id-badge"],["bolge","Bölge, araç ve ücretler","map-location-dot"]];
  let ic="";
  if(KOF.sekme==="liste"){
    const q=KOF.q.toLocaleLowerCase("tr");
    const l=kargoda.filter(s=>(KOF.d==="Tümü"||s.durum===KOF.d)&&(KOF.b==="Tümü"||bolgeOf(s)===KOF.b)&&(!q||(s.no+" "+cariAd(cariBul(s.cariId))+" "+(s.kargo.takip||"")+" "+s.adres.ilce).toLocaleLowerCase("tr").includes(q))).sort((a,b)=>(b.kargo.sevk||b.tarih).localeCompare(a.kargo.sevk||a.tarih));
    const p=sayfala(l,KOF.sayfa,10); KOF.sayfa=p.sayfa;
    ic=`<div class="filter-bar">${chipHtml([["Tümü","Tümü",kargoda.length],...DURUMLAR.slice(1,6).map(d=>[d,d,say(d)])],KOF.d,"data-kod")}<div class="fb-search">${ico("magnifying-glass")}<input type="search" id="koQ" placeholder="Sipariş, alıcı, takip no" value="${esc(KOF.q)}"></div>${secim("koB","Bölge",["Tümü",...BOL],KOF.b)}</div>
     <div class="ptable-wrap"><table class="ptable kartla gz4"><thead><tr><th>Sipariş</th><th>Alıcı · adres</th><th>Bölge</th><th class="say">Paket · ağırlık</th><th>Taşıyıcı · takip</th><th>Durum</th><th class="acts">İşlemler</th></tr></thead><tbody>
     ${p.dilim.map(s=>{ const c=cariBul(s.cariId), t=sipToplam(s); return `<tr><td class="t-ana"><button class="pc-link" data-sip="${s.no}" style="padding:0">${s.no}</button><br><small class="mut">${tarih(s.kargo.sevk||s.tarih)}</small></td><td data-l="Alıcı"><b>${esc(cariAd(c))}</b> <span class="etk">${c.tip}</span><br><small class="mut">${esc(s.adres.ilce)} / ${esc(s.adres.il)}</small></td><td data-l="Bölge">${esc(bolgeOf(s))}</td><td class="say" data-l="Paket">${s.kargo.paket||kargoPaket(s)} koli<br><small class="mut">${gramajMetin(siparisAgirlik(s))}</small></td><td data-l="Taşıyıcı">${esc(s.kargo.firma||"—")}${s.kargo.arac?` · ${esc(s.kargo.arac)}`:""}<br><small class="mono mut">${esc(s.kargo.takip||(s.kargo.aktarim&&s.kargo.aktarim.durum==="Kuyrukta"?"takip no kuyrukta":""))}</small></td><td data-l="Durum"><span class="dur"><span class="status-dot" data-state="${{"Teslim edildi":"","Sorunlu / İade":"hata"}[s.durum]??"zamanli"}"></span>${esc(s.durum)}</span>${s.kargo.sorun?`<br><small style="color:var(--danger)">${esc(s.kargo.sorun)}</small>`:""}${s.kargo.teslimAlan?`<br><small class="mut">${ico("signature")} ${esc(s.kargo.teslimAlan)}</small>`:""}${s.odeme==="Kapıda ödeme"&&s.durum!=="Teslim edildi"?`<br><small class="mut">Kapıda ${tl(t.genel)}</small>`:""}</td>
       <td class="acts"><span class="row-acts">${iaBtn("eye","Sipariş detayı",`data-sip="${s.no}"`)}${ed&&s.durum!=="Teslim edildi"?`<button class="btn btn-2 btn-xs" data-kdur="${s.no}">${ico("pen")} Durum</button>`:""}</span></td></tr>`; }).join("")}</tbody></table>${p.top?"":bosHtml("Bu filtrede gönderi yok","truck")}</div>${pagerHtml(p)}
     <p class="kb-alt-not">Kargo kullanıcısı (KRG-01) aynı listeyi sitedeki <b>Kargo operasyon</b> ekranında görür ve Teslim alındı → Dağıtımda → Teslim edildi / Sorunlu adımlarını işaretler. Buradan yapılan değişiklik müşterinin Kargo takip sayfasına yansır.</p>`;
  } else if(KOF.sekme==="rota"){
    ic=`<div class="rota-grid" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:12px">${BOL.map(b=>{ const os=kargoda.filter(s=>bolgeOf(s)===b&&["Kargocuya aktarıldı","Teslim alındı"].includes(s.durum)), dg=kargoda.filter(s=>bolgeOf(s)===b&&s.durum==="Dağıtımda").length, pk=os.reduce((a,s)=>a+(s.kargo.paket||kargoPaket(s)),0), kg=os.reduce((a,s)=>a+siparisAgirlik(s),0);
      return `<div class="pnl-card" style="margin:0;padding:14px"><div style="display:flex;justify-content:space-between;align-items:center"><b>${esc(b)}</b><span class="etk">${esc(K.araclar[b]||"Anlaşmalı kargo")}</span></div><div class="ozet-satir"><span>Çıkışa hazır</span><b>${os.length} gönderi</b></div><div class="ozet-satir"><span>Koli · ağırlık</span><b>${pk} · ${gramajMetin(kg)}</b></div><div class="ozet-satir"><span>Dağıtımda</span><b>${dg}</b></div>${ed?`<button class="btn btn-acc btn-sm" style="width:100%;margin-top:8px" data-kcikis="${esc(b)}" ${os.length?"":"disabled"}>${ico("route")} Dağıtıma çıkar (${os.length})</button>`:""}</div>`; }).join("")}</div>
     <div class="fsec">Son çıkışlar</div><div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Zaman</th><th>Bölge</th><th>Araç</th><th class="num">Gönderi</th><th class="num">Koli</th><th>Onaylayan</th></tr></thead><tbody>${K.sevkler.slice(0,10).map(d=>`<tr><td class="t-ana">${tarih(d.t)} · ${once(d.t)}</td><td data-l="Bölge">${esc(d.r)}</td><td data-l="Araç">${esc(d.v)}</td><td class="num" data-l="Gönderi">${d.n}</td><td class="num" data-l="Koli">${d.pk}</td><td data-l="Onaylayan"><span class="mono">${esc(d.by)}</span></td></tr>`).join("")}</tbody></table>${K.sevkler.length?"":bosHtml("Henüz çıkış yok","route")}</div>`;
  } else if(KOF.sekme==="sorun"){
    const l=sorunlu.filter(s=>KOF.sp==="Tümü"||s.kargo.sorun===KOF.sp);
    ic=`<div class="filter-bar">${chipHtml([["Tümü","Tümü",sorunlu.length],...K.sorunlar.map(x=>[x,x,sorunlu.filter(s=>s.kargo.sorun===x).length]).filter(x=>x[2])],KOF.sp,"data-kosp")}</div>
     <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Sipariş</th><th>Alıcı</th><th>Sorun</th><th>Depo</th><th class="acts">İşlemler</th></tr></thead><tbody>${l.map(s=>`<tr><td class="t-ana"><button class="pc-link" data-sip="${s.no}" style="padding:0">${s.no}</button><br><small class="mono mut">${esc(s.kargo.takip||"")}</small></td><td data-l="Alıcı">${esc(cariAd(cariBul(s.cariId)))}<br><small class="mut">${esc(s.adres.ilce)} · ${esc(bolgeOf(s))}</small></td><td data-l="Sorun"><b style="color:var(--danger)">${esc(s.kargo.sorun||"Belirtilmedi")}</b>${s.kargo.not?`<br><small class="mut">${esc(s.kargo.not)}</small>`:""}</td><td data-l="Depo">${s.kargo.depo?pstat("Depoya iade alındı","warm"):pstat("Kargoda","")}</td><td class="acts"><span class="row-acts">${ed&&!s.kargo.depo?`<button class="btn btn-2 btn-xs" data-ksevk="${s.no}">${ico("rotate-right")} Yeniden sevk</button><button class="btn btn-ghost btn-xs" data-kdepo="${s.no}">${ico("warehouse")} Depoya iade</button>`:iaBtn("eye","Detay",`data-sip="${s.no}"`)}</span></td></tr>`).join("")}</tbody></table>${l.length?"":bosHtml("Sorunlu gönderi yok","check")}</div>
     <div class="fsec">Kargo ile dönecek iade ve değişimler <span class="etk">${iadeAcik.length}</span></div>
     <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Talep</th><th>Sipariş</th><th>Kod</th><th>Durum</th><th class="acts"></th></tr></thead><tbody>${iadeAcik.map(r=>`<tr><td class="t-ana"><b>${r.id}</b> · ${esc(r.tip)}<br><small class="mut">${esc(r.neden)}</small></td><td data-l="Sipariş">${esc(r.sipNo)}</td><td data-l="Kod"><span class="mono">${esc(r.kod||"—")}</span></td><td data-l="Durum">${pstat(RET_ST[r.st],RET_STIL[r.st])}</td><td class="acts">${ed&&r.st===1?`<button class="btn btn-2 btn-xs" data-ritem="${r.id}" data-ryeni="2">${ico("box")} Ürün teslim alındı</button>`:`<button class="btn btn-ghost btn-xs" data-git="iade-talepleri">${ico("rotate-left")} İade ekranı</button>`}</td></tr>`).join("")}</tbody></table>${iadeAcik.length?"":bosHtml("Bekleyen iade yok","rotate-left")}</div>`;
  } else if(KOF.sekme==="kul"){
    ic=`${kbBant("bilgi","Kargo kullanıcıları sitede <b>#kargo</b> adresinden <b>kullanıcı kodu + şifre</b> ile girer (KRG-01 biçimi). Yalnızca aktarılan siparişleri, alıcı adresini, paket ve ağırlığı görür; fiyat ve üye bilgisine erişemez.")}
     <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Kod</th><th>Ad / şube</th><th>Son giriş</th><th>Durum</th><th class="acts"></th></tr></thead><tbody>${K.kullanicilar.map((k,i)=>`<tr><td class="t-ana"><span class="mono"><b>${esc(k.kod)}</b></span></td><td data-l="Ad">${esc(k.ad)}<br><small class="mut">${esc(k.sube)}</small></td><td data-l="Son giriş">${k.son?tarih(k.son)+" · "+once(k.son):'<span class="mut">—</span>'}</td><td data-l="Durum">${pstat(k.aktif?"Aktif":"Pasif",k.aktif?"ok":"warm")}</td><td class="acts"><span class="row-acts">${ed?`<button class="btn btn-ghost btn-xs" data-ksifre="${i}">${ico("key")} Şifre sıfırla</button><button class="btn btn-ghost btn-xs" data-kakt="${i}">${ico(k.aktif?"ban":"check")} ${k.aktif?"Pasifleştir":"Aktifleştir"}</button>`:""}</span></td></tr>`).join("")}</tbody></table></div>`;
  } else {
    ic=`<div class="fsec" style="margin-top:0">İlçe → bölge eşlemesi <span class="etk">eşleşmeyen İstanbul ilçesi: ${esc(K.varsayilanBolge)} · İstanbul dışı: Diğer</span></div>
     <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">${Object.entries(K.bolgeler).map(([il,b])=>`<div class="frow" style="margin:0"><label>${esc(il)}</label><select class="finput" data-kbolge="${esc(il)}" ${ed?"":"disabled"}>${BOL.filter(x=>x!=="Diğer").map(x=>`<option ${x===b?"selected":""}>${esc(x)}</option>`).join("")}</select></div>`).join("")}</div>
     <div class="fsec">Bölge araçları</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px">${Object.entries(K.araclar).map(([b,v])=>`<div class="frow" style="margin:0"><label>${esc(b)}</label><input class="finput" data-karac="${esc(b)}" value="${esc(v)}" ${ed?"":"disabled"}></div>`).join("")}</div>
     <div class="fsec">Bölge ücretleri (sitede “Kargo bölge ve ücretleri”)</div><div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Bölge</th><th>Süre</th><th>Yöntem</th><th class="num">Ücret</th></tr></thead><tbody>${K.bolgeUcret.map((z,i)=>`<tr><td class="t-ana">${esc(z.ad)}</td><td data-l="Süre">${esc(z.sure)}</td><td data-l="Yöntem">${esc(z.yontem)}</td><td class="num" data-l="Ücret"><div class="inp-suffix" style="max-width:130px;margin-left:auto"><input class="finput" type="number" step="0.01" data-kzon="${i}" value="${z.ucret}" ${ed?"":"disabled"}><span>₺</span></div></td></tr>`).join("")}</tbody></table></div>
     <div class="fsec">Ağırlık ek ücreti</div><div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(160px,1fr));gap:8px">${K.agirlik.map((w,i)=>`<div class="frow" style="margin:0"><label>${esc(w.ad)}</label><div class="inp-suffix"><input class="finput" type="number" data-kwb="${i}" value="${w.ek}" ${ed?"":"disabled"}><span>₺</span></div></div>`).join("")}</div>
     <p class="fhint">Ücretsiz kargo eşiği (${tl(S.ayarlar.ucretsizKargo)}), standart kargo (${tl(S.ayarlar.kargoUcret)}) ve Azem aracı (${tl(S.ayarlar.aracUcret)} · ${tl(S.ayarlar.aracEsik)} üzeri ücretsiz) Ayarlar › Satış ve kargo'dadır.</p>
     ${ed?`<div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-acc btn-sm" data-kkaydet>${ico("floppy-disk")} Kaydet</button></div>`:""}`;
  }
  m.innerHTML = pageHead("Kargo Operasyonu",`Sitedeki kargo kullanıcısı ekranlarının panel karşılığı · ${K.kullanicilar.filter(k=>k.aktif).length} aktif kargo kullanıcısı · ${BOL.length} bölge`,`<button class="btn btn-ghost btn-sm" data-git="sevkiyat">${ico("truck-fast")} Sevkiyat</button>`)+
   `<div class="kpi-grid">${kpi("right-left",say("Kargocuya aktarıldı"),"Kargocuya aktarıldı","teslim alınmayı bekliyor","wait")}${kpi("truck-fast",say("Teslim alındı")+say("Dağıtımda"),"Kargoda / dağıtımda",`${say("Dağıtımda")} dağıtımda`,"info")}${kpi("triangle-exclamation",sorunlu.length,"Sorunlu / İade",`${sorunlu.filter(s=>s.kargo.depo).length} depoya döndü`,sorunlu.length?"warm":"ok")}${kpi("rotate-left",iadeAcik.length,"Kargoyla dönecek iade","IT talepleri","")}</div>
   <section class="pnl-card">${sekmeHtml("ko",SEK,KOF.sekme)}<div style="padding-top:12px">${ic}</div></section>`;
  const qi=$("#koQ"); qi&&qi.addEventListener("input",()=>{KOF.q=qi.value;KOF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#koQ");n.focus();n.setSelectionRange(c,c);});
  $("#koB")?.addEventListener("change",e=>{ KOF.b=e.target.value; KOF.sayfa=1; yenile(); });
  m.onclick=e=>{ const t=e.target;
    const sk=t.closest("[data-sekmeler=ko] [data-ad]"); if(sk){ KOF.sekme=sk.dataset.ad; return yenile(); }
    const ch=t.closest("[data-kod]"); if(ch){ KOF.d=ch.dataset.kod; KOF.sayfa=1; return yenile(); }
    const cs=t.closest("[data-kosp]"); if(cs){ KOF.sp=cs.dataset.kosp; return yenile(); }
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ KOF.sayfa=+pg.dataset.sayfa; return yenile(); }
    const sp=t.closest("[data-sip]"); if(sp) return siparisDetay(sp.dataset.sip);
    const kd=t.closest("[data-kdur]"); if(kd) return kargoDurumForm(kd.dataset.kdur);
    const cx=t.closest("[data-kcikis]"); if(cx){ const b=cx.dataset.kcikis, os=kargoda.filter(s=>bolgeOf(s)===b&&["Kargocuya aktarıldı","Teslim alındı"].includes(s.durum));
      return onayla({baslik:`${b} · çıkış onayı`,metin:`${os.length} gönderi ${esc(K.araclar[b]||"")} ile dağıtıma çıkar; durum “Dağıtımda” olur.`,ok:"Dağıtıma çıkar",tehlike:false,ikon:"route"}).then(ok=>{ if(!ok) return;
        os.forEach(s=>durumYaz(s,"Dağıtımda",b)); K.sevkler.unshift({t:nowIso(),r:b,v:K.araclar[b]||"",n:os.length,pk:os.reduce((a,s)=>a+(s.kargo.paket||kargoPaket(s)),0),by:AKTIF_KUL[AKTIF_ROL]}); log("Dağıtıma çıkardı","kargo-operasyon",`${b} · ${os.length} gönderi`); toast(`${b}: ${os.length} gönderi dağıtıma çıktı`,"route"); yenile(); }); }
    const rs=t.closest("[data-ksevk]"); if(rs){ const s=S.siparisler.find(x=>x.no===rs.dataset.ksevk); durumYaz(s,"Dağıtımda","Yeniden sevk"); s.kargo.not="Yeniden sevk edildi"; s.kargo.sorun=""; log("Yeniden sevk etti","kargo-operasyon",s.no); toast(s.no+" yeniden dağıtımda","rotate-right"); return yenile(); }
    const dp=t.closest("[data-kdepo]"); if(dp){ const s=S.siparisler.find(x=>x.no===dp.dataset.kdepo); return onayla({baslik:`${s.no} depoya iade`,metin:"Gönderi depoya geri alındı olarak işaretlenir. Stok iadesi ve ücret iadesi sipariş detayından yapılır.",ok:"Depoya iade al",tehlike:false,ikon:"warehouse"}).then(ok=>{ if(!ok) return; s.kargo.depo=true; s.kargo.not="Depoya iade alındı"; s.gecmis.unshift({t:nowIso(),m:"Depoya iade alındı"}); log("Depoya iade aldı","kargo-operasyon",s.no,"uyari"); toast("Kaydedildi","warehouse"); yenile(); }); }
    const ri=t.closest("[data-ritem]"); if(ri) return iadeIlerle(ri.dataset.ritem,+ri.dataset.ryeni);
    const ks=t.closest("[data-ksifre]"); if(ks){ const k=K.kullanicilar[+ks.dataset.ksifre], y=sifreUret(); return onayla({baslik:`${k.kod} şifresi sıfırlanıyor`,metin:`Yeni geçici şifre: <b class="mono">${y}</b><br>Kargo firmasına güvenli kanaldan iletin; ilk girişte değiştirilir.`,ok:"Sıfırla",tehlike:false,ikon:"key"}).then(ok=>{ if(!ok) return; k.sifreT=nowIso(); log("Şifre sıfırladı","kargo-operasyon",k.kod,"kritik"); toast("Şifre sıfırlandı","key"); }); }
    const ka=t.closest("[data-kakt]"); if(ka){ const k=K.kullanicilar[+ka.dataset.kakt]; k.aktif=!k.aktif; log(k.aktif?"Aktifleştirdi":"Pasifleştirdi","kargo-operasyon",k.kod); return yenile(); }
    if(t.closest("[data-kkaydet]")){ $$("[data-kbolge]",m).forEach(x=>K.bolgeler[x.dataset.kbolge]=x.value); $$("[data-karac]",m).forEach(x=>K.araclar[x.dataset.karac]=x.value.trim()); $$("[data-kzon]",m).forEach(x=>K.bolgeUcret[+x.dataset.kzon].ucret=Number(x.value)||0); $$("[data-kwb]",m).forEach(x=>K.agirlik[+x.dataset.kwb].ek=Number(x.value)||0);
      log("Ayar değiştirdi","kargo-operasyon","Bölge, araç ve ücretler","kritik"); toast("Kaydedildi · sitede Kargo bölge ve ücretleri güncellenir","floppy-disk"); return yenile(); }
  };
};
function kargoDurumForm(no){ const s=S.siparisler.find(x=>x.no===no), K=S.kargoAyar, i=DURUMLAR.indexOf(s.durum);
  const ops=DURUMLAR.slice(1,6).filter(d=>DURUMLAR.indexOf(d)>=i||d==="Sorunlu / İade");
  onayla({baslik:`${s.no} · kargo durumu`,metin:`${esc(cariAd(cariBul(s.cariId)))} · ${esc(s.adres.ilce)} · ${esc(bolgeOf(s))}`,ok:"Kaydet",tehlike:false,ikon:"truck-fast",
    govde:`${frow("Durum",sel("dur",ops,s.durum))}<div class="fgrid">${frow("Takip no",inp("takip",s.kargo.takip||""))}${frow("Teslim alan",inp("alan",s.kargo.teslimAlan||"",{ph:"Teslim edildi için zorunlu"}))}</div>${frow("Sorun",sel("sorun",[["","—"],...K.sorunlar],s.kargo.sorun||""),{ipucu:"Sorunlu / İade için zorunlu"})}${frow("Not",inp("not",s.kargo.not||""))}`}).then(md=>{ if(!md) return; const v=formVeri(md);
    if(v.dur==="Teslim edildi"&&!v.alan) return toast("Teslim alan kişiyi yazın","circle-exclamation");
    if(v.dur==="Sorunlu / İade"&&!v.sorun) return toast("Sorunu seçin","circle-exclamation");
    s.kargo.takip=v.takip.trim(); s.kargo.not=v.not; if(v.dur==="Teslim edildi"){ s.kargo.teslimAlan=v.alan; s.kargo.teslimT=nowIso(); } s.kargo.sorun=v.dur==="Sorunlu / İade"?v.sorun:"";
    durumYaz(s,v.dur,v.dur==="Sorunlu / İade"?v.sorun:(v.dur==="Teslim edildi"?v.alan:"")); log("Kargo durumu","kargo-operasyon",`${s.no} · ${v.dur}`); toast("Kaydedildi","circle-check"); yenile(); });
}

/* ---------- İade ve Değişim ---------- */
const IAF={d:"acik",q:"",sayfa:1};
function iadeIlerle(id,yeni){ const r=S.iadeler.find(x=>x.id===id); if(!r) return; const s=S.siparisler.find(x=>x.no===r.sipNo), c=cariBul(r.cariId);
  const govde= yeni===1?`${r.yontem.startsWith("Anlaşmalı")?kbBant("bilgi","Müşteriye iade kargo kodu verilir; ürünü anlaşmalı kargoya ücretsiz teslim eder."):kbBant("bilgi",`Müşteri ürünü mağazaya getirir: ${esc(S.ayarlar.magazaAdres)}`)}${frow("Müşteriye not",inp("not",""))}`
    : yeni===3?`${frow("Sonuç",sel("sonuc",r.tip==="Değişim"?["Yeni ürün gönderildi"]:(c&&c.tip==="Ticari"?["Cari hesaba alacak","Karta / hesaba iade"]:["Karta / hesaba iade"])))}${r.tip==="Değişim"?"":`<div class="fgrid">${frow("İade tutarı",`<div class="inp-suffix">${inp("tutar",r.tutar||(s?sipToplam(s).genel:0),{tip:"number"})}<span>₺</span></div>`)}${frow("Stoğa geri al",sel("stok",[["evet","Evet, sağlam"],["hayir","Hayır, hasarlı / imha"]],r.neden.startsWith("Hasarlı")?"hayir":"evet"))}</div>`}${frow("Not",inp("not",""))}`
    : yeni===4?frow("Red nedeni",inp("not","",{z:true,ph:"Müşteriye e-posta ile iletilir"}),{z:true}):frow("Not",inp("not",""));
  onayla({baslik:`${r.id} → ${RET_ST[yeni]}`,metin:`${esc(r.tip)} · ${esc(r.sipNo)} · ${esc(cariAd(c))}`,ok:RET_ST[yeni],tehlike:yeni===4,ikon:yeni===4?"ban":"rotate-left",govde}).then(md=>{ if(!md) return; const v=formVeri(md);
    if(yeni===4&&!v.not) return toast("Red nedenini yazın","circle-exclamation");
    if(yeni===1&&r.yontem.startsWith("Anlaşmalı")&&!r.kod) r.kod="AZR"+String(Date.now()).slice(-6);
    if(yeni===3&&r.tip!=="Değişim"){ r.tutar=Number(v.tutar)||0; if(v.sonuc==="Cari hesaba alacak"&&c){ c.bakiye=r2(c.bakiye+r.tutar); (c.hareket=c.hareket||[]).push({t:nowIso().slice(0,10),a:"İade "+r.id+" · "+r.sipNo,b:0,c:r.tutar}); } if(v.stok==="evet"&&s) siparisStokIade&&siparisStokIade(s); }
    r.st=yeni; r.not=v.not||r.not; r.gecmis.unshift({t:nowIso(),m:RET_ST[yeni]+(v.sonuc?" · "+v.sonuc:"")+(v.not?" · "+v.not:"")+(yeni===1&&r.kod?" · kod "+r.kod:"")+" · "+AKTIF_KUL[AKTIF_ROL]});
    log("İade durumu","iade-talepleri",`${r.id} · ${RET_ST[yeni]}`,yeni===4?"uyari":"bilgi"); toast(`${r.id}: ${RET_ST[yeni]}`,"rotate-left"); yenile(); });
}
P["iade-talepleri"] = m => {
  const ed=duzenleyebilir("iade-talepleri"), q=IAF.q.toLocaleLowerCase("tr");
  const G={acik:S.iadeler.filter(r=>r.st<3),tamam:S.iadeler.filter(r=>r.st===3),red:S.iadeler.filter(r=>r.st===4),tum:S.iadeler};
  const l=G[IAF.d].filter(r=>!q||(r.id+" "+r.sipNo+" "+cariAd(cariBul(r.cariId))+" "+r.neden).toLocaleLowerCase("tr").includes(q)).sort((a,b)=>a.st-b.st||b.t.localeCompare(a.t));
  const p=sayfala(l,IAF.sayfa,10); IAF.sayfa=p.sayfa;
  m.innerHTML = pageHead("İade ve Değişim",`Sitedeki “İade / değişim talebi” formundan gelir · ${S.ayarlar.iadeGun||14} gün içinde · talep → onay → ürün teslim alındı → tamamlandı`,"")+
   `<div class="kpi-grid">${kpi("inbox",S.iadeler.filter(r=>r.st===0).length,"Yeni talep","onay bekliyor","wait")}${kpi("truck-ramp-box",S.iadeler.filter(r=>r.st===1).length,"Ürün bekleniyor","kargo kodu verildi","info")}${kpi("box-open",S.iadeler.filter(r=>r.st===2).length,"Ürün depoda","sonuçlandırılacak","warm")}${kpi("circle-check",G.tamam.length,"Tamamlanan",`${G.red.length} reddedildi`,"ok")}</div>
   <section class="pnl-card"><div class="filter-bar">${chipHtml([["acik","Açık",G.acik.length],["tamam","Tamamlanan",G.tamam.length],["red","Reddedilen",G.red.length],["tum","Tümü",S.iadeler.length]],IAF.d,"data-iad")}<div class="fb-search">${ico("magnifying-glass")}<input type="search" id="iaQ" placeholder="Talep no, sipariş, üye" value="${esc(IAF.q)}"></div></div>
   <div class="ptable-wrap"><table class="ptable kartla gz4"><thead><tr><th>Talep</th><th>Üye · sipariş</th><th>Neden</th><th>Gönderim</th><th>Durum</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${p.dilim.map(r=>{ const c=cariBul(r.cariId); const sonraki=r.st===0?[[1,"Onayla","check"],[4,"Reddet","ban"]]:r.st===1?[[2,"Ürün teslim alındı","box"]]:r.st===2?[[3,r.tip==="Değişim"?"Değişimi tamamla":"İadeyi tamamla","circle-check"],[4,"Reddet","ban"]]:[];
     return `<tr><td class="t-ana"><b>${r.id}</b> <span class="etk">${esc(r.tip)}</span><br><small class="mut">${tarih(r.t)} · ${once(r.t)}</small></td><td data-l="Üye"><b>${esc(cariAd(c))}</b> <span class="etk">${c.tip}</span><br><button class="pc-link" data-sip="${esc(r.sipNo)}" style="padding:0">${esc(r.sipNo)}</button></td><td data-l="Neden">${esc(r.neden)}${r.not?`<br><small class="mut">${esc(r.not)}</small>`:""}</td><td data-l="Gönderim"><small>${esc(r.yontem)}</small>${r.kod?`<br><span class="mono">${esc(r.kod)}</span>`:""}</td><td data-l="Durum">${pstat(RET_ST[r.st],RET_STIL[r.st])}${r.st===3&&r.tutar?`<br><small class="mut">${tl(r.tutar)}</small>`:""}</td>
       <td class="acts"><span class="row-acts">${iaBtn("clock-rotate-left","Geçmiş",`data-igec="${r.id}"`)}${ed?sonraki.map(([n,et,i])=>`<button class="btn ${n===4?"btn-ghost":"btn-2"} btn-xs" data-ritem="${r.id}" data-ryeni="${n}">${ico(i)} ${et}</button>`).join(""):""}</span></td></tr>`; }).join("")}
   </tbody></table>${p.top?"":bosHtml("Bu filtrede talep yok","rotate-left")}</div>${pagerHtml(p)}
   <p class="kb-alt-not">Nedenler sitedeki listeyle aynıdır: ${RET_NEDEN.map(esc).join(" · ")}. Anlaşmalı kargo seçilen taleplerde onayla birlikte AZR… iade kodu üretilir; kargo kullanıcısı ürünü teslim alınca “Ürün teslim alındı” olur.</p></section>`;
  const qi=$("#iaQ"); qi.addEventListener("input",()=>{IAF.q=qi.value;IAF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#iaQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const t=e.target;
    const ch=t.closest("[data-iad]"); if(ch){ IAF.d=ch.dataset.iad; IAF.sayfa=1; return yenile(); }
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ IAF.sayfa=+pg.dataset.sayfa; return yenile(); }
    const sp=t.closest("[data-sip]"); if(sp) return S.siparisler.some(x=>x.no===sp.dataset.sip)?siparisDetay(sp.dataset.sip):toast("Sipariş bulunamadı","circle-exclamation");
    const ri=t.closest("[data-ritem]"); if(ri) return iadeIlerle(ri.dataset.ritem,+ri.dataset.ryeni);
    const g=t.closest("[data-igec]"); if(g){ const r=S.iadeler.find(x=>x.id===g.dataset.igec); return cekmece({baslik:r.id+" · geçmiş",alt:esc(r.tip+" · "+r.sipNo),govde:`<ul class="zaman-cizgi">${r.gecmis.map(h=>`<li><b>${esc(h.m)}</b><small class="mut">${tarih(h.t)} · ${once(h.t)}</small></li>`).join("")}</ul>`}); }
  };
};
