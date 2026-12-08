/* =========================================================
   7 · VİTRİN, KAMPANYA, BÜLTEN
   ========================================================= */
const BF={q:""};
P["bulten"] = m => {
  const ed=duzenleyebilir("bulten")||duzenleyebilir("kampanyalar");
  const l=S.bulten.filter(b=>!BF.q||b.eposta.includes(BF.q.toLowerCase()));
  m.innerHTML = pageHead("E-Bülten Aboneleri",`${S.bulten.filter(b=>b.durum==="Aktif").length} aktif abone · ana sayfa “İNDİRİMLERİ YAKALA” formu`,`<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV (e-posta servisine aktarım)</button>${ed?`<button class="btn btn-acc btn-sm" data-ekle>${ico("plus")} Abone ekle</button>`:""}`)+
  `<div class="pnl-card"><div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="bQ" placeholder="E-posta ara" value="${esc(BF.q)}"></div></div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>E-posta</th><th>Kaynak</th><th>Kayıt</th><th>Durum</th><th></th></tr></thead><tbody>${l.map(b=>`<tr><td class="t-ana"><b>${esc(b.eposta)}</b></td><td data-l="Kaynak">${esc(b.kaynak)}</td><td data-l="Kayıt">${tarih(b.tarih,false)}</td><td data-l="Durum">${pstat(b.durum,b.durum==="Aktif"?"ok":"warm")}</td><td class="acts">${ed?`<button class="ka-btn del" data-sil="${b.id}" aria-label="Sil">${ico("trash")}</button>`:""}</td></tr>`).join("")}</tbody></table>${l.length?"":bosHtml("Abone yok","envelope")}</div></div>`;
  const qi=$("#bQ"); qi.addEventListener("input",()=>{BF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#bQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-csv]")) return csvIndir("bulten-aboneleri",["E-posta","Kaynak","Kayıt","Durum"],l.map(b=>[b.eposta,b.kaynak,tarih(b.tarih,false),b.durum]));
    if(t.closest("[data-ekle]")) return onayla({baslik:"Abone ekle",metin:"KVKK açık rızası alınmış e-posta adresi ekleyin.",ok:"Ekle",tehlike:false,ikon:"envelope",govde:frow("E-posta",inp("e","",{tip:"email",ph:"ornek@firma.com"}))}).then(md=>{ if(!md) return; const v=formVeri(md).e.toLowerCase(); if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) return toast("Geçerli bir e-posta girin","circle-exclamation"); if(S.bulten.some(b=>b.eposta===v)) return toast("Bu adres zaten kayıtlı","circle-exclamation"); S.bulten.unshift({id:uid("e"),eposta:v,tarih:nowIso(),kaynak:"Panel",durum:"Aktif"}); toast("Abone eklendi"); yenile(); });
    const s=t.closest("[data-sil]"); if(s){ S.bulten=S.bulten.filter(b=>b.id!==s.dataset.sil); log("Abone silindi","bulten","1 kayıt"); toast("Abone silindi","trash"); yenile(); } };
};

/* =========================================================
   8 · GELEN KUTUSU (iletişim, toptan fiyat, bayilik)
   ========================================================= */
const GF={d:"Tümü",tip:"",sec:null};
P["gelen-kutusu"] = m => {
  if(SAYFA_AC["gelen-kutusu"]){ GF.sec=SAYFA_AC["gelen-kutusu"]; delete SAYFA_AC["gelen-kutusu"]; }
  const ed=duzenleyebilir("gelen-kutusu");
  const l=S.mesajlar.filter(x=>(GF.d==="Tümü"||x.durum===GF.d)&&(!GF.tip||x.tip===GF.tip)).sort((a,b)=>b.tarih.localeCompare(a.tarih));
  const x=S.mesajlar.find(y=>y.id===GF.sec);
  if(x&&x.durum==="Yeni"){ x.durum="Okundu"; menuCiz(); bildirimCiz(); }
  m.innerHTML = pageHead("Gelen Kutusu",`İletişim sayfası formu (konu: İletişim / Toptan Fiyat / Bayilik) · KVKK onay metniyle ${SITE_YOK}`,`<button class="btn btn-ghost btn-sm" data-csv>${ico("file-arrow-down")} CSV</button>`)+
  `<div class="pnl-card"><div class="filter-bar">${chipHtml([["Tümü","Tümü",S.mesajlar.length],["Yeni","Yeni",S.mesajlar.filter(y=>y.durum==="Yeni").length],["Okundu","Okundu",S.mesajlar.filter(y=>y.durum==="Okundu").length],["Yanıtlandı","Yanıtlandı",S.mesajlar.filter(y=>y.durum==="Yanıtlandı").length]],GF.d,"data-gd")}<select class="fsel" id="gTip"><option value="">Tüm talep tipleri</option>${["İletişim","Toptan Fiyat","Bayilik"].map(t=>`<option ${GF.tip===t?"selected":""}>${t}</option>`).join("")}</select></div>
   <div class="gk ${x?"detayda":""}"><div class="gk-list">${l.map(y=>`<button class="gk-item ${y.durum==="Yeni"?"yeni":""} ${y.id===GF.sec?"is-on":""}" data-msj="${y.id}"><div class="gi-ust"><b>${esc(y.firma||y.ad)}</b><small class="mut">${once(y.tarih)}</small></div><div class="gi-konu">${esc(y.konu)}</div><div class="gi-alt">${pstat(y.tip,y.tip==="Bayilik"?"brand":(y.tip==="Toptan Fiyat"?"info":""))}${pstat(y.durum,y.durum==="Yeni"?"info":(y.durum==="Yanıtlandı"?"ok":""))}</div></button>`).join("")||bosHtml("Mesaj yok","inbox")}</div>
    <div class="gk-detay">${x?`<button class="btn btn-ghost btn-xs gk-geri" data-geri>${ico("arrow-left")} Listeye dön</button>
      <div style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;margin-top:8px"><div><h2 style="font-size:var(--fs-18)">${esc(x.konu)}</h2><div class="mut" style="font-size:13px;margin-top:4px">${esc(x.ad)}${x.firma?" · "+esc(x.firma):""} · ${tarih(x.tarih)}</div></div><div>${pstat(x.tip,"brand")} ${pstat(x.durum,x.durum==="Yanıtlandı"?"ok":"info")}</div></div>
      <dl class="kv" style="margin-top:14px"><dt>KVKK onayı</dt><dd>${x.kvkkOnay?pstat("Aydınlatma metni onaylı","ok"):pstat("Yok","warm")}</dd><dt>E-posta</dt><dd><a href="mailto:${esc(x.eposta)}" class="pc-link" style="padding:0">${esc(x.eposta)}</a></dd><dt>Telefon</dt><dd><a href="tel:${esc(x.tel.replace(/\s/g,""))}">${esc(telBicim(x.tel))}</a></dd></dl>
      <div class="gk-mesaj">${esc(x.mesaj)}</div>
      ${x.yanitlar.map(y=>`<div class="gk-yanit"><small class="mut">${tarih(y.t)} · yanıt</small><br>${esc(y.m)}</div>`).join("")}
      ${ed?`<div class="frow" style="margin-top:14px"><label>Yanıt</label><textarea class="ftext" id="gYanit" rows="4" placeholder="${esc(x.ad)} adlı kişiye e-posta ile gönderilir"></textarea></div>
      <div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn btn-acc btn-sm" data-yanitla>${ico("paper-plane")} Yanıt gönder</button>${x.tip==="Bayilik"||x.tip==="Toptan Fiyat"?`<button class="btn btn-ghost btn-sm" data-cariyap>${ico("building-user")} Cari kaydı oluştur</button>`:""}${x.tip==="Toptan Fiyat"?`<button class="btn btn-ghost btn-sm" data-teklifyap>${ico("file-signature")} Teklife dönüştür</button>`:""}<button class="btn btn-ghost btn-sm" data-okunmadi>${ico("envelope")} Okunmadı yap</button><button class="btn btn-ghost btn-sm" data-msil style="color:var(--danger)">${ico("trash")} Sil</button></div>`:""}`
      :`<div class="bos">${ico("envelope-open")}Okumak için bir mesaj seçin</div>`}</div></div></div>`;
  $("#gTip").addEventListener("change",e=>{GF.tip=e.target.value;yenile();});
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-gd]"); if(c){GF.d=c.dataset.gd;return yenile();}
    const s=t.closest("[data-msj]"); if(s){GF.sec=s.dataset.msj;return yenile();}
    if(t.closest("[data-geri]")){GF.sec=null;return yenile();}
    if(t.closest("[data-csv]")) return csvIndir("gelen-kutusu",["Tarih","Tip","Ad","Firma","E-posta","Telefon","Konu","Mesaj","Durum"],l.map(y=>[tarih(y.tarih),y.tip,y.ad,y.firma,y.eposta,y.tel,y.konu,y.mesaj,y.durum]));
    if(!x) return;
    if(t.closest("[data-yanitla]")){ const v=$("#gYanit").value.trim(); if(!v) return toast("Yanıt metni boş","circle-exclamation"); x.yanitlar.push({t:nowIso(),m:v}); x.durum="Yanıtlandı"; log("Talep yanıtlandı","gelen-kutusu",x.konu); toast("Yanıt e-postayla gönderildi","paper-plane"); return yenile(); }
    if(t.closest("[data-okunmadi]")){ x.durum="Yeni"; GF.sec=null; return yenile(); }
    if(t.closest("[data-cariyap]")) return (()=>{ const [ad,...soy]=x.ad.split(" "); cariForm(null,{tip:x.firma?"Ticari":"Bireysel",segment:x.tip==="Bayilik"?"Bayi":"Standart",firma:x.firma,ad,soyad:soy.join(" "),telefon:x.tel,email:x.eposta,durum:S.ayarlar.ticariOnay&&x.firma?"Onay Bekliyor":"Aktif",not:"Gelen kutusu: "+x.konu}); })();
    if(t.closest("[data-teklifyap]")){ const no="TKL-"+(Math.max(...S.teklifler.map(y=>+y.no.split("-")[1]))+1); S.teklifler.unshift({no,tarih:nowIso(),firma:x.firma||x.ad,yetkili:x.ad,tel:x.tel,eposta:x.eposta,talep:x.mesaj,kalemler:[],durum:"Yeni",gecerlilik:gunOnce(-14).slice(0,10),not:"",kaynak:"Gelen kutusu"}); x.durum="Okundu"; log("Teklif oluşturuldu","teklifler",no+" · gelen kutusundan"); toast(no+" oluşturuldu","file-signature"); return teklifForm(no); }
    if(t.closest("[data-msil]")) return onayla({baslik:"Mesaj silinsin mi?",metin:"Kayıt kalıcı olarak silinir.",ok:"Sil"}).then(ok=>{ if(ok){ S.mesajlar=S.mesajlar.filter(y=>y!==x); GF.sec=null; log("Mesaj silindi","gelen-kutusu",x.konu,"uyari"); yenile(); } });
  };
};

/* =========================================================
   SİSTEM · kullanıcılar, roller, ayarlar, denetim, güvenlik
   ========================================================= */
/* =========================================================
   BAŞLAT
   ========================================================= */
rolCiz(); bildirimCiz(); yonlendir();
