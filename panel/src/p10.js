/* =========================================================
   SİSTEM · Dada Haber panel çekirdeğiyle ortak ekranlar
   (cekirdek/kullanicilar, kimlik-yetki, site-ayarlari, entegrasyonlar,
    yasal-metinler, sayfalar, raporlar, denetim-izi, sistem-sagligi)
   ========================================================= */
const rolBul = ad => S.roller.find(r=>r.ad===ad);
const benimSeviye = () => (rolBul(AKTIF_ROL)||{seviye:0}).seviye;
const kisiAd = k => k.ad.split(" ").map(x=>x[0]).join("").slice(0,2);
const sonDegisiklik = (modul) => { const a=S.audit.find(x=>!modul||x.modul===modul||(Array.isArray(modul)&&modul.includes(x.modul))); return a?`${tarih(a.t)} · ${a.kullanici}`:"—"; };
const DUR_NOKTA = {"Aktif":"","Davetli":"zamanli","Askıda":"uyari","Yasaklı":"hata","Çöpte":"taslak","Yayında":"","Taslak":"taslak","Zamanlanmış":"zamanli","Bağlı":"","Hata":"hata","Kapalı":"taslak","Çalışıyor":"","Gecikmeli":"uyari","Duraklatıldı":"taslak","Normal":"","Yoğun":"uyari"};
const dur = t => `<span class="dur"><span class="status-dot" data-state="${DUR_NOKTA[t]??""}"></span>${esc(t)}</span>`;
function kodIste(islem){ /* Dada K15: hassas işlem e-posta koduyla doğrulanır */
  const h=S.guvenlik.hassas.find(x=>x[0]===islem); if(h&&!h[2]) return Promise.resolve(true);
  return onayla({baslik:"E-posta kodu",metin:`<b>${esc(islem)}</b> hassas işlemdir. ${esc((S.kullanicilar.find(k=>k.ad===AKTIF_KUL[AKTIF_ROL])||{eposta:"hesabınıza"}).eposta)} adresine gönderilen 6 haneli kodu yazın. <span class="mut">(Prototip: herhangi 6 rakam)</span>`,ok:"Doğrula",tehlike:false,ikon:"shield-halved",govde:frow("Doğrulama kodu",inp("kod","",{ph:"000000",ek:'inputmode="numeric" maxlength="6" autocomplete="one-time-code"'}))})
    .then(md=>{ if(!md) return false; const k=formVeri(md).kod; if(!/^\d{6}$/.test(k)){ toast("Kod 6 haneli olmalı","circle-exclamation"); return false; } return true; });
}

/* =========================================================
   KULLANICILAR (cekirdek/kullanicilar)
   ========================================================= */
const KUF={d:"Tümü",q:"",rol:"",dog:"",iki:"",sayfa:1};
P["kullanicilar"] = m => {
  if(SAYFA_ON.kullanicilar){ KUF.rol=SAYFA_ON.kullanicilar; delete SAYFA_ON.kullanicilar; }
  const ed=duzenleyebilir("kullanicilar"), K=S.kullanicilar;
  const q=KUF.q.toLocaleLowerCase("tr");
  const l=K.filter(k=>(KUF.d==="Çöp"?k.durum==="Çöpte":(k.durum!=="Çöpte"&&(KUF.d==="Tümü"||k.durum===KUF.d)))&&(!KUF.rol||k.rol===KUF.rol)&&(!KUF.dog||k.dogrulama===KUF.dog)&&(!KUF.iki||(KUF.iki==="Kurulu")===k.iki)&&(!q||(k.ad+" "+k.eposta+" "+k.rol).toLocaleLowerCase("tr").includes(q)));
  const p=sayfala(l,KUF.sayfa,12); KUF.sayfa=p.sayfa;
  const say=d=>K.filter(k=>d==="Çöp"?k.durum==="Çöpte":(k.durum!=="Çöpte"&&(d==="Tümü"||k.durum===d))).length;
  m.innerHTML = pageHead("Kullanıcılar",`Ekip: ${say("Tümü")} kişi · ${say("Davetli")} davet bekliyor · ${say("Askıda")} askıda · site üyeleri ayrı ekranda`,
    `<button class="btn btn-ghost btn-sm" data-git="cariler">${ico("users")} Üyeler</button><button class="btn btn-ghost btn-sm" data-git="roller">${ico("user-shield")} Roller ve Yetki</button>${ed?`<button class="btn btn-acc btn-sm" data-davet>${ico("user-plus")} Ekip Üyesi Davet Et</button>`:""}`)+
  `<section class="pnl-card"><div class="kb-liste-ust"><h2>Ekip listesi</h2></div>
   <div class="filter-bar">${chipHtml(["Tümü","Aktif","Davetli","Askıda","Yasaklı"].map(d=>[d,d,say(d)]),KUF.d,"data-kd")}<button class="chip kb-cop ${KUF.d==="Çöp"?"is-on":""}" data-kd="Çöp">${ico("trash")}Çöp<span class="ch-cnt">${say("Çöp")}</span></button></div>
   <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="kuQ" placeholder="Ekipte Ara" value="${esc(KUF.q)}"></div>
    ${secim("kuRol","Rol",[["","Bütün Roller"],...ROLLER.map(r=>[r,`${r} (${K.filter(k=>k.rol===r&&k.durum!=="Çöpte").length})`])],KUF.rol)}
    ${secim("kuDog","Doğrulama",[["","Bütün durumlar"],"Onaylandı","Bekliyor","Süresi Doldu"],KUF.dog)}
    ${secim("kuIki","2FA",[["","Hepsi"],"Kurulu","Kurulmadı"],KUF.iki)}</div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Ekip üyesi · rol</th><th>Durum</th><th>Doğrulama</th><th>2FA</th><th>Son giriş</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${p.dilim.map(k=>`<tr><td class="t-ana"><div class="rcp-cell"><span class="ko-ava">${kisiAd(k)}</span><div class="rcp-id"><div class="rcp-name">${esc(k.ad)}${k.ad===AKTIF_KUL[AKTIF_ROL]?' <span class="etk">siz</span>':""}</div><span class="rcp-by">${esc(k.rol)} · ${esc(k.eposta)}</span>${k.not?`<span class="rcp-by">${esc(k.not)}</span>`:""}</div></div></td>
     <td data-l="Durum">${dur(k.durum)}</td><td data-l="Doğrulama">${pstat(k.dogrulama,k.dogrulama==="Onaylandı"?"ok":(k.dogrulama==="Bekliyor"?"wait":"warm"))}</td><td data-l="2FA">${k.iki?pstat("Kurulu","ok"):pstat("Kurulmadı","wait")}</td><td data-l="Son giriş" class="nw">${k.son?tarih(k.son):"—"}</td>
     <td class="acts"><span class="row-acts">${iaBtn("eye","Görüntüle",`data-kgor="${k.id}"`)}${ed&&k.durum!=="Çöpte"?iaBtn("pen","Düzenle",`data-kduz="${k.id}"`):""}${ed?iaBtn("ellipsis","Diğer işlemler",`data-kdiger="${k.id}" aria-haspopup="true"`):""}</span></td></tr>`).join("")}
   </tbody></table>${p.top?"":`<div class="bos">${ico("users")}<b>Bu süzgeçle ekip üyesi yok</b><br>Başka bir durum sekmesi seçin ya da arama metnini kısaltın.</div>`}</div>${pagerHtml(p)}
   <p class="kb-alt-not">Davet bağlantısı 7 gün geçerlidir. Ekip üyesi kendi rolünün seviyesinin üstünde rol atayamaz. Askıya alma gerekçe ister; bütün işlemler denetim izine yazılır.</p></section>`;
  const qi=$("#kuQ"); qi.addEventListener("input",()=>{KUF.q=qi.value;KUF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#kuQ");n.focus();n.setSelectionRange(c,c);});
  [["kuRol","rol"],["kuDog","dog"],["kuIki","iki"]].forEach(([id,k])=>$("#"+id).addEventListener("change",e=>{KUF[k]=e.target.value;KUF.sayfa=1;yenile();}));
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-kd]"); if(c){KUF.d=c.dataset.kd;KUF.sayfa=1;return yenile();}
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){KUF.sayfa=+pg.dataset.sayfa;return yenile();}
    if(t.closest("[data-davet]")) return davetForm();
    const g=t.closest("[data-kgor]"); if(g) return kullaniciForm(g.dataset.kgor,true);
    const d=t.closest("[data-kduz]"); if(d) return kullaniciForm(d.dataset.kduz,false);
    const dg=t.closest("[data-kdiger]"); if(dg){ e.stopPropagation(); return kullaniciDiger(dg,S.kullanicilar.find(k=>k.id===dg.dataset.kdiger)); }
  };
};
function kullaniciDiger(btn,k){
  const ben=k.ad===AKTIF_KUL[AKTIF_ROL], kilit=k.rol==="Yönetici"&&S.kullanicilar.filter(x=>x.rol==="Yönetici"&&x.durum==="Aktif").length<2;
  const kaydet=(islem,msg,sev="bilgi")=>{ log(islem,"kullanicilar",k.ad+(msg?" · "+msg:""),sev); yenile(); };
  if(k.durum==="Çöpte") return digerAc(btn,[["Çöp",[["Çöpten geri al","rotate-left",()=>{ k.durum="Aktif"; k.not=""; kaydet("Geri aldı"); toast(k.ad+" geri alındı","rotate-left"); }],["Kalıcı Olarak Sil","trash",()=>kodIste("Toplu ve kalıcı silme").then(ok=>{ if(!ok) return; S.kullanicilar=S.kullanicilar.filter(x=>x!==k); kaydet("Kalıcı sildi","","kritik"); toast("Kalıcı olarak silindi","trash"); }),"danger"]]]]);
  digerAc(btn,[
    ["Davet",k.durum==="Davetli"?[["Davet e-postasını yeniden gönder","paper-plane",()=>{ k.dogrulama="Bekliyor"; k.not="Davet "+tarih(nowIso())+" · "+AKTIF_KUL[AKTIF_ROL]; kaydet("Davet etti","yeniden gönderildi"); toast("Davet e-postası yeniden gönderildi","paper-plane"); }],["Davet e-postasını önizle","envelope-open",()=>onayla({baslik:"Davet e-postası",metin:`<b>Konu:</b> Azem Toptan yönetim paneline davet edildiniz<br><br>Merhaba ${esc(k.ad)},<br>${esc(AKTIF_KUL[AKTIF_ROL])} sizi <b>${esc(k.rol)}</b> rolüyle Azem Toptan yönetim paneline davet etti. Bağlantı 7 gün geçerlidir; ilk girişte şifrenizi belirleyip e-posta koduyla doğrulama yaparsınız.`,ok:"Kapat",tehlike:false,ikon:"envelope"})]]:[]],
    ["Hesap",[["Rolü değiştir","user-shield",()=>rolDegistir(k),"",ben],["Şifre sıfırlama bağlantısı gönder","key",()=>{ kaydet("Şifre sıfırlama","bağlantı gönderildi"); toast("Bağlantı "+k.eposta+" adresine gönderildi","key"); },"",k.durum==="Davetli"],
      ["2FA'yı sıfırla","shield-halved",()=>kodIste("İki adımlı doğrulamayı sıfırlama").then(ok=>{ if(ok){ k.iki=false; kaydet("2FA sıfırlandı","","uyari"); toast("2FA sıfırlandı · ilk girişte yeniden kurulur","shield-halved"); } }),"",!k.iki],
      ["Oturumlarını kapat","power-off",()=>{ S.oturumlar.filter(o=>o.kullanici===k.ad&&!o.bu).forEach(o=>o.aktif=false); kaydet("Oturumları kapattı"); toast("Oturumlar kapatıldı","power-off"); },"",ben],
      k.durum==="Askıda"||k.durum==="Yasaklı"?["Yeniden etkinleştir","user-check",()=>{ k.durum="Aktif"; k.not=""; kaydet("Yeniden etkinleştirdi"); toast(k.ad+" etkinleştirildi","user-check"); }]:["Askıya al","user-clock",()=>onayla({baslik:k.ad+" askıya alınsın mı?",metin:"Oturumları kapanır, giriş yapamaz. Gerekçe zorunludur.",ok:"Askıya al",govde:frow("Gerekçe",inp("g","",{z:true}),{z:true})}).then(md=>{ if(!md) return; const g=formVeri(md).g; if(!g) return toast("Gerekçe zorunlu","circle-exclamation"); k.durum="Askıda"; k.not=tarih(nowIso(),false)+"'dan beri askıda · "+g; S.oturumlar.filter(o=>o.kullanici===k.ad).forEach(o=>o.aktif=false); kaydet("Askıya aldı",g,"uyari"); }),"",ben||kilit],
      ["Yasakla","ban",()=>onayla({baslik:k.ad+" yasaklansın mı?",metin:"Hesap kalıcı olarak girişe kapanır; davet edilemez.",ok:"Yasakla"}).then(ok=>{ if(ok){ k.durum="Yasaklı"; kaydet("Yasakladı","","kritik"); } }),"danger",ben||kilit||k.durum==="Yasaklı"],
      ["Çöpe taşı","trash",()=>onayla({baslik:k.ad+" çöpe taşınsın mı?",metin:"Çöpten geri alınabilir.",ok:"Çöpe taşı"}).then(ok=>{ if(ok){ k.durum="Çöpte"; k.not="çöpe taşındı "+tarih(nowIso(),false); kaydet("Çöpe taşıdı","","uyari"); } }),"danger",ben||kilit]]],
    ["Kayıt",[["Oturumlarını gör","laptop",()=>{ OTF.q=k.ad; git("oturumlar"); }],["Denetim izinde gör","clipboard-list",()=>{ DIF.q=k.ad; DIF.kat="Tümü"; git("denetim"); }]]]
  ]);
}
function rolDegistir(k){
  const izinli=ROLLER.filter(r=>(rolBul(r)||{seviye:0}).seviye<=benimSeviye());
  onayla({baslik:"Rolü değiştir",metin:`<b>${esc(k.ad)}</b> · şu an ${esc(k.rol)}. Kendi seviyenizin (${benimSeviye()}) üstünde rol atanamaz.`,ok:"Değiştir",tehlike:false,ikon:"user-shield",govde:frow("Yeni rol",sel("rol",izinli,k.rol))}).then(md=>{
    if(!md) return; const r=formVeri(md).rol; if(r===k.rol) return;
    kodIste("Rol değişikliği").then(ok=>{ if(!ok) return; const once=k.rol; k.rol=r; log("Rol değiştirdi","kullanicilar",`${k.ad} · ${once} → ${r}`,"kritik",{rol:once},{rol:r}); toast("Rol değiştirildi","user-shield"); yenile(); }); });
}
function davetForm(){
  const izinli=ROLLER.filter(r=>(rolBul(r)||{seviye:0}).seviye<=benimSeviye());
  cekmece({baslik:"Ekip Üyesi Davet Et",alt:"Davet e-postası gönderilir · bağlantı 7 gün geçerli",govde:`<form id="dvF" novalidate>${frow("Ad soyad",inp("ad","",{z:true}),{z:true})}${frow("E-posta",inp("eposta","",{tip:"email",z:true,ph:"ad@azemtoptan.com"}),{z:true})}${frow("Rol",sel("rol",izinli,izinli[izinli.length-1]),{ipucu:"Kendi seviyenizin üstünde rol atanamaz"})}${frow("Kişisel not (e-postaya eklenir)",txt("not","",3))}${kbBant("bilgi","İlk girişte şifre belirlenir ve <b>e-posta koduyla iki adımlı doğrulama</b> kurulur; kapatılamaz.")}</form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("paper-plane")} Davet gönder</button>`,
    acilis:c=>c.querySelector("[data-kaydet]").addEventListener("click",()=>{ const f=$("#dvF"); if(!zorunluKontrol(f)) return; const v=formVeri(f);
      if(!epostaGecerli(v.eposta)) return toast("Geçerli bir e-posta yazın.","circle-exclamation");
      if(S.kullanicilar.some(k=>k.eposta===v.eposta&&k.durum!=="Çöpte")) return toast("Bu e-posta ekipte kayıtlı","circle-exclamation");
      S.kullanicilar.push({id:uid("k"),ad:v.ad,eposta:v.eposta,tel:"",rol:v.rol,durum:"Davetli",dogrulama:"Bekliyor",iki:false,son:null,not:"Davet "+tarih(nowIso())+" · "+AKTIF_KUL[AKTIF_ROL]});
      log("Davet etti","kullanicilar",`${v.ad} · ${v.rol}`); cekKapat(); toast("Davet gönderildi","paper-plane"); yenile(); })});
}
function kullaniciForm(id,salt){
  const k=S.kullanicilar.find(x=>x.id===id); if(!k) return; const ed=!salt&&duzenleyebilir("kullanicilar");
  const ot=S.oturumlar.filter(o=>o.kullanici===k.ad&&o.aktif), iz=S.audit.filter(a=>a.kullanici===k.ad).slice(0,8);
  const izinli=ROLLER.filter(r=>(rolBul(r)||{seviye:0}).seviye<=benimSeviye());
  cekmece({baslik:esc(k.ad),alt:`${esc(k.rol)} · ${esc(k.eposta)}`,genis:true,p0:true,
    govde:`<form id="kuF" novalidate>${sekmeHtml("ku",[["profil","Profil","id-card"],["guv","Güvenlik","shield-halved"],["kayit","Kayıt","clipboard-list"]],"profil")}<div style="padding:20px 22px">
     ${pane("ku","profil","profil",`<div class="fgrid">${frow("Ad soyad",inp("ad",k.ad,{z:true,ro:!ed}),{z:true})}${frow("E-posta",inp("eposta",k.eposta,{tip:"email",z:true,ro:!ed}),{z:true})}${frow("Telefon",inp("tel",telBicim(k.tel),{tip:"tel",ro:!ed}))}${frow("Rol",ed&&k.ad!==AKTIF_KUL[AKTIF_ROL]?sel("rol",izinli.includes(k.rol)?izinli:[k.rol,...izinli],k.rol):inp("rol",k.rol,{ro:true}),{ipucu:"Rol değişikliği e-posta koduyla doğrulanır"})}</div><dl class="kv"><dt>Durum</dt><dd>${dur(k.durum)}</dd><dt>Not</dt><dd>${esc(k.not||"—")}</dd></dl>`)}
     ${pane("ku","guv","profil",`<dl class="kv"><dt>Doğrulama</dt><dd>${pstat(k.dogrulama,k.dogrulama==="Onaylandı"?"ok":"wait")}</dd><dt>2FA</dt><dd>${k.iki?pstat("Kurulu · e-posta kodu","ok"):pstat("Kurulmadı","wait")}</dd><dt>Son giriş</dt><dd>${k.son?tarih(k.son):"—"}</dd></dl>
       <div class="fsec" style="margin-top:16px">Aktif oturumlar (${ot.length})</div>${ot.length?ot.map(o=>`<div class="ozet-satir"><span>${esc(o.cihaz)} · <span class="mono">${esc(o.ip)}</span> · ${esc(o.konum)}</span><b>${once(o.bas)}</b></div>`).join(""):'<p class="mut">Açık oturum yok.</p>'}`)}
     ${pane("ku","kayit","profil",iz.length?iz.map(a=>`<div class="ozet-satir"><span><b style="color:var(--ink)">${esc(a.islem)}</b> · ${esc(a.detay)}</span><b class="mut nw" style="font-weight:500">${tarih(a.t)}</b></div>`).join("")+`<button type="button" class="pc-link" data-dz style="margin-top:12px">Denetim izinde bütün kayıtlar</button>`:'<p class="mut">Kayıt yok.</p>')}
    </div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>${ed?"Vazgeç":"Kapat"}</button>${ed?`<button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`:""}`,
    acilis:c=>{ c.querySelector("[data-dz]")?.addEventListener("click",()=>{ DIF.q=k.ad; cekKapat(); git("denetim"); });
      c.querySelector("[data-kaydet]")?.addEventListener("click",async()=>{ const f=$("#kuF"); if(!zorunluKontrol(f)) return; const v=formVeri(f);
        if(!epostaGecerli(v.eposta)) return toast("Geçerli bir e-posta yazın.","circle-exclamation");
        if(v.tel&&!telGecerli(v.tel)) return toast("Geçerli bir telefon numarası girin (05 ile başlayan 11 hane).","circle-exclamation");
        if(v.rol&&v.rol!==k.rol){ if(!(await kodIste("Rol değişikliği"))) return; log("Rol değiştirdi","kullanicilar",`${k.ad} · ${k.rol} → ${v.rol}`,"kritik",{rol:k.rol},{rol:v.rol}); k.rol=v.rol; }
        const eskiAd=k.ad; Object.assign(k,{ad:v.ad,eposta:v.eposta,tel:(v.tel||"").replace(/\D/g,"")}); if(eskiAd!==k.ad) S.oturumlar.forEach(o=>{ if(o.kullanici===eskiAd) o.kullanici=k.ad; });
        log("Güncelledi","kullanicilar",k.ad); cekKapat(); toast("Ekip üyesi kaydedildi"); yenile(); }); }});
}
function profilForm(){
  const ad=AKTIF_KUL[AKTIF_ROL]; const k=S.kullanicilar.find(x=>x.ad===ad)||{ad,eposta:"",tel:"",iki:true};
  cekmece({baslik:"Profilim",alt:`${esc(k.ad)} · ${esc(AKTIF_ROL)}`,p0:true,
    govde:`<form id="prF" novalidate>${sekmeHtml("pr",[["bilgi","Bilgilerim","id-card"],["sifre","Güvenlik","key"],["bildirim","Bildirimler","bell"]],"bilgi")}<div style="padding:20px 22px">
      ${pane("pr","bilgi","bilgi",`${frow("Ad soyad",inp("ad",k.ad,{z:true}),{z:true})}${frow("E-posta",inp("eposta",k.eposta,{tip:"email",ro:true}),{ipucu:"E-posta değişikliği yöneticiden istenir"})}${frow("Telefon",inp("tel",telBicim(k.tel),{tip:"tel"}))}`)}
      ${pane("pr","sifre","bilgi",`${frow("Mevcut Şifre",inp("mevcut","",{tip:"password"}))}${frow("Yeni Şifre",inp("yeni","",{tip:"password"}),{ipucu:`En az ${S.guvenlik.sifreMin} karakter${S.guvenlik.harf?", büyük ve küçük harf":""}${S.guvenlik.rakam?", en az bir rakam":""}${S.guvenlik.ozel?", özel karakter":""}`})}${frow("Yeni Şifre (Tekrar)",inp("tekrar","",{tip:"password"}))}<dl class="kv"><dt>2FA</dt><dd>${pstat("Zorunlu · e-posta kodu","ok")}</dd></dl>`)}
      ${pane("pr","bildirim","bilgi",`${tglRow("b1",true,"Yeni sipariş","Panel bildirimi ve e-posta")}${tglRow("b2",true,"Kritik stok")}${tglRow("b3",true,"Yeni form / teklif / ticari üyelik başvurusu")}${tglRow("b4",false,"Haftalık rapor e-postası")}`)}
    </div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>c.querySelector("[data-kaydet]").addEventListener("click",async()=>{ const f=$("#prF"), v=formVeri(f); if(!zorunluKontrol(f)) return;
      if(v.yeni||v.tekrar||v.mevcut){ const G=S.guvenlik; if(!v.mevcut) return toast("Mevcut Şifre alanı zorunludur.","circle-exclamation");
        if(v.yeni.length<G.sifreMin||(G.harf&&!(/[a-zçğıöşü]/.test(v.yeni)&&/[A-ZÇĞİÖŞÜ]/.test(v.yeni)))||(G.rakam&&!/\d/.test(v.yeni))||(G.ozel&&!/[^\w\s]/.test(v.yeni))) return toast("Yeni şifre kurala uymuyor","circle-exclamation");
        if(v.yeni!==v.tekrar) return toast("Şifreler eşleşmiyor.","circle-exclamation");
        if(!(await kodIste("Şifre değiştirme"))) return; log("Şifre değiştirdi","guvenlik",k.ad); }
      if(v.tel&&!telGecerli(v.tel)) return toast("Geçerli bir telefon numarası girin (05 ile başlayan 11 hane).","circle-exclamation");
      if(k.id){ k.tel=(v.tel||"").replace(/\D/g,""); }
      cekKapat(); toast("Profil kaydedildi"); })});
}

/* =========================================================
   ROLLER VE YETKİ (cekirdek/kimlik-yetki)
   ========================================================= */
const YETKI_AD=["Yok","Görüntüle","Düzenle","Tam yetki"];
const RF={sekme:"roller",d:"Tümü",q:"",kapsam:""};
function rolGruplari(r){ if(r==="Yönetici") return ["Bütün izin grupları"]; return S.izinGruplari.filter(g=>!g.cop&&(g.tur==="İşlem İzni"?g.moduller.some(mm=>(S.yetki[r]||{})[mm]>0):(g.roller||[]).includes(r))).map(g=>g.ad); }
const grupOzet = l => l.length<=2?l.join(", "):`${l.slice(0,2).join(", ")} +${l.length-2}`;
P["roller"] = m => {
  const ed=duzenleyebilir("roller");
  const q=RF.q.toLocaleLowerCase("tr");
  const l=S.roller.filter(r=>(RF.d==="Çöp"?r.cop:!r.cop)&&(!RF.kapsam||r.kapsam===RF.kapsam)&&(!q||(r.ad+" "+r.aciklama+" "+rolGruplari(r.ad).join(" ")).toLocaleLowerCase("tr").includes(q))).sort((a,b)=>b.seviye-a.seviye);
  const son=[...S.roller].sort((a,b)=>b.guncel.localeCompare(a.guncel))[0];
  const p=sayfala(l,1,50);
  m.innerHTML = pageHead("Roller ve Yetki",`${S.roller.filter(r=>!r.cop).length} rol · ${S.izinGruplari.filter(g=>!g.cop).length} izin grubu · ${S.kullanicilar.filter(k=>k.durum!=="Çöpte").length} ekip üyesi · son değişiklik ${tarih(son.guncel)} · ${esc(son.guncelleyen)}`,
    `<button class="btn btn-ghost btn-sm" data-git="izin-gruplari">${ico("layer-group")} İzin Grupları</button><button class="btn btn-ghost btn-sm" data-git="guvenlik">${ico("shield-halved")} Güvenlik Politikası</button>${ed?`<button class="btn btn-acc btn-sm" data-yrol>${ico("plus")} Yeni Rol</button>`:""}`)+
  kbBant("bilgi","<i>Rol, izin gruplarından oluşur;</i> alan ve kutu görünürlüğü de bir izin grubudur. Hiçbir yönetici kendi seviyesinin üstünde rol atayamaz. Rol değişikliği e-posta koduyla doğrulanır ve denetim izine önceki ve sonraki haliyle yazılır.")+
  `<section class="pnl-card">${sekmeHtml("rl",[["roller","Roller","list-ul"],["matris","Yetki Matrisi","table-cells"]],RF.sekme)}
   ${RF.sekme==="roller"?`<div class="filter-bar"><button class="chip ${RF.d==="Tümü"?"is-on":""}" data-rd="Tümü">Tümü<span class="ch-cnt">${S.roller.filter(r=>!r.cop).length}</span></button>
     <div class="fb-search" style="margin-left:auto">${ico("magnifying-glass")}<input type="search" id="rlQ" placeholder="Rol adı ya da izin grubu ara" value="${esc(RF.q)}"></div>
     ${secim("rlKap","Kapsam",[["","Tümü"],"Tüm Site","Sınırlı"],RF.kapsam)}
     <button class="chip ${RF.d==="Çöp"?"is-on":""}" data-rd="Çöp">${ico("trash")}Çöp<span class="ch-cnt">${S.roller.filter(r=>r.cop).length}</span></button></div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Rol</th><th class="say">Seviye</th><th>İzin grupları</th><th class="say">Kullanıcı</th><th>Son değişiklik</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${p.dilim.map(r=>{ const n=S.kullanicilar.filter(k=>k.rol===r.ad&&k.durum!=="Çöpte").length; return `<tr class="${r.sistem?"is-secili":""}"><td class="t-ana"><div class="rcp-cell"><span class="act-ico">${ico("user-shield")}</span><div class="rcp-id"><div class="rcp-name">${esc(r.ad)}</div><span class="rcp-by">${esc(r.aciklama)}${r.kapsam==="Sınırlı"?" · kapsam sınırlı":""}</span></div></div></td>
     <td class="say" data-l="Seviye">${r.seviye}</td><td data-l="İzin grupları"><b>${esc(r.cop?Object.keys(r.yetki||{}).length+" modül (arşiv)":grupOzet(rolGruplari(r.ad)))}</b></td><td class="say" data-l="Kullanıcı">${n}</td><td class="nw" data-l="Son değişiklik">${tarih(r.guncel)}</td>
     <td class="acts"><span class="row-acts">${iaBtn("eye","Görüntüle",`data-rgor="${esc(r.ad)}"`)}${ed&&!r.cop?iaBtn("pen","Düzenle",`data-rduz="${esc(r.ad)}"`):""}${ed&&!r.cop?(r.sistem?iaBtn("lock","Silinemez","disabled"):iaBtn("trash","Çöpe taşı",`data-rsil="${esc(r.ad)}"`,"danger")):""}${ed?iaBtn("ellipsis","Diğer işlemler",`data-rdiger="${esc(r.ad)}" aria-haspopup="true"`):""}</span></td></tr>`; }).join("")}
   </tbody></table>${l.length?"":`<div class="bos">${ico("user-shield")}<b>Bu süzgeçle rol yok</b></div>`}</div>${pagerHtml(p)}
   <p class="kb-alt-not">Kullanıcısı olan rol doğrudan silinmez: silerken kullanıcıların taşınacağı rol seçilir, sonra rol çöpe gider. Yönetici rolü silinemez.</p>`
   :`<div class="pc-body" style="padding-bottom:0">${kbBant("bilgi","Hücreye tıklayarak yetki düzeyini değiştirin: <b>Yok → Görüntüle → Düzenle → Tam yetki</b>. Yönetici her zaman tam yetkilidir. Değişiklik e-posta koduyla doğrulanır.")}</div>
   <div class="ptable-wrap kaydir-ok"><table class="ptable kartla matris"><thead><tr><th>Modül</th>${ROLLER.map(r=>`<th>${esc(r)}</th>`).join("")}</tr></thead><tbody>
   ${MODULLER.map(([id,ad])=>`<tr><td class="t-ana"><b>${esc(ad)}</b></td>${ROLLER.map(r=>{const y=S.yetki[r][id]||0;return `<td data-l="${esc(r)}"><button class="yetki-hucre y${y}" data-y="${esc(r)}|${id}" ${!ed||r==="Yönetici"||(rolBul(r)||{}).seviye>benimSeviye()?"disabled":""}>${YETKI_AD[y]}</button></td>`;}).join("")}</tr>`).join("")}
   </tbody></table></div><p class="kb-alt-not">Prototip rol değiştiriciyle (üst bardaki “Rol”) menünün role göre nasıl daraldığını deneyebilirsiniz. <button class="pc-link" data-mcsv>Yetki matrisi CSV</button></p>`}
  </section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="rl"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{RF.sekme=b.dataset.ad;yenile();}));
  const qi=$("#rlQ"); if(qi){ qi.addEventListener("input",()=>{RF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#rlQ");n.focus();n.setSelectionRange(c,c);}); $("#rlKap").addEventListener("change",e=>{RF.kapsam=e.target.value;yenile();}); }
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-rd]"); if(c){RF.d=c.dataset.rd;return yenile();}
    if(t.closest("[data-yrol]")) return rolForm(null);
    const g=t.closest("[data-rgor]"); if(g) return rolForm(g.dataset.rgor,true);
    const d=t.closest("[data-rduz]"); if(d) return rolForm(d.dataset.rduz);
    const s=t.closest("[data-rsil]"); if(s) return rolSil(rolBul(s.dataset.rsil));
    const dg=t.closest("[data-rdiger]"); if(dg){ e.stopPropagation(); const r=rolBul(dg.dataset.rdiger);
      return digerAc(dg, r.cop?[["Çöp",[["Çöpten geri al","rotate-left",()=>{ r.cop=false; r.aciklama=r.aciklama.replace(/^Çöpe taşındı.*$/,"Geri alındı"); ROLLER.push(r.ad); S.yetki[r.ad]=Object.fromEntries(MODULLER.map(([mm])=>[mm,(r.yetki||{})[mm]||0])); r.guncel=nowIso(); log("Geri aldı","roller",r.ad); rolCiz(); yenile(); }],["Kalıcı Olarak Sil","trash",()=>kodIste("Toplu ve kalıcı silme").then(ok=>{ if(ok){ S.roller=S.roller.filter(x=>x!==r); log("Kalıcı sildi","roller",r.ad,"kritik"); yenile(); } }),"danger"]]]]
        :[["Rol",[["Kopyasını oluştur","copy",()=>rolKopya(r)],["Bu roldeki kullanıcılar","users",()=>{ SAYFA_ON.kullanicilar=r.ad; git("kullanicilar"); }],["İzin Grupları","layer-group",()=>git("izin-gruplari")]]],["Kayıt",[["Denetim izinde gör","clipboard-list",()=>{ DIF.q=r.ad; git("denetim"); }]]]]); }
    if(t.closest("[data-mcsv]")) return csvIndir("yetki-matrisi",["Modül",...ROLLER],MODULLER.map(([id,ad])=>[ad,...ROLLER.map(r=>YETKI_AD[S.yetki[r][id]||0])]));
    const b=t.closest("[data-y]"); if(b&&!b.disabled){ const [r,id]=b.dataset.y.split("|"); kodIste("Rol değişikliği").then(ok=>{ if(!ok) return; const eski=S.yetki[r][id]||0; S.yetki[r][id]=(eski+1)%4; const rr=rolBul(r); rr.guncel=nowIso(); rr.guncelleyen=AKTIF_KUL[AKTIF_ROL];
      log("İzinleri değiştirdi","roller",`${r} · ${MODULLER.find(x=>x[0]===id)[1]}: ${YETKI_AD[eski]} → ${YETKI_AD[S.yetki[r][id]]}`,"kritik",{[id]:YETKI_AD[eski]},{[id]:YETKI_AD[S.yetki[r][id]]}); menuCiz(); yenile(); }); }
  };
};
function rolKopya(r){ let ad=r.ad+" (kopya)", n=2; while(rolBul(ad)) ad=r.ad+` (kopya ${n++})`;
  S.roller.push({ad,aciklama:r.aciklama,seviye:Math.min(r.seviye,benimSeviye()-1),kapsam:r.kapsam,guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL]}); ROLLER.push(ad); S.yetki[ad]={...S.yetki[r.ad]};
  log("Oluşturdu","roller",ad+" · "+r.ad+" kopyası"); rolCiz(); toast("Rol kopyalandı","copy"); rolForm(ad); }
function rolSil(r){
  const kul=S.kullanicilar.filter(k=>k.rol===r.ad&&k.durum!=="Çöpte");
  const hedefler=ROLLER.filter(x=>x!==r.ad);
  onayla({baslik:`"${r.ad}" çöpe taşınsın mı?`,metin:kul.length?`Bu rolde <b>${kul.length}</b> kullanıcı var. Önce taşınacakları rolü seçin.`:"Rolün kullanıcısı yok.",ok:"Çöpe taşı",govde:kul.length?frow("Kullanıcıların taşınacağı rol",sel("hedef",hedefler,hedefler[hedefler.length-1])):""}).then(md=>{
    if(!md) return; const hedef=kul.length?formVeri(md).hedef:null; kodIste("Rol değişikliği").then(ok=>{ if(!ok) return;
      kul.forEach(k=>k.rol=hedef); r.yetki={...S.yetki[r.ad]}; delete S.yetki[r.ad]; ROLLER.splice(ROLLER.indexOf(r.ad),1); r.cop=true; r.aciklama=`Çöpe taşındı ${tarih(nowIso(),false)} · ${AKTIF_KUL[AKTIF_ROL]}`+(kul.length?` · ${kul.length} kullanıcı → ${hedef}`:" · kullanıcısı yoktu"); r.guncel=nowIso();
      log("Taşıyarak sildi","roller",r.ad+(hedef?" → "+hedef:""),"uyari"); rolCiz(); toast("Rol çöpe taşındı","trash"); yenile(); }); });
}
function rolForm(ad,salt){
  const yeni=!ad, r=ad?rolBul(ad):{ad:"",aciklama:"",seviye:Math.min(40,benimSeviye()-1),kapsam:"Tüm Site",guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL]};
  const sis=!!r.sistem, ro=salt||sis||r.cop||(!yeni&&r.seviye>benimSeviye());
  const grupSecili=g=>yeni?false:(g.tur==="İşlem İzni"?g.moduller.some(mm=>((S.yetki[r.ad]||r.yetki||{})[mm]||0)>0):(g.roller||[]).includes(r.ad));
  cekmece({baslik:yeni?"Yeni Rol":esc(r.ad),alt:yeni?"Rol, izin gruplarından oluşur":`Seviye ${r.seviye} · ${S.kullanicilar.filter(k=>k.rol===r.ad&&k.durum!=="Çöpte").length} kullanıcı · son değişiklik ${tarih(r.guncel)}`,genis:true,
    govde:`<form id="rlF" novalidate>${sis?kbBant("bilgi","Yönetici bütün izin gruplarını taşır; değiştirilemez. Bir grubun içindeki izinler İzin Grupları ekranında düzenlenir."):""}
      <div class="fgrid">${frow("Rol adı",inp("ad",r.ad,{z:true,ro:ro||sis}),{z:true})}${frow("Seviye",inp("seviye",r.seviye,{tip:"number",ro,ek:`min="1" max="${Math.max(1,benimSeviye()-1)}"`}),{ipucu:`Kendi seviyenizin (${benimSeviye()}) altında olmalı`})}</div>
      ${frow("Açıklama",inp("aciklama",r.aciklama,{ro}))}${frow("Kapsam",sel("kapsam",["Tüm Site","Sınırlı"],r.kapsam,ro?"disabled":""),{ipucu:"Sınırlı: yalnız atandığı üyelerde çalışır"})}
      <div class="fsec">İşlem izni grupları</div><div class="secim-izgara">${S.izinGruplari.filter(g=>!g.cop&&g.tur==="İşlem İzni").map(g=>`<label class="secim-k ${sis||grupSecili(g)?"is-on":""}" style="cursor:${ro?"default":"pointer"}"><input type="checkbox" name="g_${g.id}" ${sis||grupSecili(g)?"checked":""} ${ro?"disabled":""} style="accent-color:var(--marka-2)"><span><b style="display:block">${esc(g.ad)}</b><small class="mut">${esc(g.aciklama)}</small></span></label>`).join("")}</div>
      <div class="fsec" style="margin-top:14px">Alan ve kutu görünürlüğü</div><div class="secim-izgara">${S.izinGruplari.filter(g=>!g.cop&&g.tur==="Alan ve Kutu").map(g=>`<label class="secim-k ${sis||grupSecili(g)?"is-on":""}"><input type="checkbox" name="g_${g.id}" ${sis||grupSecili(g)?"checked":""} ${ro?"disabled":""} style="accent-color:var(--marka-2)"><span><b style="display:block">${esc(g.ad)}</b><small class="mut">${esc(g.aciklama)}</small></span></label>`).join("")}</div>
      <p class="fhint" style="margin-top:12px">Grup seçimi yetki matrisinde ilgili modülleri “Düzenle” düzeyine açar; ince ayar Yetki Matrisi sekmesinden yapılır.</p></form>`,
    alt_cubuk:`${!yeni&&!salt?`<span class="sol"><button class="btn btn-ghost btn-sm" data-kopya>${ico("copy")} Kopyasını oluştur</button></span>`:""}<button class="btn btn-ghost btn-sm" data-kapat>${ro?"Kapat":"Vazgeç"}</button>${!ro?`<button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Değişiklikleri Uygula</button>`:""}`,
    acilis:c=>{ const f=$("#rlF",c); f.addEventListener("change",e=>{ const l=e.target.closest(".secim-k"); if(l) l.classList.toggle("is-on",e.target.checked); });
      c.querySelector("[data-kopya]")?.addEventListener("click",()=>rolKopya(r));
      c.querySelector("[data-kaydet]")?.addEventListener("click",async()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f);
        if((v.seviye||0)>=benimSeviye()) return toast(`Seviye ${benimSeviye()} altında olmalı`,"circle-exclamation");
        if(S.roller.some(x=>x!==r&&x.ad.toLocaleLowerCase("tr")===v.ad.toLocaleLowerCase("tr"))) return toast("Bu adla rol var","circle-exclamation");
        if(!(await kodIste("Rol değişikliği"))) return;
        const eskiAd=r.ad, onceki=yeni?null:{seviye:r.seviye,gruplar:rolGruplari(eskiAd).join(", ")};
        Object.assign(r,{ad:v.ad,aciklama:v.aciklama,seviye:v.seviye||1,kapsam:v.kapsam,guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL]});
        if(yeni){ S.roller.push(r); ROLLER.push(r.ad); S.yetki[r.ad]=Object.fromEntries(MODULLER.map(([mm])=>[mm,0])); }
        else if(eskiAd!==r.ad){ ROLLER[ROLLER.indexOf(eskiAd)]=r.ad; S.yetki[r.ad]=S.yetki[eskiAd]; delete S.yetki[eskiAd]; S.kullanicilar.forEach(k=>{ if(k.rol===eskiAd) k.rol=r.ad; }); S.izinGruplari.forEach(g=>{ if(g.roller) g.roller=g.roller.map(x=>x===eskiAd?r.ad:x); }); if(AKTIF_ROL===eskiAd) AKTIF_ROL=r.ad; }
        const Y=S.yetki[r.ad];
        S.izinGruplari.filter(g=>!g.cop).forEach(g=>{ const sec=!!v["g_"+g.id];
          if(g.tur==="İşlem İzni") g.moduller.forEach(mm=>{ if(sec&&!Y[mm]) Y[mm]=2; if(!sec) Y[mm]=0; });
          else { g.roller=g.roller||[]; if(sec&&!g.roller.includes(r.ad)) g.roller.push(r.ad); if(!sec) g.roller=g.roller.filter(x=>x!==r.ad); if(g.moduller) g.moduller.forEach(mm=>Y[mm]=sec?Math.max(Y[mm]||0,1):0); } });
        log(yeni?"Oluşturdu":"İzinleri değiştirdi","roller",r.ad,"kritik",onceki,{seviye:r.seviye,gruplar:rolGruplari(r.ad).join(", ")}); rolCiz(); menuCiz(); cekKapat(); toast(yeni?"Rol oluşturuldu":"Rol güncellendi","user-shield"); yenile(); }); }});
}
/* ---------- İzin Grupları ---------- */
const IGF={d:"Tümü",q:""};
function grupRolleri(g){ return g.tur==="İşlem İzni"?ROLLER.filter(r=>g.moduller.some(mm=>(S.yetki[r][mm]||0)>0)):(g.roller||[]).filter(r=>ROLLER.includes(r)); }
P["izin-gruplari"] = m => {
  const ed=duzenleyebilir("roller"), G=S.izinGruplari, q=IGF.q.toLocaleLowerCase("tr");
  const l=G.filter(g=>(IGF.d==="Çöp"?g.cop:!g.cop&&(IGF.d==="Tümü"||g.tur===IGF.d))&&(!q||(g.ad+" "+g.aciklama).toLocaleLowerCase("tr").includes(q)));
  const say=d=>G.filter(g=>d==="Çöp"?g.cop:!g.cop&&(d==="Tümü"||g.tur===d)).length;
  const kis=r=>r==="Satış / Teklif Sorumlusu"?"Satış":r.split(" /")[0];
  m.innerHTML = pageHead("İzin Grupları",`${say("İşlem İzni")} işlem izni grubu · ${say("Alan ve Kutu")} alan ve kutu görünürlüğü grubu · roller bu gruplardan oluşur`,
    `<button class="btn btn-ghost btn-sm" data-git="roller">${ico("arrow-left")} Rollere Dön</button>${ed?`<button class="btn btn-acc btn-sm" data-yg>${ico("plus")} Yeni İzin Grubu</button>`:""}`)+
  kbBant("bilgi","İzin grubu iki tür izin taşır: <b>işlem izinleri</b> (modül:işlem, ör. <span class=\"mono\">urunler:fiyat</span>) ve <b>alan ve kutu görünürlüğü</b> (ör. cari bakiye ve limit). Bir role eklenince ikisi birlikte açılır. Kullanılan grup silinirken hangi rollerde olduğu yazılır.")+
  `<section class="pnl-card"><div class="filter-bar">${chipHtml([["Tümü","Tümü",say("Tümü")],["İşlem İzni","İşlem İzni",say("İşlem İzni")],["Alan ve Kutu","Alan ve Kutu",say("Alan ve Kutu")]],IGF.d,"data-gd")}<div class="fb-search" style="margin-left:auto">${ico("magnifying-glass")}<input type="search" id="igQ" placeholder="İzin Gruplarında Ara" value="${esc(IGF.q)}"></div><button class="chip ${IGF.d==="Çöp"?"is-on":""}" data-gd="Çöp">${ico("trash")}Çöp<span class="ch-cnt">${say("Çöp")}</span></button></div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>İzin grubu</th><th>Tür</th><th class="say">İzin</th><th>Kullanan roller</th><th>Son değişiklik</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${l.map(g=>{ const r=grupRolleri(g); return `<tr><td class="t-ana"><div class="rcp-cell"><span class="act-ico">${ico(g.tur==="İşlem İzni"?"key":"eye")}</span><div class="rcp-id"><div class="rcp-name">${esc(g.ad)}</div><span class="rcp-by">${esc(g.aciklama)}${g.moduller?" · "+g.moduller.map(mm=>(MODULLER.find(x=>x[0]===mm)||[,mm])[1]).join(", "):""}</span></div></div></td><td data-l="Tür">${pstat(g.tur,g.tur==="İşlem İzni"?"info":"brand")}</td><td class="say" data-l="İzin">${g.izin}</td><td data-l="Kullanan roller">${r.length===1&&r[0]==="Yönetici"?"Yalnız Yönetici":esc(r.map(kis).join(", ")||"—")}</td><td class="nw" data-l="Son değişiklik">${tarih(g.guncel)}</td>
     <td class="acts"><span class="row-acts">${ed&&!g.cop?iaBtn("pen","Düzenle",`data-gduz="${g.id}"`):""}${ed?iaBtn("ellipsis","Diğer işlemler",`data-gdiger="${g.id}" aria-haspopup="true"`):""}</span></td></tr>`; }).join("")}
   </tbody></table>${l.length?"":`<div class="bos">${ico("layer-group")}<b>Bu süzgeçle izin grubu yok</b></div>`}</div>${pagerHtml(sayfala(l,1,50))}</section>`;
  const qi=$("#igQ"); qi.addEventListener("input",()=>{IGF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#igQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-gd]"); if(c){IGF.d=c.dataset.gd;return yenile();}
    if(t.closest("[data-yg]")) return igForm(null);
    const d=t.closest("[data-gduz]"); if(d) return igForm(G.find(g=>g.id===d.dataset.gduz));
    const dg=t.closest("[data-gdiger]"); if(dg){ e.stopPropagation(); const g=G.find(x=>x.id===dg.dataset.gdiger);
      return digerAc(dg, g.cop?[["Çöp",[["Çöpten geri al","rotate-left",()=>{ g.cop=false; log("Geri aldı","roller","İzin grubu "+g.ad); yenile(); }],["Kalıcı Olarak Sil","trash",()=>{ S.izinGruplari=G.filter(x=>x!==g); log("Kalıcı sildi","roller","İzin grubu "+g.ad,"kritik"); yenile(); },"danger"]]]]
       :[["Grup",[["Kopyasını oluştur","copy",()=>{ S.izinGruplari.push({...JSON.parse(JSON.stringify(g)),id:uid("ig"),ad:g.ad+" (kopya)",guncel:nowIso()}); yenile(); }],["Kullanan roller","users",()=>toast(grupRolleri(g).join(", ")||"Kullanan rol yok","users")],["Çöpe taşı","trash",()=>{ const r=grupRolleri(g).filter(x=>x!=="Yönetici"); onayla({baslik:`"${g.ad}" çöpe taşınsın mı?`,metin:r.length?`Bu grup <b>${esc(r.join(", "))}</b> rollerinde kullanılıyor; bu rollerden kaldırılır.`:"Grup hiçbir rolde kullanılmıyor.",ok:"Çöpe taşı"}).then(ok=>{ if(!ok) return; if(g.moduller) r.forEach(x=>g.moduller.forEach(mm=>S.yetki[x][mm]=0)); if(g.roller) g.roller=g.roller.filter(x=>x==="Yönetici"); g.cop=true; log("Çöpe taşıdı","roller","İzin grubu "+g.ad,"uyari"); menuCiz(); yenile(); }); },"danger",g.tur==="İşlem İzni"&&g.moduller.includes("roller")]]],["Kayıt",[["Denetim izinde gör","clipboard-list",()=>{ DIF.q=g.ad; git("denetim"); }]]]]); }
  };
};
function igForm(g){
  const yeni=!g; g=g||{id:uid("ig"),ad:"",aciklama:"",tur:"İşlem İzni",moduller:[],roller:[],izin:0,guncel:nowIso()};
  cekmece({baslik:yeni?"Yeni İzin Grubu":esc(g.ad),alt:g.tur,genis:true,govde:`<form id="igF" novalidate>${frow("Grup adı",inp("ad",g.ad,{z:true}),{z:true})}${frow("Açıklama",inp("aciklama",g.aciklama))}${frow("Tür",sel("tur",["İşlem İzni","Alan ve Kutu"],g.tur,yeni?"":"disabled"))}
    <div class="fsec">Kapsadığı modüller</div><div class="secim-izgara">${MODULLER.map(([id,ad])=>`<label class="secim-k ${(g.moduller||[]).includes(id)?"is-on":""}"><input type="checkbox" name="m_${id}" ${(g.moduller||[]).includes(id)?"checked":""} style="accent-color:var(--marka-2)"> ${esc(ad)}</label>`).join("")}</div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#igF",c); f.addEventListener("change",e=>{ const l=e.target.closest(".secim-k"); if(l) l.classList.toggle("is-on",e.target.checked); });
      c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f); const mods=MODULLER.map(x=>x[0]).filter(id=>v["m_"+id]);
        if(v.tur!=="Alan ve Kutu"&&!mods.length) return toast("En az bir modül seçin","circle-exclamation");
        Object.assign(g,{ad:v.ad,aciklama:v.aciklama,tur:v.tur||g.tur,moduller:mods,izin:mods.length*3||g.izin,guncel:nowIso()}); if(yeni) S.izinGruplari.push(g);
        log(yeni?"Oluşturdu":"İzinleri değiştirdi","roller","İzin grubu "+g.ad,"kritik"); cekKapat(); toast("İzin grubu kaydedildi"); yenile(); }); }});
}
/* ---------- Güvenlik Politikası (kimlik-yetki/guvenlik) ---------- */
const GVF={sekme:"giris"};
P["guvenlik"] = m => {
  const ed=duzenleyebilir("roller"), G=S.guvenlik, son=G.degisiklik[0];
  const kurmayan=S.kullanicilar.filter(k=>!k.iki&&k.durum!=="Çöpte").length;
  m.innerHTML = pageHead("Güvenlik Politikası",`Bütün ekip için giriş, oturum, şifre ve hassas işlem kuralları · son değişiklik ${tarih(son.t)} · ${esc(son.k)}`,
    `<button class="btn btn-ghost btn-sm" data-git="roller">${ico("arrow-left")} Rollere Dön</button><button class="btn btn-ghost btn-sm" data-git="denetim">${ico("clipboard-list")} Denetim İzi</button>`)+
  `<div class="form-layout"><div>${kbBant("bilgi","<b>İki Adımlı Doğrulama Zorunlu.</b> Panel girişinde zorunludur; kapatılamaz.")}
   <section class="pnl-card">${sekmeHtml("gv",[["giris","Giriş ve 2FA","right-to-bracket"],["oturum","Oturum ve Cihaz","laptop"],["sifre","Şifre Kuralı","key"],["hassas","Hassas İşlemler","shield-halved"],["ip","IP Kısıtlama","network-wired"]],GVF.sekme)}
   <form id="gvF" class="pc-body" novalidate>
    ${pane("gv","giris",GVF.sekme,`<div class="frow"><label>Yöntem</label><div class="secim-izgara" style="grid-template-columns:repeat(auto-fill,minmax(220px,1fr))"><label class="secim-k is-on"><input type="radio" name="yontem" value="E-posta Kodu" checked> E-posta Kodu <small class="mut">· 6 haneli kod</small></label><label class="secim-k" style="opacity:.6"><input type="radio" disabled> Doğrulayıcı uygulama <span class="etk">Sonraki aşama</span></label></div></div>
      <div class="fgrid">${frow("Kod Geçerlilik Süresi",`<div class="inp-suffix">${inp("kodSure",G.kodSure,{tip:"number",ek:'min="1" max="30"'})}<span>Dakika</span></div>`,{ipucu:"Süre dolunca yeni kod istenir."})}${frow("Yeniden Gönderme Beklemesi",`<div class="inp-suffix">${inp("yenidenBekle",G.yenidenBekle,{tip:"number",ek:'min="15"'})}<span>Saniye</span></div>`,{ipucu:"Kod kutusundaki geri sayım."})}${frow("Hatalı Deneme Sınırı",`<div class="inp-suffix">${inp("hataliLimit",G.hataliLimit,{tip:"number",ek:'min="3" max="10"'})}<span>deneme</span></div>`,{ipucu:"Aşılınca hesap geçici kilitlenir."})}${frow("Kilit Süresi",`<div class="inp-suffix">${inp("kilitSure",G.kilitSure,{tip:"number",ek:'min="5"'})}<span>Dakika</span></div>`,{ipucu:"Kilit sırasında yöneticiye bildirim gider."})}</div>
      ${tglRow("hatirlananSorma",G.hatirlananSorma,"Hatırlanan cihazda iki adımlı doğrulamayı sorma","Yeni cihazda, süre dolunca ve hassas işlemlerde yeniden sorulur")}${tglRow("yeniCihazHaber",G.yeniCihazHaber,"Yeni cihaz girişinde e-postayla haber ver","Cihaz, konum ve saat bilgisiyle")}`)}
    ${pane("gv","oturum",GVF.sekme,`${frow("Aynı Anda Açık Oturum",sel("oturumSayi",["Sınırsız","3 Cihaz","5 Cihaz"],G.oturumSayi),{ipucu:"Sınır aşılınca en eski oturum kapanır."})}<dl class="kv"><dt>“Beni Hatırla” Süresi</dt><dd>${S.ayarlar.limitler.hatirlaGun} gün</dd><dt>Oturum Zaman Aşımı</dt><dd>${S.ayarlar.limitler.zamanAsimi} saat</dd></dl><p class="fhint">Bu değerler Site Ayarları › Limitler'den değişir. <button type="button" class="pc-link" data-limit>Site Ayarları</button></p>`)}
    ${pane("gv","sifre",GVF.sekme,`<div class="fgrid">${frow("En az uzunluk",`<div class="inp-suffix">${inp("sifreMin",G.sifreMin,{tip:"number",ek:'min="8" max="32"'})}<span>karakter</span></div>`)}${frow("Tekrar Kullanılamayan",sel("tekrarYok",["son şifre","son 3 şifre","son 5 şifre"],G.tekrarYok),{ipucu:"Önceki şifreye dönülemez."})}${frow("Şifre Ömrü",sel("omur",["Süresiz","90 Gün","180 Gün"],G.omur),{ipucu:"Düzenli değişim yerine sızıntı kontrolü önerilir."})}</div>
      ${tglRow("harf",G.harf,"Büyük ve Küçük Harf","En az birer tane.")}${tglRow("rakam",G.rakam,"En Az Bir Rakam","0–9.")}${tglRow("ozel",G.ozel,"Özel Karakter","Uzunluk daha etkilidir.")}${tglRow("sizinti",G.sizinti,"Sızdırılmış Şifreleri Reddet","Bilinen sızıntı listelerindeki şifreler kabul edilmez.")}
      <div class="fsec" style="margin-top:12px">Kural Göstergesi Önizlemesi</div><div class="bilgi-kutu" id="sfOnz"></div><p class="fhint">Aynı kural davette, yeni şifrede ve Profilim'de uygulanır.</p>`)}
    ${pane("gv","hassas",GVF.sekme,G.hassas.map((h,i)=>`<div class="toggle-row"><div><b>${esc(h[0])}</b><small>${esc(h[1])}</small></div>${h[3]?pstat("Zorunlu","brand"):`<span style="display:flex;gap:10px;align-items:center">${pstat("Ayar","")}${tgl("hs_"+i,h[2],'aria-label="E-posta kodu iste"')}</span>`}</div>`).join(""))}
    ${pane("gv","ip",GVF.sekme,`${tglRow("ipKisit",G.ipKisit,"Panel erişimini IP ile kısıtla","Yalnızca listedeki IP ya da ağlardan giriş")}<div style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0">${G.ipler.map((ip,i)=>`<span class="etk mono">${esc(ip)}${ed?` <button type="button" data-ipsil="${i}" style="border:0;background:none;color:var(--muted)" aria-label="Kaldır">${ico("xmark")}</button>`:""}</span>`).join("")}</div>${ed?`<div style="display:flex;gap:8px;max-width:420px"><input class="finput" id="ipYeni" placeholder="88.241.12.0/24" style="height:38px"><button type="button" class="btn btn-ghost btn-sm" data-ipekle>${ico("plus")} Ekle</button></div>`:""}`)}
   </form></section>${ed?kaydetCubugu(son.k,son.t):""}</div>
   <aside class="side-card"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("shield-halved")} Politika Özeti</span>${pstat("Etkin","ok dot")}</div><div class="pc-body">
     <div class="ozet-satir"><span>2FA</span><b>Zorunlu · e-posta</b></div><div class="ozet-satir"><span>Hatırlanan Cihaz</span><b>${S.ayarlar.limitler.hatirlaGun} Gün</b></div><div class="ozet-satir"><span>Oturum</span><b>${S.ayarlar.limitler.zamanAsimi} saat</b></div><div class="ozet-satir"><span>Şifre</span><b>${G.sifreMin}+${G.harf?" · harf":""}${G.rakam?" · rakam":""}${G.ozel?" · özel":""}</b></div><div class="ozet-satir"><span>Hassas işlem</span><b>${G.hassas.filter(h=>h[2]).length} / ${G.hassas.length} kodlu</b></div><div class="ozet-satir"><span>2FA kurmayan</span><b>${kurmayan} davetli</b></div><div class="ozet-satir"><span>IP kısıtlama</span><b>${G.ipKisit?G.ipler.length+" ağ":"Kapalı"}</b></div></div></section>
    <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("clock-rotate-left")} Son Değişiklikler</span></div><div class="pc-body">${G.degisiklik.slice(0,4).map(d=>`<div class="ozet-satir"><span style="color:var(--ink)">${esc(d.m)}<br><small class="mut">${esc(d.k)}</small></span><b class="mut nw" style="font-weight:500">${tarih(d.t,false)}</b></div>`).join("")}<button class="pc-link" data-git="denetim" style="margin-top:10px">Denetim izinde bütün kayıtlar</button></div></section></aside></div>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="gv"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>GVF.sekme=b.dataset.ad));
  const f=$("#gvF"); if(!ed) f.querySelectorAll("input,select").forEach(x=>x.disabled=true); else kirliBagla(f);
  const onz=()=>{ const v=formVeri(f); $("#sfOnz").innerHTML=[`En az ${v.sifreMin||8} karakter`,v.harf?"Büyük ve küçük harf":null,v.rakam?"En az bir rakam":null,v.ozel?"Özel karakter":null,v.sizinti?"Sızdırılmış şifre listesinde olmamalı":null].filter(Boolean).map(x=>`• ${x}`).join("<br>"); };
  f.addEventListener("input",onz); onz();
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-limit]")){ AF.sekme="limit"; return git("ayarlar"); }
    const is=t.closest("[data-ipsil]"); if(is){ G.ipler.splice(+is.dataset.ipsil,1); return yenile(); }
    if(t.closest("[data-ipekle]")){ const v=$("#ipYeni").value.trim(); if(!/^(\d{1,3}\.){3}\d{1,3}(\/\d{1,2})?$/.test(v)) return toast("Geçerli IP veya CIDR girin","circle-exclamation"); G.ipler.push(v); return yenile(); }
    if(t.closest("[data-vazgec]")) return yenile();
    if(t.closest("[data-kaydet]")){ const v=formVeri(f); if(v.ipKisit&&!G.ipler.length) return toast("IP kısıtlama için en az bir ağ ekleyin","circle-exclamation");
      const once={hataliLimit:G.hataliLimit,sifreMin:G.sifreMin,ipKisit:G.ipKisit};
      Object.assign(G,{kodSure:v.kodSure||10,yenidenBekle:v.yenidenBekle||60,hataliLimit:v.hataliLimit||5,kilitSure:v.kilitSure||15,hatirlananSorma:v.hatirlananSorma,yeniCihazHaber:v.yeniCihazHaber,oturumSayi:v.oturumSayi,sifreMin:Math.max(8,v.sifreMin||8),tekrarYok:v.tekrarYok,omur:v.omur,harf:v.harf,rakam:v.rakam,ozel:v.ozel,sizinti:v.sizinti,ipKisit:v.ipKisit});
      G.hassas.forEach((h,i)=>{ if(!h[3]) h[2]=!!v["hs_"+i]; });
      const d=[]; if(once.hataliLimit!==G.hataliLimit) d.push(`Hatalı deneme sınırı ${once.hataliLimit} → ${G.hataliLimit}`); if(once.sifreMin!==G.sifreMin) d.push(`Şifre uzunluğu ${once.sifreMin} → ${G.sifreMin}`); if(once.ipKisit!==G.ipKisit) d.push("IP kısıtlama "+(G.ipKisit?"açıldı":"kapatıldı"));
      G.degisiklik.unshift({t:nowIso(),m:d.join(" · ")||"Politika güncellendi",k:AKTIF_KUL[AKTIF_ROL]});
      log("Ayar değiştirdi","guvenlik","Güvenlik politikası · "+(d.join(" · ")||"güncellendi"),"kritik",once,{hataliLimit:G.hataliLimit,sifreMin:G.sifreMin,ipKisit:G.ipKisit}); toast("Güvenlik politikası kaydedildi","shield-halved"); yenile(); }
  };
};
/* ---------- Aktif oturumlar ---------- */
const OTF={q:""};
P["oturumlar"] = m => {
  const ad=AKTIF_KUL[AKTIF_ROL], yon=duzenleyebilir("kullanicilar");
  const q=OTF.q.toLocaleLowerCase("tr");
  const l=S.oturumlar.filter(o=>o.aktif&&(yon||o.kullanici===ad)&&(!q||(o.kullanici+" "+o.ip+" "+o.cihaz).toLocaleLowerCase("tr").includes(q)));
  m.innerHTML = pageHead("Aktif Oturumlar",`${l.length} açık oturum · ${yon?"bütün ekip":"yalnız sizin oturumlarınız"} · zaman aşımı ${S.ayarlar.limitler.zamanAsimi} saat`,
    `<button class="btn btn-ghost btn-sm" data-git="guvenlik">${ico("shield-halved")} Güvenlik Politikası</button>${yon?`<button class="btn btn-ghost btn-sm" data-hepsi>${ico("power-off")} Diğer bütün oturumları kapat</button>`:""}`)+
  `<section class="pnl-card"><div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="otQ" placeholder="Kişi, IP ya da cihaz ara" value="${esc(OTF.q)}"></div></div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Kişi</th><th>Cihaz</th><th>IP</th><th>Konum</th><th>Başlangıç</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${l.map(o=>`<tr><td class="t-ana"><div class="rcp-cell"><span class="ko-ava">${o.kullanici.split(" ").map(x=>x[0]).join("").slice(0,2)}</span><div class="rcp-id"><div class="rcp-name">${esc(o.kullanici)} ${o.bu?pstat("Bu oturum","info"):""}</div></div></div></td><td data-l="Cihaz">${esc(o.cihaz)}</td><td data-l="IP"><span class="mono">${esc(o.ip)}</span></td><td data-l="Konum">${esc(o.konum)}</td><td class="nw" data-l="Başlangıç">${tarih(o.bas)}</td><td class="acts"><span class="row-acts">${!o.bu?iaBtn("power-off","Oturumu kapat",`data-kapa="${o.id}"`,"danger"):""}</span></td></tr>`).join("")}
   </tbody></table>${l.length?"":`<div class="bos">${ico("laptop")}<b>Açık oturum yok</b></div>`}</div></section>
  <section class="pnl-card kb-ust-bosluk"><div class="pc-head"><span class="pc-title">${ico("right-to-bracket")} Son giriş denemeleri</span></div><div class="act-list">${S.girisDenemeleri.map(g=>`<div class="act-row"><span class="act-ico" style="${g.sonuc==="Başarılı"?ICO_STIL.info:ICO_STIL.warm}">${ico(g.sonuc==="Başarılı"?"check":"xmark")}</span><span class="act-info"><b>${esc(g.eposta)}</b><small><span class="mono">${esc(g.ip)}</span> · ${esc(g.neden)}</small></span><span class="act-time">${once(g.t)}</span></div>`).join("")}</div></section>`;
  const qi=$("#otQ"); qi.addEventListener("input",()=>{OTF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#otQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const t=e.target;
    const k=t.closest("[data-kapa]"); if(k){ const o=S.oturumlar.find(x=>x.id===k.dataset.kapa); o.aktif=false; log("Oturumu kapattı","guvenlik",`${o.kullanici} · ${o.ip}`,"uyari"); toast("Oturum kapatıldı","power-off"); return yenile(); }
    if(t.closest("[data-hepsi]")) return onayla({baslik:"Diğer oturumlar kapatılsın mı?",metin:"Sizin dışınızdaki bütün ekip yeniden giriş yapar.",ok:"Kapat"}).then(ok=>{ if(ok){ S.oturumlar.forEach(o=>{ if(!o.bu) o.aktif=false; }); log("Oturumları kapattı","guvenlik","toplu","kritik"); yenile(); } });
  };
};

/* =========================================================
   SİTE AYARLARI (cekirdek/site-ayarlari)
   ========================================================= */
(function ayarVarsayilan(){ const A=S.ayarlar;
  A.logolar=A.logolar||{koyu:"",acik:"",ikon:"",paylasim:""};
  A.kanallar=A.kanallar||[{ad:"Genel",eposta:"iletisim@azemtoptan.com",sure:"1 iş günü"},{ad:"Sipariş ve fatura",eposta:"siparis@azemtoptan.com",sure:"Aynı gün"},{ad:"Toptan fiyat ve bayilik",eposta:"satis@azemtoptan.com",sure:"1 iş günü"},{ad:"İade ve değişim",eposta:"iade@azemtoptan.com",sure:"2 iş günü"},{ad:"KVKK",eposta:"kvkk@azemtoptan.com",sure:"30 gün"}];
  A.seo=A.seo||{ga:"G-AZEM2026",gsc:"",acik:true,aiTarayici:false};
  A.limitler=A.limitler||{maxAdet:A.maxAdet||999,sayfaBasi:A.sayfaBasi||48,gorselMB:5,hatirlaGun:30,zamanAsimi:12};
  A.footer=A.footer||{altMetin:"",imza:true};
  A.bakimBitis=A.bakimBitis||""; A.bakimIpler=A.bakimIpler||["88.241.12.40"]; A.onizleme=A.onizleme||{t:gunOnce(29,10,0),k:"Mehmet Azem",bitis:gunOnce(-1,22,40)};
  A.ozellikMeta={kayitAcik:["Yeni üye kaydı","Kayıt Ol · Bireysel ve Ticari","Giriş, Kayıt Ol",true],misafirSepet:["Misafir sepeti","Giriş yapmadan sepete ekleme; ödemede giriş istenir","Sepet, ödeme",true],kuponAlani:["Kupon Kodu alanı","Sepette kupon girişi","Sepet",true],favoriler:["Favoriler","Kalp düğmesi ve Favorilerim","Ürün kartı, Hesabım",true],hizliBakis:["Hızlı bakış","Ürün kartında modal","Liste, raflar",true],demoGiris:["Demo hesapla giriş","“Demo Hesapla Giriş Yap” düğmesi · canlıda kapatılmalı","Giriş",true],teklifButonu:["Teklif İste","Bayi Platformu sepetinde fiyat teklifi isteme","Bayi Platformu › Sepet",true],whatsappButonu:["WhatsApp sipariş düğmesi","Sabit sağ alt","Bütün sayfalar",false],stokGoster:["Stok durumu","Ürün kartında stok bilgisi","Ürün kartı, ürün sayfası",false]};
  A.ozellikDegisim=A.ozellikDegisim||{};
})();
const AF={sekme:"kimlik"};
const AYAR_SEKME=[["kimlik","Kimlik","id-card"],["iletisim","İletişim","address-book"],["seo","SEO","magnifying-glass"],["satis","Satış ve Kargo","cart-shopping"],["sinir","Sipariş Sınırları","scale-balanced"],["odeme","Teslimat ve Ödeme","credit-card"],["metin","Ürün Sayfası Metinleri","align-left"],["bildirim","Bildirimler","bell"],["limit","Limitler","gauge"],["footer","Footer","table-columns"],["bakim","Bakım Modu","screwdriver-wrench"],["ozellik","Özellik Anahtarları","toggle-on"]];
P["ayarlar"] = m => {
  const ed=duzenleyebilir("ayarlar"), A=S.ayarlar, L=A.logolar;
  const son=S.audit.find(a=>a.modul==="ayarlar")||{t:gunOnce(8,15,40),kullanici:"Mehmet Azem"};
  const acik=Object.values(A.ozellik).filter(Boolean).length, top=Object.keys(A.ozellik).length;
  const slot=(k,ad,acik_,koyu)=>`<div class="logo-slot"><span class="ls-onz ${koyu?"koyu":""}">${L[k]?`<img src="${L[k]}" alt="">`:(k==="koyu"||k==="acik"?"AZEM TOPTAN":"—")}</span><div><b>${ad}</b><small>${acik_}</small></div><span style="display:flex;gap:6px">${ed?`<label class="btn btn-ghost btn-xs" style="cursor:pointer">${ico("upload")} Yükle<input type="file" accept="image/*" data-logo="${k}" hidden></label>${L[k]?`<button type="button" class="btn btn-ghost btn-xs" data-logokaldir="${k}">Kaldır</button>`:""}`:""}</span></div>`;
  m.innerHTML = pageHead("Site Ayarları",`${esc(A.web)} · son değişiklik ${tarih(son.t)} · ${esc(son.kullanici)}`,
    `<button class="btn btn-ghost btn-sm" data-git="denetim">${ico("clipboard-list")} Denetim İzi</button><a class="btn btn-ghost btn-sm" href="https://gaviaworks-dev.github.io/azemtoptan/" target="_blank" rel="noopener">${ico("arrow-up-right-from-square")} Siteyi Görüntüle</a>`)+
  `<div class="form-layout"><div><section class="pnl-card">${sekmeHtml("ay",AYAR_SEKME,AF.sekme)}
  <form id="ayF" class="pc-body" novalidate>
   ${pane("ay","kimlik",AF.sekme,`${frow("Site Adı",inp("kisaAd",A.kisaAd,{z:true}),{z:true,hata:"Site adı zorunlu."})}${frow("Site Adresi",inp("web",A.web,{ro:true}),{ipucu:"Adres değişikliği geliştirici işidir."})}${frow("Slogan",sayacAlan("slogan",A.slogan,90),{ipucu:"Footer'da ve paylaşım kartında görünür."})}${frow("Ticari Unvan",inp("unvan",A.unvan,{z:true}),{z:true})}
     <div class="fgrid-3">${frow("Vergi dairesi",inp("vd",A.vd))}${frow("Vergi no",inp("vno",A.vno,{ph:"10 hane"}))}${frow("MERSİS no",inp("mersis",A.mersis,{ph:"16 hane"}))}</div>
     <div class="fsec">Logo ve Görseller</div><p class="fhint" style="margin-top:-6px">SVG tercih edilir; gösterim boyutundan küçük raster kullanılmaz.</p>
     ${slot("koyu","Ana logo · koyu zemin","Sitenin üst kısmı ve panel menüsü",true)}${slot("acik","Logo · açık zemin","Yalnız footer",false)}${slot("ikon","Uygulama ikonu ve favicon","512×512 · kare · ana ekran ve tarayıcı sekmesi",false)}${slot("paylasim","Varsayılan Paylaşım Görseli","1.91:1 · önerilen 1200×630 · görseli olmayan sayfalarda",false)}`)}
   ${pane("ay","iletisim",AF.sekme,`<div class="fsec" style="margin-top:0">Başvuru kanalları</div>${A.kanallar.map((k,i)=>`<div class="fgrid-3" style="align-items:end"><div class="frow"><label>Kanal</label><input class="finput" data-kn="${i}" data-alan="ad" value="${esc(k.ad)}"></div><div class="frow"><label>E-posta</label><input class="finput" type="email" data-kn="${i}" data-alan="eposta" value="${esc(k.eposta)}"></div><div class="frow"><label>Yanıt süresi</label><div style="display:flex;gap:6px"><input class="finput" data-kn="${i}" data-alan="sure" value="${esc(k.sure)}">${ed?`<button type="button" class="ia-btn danger" data-knsil="${i}" aria-label="Kanalı kaldır" style="height:44px;width:44px">${ico("xmark")}</button>`:""}</div></div></div>`).join("")}${ed?`<button type="button" class="btn btn-ghost btn-xs" data-knekle>${ico("plus")} Kanal ekle</button>`:""}
     <div class="fsec" style="margin-top:16px">İletişim bloğu (İletişim, Müşteri Hizmetleri, S.S.S. Destek Hattı, bakım sayfası)</div>
     <div class="fgrid">${frow("Genel E-posta",inp("eposta",A.eposta,{tip:"email",z:true}),{z:true,hata:"Geçerli bir e-posta yazın."})}${frow("Kurumsal E-posta",inp("kurumsalEposta",A.kurumsalEposta,{tip:"email"}))}${frow("Santral Telefonu",`<div style="display:flex;gap:6px"><select class="finput" name="telKod" style="width:110px"><option>TR +90</option></select>${inp("tel",A.tel,{tip:"tel",z:true})}</div>`,{z:true,hata:"Numara eksik."})}${frow("WhatsApp Sipariş Hattı",inp("whatsapp",A.whatsapp,{tip:"tel"}))}${frow("Mağaza adresi",inp("magazaAdres",A.magazaAdres,{z:true}),{z:true,ipucu:"Mağazadan Teslim Al seçeneğinde de gösterilir"})}${frow("Mağaza harita bağlantısı",inp("magazaHarita",A.magazaHarita))}${frow("Depo",inp("depoAdres",A.depoAdres))}${frow("Çalışma saatleri",inp("calismaSaatleri",A.calismaSaatleri,{ph:"Hafta içi 08.30–18.00"}),{ipucu:"Sitede alan yok"})}</div>
     <div class="fsec">Sosyal Medya Bağlantıları</div><p class="fhint" style="margin-top:-6px">Açık olan simge footer'da ve bakım sayfasında görünür.</p><div class="fgrid">${Object.keys(A.sosyal).map(k=>frow(k==="x"?"X":k[0].toUpperCase()+k.slice(1),inp("so_"+k,A.sosyal[k],{ph:"https://"}))).join("")}</div>`)}
   ${pane("ay","seo",AF.sekme,`${frow("Varsayılan Açıklama",sayacMetin("metaAciklama",A.metaAciklama,155,2),{ipucu:"Ana sayfa ve açıklaması olmayan sayfalar"})}${frow("Ana sayfa başlığı",inp("metaBaslik",A.metaBaslik))}
     <div class="flabel" style="font-size:12.5px;font-weight:700;color:var(--slate-2);margin-bottom:7px">Arama Sonucunda Ana Sayfa</div><div class="serp" id="serp"></div>
     <div class="fgrid">${frow("Analytics Ölçüm Kimliği",inp("seoGa",A.seo.ga,{ph:"G-XXXXXXX"}),{ipucu:"Herkese açık kimlik; gizli değildir."})}${frow("Search Console Doğrulama Kodu",inp("seoGsc",A.seo.gsc),{ipucu:"Sayfa başına meta etiketi olarak yazılır."})}</div>
     ${tglRow("seoAcik",A.seo.acik,"Arama Motorlarına Açık","Kapalıyken bütün sayfalar noindex olur · yalnız test ortamı için")}${tglRow("seoAi",A.seo.aiTarayici,"Yapay Zekâ Tarayıcılarına İzin","robots.txt'ye izin satırı ekler")}
     <dl class="kv" style="margin-top:12px"><dt>Site haritası</dt><dd class="mono">azemtoptan.com/sitemap.xml · ürün, kategori, marka, sayfa</dd></dl>`)}
   ${pane("ay","satis",AF.sekme,`${kbBant("bilgi","Sitede fiyatlar <b>KDV dahil</b> gösterilir ve sepette “Fiyatlara KDV dahildir.” notu yer alır.")}
     <div class="fgrid">${frow("Ücretsiz kargo eşiği (FREE_SHIP)",`<div class="inp-suffix">${inp("ucretsizKargo",A.ucretsizKargo,{tip:"number"})}<span>₺</span></div>`,{ipucu:"“10.000 TL ücretsiz kargoya … kaldı” göstergesi, duyuru ve güven bandı metinleri"})}${frow("Eşik altı kargo ücreti (SHIPPING_FEE)",`<div class="inp-suffix">${inp("kargoUcret",A.kargoUcret,{tip:"number",ek:'step="0.01"'})}<span>₺</span></div>`)}${frow("Azem aracı ücreti (bayi)",`<div class="inp-suffix">${inp("aracUcret",A.aracUcret,{tip:"number",ek:'step="0.01"'})}<span>₺</span></div>`,{ipucu:"Yalnız ticari · İstanbul Avrupa yakası"})}${frow("Azem aracı ücretsiz eşiği",`<div class="inp-suffix">${inp("aracEsik",A.aracEsik,{tip:"number"})}<span>₺</span></div>`)}${frow("Fiyat notu (priceNote)",inp("fiyatNotu",A.fiyatNotu))}${frow("Varsayılan KDV (yeni ürün)",sel("varsayilanKdv",[["0","%0"],["1","%1"],["10","%10"],["20","%20"]],A.varsayilanKdv))}${frow("Minimum sipariş tutarı",`<div class="inp-suffix">${inp("minSiparis",A.minSiparis,{tip:"number"})}<span>₺</span></div>`,{ipucu:"0 = yok · sitede şu an tanımlı değil"})}</div>
     <div class="fsec">B2B kuralları ${SITE_YOK}</div><div class="toggle-row"><div><b>Ticari hesaplar</b><small>Bayi hesabını Azem açar (bayi kodu AZM-#### + geçici şifre); bireysel üye kendisi kaydolur · fatura bilgileri zorunlu</small></div><button type="button" class="btn btn-ghost btn-xs" data-git="ticari-alan">${ico("building-user")} Ticari Müşteri Alanı</button></div>${tglRow("fiyatUyelere",A.fiyatUyelere,"Fiyatları yalnızca üyelere göster","Giriş yapmayan “Fiyat için giriş yapın” görür")}${tglRow("stoksuzSatis",A.stoksuzSatis,"Stokta olmayan ürünü satışa aç","Sitede stok kontrolü yok; kapatılırsa siteye eklenmeli")}`)}
   ${pane("ay","sinir",AF.sekme,`${tglRow("ss_aktif",A.siparisSinir.aktif,"Gramaja göre sipariş sınırı açık","Sepette, hızlı siparişte ve panelden verilen siparişte uygulanır; sınır dışındaki adet uyarıyla düzeltilir")}
     <div class="fsec">Kategori sınırları <span class="etk">sitede LIMITS · gram üzerinden, birime çevrilerek gösterilir</span></div>
     <div class="sinir-kurallar">${S.kats.map(k=>{ const r=A.siparisSinir.kategoriler[k.id]||{bMax:0,tMin:0,tMax:0}; const n=S.urunler.filter(u=>u.kat[0]===k.id&&u.sinir.mod==="kategori").length; return `<div class="sk-satir" style="grid-template-columns:minmax(140px,1.2fr) repeat(3,minmax(0,1fr)) auto"><div class="frow"><label>Kategori</label><b style="display:block;padding-top:10px">${esc(k.ad)}</b></div><div class="frow"><label>Bireysel en fazla</label><div class="inp-suffix"><input class="finput" type="number" min="0" step="0.1" data-sk="${k.id}" data-alan="bMax" value="${r.bMax/1000}" aria-label="${esc(k.ad)} bireysel en fazla"><span>kg</span></div></div><div class="frow"><label>Ticari en az</label><div class="inp-suffix"><input class="finput" type="number" min="0" step="0.1" data-sk="${k.id}" data-alan="tMin" value="${r.tMin/1000}" aria-label="${esc(k.ad)} ticari en az"><span>kg</span></div></div><div class="frow"><label>Ticari en fazla</label><div class="inp-suffix"><input class="finput" type="number" min="0" step="0.1" data-sk="${k.id}" data-alan="tMax" value="${r.tMax/1000}" aria-label="${esc(k.ad)} ticari en fazla"><span>kg</span></div></div><div class="sk-son"><span class="mut">${n} ürün</span></div></div>`; }).join("")}</div>
     <p class="fhint">Örnek: ${(()=>{ const u=S.urunler.find(x=>x.gramaj&&x.varsayilan!=="Adet"&&x.sinir.mod==="kategori"); return u?`<b>${esc(u.ad)}</b> → ${sinirMetin(u)}`:"—"; })()}. Ürüne özel ticari sınır ürün kartındaki “Sınır ve puan” sekmesinden ya da Excel'deki Min/Maks Sipariş (kg) sütunlarından gelir (${S.urunler.filter(u=>u.sinir&&u.sinir.mod==="ozel").length} ürün).</p>
     <div class="fgrid">${frow("Sitede en az uyarısı",inp("ss_mesajEnAz",A.siparisSinir.mesajEnAz),{ipucu:"{n} ve {birim} yerine adet ve birim yazılır"})}${frow("Sitede en fazla uyarısı",inp("ss_mesajEnFazla",A.siparisSinir.mesajEnFazla))}</div>
     <div class="bilgi-kutu" style="margin-top:6px">Gramajı olmayan ${S.urunler.filter(u=>!u.gramaj).length} ürüne sınır uygulanmaz; gramaj ürün kartından ya da Excel'deki “Birim Gramaj (g/ml)” sütunundan girilir.</div>`)}
   ${pane("ay","odeme",AF.sekme,`<div class="fsec" style="margin-top:0">Teslimat yöntemleri (ödeme sayfası, 2. adım)</div>${TESLIMATLAR.map((t,i)=>tglRow("te"+i,A.teslimat[t],t,t==="Mağazadan teslim al"?"Ücretsiz · ertesi iş günü · "+A.magazaAdres:(t==="Azem aracıyla teslim"?`Yalnız bayi · ${tl(A.aracEsik)} altı ${tl(A.aracUcret)}`:`${tl(A.ucretsizKargo)} altı ${tl(A.kargoUcret)} · bölge ücretleri Kargo Operasyonu'nda`))).join("")}
     <div class="fgrid" style="margin-top:12px">${frow("Kargoya teslim süresi (en az)",`<div class="inp-suffix">${inp("gonderimMin",A.gonderimMin,{tip:"number",ek:'min="0"'})}<span>iş günü</span></div>`)}${frow("En fazla",`<div class="inp-suffix">${inp("gonderimMax",A.gonderimMax,{tip:"number",ek:'min="0"'})}<span>iş günü</span></div>`,{ipucu:"“X-Y iş günü içerisinde kargoya teslim edilir.”"})}</div>
     <div class="fsec" style="margin-top:12px">Ödeme yöntemleri (ödeme sayfası, 4. adım)</div>${ODEMELER.map((o,i)=>tglRow("od"+i,A.odeme[o],o,o==="Kredi / banka kartı"?`${esc(S.ayarlar.ticari.odeme.saglayici)} güvenli ödeme sayfası (iyzico ya da PayTR) · sağlayıcı Bayi Platformu sekmesinde seçilir`:(o==="Kapıda ödeme"?"Mağazadan teslimde kullanılamaz":(o==="Cari hesap (vadeli)"?"Yalnız bayi · kalan cari limit içinde · vadeye yazılır":"")))).join("")}
     <div class="fgrid" style="margin-top:12px">${frow("Havale / EFT açıklaması",inp("havaleMetin",A.havaleMetin))}${frow("Kapıda Ödeme açıklaması",inp("kapidaMetin",A.kapidaMetin))}</div>
     <div class="fsec">Havale / EFT hesapları <span class="etk">onay e-postasında paylaşılır · sitede gösterilmez</span></div>${A.ibanlar.map((b,i)=>`<div class="fgrid" style="grid-template-columns:200px 1fr 44px;align-items:end"><div class="frow"><label>Banka</label><input class="finput" data-ib="${i}" data-alan="banka" value="${esc(b.banka)}"></div><div class="frow"><label>IBAN</label><input class="finput mono" data-ib="${i}" data-alan="iban" value="${esc(b.iban)}"></div>${ed?`<button type="button" class="ia-btn danger" data-ibsil="${i}" aria-label="Hesabı kaldır" style="height:44px;width:44px;margin-bottom:16px">${ico("xmark")}</button>`:"<span></span>"}</div>`).join("")}${ed?`<button type="button" class="btn btn-ghost btn-xs" data-ibekle>${ico("plus")} Hesap ekle</button>`:""}
     <div class="fsec" style="margin-top:18px">Kargo / taşıyıcılar <span class="etk">panel içi</span></div>${A.kargolar.map((k,i)=>tglRow("kg"+i,k.aktif,k.ad)).join("")}`)}
   ${pane("ay","bayi",AF.sekme,bayiAyarPane())}
   ${pane("ay","metin",AF.sekme,`${frow("Kargo hizmet notu (ürün sayfası bilgi notu)",inp("hizmetMetin",A.hizmetMetin),{ipucu:"“Ücretsiz Kargo !” ifadesi vurgulanır"})}${frow("“Gönderim Bilgisi” sekmesi",txt("gonderimMetin",A.gonderimMetin,3))}${frow("“İade/İptal İşlemler” sekmesi",txt("iadeMetin",A.iadeMetin,3))}`)}
   ${pane("ay","bildirim",AF.sekme,`${frow("Bildirim e-posta alıcıları",inp("bildirimEposta",A.bildirimEposta),{ipucu:"Virgülle birden fazla adres"})}${tglRow("yeniSiparisBildirim",A.yeniSiparisBildirim,"Yeni sipariş bildirimi")}${tglRow("kritikBildirim",A.kritikBildirim,"Kritik stok bildirimi","Ürün kritik eşiğin altına indiğinde")}${tglRow("formBildirim",A.formBildirim,"Yeni iletişim formu / teklif bildirimi")}`)}
   ${pane("ay","limit",AF.sekme,`<p class="fhint" style="margin-top:0">Sınırı aşan dosya reddedilir.</p><div class="fgrid">${frow("Sepet satırı en fazla adet",inp("lmMaxAdet",A.limitler.maxAdet,{tip:"number",ek:'min="1"'}),{ipucu:"Sitede 1–999"})}${frow("Liste sayfası ürün sayısı",inp("lmSayfa",A.limitler.sayfaBasi,{tip:"number",ek:'min="12" step="12"'}),{ipucu:"2, 3 ve 4 kolona tam bölünmesi için 12'nin katı (sitede 48)"})}${frow("Görsel yükleme üst sınırı",`<div class="inp-suffix">${inp("lmMB",A.limitler.gorselMB,{tip:"number",ek:'min="1" max="20"'})}<span>MB</span></div>`,{ipucu:"Ürün, vitrin ve medya havuzu"})}${frow("“Beni Hatırla” süresi",`<div class="inp-suffix">${inp("lmHatirla",A.limitler.hatirlaGun,{tip:"number",ek:'min="1" max="90"'})}<span>gün</span></div>`,{ipucu:"Panel oturumunun cihazda hatırlanma süresi"})}${frow("Oturum zaman aşımı",`<div class="inp-suffix">${inp("lmZaman",A.limitler.zamanAsimi,{tip:"number",ek:'min="1" max="72"'})}<span>saat</span></div>`,{ipucu:"Hareketsiz panel oturumu"})}</div>`)}
   ${pane("ay","footer",AF.sekme,`${frow("Telif Metni",inp("telif",A.telif),{ipucu:"Sitede şu an “© 2024” yazıyor; bu alan footer'a bağlanmalı"})}${frow("Footer'ın en altında",sayacMetin("ftAlt",A.footer.altMetin,260,2))}${tglRow("ftImza",A.footer.imza,"Gavia Works İmzası","Footer'ın sağ altında geliştirici imzası")}
     <div class="fsec">Uygulama rozetleri</div><div class="fgrid">${frow("App Store bağlantısı",inp("app_appStore",A.uygulama.appStore,{ph:"https://apps.apple.com/…"}))}${frow("Google Play bağlantısı",inp("app_googlePlay",A.uygulama.googlePlay,{ph:"https://play.google.com/…"}))}</div>
     <div class="fsec">Ödeme logoları (footer ve ürün sayfası “Güvenli Ödeme Garantisi”)</div><div style="display:flex;gap:14px;flex-wrap:wrap">${Object.keys(A.odemeLogolari).map(k=>`<label style="display:flex;gap:6px;align-items:center;font-size:13px"><input type="checkbox" name="lg_${k}" ${A.odemeLogolari[k]?"checked":""}> ${k==="paytr"?"PayTR":k==="amex"?"American Express":k[0].toUpperCase()+k.slice(1)}</label>`).join("")}</div>
     <div class="fsec" style="margin-top:16px">Önizleme</div>${footerOnizleme()}`)}
   ${pane("ay","bakim",AF.sekme,`<div class="toggle-row"><div><b>Bakım modu ${A.bakim?pstat("Açık","wait dot"):pstat("Kapalı","ok dot")}</b><small>Açmak e-posta kodu ister ve denetim izine önceki ve sonraki haliyle yazılır. Panel bakım sırasında çalışır.</small></div>${ed?`<button type="button" class="btn ${A.bakim?"btn-ghost":"btn-danger"} btn-sm" data-bakim>${ico("screwdriver-wrench")} ${A.bakim?"Bakımı Kapat":"Bakım Modunu Aç"}</button>`:""}</div>
     ${frow("Bakım başlığı",inp("bakimBaslik",A.bakimBaslik))}${frow("Müşteri Mesajı",sayacMetin("bakimMetin",A.bakimMetin,180,2),{ipucu:"Bakım sayfasında başlığın altında; altında WhatsApp ve Telefon düğmeleri"})}
     <div class="fgrid">${frow("Planlanan Bitiş",inp("bakimBitis",A.bakimBitis,{tip:"datetime-local"}),{ipucu:"Bakım sayfasında “saat … sonra yeniden yayında”"})}${frow("İzinli IP Adresleri",inp("bakimIpler",A.bakimIpler.join(", ")),{ipucu:"Bu adresler bakım sırasında siteye erişir"})}</div>
     <div class="frow"><label>Ekip Önizleme Bağlantısı</label><div style="display:flex;gap:8px"><input class="finput mono" value="azemtoptan.com/?onizleme=••••••••" readonly><button type="button" class="btn btn-ghost btn-sm" data-onizleme>${ico("rotate")} Yenile</button></div><span class="fhint">Oluşturma ${tarih(A.onizleme.t,false)} · ${esc(A.onizleme.k)} · bitiş ${tarih(A.onizleme.bitis)} · gizli değer yalnız oluşturulurken gösterilir</span></div>
     <div class="fsec">Hata sayfaları</div><div class="fgrid">${frow("404 başlığı (Hata 404)",inp("sayfa404Baslik",A.sayfa404Baslik))}${frow("404 mesajı",inp("sayfa404",A.sayfa404),{ipucu:"Düğmeler: Ana Sayfaya Dön · Ürünlere Göz At"})}${frow("500 başlığı (Hata 500)",inp("sayfa500Baslik",A.sayfa500Baslik))}${frow("500 mesajı",inp("sayfa500",A.sayfa500),{ipucu:"Düğmeler: Tekrar Dene · Ana Sayfa"})}</div>
     <div class="fsec">Çerez bandı (azem-cerez)</div>${tglRow("cerezAktif",A.cerezAktif,"Çerez bandını göster","“Reddet” / “Kabul Et” · Gizlilik Politikası bağlantılı")}${frow("Bant metni",inp("cerezMetin",A.cerezMetin))}`)}
   ${pane("ay","ozellik",AF.sekme,Object.entries(A.ozellikMeta).map(([k,[ad,acik_,alan,site]])=>`<div class="ozellik-k"><b>${esc(ad)} ${site?'<span class="etk" style="color:var(--ok)">sitede var</span>':SITE_YOK}</b>${tgl("oz_"+k,A.ozellik[k],`aria-label="${esc(ad)}"`)}<small>${esc(acik_)}</small><span class="ok-meta"><span class="etk">${ico("location-dot")} ${esc(alan)}</span><span class="etk">${ico("globe")} Web</span><span class="etk">${A.ozellikDegisim[k]?esc(A.ozellikDegisim[k]):"son değişiklik "+tarih(gunOnce(13,10,12),false)+" · Mehmet Azem"}</span></span></div>`).join(""))}
  </form></section>${ed?kaydetCubugu(son.kullanici,son.t):""}</div>
  <aside class="side-card"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("globe")} Site Durumu</span>${A.bakim?pstat("Bakımda","wait dot"):pstat("Yayında","ok dot")}</div><div class="pc-body">
    <div class="ozet-satir"><span>Adres</span><b>${esc(A.web)}</b></div><div class="ozet-satir"><span>Açık özellik</span><b>${acik} / ${top}</b></div><div class="ozet-satir"><span>Ücretsiz kargo</span><b>${tl(A.ucretsizKargo)}+</b></div><div class="ozet-satir"><span>Ödeme yöntemi</span><b>${Object.values(A.odeme).filter(Boolean).length} / ${ODEMELER.length}</b></div><div class="ozet-satir"><span>Önbellek</span><b>${tarih(S.saglik.temizlik.t)}</b></div></div></section>
   <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("clock-rotate-left")} Son Değişiklikler</span></div><div class="pc-body">${S.audit.filter(a=>a.modul==="ayarlar").slice(0,4).map(a=>`<div class="ozet-satir"><span style="color:var(--ink)">${esc(a.detay)}<br><small class="mut">${esc(a.kullanici)}</small></span><b class="mut nw" style="font-weight:500">${tarih(a.t,false)}</b></div>`).join("")||`<div class="ozet-satir"><span style="color:var(--ink)">Satış ve Kargo sekmesi<br><small class="mut">${esc(son.kullanici)}</small></span><b class="mut nw" style="font-weight:500">${tarih(son.t,false)}</b></div>`}<button class="pc-link" data-git="denetim" style="margin-top:10px">Denetim izinde bütün kayıtlar</button></div></section></aside></div>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="ay"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>AF.sekme=b.dataset.ad));
  const f=$("#ayF"); if(!ed) f.querySelectorAll("input,select,textarea,button").forEach(x=>x.disabled=true); else kirliBagla(f);
  const serp=()=>{ const v=formVeri(f); $("#serp").innerHTML=`<div class="s-url">${esc(A.web)}</div><div class="s-baslik">${esc(v.metaBaslik||A.metaBaslik)}</div><div class="s-acik">${esc(v.metaAciklama||"")}</div>`; }; serp(); f.addEventListener("input",serp);
  m.onchange=e=>{ const lg=e.target.dataset&&e.target.dataset.logo; if(lg){ dosyaOku(e.target.files).then(l=>{ if(!l[0]) return; if(l[0].boyut>S.ayarlar.limitler.gorselMB*1048576) return toast(`Dosya ${S.ayarlar.limitler.gorselMB} MB sınırını aşıyor`,"circle-exclamation"); A.logolar[lg]=l[0].src; S.medya.unshift({...l[0],kullanim:["logo"]}); log("Ayar değiştirdi","ayarlar","Logo · "+lg); toast("Görsel yüklendi","image"); yenile(); }); } };
  m.onclick=e=>{ const t=e.target;
    const lk=t.closest("[data-logokaldir]"); if(lk){ A.logolar[lk.dataset.logokaldir]=""; return yenile(); }
    if(t.closest("[data-knekle]")){ A.kanallar.push({ad:"Yeni kanal",eposta:"",sure:"1 iş günü"}); return yenile(); }
    const ks=t.closest("[data-knsil]"); if(ks){ A.kanallar.splice(+ks.dataset.knsil,1); return yenile(); }
    if(t.closest("[data-ibekle]")){ A.ibanlar.push({banka:"",iban:"TR"}); return yenile(); }
    const is=t.closest("[data-ibsil]"); if(is){ A.ibanlar.splice(+is.dataset.ibsil,1); return yenile(); }
    if(t.closest("[data-onizleme]")) return kodIste("API anahtarı").then(ok=>{ if(!ok) return; const s=Math.random().toString(36).slice(2,12); A.onizleme={t:nowIso(),k:AKTIF_KUL[AKTIF_ROL],bitis:new Date(Date.now()+7*864e5).toISOString()}; log("Anahtar oluşturdu","ayarlar","Ekip önizleme bağlantısı yenilendi","kritik"); onayla({baslik:"Yeni önizleme bağlantısı",metin:`<span class="mono">azemtoptan.com/?onizleme=${s}</span><br><br>Bu değer yalnız şimdi gösterilir; kopyalayıp ekiple paylaşın.`,ok:"Kopyaladım",tehlike:false,ikon:"link"}).then(()=>yenile()); });
    if(t.closest("[data-bakim]")) return kodIste("Bakım modunu açma").then(ok=>{ if(!ok) return; const once=A.bakim; A.bakim=!A.bakim; log("Ayar değiştirdi","ayarlar","Bakım modu "+(A.bakim?"açıldı":"kapatıldı"),"kritik",{bakim:once},{bakim:A.bakim}); toast(A.bakim?"Bakım modu açıldı":"Bakım modu kapatıldı","screwdriver-wrench"); yenile(); });
    if(t.closest("[data-vazgec]")) return yenile();
    if(t.closest("[data-kaydet]")) return ayarKaydet(f);
  };
};
function footerOnizleme(){ const A=S.ayarlar, ft=S.sayfalar.filter(p=>p.footer&&p.aktif), yz=S.yasal.filter(d=>!d.cop&&d.onay!=="—");
  return `<div style="background:var(--marka);color:#fff;border-radius:var(--radius-md);padding:20px;display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:16px;font-size:12.5px">
   <div><b style="font-size:14px">${esc(A.kisaAd)}</b><p style="opacity:.8;margin:8px 0">Bizi Takip Edin: ${Object.entries(A.sosyal).map(([k,v])=>`<span style="opacity:${v?1:.45}">${k==="x"?"X":k[0].toUpperCase()+k.slice(1)}</span>`).join(" · ")}</p><p style="opacity:.8;margin:0">App Store ${A.uygulama.appStore?"✓":"(bağlantı yok)"} · Google Play ${A.uygulama.googlePlay?"✓":"(bağlantı yok)"}</p></div>
   <div><b>Kurumsal ve yardım</b>${ft.map(p=>`<div style="opacity:.85;margin-top:6px">${esc(p.ad.replace(" (S.S.S.)",""))}</div>`).join("")}<div style="opacity:.85;margin-top:6px">Markalar</div><div style="opacity:.85;margin-top:6px">Kampanyalar</div></div>
   <div><b>Yasal</b>${yz.filter(d=>d.id!=="gizlilik-politikasi"&&d.id!=="acik-riza-metni").map(d=>`<div style="opacity:.85;margin-top:6px">${esc(d.ad.replace(" Aydınlatma Metni",""))}</div>`).join("")}</div>
   <div style="grid-column:1/-1;border-top:1px solid rgba(255,255,255,.2);padding-top:10px;display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><span style="opacity:.8">${esc(A.telif)}${A.footer.altMetin?" · "+esc(A.footer.altMetin):""}</span><span style="opacity:.8">${Object.entries(A.odemeLogolari).filter(([,v])=>v).map(([k])=>k).join(" · ")}${A.footer.imza?" · &lt;/&gt; Gavia Works":""}</span></div></div>`; }
function ayarKaydet(f){
  const A=S.ayarlar; if(!zorunluKontrol(f)) return; const v=formVeri(f);
  if(v.vno&&!/^\d{10}$/.test(v.vno)) return toast("Vergi no 10 hane olmalı","circle-exclamation");
  if(!epostaGecerli(v.eposta)) return toast("Geçerli bir e-posta yazın.","circle-exclamation");
  if(!TESLIMATLAR.some((x,i)=>v["te"+i])) return toast("En az bir teslimat yöntemi açık olmalı","circle-exclamation");
  if(!ODEMELER.some((x,i)=>v["od"+i])) return toast("En az bir ödeme yöntemi açık olmalı","circle-exclamation");
  if(bayiAyarKaydet(v)===false) return;
  if((Number(v.gonderimMax)||0)<(Number(v.gonderimMin)||0)) return toast("Gönderim süresinde en fazla, en azdan küçük olamaz","circle-exclamation");
  if((Number(v.lmSayfa)||0)%12) return toast("Liste sayfası ürün sayısı 12'nin katı olmalı","circle-exclamation");
  const sk=$$("[data-sk]",f), kur={}; sk.forEach(x=>{ (kur[x.dataset.sk]=kur[x.dataset.sk]||{})[x.dataset.alan]=Math.round((Number(x.value)||0)*1000); });
  if(Object.values(kur).some(k=>k.tMax&&k.tMin>=k.tMax)) return toast("Kategori sınırında ticari en az, en fazladan küçük olmalı","circle-exclamation");
  if(Object.values(kur).some(k=>!k.bMax||!k.tMax)) return toast("Her kategoride bireysel ve ticari en fazla değeri girilmeli","circle-exclamation");
  const kn=$$("[data-kn]",f); if(kn.some(x=>x.dataset.alan==="eposta"&&x.value&&!epostaGecerli(x.value))) return toast("Başvuru kanalı e-postası geçersiz","circle-exclamation");
  const eski={ucretsizKargo:A.ucretsizKargo,kargoUcret:A.kargoUcret,ozellik:{...A.ozellik}};
  ["unvan","kisaAd","slogan","eposta","kurumsalEposta","tel","whatsapp","magazaAdres","magazaHarita","depoAdres","calismaSaatleri","vd","vno","mersis","fiyatNotu","havaleMetin","kapidaMetin","hizmetMetin","gonderimMetin","iadeMetin","bildirimEposta","bakimBaslik","bakimMetin","bakimBitis","sayfa404Baslik","sayfa404","sayfa500Baslik","sayfa500","cerezMetin","metaBaslik","metaAciklama","telif"].forEach(k=>{ if(v[k]!==undefined) A[k]=v[k]; });
  ["varsayilanKdv","minSiparis","ucretsizKargo","kargoUcret","aracUcret","aracEsik","gonderimMin","gonderimMax"].forEach(k=>A[k]=Number(v[k])||0);
  ["fiyatUyelere","stoksuzSatis","yeniSiparisBildirim","kritikBildirim","formBildirim","cerezAktif"].forEach(k=>A[k]=v[k]);
  { const once=JSON.stringify(A.siparisSinir); A.siparisSinir={aktif:v.ss_aktif,kategoriler:kur,mesajEnAz:v.ss_mesajEnAz||A.siparisSinir.mesajEnAz,mesajEnFazla:v.ss_mesajEnFazla||A.siparisSinir.mesajEnFazla}; if(once!==JSON.stringify(A.siparisSinir)) log("Ayar değiştirdi","ayarlar","Sipariş sınırları · "+S.kats.map(k=>kur[k.id]?`${k.ad}: B≤${kur[k.id].bMax/1000} · T ${kur[k.id].tMin/1000}–${kur[k.id].tMax/1000} kg`:"").filter(Boolean).join(", "),"kritik"); }
  A.seo={ga:v.seoGa,gsc:v.seoGsc,acik:v.seoAcik,aiTarayici:v.seoAi}; A.footer={altMetin:v.ftAlt,imza:v.ftImza};
  A.limitler={maxAdet:v.lmMaxAdet||999,sayfaBasi:v.lmSayfa||48,gorselMB:v.lmMB||5,hatirlaGun:v.lmHatirla||30,zamanAsimi:v.lmZaman||12}; A.maxAdet=A.limitler.maxAdet; A.sayfaBasi=A.limitler.sayfaBasi;
  A.bakimIpler=(v.bakimIpler||"").split(",").map(x=>x.trim()).filter(Boolean);
  TESLIMATLAR.forEach((x,i)=>A.teslimat[x]=v["te"+i]); ODEMELER.forEach((o,i)=>A.odeme[o]=v["od"+i]); A.kargolar.forEach((k,i)=>k.aktif=v["kg"+i]);
  Object.keys(A.odemeLogolari).forEach(k=>A.odemeLogolari[k]=v["lg_"+k]); Object.keys(A.sosyal).forEach(k=>A.sosyal[k]=v["so_"+k]); Object.keys(A.uygulama).forEach(k=>A.uygulama[k]=v["app_"+k]);
  Object.keys(A.ozellik).forEach(k=>{ const yeni=v["oz_"+k]; if(yeni!==A.ozellik[k]){ A.ozellikDegisim[k]=`${yeni?"açıldı":"kapatıldı"} ${tarih(nowIso())} · ${AKTIF_KUL[AKTIF_ROL]}`; log("Ayar değiştirdi","ayarlar",`${A.ozellikMeta[k][0]} ${yeni?"açıldı":"kapatıldı"}`,"kritik"); } A.ozellik[k]=yeni; });
  kn.forEach(x=>A.kanallar[+x.dataset.kn][x.dataset.alan]=x.value.trim());
  $$("[data-ib]",f).forEach(x=>A.ibanlar[+x.dataset.ib][x.dataset.alan]=x.value.trim());
  if(eski.ucretsizKargo!==A.ucretsizKargo){ const yeniM=`${A.ucretsizKargo.toLocaleString("tr-TR")} TL`, eskiM=`${eski.ucretsizKargo.toLocaleString("tr-TR")} TL`;
    S.vitrin.guven=S.vitrin.guven.map(g=>g.ico==="truck-fast"?{...g,metin:`${yeniM} Üzeri Ücretsiz Kargo`}:g); S.vitrin.duyurular.forEach(d=>d.metin=d.metin.split(eskiM).join(yeniM)); A.hizmetMetin=A.hizmetMetin.split(eskiM).join(yeniM); }
  if(eski.ucretsizKargo!==A.ucretsizKargo||eski.kargoUcret!==A.kargoUcret) log("Ayar değiştirdi","ayarlar",`Kargo kuralı · eşik ${tl(eski.ucretsizKargo)} → ${tl(A.ucretsizKargo)} · ücret ${tl(eski.kargoUcret)} → ${tl(A.kargoUcret)} (yeni siparişlere uygulanır)`,"kritik",{ucretsizKargo:eski.ucretsizKargo,kargoUcret:eski.kargoUcret},{ucretsizKargo:A.ucretsizKargo,kargoUcret:A.kargoUcret});
  log("Ayar değiştirdi","ayarlar",(AYAR_SEKME.find(x=>x[0]===AF.sekme)||[,""])[1]+" sekmesi");
  toast("Ayarlar kaydedildi","sliders"); yenile();
}

/* =========================================================
   ENTEGRASYONLAR (cekirdek/entegrasyonlar)
   ========================================================= */
const ENF={d:"Tümü",q:""};
P["entegrasyonlar"] = m => {
  const ed=duzenleyebilir("entegrasyonlar"), E=S.entegrasyonlar, q=ENF.q.toLocaleLowerCase("tr");
  const say=d=>E.filter(x=>d==="Tümü"||x.durum===d).length;
  const l=E.filter(x=>(ENF.d==="Tümü"||x.durum===ENF.d)&&(!q||(x.ad+" "+x.saglayici+" "+x.aciklama+" "+x.yer).toLocaleLowerCase("tr").includes(q))).sort((a,b)=>(b.durum==="Hata")-(a.durum==="Hata"));
  const hata=E.filter(x=>x.durum==="Hata");
  m.innerHTML = pageHead("Entegrasyonlar",`${E.length} bağlantı · ${say("Hata")} hata · ${say("Kapalı")} kapalı · son kontrol ${tarih(gunOnce(0,15,58))}`,
    `<button class="btn btn-ghost btn-sm" data-git="sistem-sagligi">${ico("heart-pulse")} Sistem Sağlığı</button>${ed?`<button class="btn btn-ghost btn-sm" data-anahtar>${ico("key")} API Anahtarları</button>`:""}`)+
  (hata.length?kbBant("uyari",hata.map(x=>`<b>${esc(x.ad)}</b> ${esc(x.sonHata)}. Etkilenen: ${esc(x.yer)}. Sistem her dakika yeniden dener.`).join("<br>"),ed?`<button class="btn btn-ghost btn-xs" data-enayar="${hata[0].id}">Ayarlara Git</button>`:""):"")+
  `<section class="pnl-card"><div class="filter-bar">${chipHtml(["Tümü","Hata","Bağlı","Kapalı"].map(d=>[d,d,say(d)]),ENF.d,"data-ed")}<div class="fb-search" style="margin-left:auto">${ico("magnifying-glass")}<input type="search" id="enQ" placeholder="Bağlantılarda Ara" value="${esc(ENF.q)}"></div></div>
   ${l.length?`<div class="kart-izgara">${l.map(x=>`<article class="ent-k ${x.durum==="Hata"?"hata":""}"><div class="ek-bas"><span class="kpi-ico" style="${x.durum==="Hata"?ICO_STIL.warm:""}">${ico(x.ico)}</span><div><b>${esc(x.ad)}</b><small>${esc(x.aciklama)}</small></div>${pstat(x.durum,x.durum==="Bağlı"?"ok dot":(x.durum==="Hata"?"warm dot":"dot"))}</div>
     <dl><dt>Sağlayıcı</dt><dd>${esc(x.saglayici)}</dd><dt>Son kullanım</dt><dd>${x.son?tarih(x.son):"—"}</dd><dt>Son hata</dt><dd style="color:${x.durum==="Hata"?"var(--danger)":"inherit"}">${esc(x.sonHata||"—")}</dd><dt>Kullanıldığı yer</dt><dd>${esc(x.yer)}</dd>${x.maliyet?`<dt>Bu ay maliyet</dt><dd>${esc(x.maliyet)}</dd>`:""}</dl>
     ${ed?`<div class="ek-alt">${x.durum==="Kapalı"?`<button class="btn btn-acc btn-xs" data-enayar="${x.id}">${ico("plug")} Aç ve Ayarla</button>`:`<button class="btn btn-ghost btn-xs" data-entest="${x.id}">${ico("plug-circle-check")} Bağlantıyı Test Et</button><button class="btn btn-ghost btn-xs" data-enayar="${x.id}">${ico("gear")} Ayarlar</button>`}</div>`:""}</article>`).join("")}</div>`:`<div class="bos">${ico("plug")}<b>Bu süzgeçle bağlantı yok</b><br>Başka bir durum sekmesi seçin ya da arama metnini kısaltın.</div>`}
   <p class="kb-alt-not">Hatalı bağlantılar başta durur. Gizli anahtarlar yalnız oluşturma ya da yenileme anında açık görünür; bağlantı kapatma ve anahtar yenileme denetim izine önceki ve sonraki haliyle yazılır.</p></section>`;
  const qi=$("#enQ"); qi.addEventListener("input",()=>{ENF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#enQ");n.focus();n.setSelectionRange(c,c);});
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-ed]"); if(c){ENF.d=c.dataset.ed;return yenile();}
    const ts=t.closest("[data-entest]"); if(ts){ const x=E.find(y=>y.id===ts.dataset.entest); ts.innerHTML=ico("spinner fa-spin")+" Test ediliyor"; ts.disabled=true;
      return setTimeout(()=>{ if(x.durum==="Hata"){ toast(x.ad+" · yanıt yok (30 sn)","circle-exclamation"); log("Bağlantı testi","entegrasyonlar",x.ad+" · başarısız","uyari"); } else { x.son=nowIso(); toast(x.ad+" · bağlantı başarılı","circle-check"); log("Bağlantı testi","entegrasyonlar",x.ad+" · başarılı"); } yenile(); },700); }
    const ay=t.closest("[data-enayar]"); if(ay) return entegrasyonForm(E.find(y=>y.id===ay.dataset.enayar));
    if(t.closest("[data-anahtar]")) return cekmece({baslik:"API Anahtarları",alt:"Değerler maskelidir · yenileme e-posta kodu ister",govde:`<table class="kalem-tbl"><thead><tr><th>Bağlantı</th><th>Anahtar</th><th>Durum</th></tr></thead><tbody>${E.map(x=>`<tr><td><b>${esc(x.ad)}</b><br><small class="mut">${esc(x.saglayici)}</small></td><td class="mono">${esc(x.anahtar||"—")}</td><td>${dur(x.durum)}</td></tr>`).join("")}</tbody></table>`});
  };
};
function entegrasyonForm(x){
  cekmece({baslik:esc(x.ad),alt:esc(x.aciklama),govde:`<form id="enF" novalidate>${frow("Sağlayıcı",inp("saglayici",x.saglayici,{z:true}),{z:true})}<div class="frow"><label>API anahtarı</label><div style="display:flex;gap:8px"><input class="finput mono" value="${esc(x.anahtar||"Tanımlı değil")}" readonly><button type="button" class="btn btn-ghost btn-sm" data-yenile>${ico("rotate")} ${x.anahtar?"Yenile":"Oluştur"}</button></div><span class="fhint">Gizli değer yalnız oluşturma ya da yenileme anında gösterilir.</span></div>
    ${tglRow("acik",x.durum!=="Kapalı","Bağlantı açık","Kapatılınca kullanıldığı yerler son veriyi gösterir")}<dl class="kv" style="margin-top:12px"><dt>Kullanıldığı yer</dt><dd>${esc(x.yer)}</dd><dt>Son hata</dt><dd>${esc(x.sonHata||"—")}</dd></dl></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#enF",c);
      c.querySelector("[data-yenile]").addEventListener("click",()=>kodIste("API anahtarı").then(ok=>{ if(!ok) return; const s=x.saglayici.toLowerCase().replace(/[^a-z]/g,"").slice(0,6)+"_live_"+Math.random().toString(36).slice(2,14); x.anahtar=s.slice(0,12)+"••••••"; log(x.anahtar?"Anahtarı yeniledi":"Anahtar oluşturdu","entegrasyonlar",x.ad,"kritik"); onayla({baslik:"Yeni API anahtarı",metin:`<span class="mono">${esc(s)}</span><br><br>Bu değer yalnız şimdi gösterilir.`,ok:"Kopyaladım",tehlike:false,ikon:"key"}).then(()=>entegrasyonForm(x)); }));
      c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f); const once=x.durum;
        x.saglayici=v.saglayici; if(!v.acik) x.durum="Kapalı"; else if(x.durum==="Kapalı"){ if(!x.anahtar) return toast("Açmak için önce anahtar oluşturun","circle-exclamation"); x.durum="Bağlı"; x.yer=x.yer==="Yapılandırılmadı"?"Sipariş ve kargo bildirimi":x.yer; x.son=nowIso(); }
        log(once!==x.durum?(x.durum==="Kapalı"?"Anahtarı kapattı":"Anahtarı açtı"):"Ayar değiştirdi","entegrasyonlar",x.ad,once!==x.durum?"kritik":"bilgi",{durum:once},{durum:x.durum}); cekKapat(); toast("Entegrasyon kaydedildi","plug"); yenile(); }); }});
}

/* =========================================================
   YASAL METİNLER (cekirdek/yasal-metinler) · sürümlü · üye onayı
   ========================================================= */
const YMF={d:"Tümü",q:"",onay:""};
function yasalDurum(d){ if(d.cop) return "Çöpte"; if(d.zamanli) return "Zamanlanmış"; if(d.taslak) return "Yeni Sürüm Taslakta"; return "Yayında"; }
function onaySay(d){
  if(d.id==="uyelik-sozlesmesi"||d.id==="kvkk") return S.cariler.filter(c=>c.onaylar.uyelikKvkk).length;
  if(d.id==="acik-riza-metni") return S.cariler.filter(c=>c.onaylar.acikRiza).length;
  if(d.id==="mesafeli-satis-sozlesmesi"||d.id==="iptal-ve-iade") return S.siparisler.length;
  if(d.id==="cerez-politikasi") return 2184; return null;
}
function onayKayitlari(){ const l=[];
  S.cariler.forEach(c=>{ if(c.onaylar.uyelikKvkk){ l.push({t:c.onaylar.uyelikKvkk,uye:cariAd(c),metin:"Üyelik Sözleşmesi",surum:"1.2",kanal:"Kayıt Ol"}); l.push({t:c.onaylar.uyelikKvkk,uye:cariAd(c),metin:"KVKK Aydınlatma Metni",surum:"1.3",kanal:"Kayıt Ol"}); } if(c.onaylar.acikRiza) l.push({t:c.onaylar.acikRiza,uye:cariAd(c),metin:"Açık Rıza Metni",surum:"1.1",kanal:"Kayıt Ol"}); });
  S.siparisler.forEach(s=>{ const c=cariBul(s.cariId); ["Mesafeli Satış Sözleşmesi","İptal ve İade"].forEach((mt,i)=>l.push({t:s.tarih,uye:cariAd(c),metin:mt,surum:i?"1.2":"1.4",kanal:"Ödeme · "+s.no})); });
  return l.sort((a,b)=>b.t.localeCompare(a.t)); }
P["yasal-metinler"] = m => {
  const ed=duzenleyebilir("yasal-metinler"), Y=S.yasal, q=YMF.q.toLocaleLowerCase("tr");
  const onayli=d=>!["Onay istenmez","—"].includes(d.onay);
  const l=Y.filter(d=>(YMF.d==="Çöp"?d.cop:(!d.cop&&(YMF.d==="Tümü"||yasalDurum(d)===YMF.d)))&&(!YMF.onay||(YMF.onay==="onay"?onayli(d):!onayli(d)))&&(!q||(d.ad+" "+d.aciklama).toLocaleLowerCase("tr").includes(q)));
  const say=d=>Y.filter(x=>d==="Çöp"?x.cop:(!x.cop&&(d==="Tümü"||yasalDurum(x)===d))).length;
  const son=[...Y].sort((a,b)=>b.guncel.localeCompare(a.guncel))[0];
  m.innerHTML = pageHead("Yasal Metinler",`${say("Tümü")} metin yayında · ${say("Yeni Sürüm Taslakta")} yeni sürüm taslakta, ${say("Zamanlanmış")} sürüm ileri tarihte yürürlüğe girecek · son değişiklik ${tarih(son.guncel,false)}`,
    `<button class="btn btn-ghost btn-sm" data-onaylar>${ico("list-check")} Onay Kayıtları</button><button class="btn btn-ghost btn-sm" data-git="sayfalar">${ico("file-lines")} Sayfalar</button>${ed?`<button class="btn btn-acc btn-sm" data-ymyeni>${ico("plus")} Yeni Metin</button>`:""}`)+
  kbBant("bilgi","<i>Yasal metinler sürümlüdür.</i> Değişiklik yeni sürüm olarak hazırlanır ve “Yayına al” ile yürürlüğe girer. Eski sürümler ve üye onay kayıtları silinemez; hangi üyenin hangi metni onayladığının yasal kaydıdır.")+
  `<section class="pnl-card"><div class="filter-bar">${chipHtml(["Tümü","Yayında","Yeni Sürüm Taslakta","Zamanlanmış"].map(d=>[d,d,say(d)]),YMF.d,"data-yd")}<button class="chip kb-cop ${YMF.d==="Çöp"?"is-on":""}" data-yd="Çöp">${ico("trash")}Çöp<span class="ch-cnt">${say("Çöp")}</span></button></div>
   <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="ymQ" placeholder="Yasal Metinlerde Ara" value="${esc(YMF.q)}"></div>${secim("ymOnay","Üye onayı",[["","Bütün Metinler"],["onay",`Onay Gerektiren · ${Y.filter(d=>!d.cop&&onayli(d)).length} metin`],["bilgi",`Yalnız Bilgilendirme · ${Y.filter(d=>!d.cop&&!onayli(d)).length} metin`]],YMF.onay)}</div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Metin</th><th>Sürüm</th><th>Durum</th><th class="c-gizle">Yürürlük</th><th>Son güncelleme</th><th>Üye onayı</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${l.map(d=>{ const n=onaySay(d), dd=yasalDurum(d); return `<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(d.ad)}</div>${d.adres?`<span class="rcp-by mono">azemtoptan.com/${esc(d.adres)}</span>`:""}<span class="rcp-by">${esc(d.aciklama)}</span></div></td>
     <td data-l="Sürüm" class="nw"><b>${esc(d.surum||"—")}</b></td><td data-l="Durum">${dd==="Yayında"?dur("Yayında"):(dd==="Zamanlanmış"?`<span class="dur"><span class="status-dot" data-state="zamanli"></span>${esc(d.zamanli.surum)} · ${tarih(d.zamanli.tarih,false)}</span>`:(dd==="Çöpte"?dur("Çöpte"):`<span class="dur"><span class="status-dot" data-state="uyari"></span>${esc(d.taslak)} taslakta</span>`))}</td>
     <td class="nw c-gizle" data-l="Yürürlük">${d.yururluk?tarih(d.yururluk,false):"—"}</td><td data-l="Son güncelleme"><span class="nw">${tarih(d.guncel,false)}</span> · ${esc(d.guncelleyen)}</td>
     <td data-l="Üye onayı">${n===null?'<span class="mut">Onay istenmez</span>':`<b>${sayi(n)}</b> onay<br><small class="mut">${esc(d.onay)}</small>`}</td>
     <td class="acts"><span class="row-acts">${d.adres?`<a class="ia-btn" href="https://gaviaworks-dev.github.io/azemtoptan/${esc(d.adres)}" target="_blank" rel="noopener" title="Sitede görüntüle" aria-label="Sitede görüntüle">${ico("arrow-up-right-from-square")}</a>`:""}${ed&&!d.cop?iaBtn("pen","Düzenle (yeni sürüm hazırla)",`data-ymduz="${d.id}"`):""}${ed?iaBtn("ellipsis","Diğer işlemler",`data-ymdiger="${d.id}" aria-haspopup="true"`):""}</span></td></tr>`; }).join("")}
   </tbody></table>${l.length?"":`<div class="bos">${ico("file-contract")}<b>Bu süzgeçle metin yok</b></div>`}</div>${pagerHtml(sayfala(l,1,50))}</section>`;
  const qi=$("#ymQ"); qi.addEventListener("input",()=>{YMF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#ymQ");n.focus();n.setSelectionRange(c,c);});
  $("#ymOnay").addEventListener("change",e=>{YMF.onay=e.target.value;yenile();});
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-yd]"); if(c){YMF.d=c.dataset.yd;return yenile();}
    if(t.closest("[data-onaylar]")) return onayKayitlariAc();
    if(t.closest("[data-ymyeni]")) return yasalForm(null);
    const d=t.closest("[data-ymduz]"); if(d) return yasalForm(Y.find(x=>x.id===d.dataset.ymduz));
    const dg=t.closest("[data-ymdiger]"); if(dg){ e.stopPropagation(); const x=Y.find(y=>y.id===dg.dataset.ymdiger), yay=x.surumler.length>0;
      return digerAc(dg, x.cop?[["Çöp",[["Çöpten geri al","rotate-left",()=>{ x.cop=false; log("Geri aldı","yasal-metinler",x.ad); yenile(); }],["Kalıcı Olarak Sil","trash",()=>{ if(yay) return toast("Yayımlanmış sürümü olan metin kalıcı silinemez; arşivde kalır","lock"); S.yasal=Y.filter(y=>y!==x); log("Kalıcı sildi","yasal-metinler",x.ad,"kritik"); yenile(); },"danger"]]]]
       :[["Sürüm",[["Yeni sürüm hazırla","code-branch",()=>yasalForm(x)],["Taslağı sürdür ve yayına al","upload",()=>yasalForm(x,"yayin"),"",!x.taslak],["Zamanlamayı iptal et","calendar-xmark",()=>{ x.zamanli=null; log("Zamanlamayı iptal etti","yasal-metinler",x.ad,"uyari"); yenile(); },"",!x.zamanli],["Sürüm geçmişi ve karşılaştırma","clock-rotate-left",()=>yasalForm(x,"gecmis")]]],
        ["Kayıt",[["Üye onay kayıtları","list-check",()=>onayKayitlariAc(x.ad.replace(" Aydınlatma Metni",""))],["Bağlantıyı kopyala","link",()=>{ try{ navigator.clipboard.writeText("https://azemtoptan.com/"+x.adres); }catch(_){} toast("Bağlantı kopyalandı","link"); },"",!x.adres],["Denetim izinde gör","clipboard-list",()=>{ DIF.q=x.ad; git("denetim"); }],["Çöpe taşı","trash",()=>onayla({baslik:`"${x.ad}" çöpe taşınsın mı?`,metin:yay?"Yayımlanmış sürümleri ve onay kayıtları arşivde kalır.":"Hiç yayımlanmamış taslak.",ok:"Çöpe taşı"}).then(ok=>{ if(ok){ x.cop=true; log("Çöpe taşıdı","yasal-metinler",x.ad,"uyari"); yenile(); } }),"danger",["uyelik-sozlesmesi","kvkk","mesafeli-satis-sozlesmesi","iptal-ve-iade"].includes(x.id)]]]]); }
  };
};
function yasalForm(d,odak){
  const yeni=!d; d=d||{id:"",ad:"",aciklama:"",onay:"Onay istenmez",surum:"",adres:"",yururluk:"",guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL],icerik:"",surumler:[]};
  const sonrakiNo=d.taslak||(d.surum?(()=>{ const [a,b]=d.surum.split(".").map(Number); return a+"."+((b||0)+1); })():"1.0");
  cekmece({baslik:yeni?"Yeni Metin":esc(d.ad),alt:yeni?"Taslak olarak başlar":`Yayındaki sürüm ${esc(d.surum||"—")} · hazırlanan ${esc(sonrakiNo)}`,genis:true,p0:true,
    govde:`<form id="ymF" novalidate>${sekmeHtml("ym",[["surum","Yeni sürüm","code-branch"],["gecmis",`Sürüm geçmişi (${d.surumler.length})`,"clock-rotate-left"]],odak==="gecmis"?"gecmis":"surum")}<div style="padding:20px 22px">
      ${pane("ym","surum",odak==="gecmis"?"gecmis":"surum",`<div class="fgrid">${frow("Metin adı",inp("ad",d.ad,{z:true}),{z:true})}${frow("Sürüm no",inp("surumNo",sonrakiNo,{z:true}),{z:true,ipucu:"Büyük değişiklikte ana numarayı artırın (2.0)"})}</div>
        ${frow("Kısa açıklama",inp("aciklama",d.aciklama))}<div class="fgrid">${frow("Üye onayı",sel("onay",["Onay istenmez","Kayıt (zorunlu)","Kayıt (opsiyonel)","Ödeme (zorunlu)","Çerez bandı"],d.onay))}${frow("Yürürlük tarihi",inp("yururluk",d.zamanli?d.zamanli.tarih:BUGUN.toISOString().slice(0,10),{tip:"date"}),{ipucu:"İleri tarih seçilirse “Zamanla” ile yürürlüğe girer"})}</div>
        ${frow("Metin",txt("icerik",d.icerik,14))}${frow("Değişiklik notu",inp("not","",{z:!yeni,ph:"Bu sürümde ne değişti?"}),{z:!yeni})}
        ${!yeni&&!["Onay istenmez","—"].includes(d.onay)?kbBant("uyari","Onay gerektiren metinde yeni sürüm yayına alınınca üyelerden <b>yeniden onay</b> istenir (bir sonraki giriş ya da ödeme adımında)."):""}`)}
      ${pane("ym","gecmis",odak==="gecmis"?"gecmis":"surum",d.surumler.length?`<table class="kalem-tbl"><thead><tr><th>Sürüm</th><th>Yürürlük</th><th>Not</th><th>Kişi</th></tr></thead><tbody>${d.surumler.map((s,i)=>`<tr><td><b>${esc(s.no)}</b> ${i===0?pstat("Yayında","ok"):""}</td><td>${tarih(s.tarih,false)}</td><td>${esc(s.not)}</td><td>${esc(s.kisi)}</td></tr>`).join("")}</tbody></table><p class="fhint">Eski sürümler silinemez; karşılaştırma için PDF olarak indirilebilir.</p>`:'<p class="mut">Henüz yayımlanmış sürüm yok.</p>')}
    </div></form>`,
    alt_cubuk:`<span class="sol"><button class="btn btn-ghost btn-sm" data-pdf>${ico("file-pdf")} PDF olarak indir</button></span><button class="btn btn-ghost btn-sm" data-taslak>${ico("floppy-disk")} Taslağı kaydet</button><button class="btn btn-acc btn-sm" data-yayin>${ico("upload")} Yayına al</button>`,
    acilis:c=>{ const f=$("#ymF",c);
      const al=durum=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f); if(!/^\d+\.\d+$/.test(v.surumNo)) return toast("Sürüm no 1.0 biçiminde olmalı","circle-exclamation");
        if(d.surum&&v.surumNo.localeCompare(d.surum,undefined,{numeric:true})<=0) return toast("Yeni sürüm, yayındaki sürümden büyük olmalı","circle-exclamation");
        if(durum!=="taslak"&&!v.icerik.trim()) return toast("Boş metin yayına alınamaz","circle-exclamation");
        Object.assign(d,{ad:v.ad,aciklama:v.aciklama,onay:v.onay,icerik:v.icerik,guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL]});
        if(yeni){ d.id=slug(v.ad); if(S.yasal.some(x=>x.id===d.id)) return toast("Bu adla metin var","circle-exclamation"); d.adres="sayfa.html?s="+d.id; S.yasal.push(d); }
        const ileri=v.yururluk>BUGUN.toISOString().slice(0,10);
        if(durum==="taslak"){ d.taslak=v.surumNo; log("Taslak kaydetti","yasal-metinler",`${d.ad} · ${v.surumNo}`); toast("Taslak kaydedildi","floppy-disk"); }
        else if(ileri){ d.zamanli={surum:v.surumNo,tarih:v.yururluk}; d.taslak=null; log("Zamanladı","yasal-metinler",`${d.ad} · ${v.surumNo} · ${tarih(v.yururluk,false)}`); toast("Sürüm zamanlandı","calendar"); }
        else { const once=d.surum; d.surumler.unshift({no:v.surumNo,tarih:v.yururluk,not:v.not||"İlk sürüm",kisi:AKTIF_KUL[AKTIF_ROL]}); d.surum=v.surumNo; d.yururluk=v.yururluk; d.taslak=null; d.zamanli=null;
          log("Yayına aldı","yasal-metinler",`${d.ad} · ${once||"—"} → ${v.surumNo}`,"kritik",{surum:once},{surum:v.surumNo}); toast("Yeni sürüm yayında","upload"); }
        cekKapat(); yenile(); };
      c.querySelector("[data-taslak]").addEventListener("click",()=>al("taslak"));
      c.querySelector("[data-yayin]").addEventListener("click",()=>{ const v=formVeri(f); if(!["Onay istenmez","—"].includes(v.onay)&&!yeni) onayla({baslik:"Yayına alınsın mı?",metin:"Üyelerden yeniden onay istenecek. Bu işlem geri alınamaz; önceki sürüm arşivde kalır.",ok:"Yayına al",tehlike:false,ikon:"upload"}).then(ok=>ok&&al("yayin")); else al("yayin"); });
      c.querySelector("[data-pdf]").addEventListener("click",()=>window.print()); }});
}
function onayKayitlariAc(metin=""){
  let l=onayKayitlari(); const metinler=[...new Set(l.map(x=>x.metin))];
  const ciz=()=>{ const s=$("#okMetin").value, q=$("#okQ").value.toLocaleLowerCase("tr"); const f=l.filter(x=>(!s||x.metin===s)&&(!q||x.uye.toLocaleLowerCase("tr").includes(q)));
    $("#okL").innerHTML=f.slice(0,200).map(x=>`<tr><td><b>${esc(x.uye)}</b></td><td>${esc(x.metin)}</td><td>${esc(x.surum)}</td><td>${esc(x.kanal)}</td><td class="nw">${tarih(x.t)}</td></tr>`).join("")||'<tr><td colspan="5" class="mut">Kayıt yok</td></tr>'; $("#okSay").textContent=sayi(f.length)+" kayıt"; return f; };
  cekmece({baslik:"Üye Onay Kayıtları",alt:"Silinemez · KVKK kapsamında dışa aktarım e-posta kodu ister",genis:true,govde:`<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="okQ" placeholder="Üye ara"></div><select class="fsel" id="okMetin"><option value="">Bütün metinler</option>${metinler.map(x=>`<option ${metin&&x.startsWith(metin)?"selected":""}>${esc(x)}</option>`).join("")}</select><span class="mut" id="okSay" style="align-self:center"></span></div>
    <table class="kalem-tbl"><thead><tr><th>Üye</th><th>Metin</th><th>Sürüm</th><th>Kanal</th><th>Tarih</th></tr></thead><tbody id="okL"></tbody></table>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Kapat</button><button class="btn btn-acc btn-sm" data-okcsv>${ico("file-arrow-down")} CSV</button>`,
    acilis:c=>{ ciz(); $("#okQ").addEventListener("input",ciz); $("#okMetin").addEventListener("change",ciz);
      c.querySelector("[data-okcsv]").addEventListener("click",()=>kodIste("Kişisel veri dışa aktarımı").then(ok=>{ if(!ok) return; const f=ciz(); csvIndir("uye-onay-kayitlari",["Üye","Metin","Sürüm","Kanal","Tarih"],f.map(x=>[x.uye,x.metin,x.surum,x.kanal,tarih(x.t)])); S.disaAktarimlar.unshift({ad:"uye-onay-kayitlari.csv",kisi:AKTIF_KUL[AKTIF_ROL],t:nowIso(),satir:f.length}); })); }});
}

/* =========================================================
   SAYFALAR (cekirdek/sayfalar) · kurumsal sayfalar
   ========================================================= */
const SYF={d:"Tümü",q:"",sec:new Set()};
const SAYFA_ACIK={hakkimizda:"Azem Toptan Gıda, müşterilerimiz ve rakamlar","azem-kart":"Azem Kart avantajları",iletisim:"Başvuru kanalları, adres, harita ve KVKK onaylı form",
  "musteri-hizmetleri":"İletişim kanalları ve çalışma düzeni",iade:"Kolay iade adımları · İptal ve İade Koşulları bağlantısı",sss:"Sipariş, ödeme, teslimat ve hesap soruları"};
function sayfaBlok(p){ if(p.id==="hakkimizda") return `${(p.istatistik||[]).length} sayı kutusu`; if(p.id==="iletisim") return "Bilgiler Site Ayarları'ndan"; if(p.id==="musteri-hizmetleri") return "İletişim kanalları · Site Ayarları";
  if(p.id==="sss") return `${S.sss.sorular.length} soru · ${S.sss.kategoriler.length} başlık`; if(p.id==="iade") return "İptal ve İade bağlantısı"; return p.icerik.trim()?"Metin":"İçerik boş"; }
P["sayfalar"] = m => {
  const ed=duzenleyebilir("sayfalar"), q=SYF.q.toLocaleLowerCase("tr");
  const T=[...S.sayfalar,...S.sayfaCop];
  const dd=p=>p.cop?"Çöp":(p.aktif?"Yayında":"Taslak");
  const l=T.filter(p=>(SYF.d==="Tümü"?!p.cop:dd(p)===SYF.d)&&(!q||(p.ad+" "+p.icerik).toLocaleLowerCase("tr").includes(q)));
  const say=d=>T.filter(p=>d==="Tümü"?!p.cop:dd(p)===d).length;
  const son=[...S.sayfalar].sort((a,b)=>b.guncel.localeCompare(a.guncel))[0];
  m.innerHTML = pageHead("Sayfalar",`Kurumsal sayfalar · ${say("Yayında")} sayfa yayında · son değişiklik ${tarih(son.guncel,false)} · yasal metinler ayrı ekranda`,
    `<button class="btn btn-ghost btn-sm" data-git="yasal-metinler">${ico("file-contract")} Yasal Metinler</button>${ed?`<button class="btn btn-acc btn-sm" data-syeni>${ico("plus")} Yeni Sayfa</button>`:""}`)+
  kbBant("bilgi",`Kurumsal sayfalar üye onayı istemez. Yürürlük tarihi, sürüm numarası ve üye onayı gereken metinler <button class="pc-link" data-git="yasal-metinler" style="padding:0">Yasal Metinler</button>'dedir. İletişim sayfasındaki adres, telefon ve başvuru kanalları <button class="pc-link" data-ayiletisim style="padding:0">Site Ayarları › İletişim</button>'ten gelir.`)+
  `<section class="pnl-card"><div class="filter-bar">${chipHtml(["Tümü","Yayında","Taslak"].map(d=>[d,d,say(d)]),SYF.d,"data-sd")}<div class="fb-search" style="margin-left:auto">${ico("magnifying-glass")}<input type="search" id="syQ" placeholder="Sayfa adı ya da içerik ara" value="${esc(SYF.q)}"></div><button class="chip ${SYF.d==="Çöp"?"is-on":""}" data-sd="Çöp">${ico("trash")}Çöp<span class="ch-cnt">${say("Çöp")}</span></button></div>
   <div class="toplu-bar ${SYF.sec.size&&ed?"open":""}"><b>${SYF.sec.size} sayfa seçili</b><button class="btn btn-ghost btn-xs" data-stoplu="yayin">${ico("eye")} Şimdi yayımla</button><button class="btn btn-ghost btn-xs" data-stoplu="kaldir">${ico("eye-slash")} Yayından kaldır</button><button class="btn btn-ghost btn-xs" data-stoplu="temizle" style="margin-left:auto">${ico("xmark")} Seçimi kaldır</button></div>
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr>${ed?'<th style="width:40px"></th>':""}<th>Sayfa</th><th>Durum</th><th>Sayfaya özgü blok</th><th class="c-gizle">Son güncelleme</th><th class="say">Görüntülenme<br><small class="mut" style="font-weight:500">30 gün</small></th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${l.map(p=>`<tr class="${SYF.sec.has(p.id)?"is-secili":""}">${ed?`<td class="t-sec"><input type="checkbox" data-ssec="${p.id}" ${SYF.sec.has(p.id)?"checked":""} ${p.cop?"disabled":""} aria-label="Seç"></td>`:""}<td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(p.ad)}</div><span class="rcp-by"><span class="mono">azemtoptan.com/${esc(p.adres)}</span> · ${esc(SAYFA_ACIK[p.id]||p.icerik.slice(0,60))}</span></div></td>
     <td data-l="Durum">${p.cop?dur("Çöpte"):dur(p.aktif?"Yayında":"Taslak")}</td><td data-l="Blok"><b>${esc(sayfaBlok(p))}</b></td><td class="c-gizle" data-l="Son güncelleme"><span class="nw">${tarih(p.guncel,false)}</span> · ${esc(p.guncelleyen||"—")}</td><td class="say" data-l="Görüntülenme">${sayi(p.goruntulenme||0)}</td>
     <td class="acts"><span class="row-acts"><a class="ia-btn" href="https://gaviaworks-dev.github.io/azemtoptan/${esc(p.adres)}" target="_blank" rel="noopener" title="Sitede görüntüle" aria-label="Sitede görüntüle">${ico("eye")}</a>${ed&&!p.cop?iaBtn("pen","Düzenle",`data-sduz="${p.id}"`):""}${ed&&!p.cop?iaBtn("trash","Çöpe taşı",`data-ssil="${p.id}"`,"danger"):""}${ed?iaBtn("ellipsis","Diğer işlemler",`data-sdiger="${p.id}" aria-haspopup="true"`):""}</span></td></tr>`).join("")}
   </tbody></table>${l.length?"":`<div class="bos">${ico("file-lines")}<b>Bu süzgeçle sayfa yok</b></div>`}</div>${pagerHtml(sayfala(l,1,50))}</section>`;
  const qi=$("#syQ"); qi.addEventListener("input",()=>{SYF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#syQ");n.focus();n.setSelectionRange(c,c);});
  const pBul=id=>T.find(p=>p.id===id);
  const cop=p=>{ if(["iletisim","sss","hakkimizda"].includes(p.id)) return toast("Bu sayfa sitede sabit bağlantılı; yalnız yayından kaldırılabilir","lock"); onayla({baslik:`"${p.ad}" çöpe taşınsın mı?`,metin:"Footer bağlantısı kaldırılır; çöpten geri alınabilir.",ok:"Çöpe taşı"}).then(ok=>{ if(!ok) return; S.sayfalar=S.sayfalar.filter(x=>x!==p); p.cop=true; S.sayfaCop.push(p); log("Çöpe taşıdı","sayfalar",p.ad,"uyari"); yenile(); }); };
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-sd]"); if(c){SYF.d=c.dataset.sd;return yenile();}
    if(t.closest("[data-ayiletisim]")){ AF.sekme="iletisim"; return git("ayarlar"); }
    if(t.closest("[data-syeni]")) return sayfaForm(null);
    const d=t.closest("[data-sduz]"); if(d) return sayfaForm(pBul(d.dataset.sduz));
    const s=t.closest("[data-ssil]"); if(s) return cop(pBul(s.dataset.ssil));
    const tb=t.closest("[data-stoplu]"); if(tb){ const k=tb.dataset.stoplu; if(k!=="temizle"){ [...SYF.sec].map(pBul).forEach(p=>{ p.aktif=k==="yayin"; p.guncel=nowIso(); }); log(k==="yayin"?"Yayımladı":"Yayından kaldırdı","sayfalar",SYF.sec.size+" sayfa"); } SYF.sec.clear(); return yenile(); }
    const dg=t.closest("[data-sdiger]"); if(dg){ e.stopPropagation(); const p=pBul(dg.dataset.sdiger);
      return digerAc(dg, p.cop?[["Çöp",[["Çöpten geri al","rotate-left",()=>{ p.cop=false; S.sayfaCop=S.sayfaCop.filter(x=>x!==p); S.sayfalar.push(p); log("Geri aldı","sayfalar",p.ad); yenile(); }],["Kalıcı Olarak Sil","trash",()=>kodIste("Toplu ve kalıcı silme").then(ok=>{ if(ok){ S.sayfaCop=S.sayfaCop.filter(x=>x!==p); log("Kalıcı sildi","sayfalar",p.ad,"kritik"); yenile(); } }),"danger"]]]]
       :[["Yayın",[[p.aktif?"Yayından kaldır":"Şimdi yayımla",p.aktif?"eye-slash":"eye",()=>{ p.aktif=!p.aktif; p.guncel=nowIso(); log(p.aktif?"Yayımladı":"Yayından kaldırdı","sayfalar",p.ad); yenile(); }],["Bağlantıyı kopyala","link",()=>{ try{ navigator.clipboard.writeText("https://azemtoptan.com/"+p.adres); }catch(_){} toast("Bağlantı kopyalandı","link"); }]]],["İçerik",[["Kopyasını oluştur","copy",()=>{ const y={...JSON.parse(JSON.stringify(p)),id:p.id+"-kopya",ad:p.ad+" (kopya)",aktif:false,goruntulenme:0,guncel:nowIso()}; y.adres="kurumsal.html?s="+y.id; S.sayfalar.push(y); log("Oluşturdu","sayfalar",y.ad); yenile(); }]]],["Kayıt",[["Denetim izinde gör","clipboard-list",()=>{ DIF.q=p.ad; git("denetim"); }]]]]); }
  };
  m.onchange=e=>{ const id=e.target.dataset.ssec; if(!id) return; e.target.checked?SYF.sec.add(id):SYF.sec.delete(id); yenile(); };
};
function sayfaForm(p){
  const ed=duzenleyebilir("sayfalar"), yeni=!p; p=p||{id:"",ad:"",grup:"Kurumsal",tur:"metin",adres:"",aktif:false,footer:false,icerik:"",guncel:nowIso(),goruntulenme:0};
  const sss=p.tur==="sss";
  const soruHtml=()=>S.sss.kategoriler.map(k=>`<div class="fsec">${esc(k)} (${S.sss.sorular.filter(q=>q.kat===k).length})</div>${k==="Destek Hattı"?`<p class="fhint">Telefon ${esc(S.ayarlar.tel)} · WhatsApp ${esc(S.ayarlar.whatsapp)} · ${esc(S.ayarlar.eposta)}</p>`:S.sss.sorular.filter(q=>q.kat===k).map(q=>`<div class="slayt-k" style="grid-template-columns:1fr auto"><div><b>${esc(q.soru)}</b><br><small class="mut">${q.cevap?esc(q.cevap.slice(0,140)):'<span style="color:var(--warn)">Cevap boş</span>'}</small></div><div class="row-acts">${iaBtn("pen","Düzenle",`data-qduz="${q.id}"`)}${iaBtn("trash","Sil",`data-qsil="${q.id}"`,"danger")}</div></div>`).join("")}`).join("");
  cekmece({baslik:yeni?"Yeni Sayfa":esc(p.ad),alt:p.adres?"azemtoptan.com/"+esc(p.adres):"Kurumsal sayfa",genis:true,p0:true,
    govde:`<form id="pgF" novalidate>${sekmeHtml("pg",[["icerik","İçerik","file-lines"],...(sss?[["sorular",`Sorular (${S.sss.sorular.length})`,"circle-question"]]:[]),["yayin","Yayın","eye"]],"icerik")}<div style="padding:20px 22px">
     ${pane("pg","icerik","icerik",`<div class="fgrid">${frow("Sayfa adı",inp("ad",p.ad,{z:true}),{z:true})}${frow("Slug",inp("id",p.id,{z:true,ro:!yeni}),{z:true,ipucu:yeni?"kurumsal.html?s=<slug>":"Yayındaki sayfanın adresi değişmez"})}</div>
      ${p.id==="hakkimizda"?`<div class="fsec">Sayı kutuları</div>${p.istatistik.map((s,i)=>`<div class="fgrid">${frow("Değer "+(i+1),inp("sd"+i,s.deger))}${frow("Etiket",inp("se"+i,s.etiket))}</div>`).join("")}`:""}
      ${p.tur==="iletisim"?kbBant("bilgi",`İletişim bloğu Site Ayarları › İletişim'den gelir: ${esc(S.ayarlar.eposta)} · ${esc(S.ayarlar.tel)} · WhatsApp ${esc(S.ayarlar.whatsapp)} · Mağaza ${esc(S.ayarlar.magazaAdres)} · Depo ${esc(S.ayarlar.depoAdres)}`)+frow("Form onay metni (KVKK)",txt("onayMetni",p.onayMetni,2)):""}
      ${frow(p.tur==="metin"?"İçerik":"Giriş metni",txt("icerik",p.icerik,p.tur==="metin"?14:3),{ipucu:"Başlıklar ayrı satırda; paragraflar boş satırla ayrılır"})}`)}
     ${sss?pane("pg","sorular","icerik",`<div style="display:flex;justify-content:flex-end;margin-bottom:8px"><button type="button" class="btn btn-ghost btn-sm" data-qekle>${ico("plus")} Soru ekle</button></div><div id="qL">${soruHtml()}</div>`):""}
     ${pane("pg","yayin","icerik",`${tglRow("aktif",p.aktif,"Yayında")}${tglRow("footer",p.footer,"Footer'da bağlantı göster","Kurumsal ve yardım sütunu")}<dl class="kv" style="margin-top:12px"><dt>Görüntülenme · 30 gün</dt><dd>${sayi(p.goruntulenme||0)}</dd><dt>Son güncelleme</dt><dd>${tarih(p.guncel)} · ${esc(p.guncelleyen||"—")}</dd></dl>`)}
    </div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>${ed?"Vazgeç":"Kapat"}</button>${ed?`<button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`:""}`,
    acilis:c=>{ const f=$("#pgF",c); if(!ed) f.querySelectorAll("input,textarea").forEach(x=>x.disabled=true); f.ad.addEventListener("input",()=>{ if(yeni) f.id.value=slug(f.ad.value); });
      const qCiz=()=>{ const l=$("#qL"); if(l) l.innerHTML=soruHtml(); };
      const soruForm=q=>{ const y=!q; q=q||{id:uid("q"),kat:S.sss.kategoriler[0],soru:"",cevap:""};
        onayla({baslik:y?"Yeni soru":"Soruyu düzenle",metin:"S.S.S.",ok:"Kaydet",tehlike:false,ikon:"circle-question",govde:`${frow("Kategori",sel("kat",S.sss.kategoriler.filter(k=>k!=="Destek Hattı"),q.kat))}${frow("Soru",inp("soru",q.soru))}${frow("Cevap",txt("cevap",q.cevap,4))}`}).then(md=>{ if(!md) return; const v=formVeri(md); if(!v.soru) return toast("Soru zorunlu","circle-exclamation"); Object.assign(q,v); if(y) S.sss.sorular.push(q); log("Güncelledi","sayfalar","S.S.S. · "+q.soru); qCiz(); }); };
      c.addEventListener("click",e=>{ const t=e.target;
        if(t.closest("[data-qekle]")) soruForm(null);
        const qd=t.closest("[data-qduz]"); if(qd) soruForm(S.sss.sorular.find(q=>q.id===qd.dataset.qduz));
        const qs=t.closest("[data-qsil]"); if(qs){ S.sss.sorular=S.sss.sorular.filter(q=>q.id!==qs.dataset.qsil); qCiz(); }
        if(t.closest("[data-kaydet]")){ if(!zorunluKontrol(f)) return; const v=formVeri(f); const sl=slug(v.id);
          if(yeni&&[...S.sayfalar,...S.sayfaCop].some(x=>x.id===sl)) return toast("Bu slug kullanılıyor","circle-exclamation");
          Object.assign(p,{ad:v.ad,icerik:v.icerik,aktif:v.aktif,footer:v.footer,guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL]}); if(v.onayMetni!==undefined) p.onayMetni=v.onayMetni;
          if(p.id==="hakkimizda") p.istatistik=p.istatistik.map((s,i)=>({deger:v["sd"+i],etiket:v["se"+i]}));
          if(yeni){ p.id=sl; p.adres="kurumsal.html?s="+sl; S.sayfalar.push(p); }
          log(yeni?"Oluşturdu":"Güncelledi","sayfalar",p.ad); cekKapat(); toast("Sayfa kaydedildi"); yenile(); }
      }); }});
}

/* =========================================================
   SİSTEM RAPORU (cekirdek/raporlar) · satış raporları
   ========================================================= */
const SRF={sekme:"satis",donem:"30",kars:"onceki"};
function donemSip(gun,kaydir=0){ return S.siparisler.filter(s=>{ const g=(BUGUN-new Date(s.tarih))/864e5; return s.durum!=="İptal"&&g>=kaydir&&g<kaydir+gun; }); }
const degisim=(a,b)=>!b?"":((a-b)/b*100>=0?"+%":"−%")+Math.abs(Math.round((a-b)/b*100))+" önceki dönem";
P["raporlar"] = m => {
  const gun=SRF.donem==="1"?1:(SRF.donem==="ay"?BUGUN.getDate():+SRF.donem);
  const sip=donemSip(gun), sipO=SRF.kars==="onceki"?donemSip(gun,gun):[];
  const t=sip.map(sipToplam), ciro=t.reduce((a,x)=>a+x.genel,0), ciroO=sipO.reduce((a,s)=>a+sipToplam(s).genel,0);
  const kpiRow=(...k)=>`<div class="kpi-grid">${k.join("")}</div>`;
  const tbl=(bas,satirlar,sayiSut=[],gizle=[])=>`<div class="ptable-wrap"><table class="ptable kartla dar-ok"><thead><tr>${bas.map((b,i)=>`<th class="${sayiSut.includes(i)?"say":""} ${gizle.includes(i)?"c-gizle":""}">${b}</th>`).join("")}</tr></thead><tbody>${satirlar.map(r=>`<tr>${r.map((c,i)=>`<td class="${i===0?"t-ana":(sayiSut.includes(i)?"say":"")} ${gizle.includes(i)?"c-gizle":""}" data-l="${bas[i]}">${i===0?`<b>${c}</b>`:c}</td>`).join("")}</tr>`).join("")}</tbody></table>${satirlar.length?"":bosHtml("Bu dönemde veri yok","chart-pie")}</div>`;
  const bar=(l,renk="")=>{ const mx=Math.max(...l.map(x=>x[1]),1); return `<div class="dagilim">${l.map(([a,v,et])=>`<div class="dg-satir"><span title="${esc(a)}">${esc(a)}</span><div class="dg-bar"><i style="width:${(v/mx*100).toFixed(1)}%;${renk}"></i></div><b>${et||tlK(v)}</b></div>`).join("")}</div>`; };
  let govde="", csv=null;
  const kalemler=sip.flatMap(s=>s.kalemler.map(k=>({...k,s})));
  if(SRF.sekme==="satis"){ const gunluk=Array.from({length:Math.min(gun,30)},(_,i)=>{ const g=Math.min(gun,30)-1-i; return sip.filter(s=>Math.floor((BUGUN-new Date(s.tarih))/864e5)===g).reduce((a,s)=>a+sipToplam(s).genel,0); });
    govde=kpiRow(kpi("turkish-lira-sign",tlK(ciro),"Ciro (KDV dahil)",degisim(ciro,ciroO),"info"),kpi("receipt",sip.length,"Sipariş",degisim(sip.length,sipO.length)),kpi("basket-shopping",tl(sip.length?ciro/sip.length:0),"Ortalama sipariş","","ok"),kpi("ban",S.siparisler.filter(s=>s.durum==="İptal"&&(BUGUN-new Date(s.tarih))/864e5<gun).length,"İptal","","warm"))+
      `<section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("chart-line")} Günlük Ciro</span><span class="mut" style="font-size:12px">toplam ${tlK(ciro)}</span></div><div class="pc-body">${gunluk.length>1?grafikCiz(gunluk,gunluk.map(()=>0),gunluk.map((_,i)=>{const d=new Date(BUGUN);d.setDate(d.getDate()-(gunluk.length-1-i));return d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit"});})):bosHtml("Günlük görünüm için en az 2 gün seçin","chart-line")}</div></section>`;
    const r=sip.slice(0,15).map(s=>[s.no,tarih(s.tarih),esc(cariAd(cariBul(s.cariId))),esc(s.durum),tl(sipToplam(s).genel)]);
    govde+=`<section class="pnl-card kb-ust-bosluk"><div class="pc-head"><span class="pc-title">${ico("receipt")} Son Siparişler</span><span class="mut" style="font-size:12px">ilk 15 · tamamı dışa aktarımda</span></div>${tbl(["Sipariş","Tarih","Üye","Durum","Toplam"],r,[4])}</section>`;
    csv=["siparis-raporu",["No","Tarih","Üye","Durum","Teslimat","Ödeme","Ara toplam","Kupon","Kargo","Toplam","İçindeki KDV"],sip.map(s=>{const x=sipToplam(s);return [s.no,tarih(s.tarih),cariAd(cariBul(s.cariId)),s.durum,s.teslimat,s.odeme,x.ara,x.isk,x.kargo,x.genel,x.kdv];})]; }
  if(SRF.sekme==="kategori"){ const kc={}; kalemler.forEach(k=>{ const u=urunBul(k.urunId); const a=u&&u.kat[0]&&katBul(u.kat[0])?katBul(u.kat[0]).k.ad:"Diğer"; kc[a]=kc[a]||{c:0,n:0,a:0}; kc[a].c+=k.adet*k.fiyat; kc[a].n+=k.adet; kc[a].a++; }); const L=Object.entries(kc).sort((a,b)=>b[1].c-a[1].c); const top_=L.reduce((a,x)=>a+x[1].c,0)||1;
    govde=kpiRow(kpi("sitemap",L[0]?esc(L[0][0]):"—","En çok satan kategori",L[0]?`pay %${(L[0][1].c/top_*100).toFixed(1)}`:"","info"),kpi("layer-group",S.kats.length,"Ana kategori",`${katHepsi().length} kırılım`),kpi("boxes-stacked",sayi(kalemler.reduce((a,k)=>a+k.adet,0)),"Satılan birim (koli/paket/adet)",""),kpi("tags",tl(L.length?top_/L.length:0),"Kategori başına ciro","","ok"))+
      `<div class="dash-2"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("table")} Kategori Dökümü</span></div>${tbl(["Kategori","Kalem","Birim","Ciro","Pay"],L.map(([a,x])=>[esc(a),x.a,sayi(x.n),tl(x.c),"%"+(x.c/top_*100).toFixed(1)]),[1,2,3,4],[1])}</section>
      <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("chart-bar")} Kategoriye Göre Ciro</span></div><div class="pc-body">${bar(L.map(([a,x])=>[a,x.c]))}</div></section></div>`;
    csv=["kategori-raporu",["Kategori","Kalem","Birim","Ciro"],L.map(([a,x])=>[a,x.a,x.n,r2(x.c)])]; }
  if(SRF.sekme==="urun"){ const uc={}; kalemler.forEach(k=>{ uc[k.urunId]=uc[k.urunId]||{c:0,n:0,s:new Set()}; uc[k.urunId].c+=k.adet*k.fiyat; uc[k.urunId].n+=k.adet; uc[k.urunId].s.add(k.s.no); }); const L=Object.entries(uc).sort((a,b)=>b[1].c-a[1].c);
    const marka={}; L.forEach(([id,x])=>{ const u=urunBul(id); const mk=u?u.marka:"?"; marka[mk]=(marka[mk]||0)+x.c; });
    govde=kpiRow(kpi("box",L.length,"Satılan farklı ürün",`${S.urunler.filter(satilabilir).length} satılabilir ürün içinde`,"info"),kpi("fire",L[0]?tlK(L[0][1].c):"—","En çok ciro yapan ürün",L[0]?esc((urunBul(L[0][0])||{ad:"?"}).ad):""),kpi("copyright",Object.keys(marka).length,"Satılan marka",""),kpi("ban",S.urunler.filter(u=>u.aktif&&!satilabilir(u)).length,"Fiyatsız ürün","sitede satılamaz","warm","urunler?Fiyatsız"))+
      `<div class="dash-2"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("ranking-star")} En Çok Satan Ürünler</span><span class="mut" style="font-size:12px">ilk 12</span></div>${tbl(["Ürün","Sipariş","Birim","Ciro"],L.slice(0,12).map(([id,x])=>[esc((urunBul(id)||{ad:id}).ad),x.s.size,sayi(x.n),tl(x.c)]),[1,2,3])}</section>
      <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("copyright")} Marka Bazlı Ciro</span></div><div class="pc-body">${bar(Object.entries(marka).sort((a,b)=>b[1]-a[1]).slice(0,10),"background:var(--marka)")}</div></section></div>`;
    csv=["urun-raporu",["Ürün","Barkod","Marka","Sipariş","Birim","Ciro"],L.map(([id,x])=>{const u=urunBul(id)||{};return [u.ad,u.kod,u.marka,x.s.size,x.n,r2(x.c)];})]; }
  if(SRF.sekme==="uye"){ const cc={}; sip.forEach(s=>{ cc[s.cariId]=cc[s.cariId]||{c:0,n:0}; cc[s.cariId].c+=sipToplam(s).genel; cc[s.cariId].n++; }); const L=Object.entries(cc).sort((a,b)=>b[1].c-a[1].c);
    const yeni=S.cariler.filter(c=>(BUGUN-new Date(c.kayit))/864e5<gun).length, tic=L.filter(([id])=>cariBul(id).tip==="Ticari").reduce((a,x)=>a+x[1].c,0);
    govde=kpiRow(kpi("users",L.length,"Sipariş veren üye","","info"),kpi("user-plus",yeni,"Yeni üye","Kayıt Ol"),kpi("building",ciro?"%"+Math.round(tic/ciro*100):"—","Ticari üyelik ciro payı",""),kpi("scale-unbalanced",tl(-S.cariler.filter(c=>c.bakiye<0).reduce((a,c)=>a+c.bakiye,0)),"Toplam alacak","cari","warm"))+
      `<section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("ranking-star")} Üye Dökümü</span></div>${tbl(["Üye","Üyelik","Sipariş","Ciro","Ortalama"],L.slice(0,15).map(([id,x])=>{const c=cariBul(id);return [esc(cariAd(c)),esc(c.tip+(c.segment!=="Standart"?" · "+c.segment:"")),x.n,tl(x.c),tl(x.c/x.n)];}),[2,3,4])}</section>`;
    csv=["uye-raporu",["Üye","Tip","Segment","Sipariş","Ciro"],L.map(([id,x])=>{const c=cariBul(id);return [cariAd(c),c.tip,c.segment,x.n,r2(x.c)];})]; }
  if(SRF.sekme==="kupon"){ const kc={}; sip.filter(s=>s.kupon).forEach(s=>{ kc[s.kupon.kod]=kc[s.kupon.kod]||{n:0,i:0,c:0}; kc[s.kupon.kod].n++; kc[s.kupon.kod].i+=sipToplam(s).isk; kc[s.kupon.kod].c+=sipToplam(s).genel; }); const L=Object.entries(kc);
    govde=kpiRow(kpi("ticket",L.reduce((a,x)=>a+x[1].n,0),"Kuponlu sipariş",sip.length?"%"+Math.round(L.reduce((a,x)=>a+x[1].n,0)/sip.length*100)+" sipariş":"","info"),kpi("percent",tl(L.reduce((a,x)=>a+x[1].i,0)),"Verilen indirim",""),kpi("turkish-lira-sign",tl(L.reduce((a,x)=>a+x[1].c,0)),"Kuponlu ciro","","ok"),kpi("list",S.kuponlar.filter(k=>k.aktif).length,"Aktif kupon","","","kampanyalar"))+
      `<section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("ticket")} Kupon Dökümü</span></div>${tbl(["Kupon","Sipariş","İndirim","Ciro"],L.map(([k,x])=>[`<span class="mono">${esc(k)}</span>`,x.n,tl(x.i),tl(x.c)]),[1,2,3])}</section>`;
    csv=["kupon-raporu",["Kupon","Sipariş","İndirim","Ciro"],L.map(([k,x])=>[k,x.n,r2(x.i),r2(x.c)])]; }
  if(SRF.sekme==="teslimat"){ const say=(k,v)=>sip.filter(s=>s[k]===v).length; const kdv={}; sip.forEach(s=>{ const x=sipToplam(s), o=x.ara?(x.ara-x.isk)/x.ara:0; s.kalemler.forEach(k=>{ const b=k.adet*k.fiyat*o; kdv[k.kdv]=kdv[k.kdv]||[0,0]; kdv[k.kdv][1]+=b*k.kdv/(100+k.kdv); kdv[k.kdv][0]+=b-b*k.kdv/(100+k.kdv); }); });
    govde=kpiRow(kpi("truck",say("teslimat","Standart kargo"),"Kargo ile teslimat","","info"),kpi("store",say("teslimat","Mağazadan teslim al"),"Mağazadan teslim",""),kpi("truck-fast",tl(t.reduce((a,x)=>a+x.kargo,0)),"Tahsil edilen kargo",`${t.filter(x=>x.kargo===0).length} sipariş ücretsiz`,"ok"),kpi("file-invoice",tl(t.reduce((a,x)=>a+x.kdv,0)),"İçindeki KDV",""))+
      `<div class="dash-2"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("file-invoice")} KDV Özeti</span></div>${tbl(["Oran","Matrah","KDV","KDV dahil"],Object.entries(kdv).map(([o,[a,b]])=>["%"+o,tl(a),tl(b),tl(a+b)]),[1,2,3])}</section>
      <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("credit-card")} Ödeme Yöntemi</span></div><div class="pc-body">${bar(ODEMELER.map(o=>[o,say("odeme",o),say("odeme",o)+" sipariş"]),"background:var(--marka)")}</div></section></div>`;
    csv=["kdv-raporu",["Oran","Matrah","KDV","KDV dahil"],Object.entries(kdv).map(([o,[a,b]])=>["%"+o,r2(a),r2(b),r2(a+b)])]; }
  if(SRF.sekme==="bayi"){ const r=bayiRapor(sip,kpiRow,tbl,bar); govde=r.govde; csv=r.csv; }
  m.innerHTML = pageHead("Sistem Raporu",`Veriler saatlik güncellenir · son güncelleme ${tarih(gunOnce(0,15,0))} · tutarlar KDV dahil`,
    `<button class="btn btn-ghost btn-sm" data-disalar>${ico("folder-open")} Dışa Aktarımlar</button><button class="btn btn-acc btn-sm" data-disa>${ico("file-export")} Dışa Aktar</button>`)+
  `<section class="pnl-card" style="margin-bottom:16px">${sekmeHtml("sr",[["satis","Satış","receipt"],["kategori","Kategori","sitemap"],["urun","Ürün","boxes-stacked"],["uye","Üye","users"],["kupon","Kupon","ticket"],["teslimat","Teslimat, Ödeme ve KDV","truck"],["bayi","Bayi Platformu","store"]],SRF.sekme)}
   <div class="filter-bar" style="border-bottom:0;justify-content:flex-end">${secim("srDon","Tarih",[["1","Bugün"],["7","Son 7 Gün"],["30","Son 30 Gün"],["ay","Bu Ay"]],SRF.donem)}${secim("srKar","Karşılaştır",[["onceki","Önceki Dönem"],["yok","Karşılaştırma Yok"]],SRF.kars)}</div></section>`+govde;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="sr"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{SRF.sekme=b.dataset.ad;yenile();}));
  $("#srDon").addEventListener("change",e=>{SRF.donem=e.target.value;yenile();}); $("#srKar").addEventListener("change",e=>{SRF.kars=e.target.value;yenile();});
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-disa]")&&csv){ csvIndir(csv[0],csv[1],csv[2]); S.disaAktarimlar.unshift({ad:csv[0]+"-"+new Date().toISOString().slice(0,10)+".csv",kisi:AKTIF_KUL[AKTIF_ROL],t:nowIso(),satir:csv[2].length}); return; }
    if(t.closest("[data-disalar]")) return cekmece({baslik:"Dışa Aktarımlar",alt:"Son 30 gün · dosyalar 7 gün saklanır",govde:`<table class="kalem-tbl"><thead><tr><th>Dosya</th><th>Kişi</th><th>Tarih</th><th class="num">Satır</th></tr></thead><tbody>${S.disaAktarimlar.map(d=>`<tr><td class="mono">${esc(d.ad)}</td><td>${esc(d.kisi)}</td><td>${tarih(d.t)}</td><td class="num">${sayi(d.satir)}</td></tr>`).join("")}</tbody></table>`});
  };
};

/* =========================================================
   SİTE İSTATİSTİKLERİ (cekirdek/raporlar/site) · GA4 örnek veri
   ========================================================= */
const GAF={sekme:"genel",donem:"7",kars:"onceki"};
P["site-istatistikleri"] = m => {
  const g=S.ga, gun=GAF.donem==="1"?1:+GAF.donem, d=g.gunluk.slice(-Math.max(gun,2)), top_=d.reduce((a,b)=>a+b,0);
  const kul=Math.round(top_*0.26), ots=Math.round(top_*0.43);
  const ga=S.entegrasyonlar.find(x=>x.ad.startsWith("Analytics"));
  const yuzde=(l,et)=>`<div class="dagilim">${l.map(([a,v])=>`<div class="dg-satir"><span>${esc(a)}</span><div class="dg-bar"><i style="width:${v}%"></i></div><b>%${String(v).replace(".",",")}</b></div>`).join("")}</div>`;
  const etk=d.map((_,i)=>{const x=new Date(BUGUN);x.setDate(x.getDate()-(d.length-1-i));return x.toLocaleDateString("tr-TR",{day:"2-digit",month:"short"});});
  let govde="";
  if(GAF.sekme==="genel") govde=`<div class="kpi-grid k5">${kpi("users",sayi(kul),"Kullanıcı","+%18 · %54'ü yeni","info")}${kpi("right-to-bracket",sayi(ots),"Oturum","+%14 önceki dönem","")}${kpi("eye",sayi(top_),"Sayfa Görüntüleme","+%21 · oturumda 2,3","ok")}${kpi("stopwatch","3 dk 12 sn","Ortalama Oturum Süresi","−9 sn önceki dönem","wait")}${kpi("person-walking-arrow-right","%38,4","Hemen Çıkma","1,6 puan iyileşti","")}</div>
    <div class="dash-2"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("chart-line")} Günlük Sayfa Görüntüleme</span><span class="mut" style="font-size:12px">bu dönem ${sayi(top_)}</span></div><div class="pc-body">${grafikCiz(d,d.map(v=>Math.round(v*.82)),etk)}</div></section>
    <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("signal")} Şu An Sitede</span><span class="mut" style="font-size:12px">son 30 dakika</span></div><div class="pc-body"><div class="kpi-card" style="border:0;box-shadow:none;padding:0"><span class="kpi-ico" style="${ICO_STIL.info}">${ico("signal")}</span><div class="kpi-txt"><div class="kpi-num">74</div><div class="kpi-lbl">Ziyaretçi</div><div class="kpi-delta up">+%12 son 1 saat</div></div></div><div class="mini-bar" style="margin-top:16px">${Array.from({length:30},(_,i)=>`<i style="height:${30+Math.round(Math.abs(Math.sin(i*.7))*55)+i}%"></i>`).join("")}</div>
      <div class="fsec" style="margin-top:16px">Şu an en çok bakılan</div>${g.sayfalar.slice(0,4).map(([a,,v],i)=>`<div class="ozet-satir"><span>${esc(a)}</span><b>${[21,9,7,5][i]}</b></div>`).join("")}</div></section></div>`;
  if(GAF.sekme==="kaynak") govde=`<div class="dash-2"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("diagram-project")} Kanal Dökümü</span><span class="mut" style="font-size:12px">${g.kanallar.length} kanal · ${sayi(ots)} oturum</span></div><div class="ptable-wrap"><table class="ptable kartla dar-ok"><thead><tr><th>Kanal</th><th class="say">Oturum</th><th class="say c-gizle">Kullanıcı</th><th class="say c-gizle">Ort. süre</th><th class="say">Hemen çıkma</th><th class="say">Sipariş</th></tr></thead><tbody>${g.kanallar.map(([a,p],i)=>`<tr><td class="t-ana"><b>${esc(a)}</b></td><td class="say" data-l="Oturum">${sayi(Math.round(ots*p/100))}</td><td class="say c-gizle" data-l="Kullanıcı">${sayi(Math.round(kul*p/100))}</td><td class="say c-gizle" data-l="Ort. süre">${["3 dk 40 sn","2 dk 55 sn","1 dk 48 sn","2 dk 20 sn","4 dk 05 sn","2 dk 31 sn"][i]}</td><td class="say" data-l="Hemen çıkma">%${[34,29,52,41,22,39][i]}</td><td class="say" data-l="Sipariş">${Math.round(S.siparisler.length*p/100)}</td></tr>`).join("")}</tbody></table></div></section>
    <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("chart-pie")} Kanal Payı</span><span class="mut" style="font-size:12px">oturum</span></div><div class="pc-body">${yuzde(g.kanallar)}</div></section></div>`;
  if(GAF.sekme==="sayfa") govde=`<section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("file-lines")} En Çok Bakılan Sayfalar</span><span class="mut" style="font-size:12px">ilk 8 · sayfa görüntüleme</span></div><div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Sayfa</th><th class="say">Görüntüleme</th><th class="say">Pay</th><th class="say">Ort. süre</th><th class="say">Giriş sayfası</th></tr></thead><tbody>${g.sayfalar.map(([a,u,p],i)=>`<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(a)}</div><span class="rcp-by mono">${esc(u)}</span></div></td><td class="say" data-l="Görüntüleme">${sayi(Math.round(top_*p/100))}</td><td class="say" data-l="Pay">%${String(p).replace(".",",")}</td><td class="say" data-l="Ort. süre">${["1 dk 10 sn","1 dk 52 sn","1 dk 20 sn","2 dk 41 sn","1 dk 05 sn","2 dk 02 sn","0 dk 48 sn","1 dk 30 sn"][i]}</td><td class="say" data-l="Giriş">%${[48,22,15,4,18,31,9,6][i]}</td></tr>`).join("")}</tbody></table></div></section>`;
  if(GAF.sekme==="kitle") govde=`<div class="dash-eq"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("location-dot")} İl</span><span class="mut" style="font-size:12px">kullanıcı payı</span></div><div class="pc-body">${yuzde(g.iller)}</div></section>
    <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("users")} Yeni ve geri dönen</span></div><div class="pc-body">${yuzde([["Yeni kullanıcı",54],["Geri dönen",46]])}<div class="fsec" style="margin-top:16px">Üye durumu</div>${yuzde([["Giriş yapmış üye",31],["Misafir",69]])}</div></section></div>`;
  if(GAF.sekme==="cihaz") govde=`<div class="dash-eq"><section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("mobile-screen")} Cihaz Türü</span><span class="mut" style="font-size:12px">oturum payı</span></div><div class="pc-body">${yuzde(g.cihaz)}</div></section>
    <section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("window-maximize")} Tarayıcı</span><span class="mut" style="font-size:12px">${sayi(ots)} oturum</span></div><div class="ptable-wrap"><table class="ptable kartla dar-ok"><thead><tr><th>Tarayıcı</th><th class="say">Oturum</th><th class="say">Pay</th></tr></thead><tbody>${g.tarayici.map(([a,p])=>`<tr><td class="t-ana"><b>${esc(a)}</b></td><td class="say" data-l="Oturum">${sayi(Math.round(ots*p/100))}</td><td class="say" data-l="Pay">%${String(p).replace(".",",")}</td></tr>`).join("")}</tbody></table></div></section></div>`;
  if(GAF.sekme==="arama") govde=kbBant("bilgi","Site içi arama terimleri (kategori.html?q=). <b>Sonuç yok</b> dönen terimler katalogda eksik ürün ya da eş anlamlı ihtiyacını gösterir.")+`<section class="pnl-card"><div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Terim</th><th class="say">Arama</th><th>Sonuç</th><th class="acts">İşlemler</th></tr></thead><tbody>${g.aramalar.map(([a,n,yok])=>`<tr><td class="t-ana"><b>${esc(a)}</b></td><td class="say" data-l="Arama">${sayi(n)}</td><td data-l="Sonuç">${yok?pstat("Sonuç yok","warm"):pstat(S.urunler.filter(u=>u.ad.toLocaleLowerCase("tr").includes(a.split(" ")[0])).length+" ürün","ok")}</td><td class="acts"><span class="row-acts">${iaBtn("magnifying-glass","Ürünlerde ara",`data-ara="${esc(a)}"`)}</span></td></tr>`).join("")}</tbody></table></div></section>`;
  if(GAF.sekme==="huni") govde=`<section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("filter")} Satın Alma Hunisi</span><span class="mut" style="font-size:12px">oturum payı</span></div><div class="pc-body">${yuzde(g.sepetAdimlari)}<p class="fhint" style="margin-top:12px">Sepete ekleyip ödemeye geçmeyen ziyaretçiler Siparişler › Açık sepetler'de görünür (${S.sepetler.length} açık sepet).</p></div></section>`;
  m.innerHTML = pageHead("Site İstatistikleri",`Ziyaretçi ve trafik · Google Analytics 4 · son eşitleme ${tarih(ga&&ga.son||nowIso())} · son 48 saat kesinleşmez`,
    `<button class="btn btn-ghost btn-sm" data-git="entegrasyonlar">${ico("plug")} Analytics bağlantısı</button><button class="btn btn-acc btn-sm" data-gadisa>${ico("file-export")} Dışa Aktar</button>`)+
  `<section class="pnl-card" style="margin-bottom:16px">${sekmeHtml("ga",[["genel","Genel Bakış","gauge"],["kaynak","Kaynaklar","diagram-project"],["sayfa","Sayfalar","file-lines"],["kitle","Kitle","users"],["cihaz","Cihaz","mobile-screen"],["arama","Site İçi Arama","magnifying-glass"],["huni","Satın Alma Hunisi","filter"]],GAF.sekme)}
   <div class="filter-bar" style="border-bottom:0;justify-content:flex-end">${secim("gaDon","Tarih",[["1","Bugün"],["7","Son 7 Gün"],["30","Son 30 Gün"]],GAF.donem)}${secim("gaKar","Karşılaştır",[["onceki","Önceki Dönem"],["yok","Karşılaştırma Yok"]],GAF.kars)}${secim("gaAkis","Akış",[["web","Web (azemtoptan.com)"]],"web")}</div></section>`+govde;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="ga"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{GAF.sekme=b.dataset.ad;yenile();}));
  $("#gaDon").addEventListener("change",e=>{GAF.donem=e.target.value;yenile();}); $("#gaKar").addEventListener("change",e=>{GAF.kars=e.target.value;yenile();});
  m.onclick=e=>{ const t=e.target; const a=t.closest("[data-ara]"); if(a){ UF.q=a.dataset.ara; UF.sayfa=1; return git("urunler"); }
    if(t.closest("[data-gadisa]")){ csvIndir("site-istatistikleri",["Gün","Sayfa görüntüleme"],d.map((v,i)=>[etk[i],v])); S.disaAktarimlar.unshift({ad:"site-istatistikleri.csv",kisi:AKTIF_KUL[AKTIF_ROL],t:nowIso(),satir:d.length}); } };
};

/* =========================================================
   DENETİM İZİ (cekirdek/denetim-izi)
   ========================================================= */
const DIF={kat:"Tümü",q:"",donem:"",kisi:"",islem:"",modul:"",filtre:false,sayfa:1};
const DEN_KAT={"Katalog ve Fiyat":["kategoriler","urunler","markalar","stok","medya"],"Sipariş ve Sevkiyat":["siparisler","teklifler","sevkiyat"],"Üye ve İletişim":["cariler","gelen-kutusu","bulten"],"Vitrin ve Kampanya":["vitrin","kampanyalar"],"Kullanıcı ve Yetki":["kullanicilar","roller"],"Ayar ve Sistem":["ayarlar","entegrasyonlar","sayfalar","yasal-metinler","raporlar","sistem-sagligi"],"Oturum ve Erişim":["guvenlik"]};
const islemRenk = i => /sil|iptal|redd|yasak|çöp|engel|kapat|askı/i.test(i)?"warm":(/oluştur|ekle|onay|yayın|davet|geri al|açtı|aktif/i.test(i)?"ok":(/güncel|değiş|düzelt|taşı|zamanla|test/i.test(i)?"info":"brand"));
P["denetim"] = m => {
  const q=DIF.q.toLocaleLowerCase("tr"), A=S.audit;
  const sinir=DIF.donem?(DIF.donem==="1"?1:+DIF.donem):9999;
  const katOk=a=>DIF.kat==="Tümü"||(DEN_KAT[DIF.kat]||[]).includes(a.modul);
  const l=A.filter(a=>katOk(a)&&(BUGUN-new Date(a.t))/864e5<sinir&&(!DIF.kisi||a.kullanici===DIF.kisi)&&(!DIF.islem||a.islem===DIF.islem)&&(!DIF.modul||a.modul===DIF.modul)&&(!q||(a.islem+" "+a.detay+" "+a.kullanici+" "+a.ip+" "+a.req).toLocaleLowerCase("tr").includes(q)));
  const p=sayfala(l,DIF.sayfa,15); DIF.sayfa=p.sayfa;
  const say=k=>A.filter(a=>k==="Tümü"||(DEN_KAT[k]||[]).includes(a.modul)).length;
  const modAd=id=>(MODULLER.find(y=>y[0]===id)||[,id==="guvenlik"?"Güvenlik":id])[1];
  m.innerHTML = pageHead("Denetim İzi",`Panelde yapılan her değişiklik önceki ve sonraki haliyle · kayıtlar 2 yıl saklanır · son kayıt ${A[0]?tarih(A[0].t):"—"}`,
    `<button class="btn btn-ghost btn-sm" data-loglar>${ico("terminal")} Sistem Logları</button><button class="btn btn-acc btn-sm" data-dcsv>${ico("file-export")} Dışa Aktar</button>`)+
  kbBant("bilgi","<b>Denetim kayıtları silinemez ve değiştirilemez.</b> Yasal sorumluluk ve geri izleme için tutulur; bu yüzden satırlarda düzenle ve sil yok, Çöp sekmesi de yok. Bir değişikliği geri almak yeni bir kayıt oluşturur.")+
  `<section class="pnl-card"><div class="filter-bar">${chipHtml(["Tümü",...Object.keys(DEN_KAT)].map(k=>[k,k==="Tümü"?k:k.split(" ve ")[0].replace("Kullanıcı","Yetki").replace("Ayar","Sistem"),say(k)]),DIF.kat,"data-dk")}</div>
   <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="dQ" placeholder="Denetim izinde ara" value="${esc(DIF.q)}"></div><button class="chip ${DIF.filtre||DIF.kisi||DIF.islem||DIF.modul||DIF.donem?"is-on":""}" data-filtre>${ico("sliders")} Filtreler${DIF.kisi||DIF.islem||DIF.modul||DIF.donem?`<span class="ch-cnt">${[DIF.kisi,DIF.islem,DIF.modul,DIF.donem].filter(Boolean).length}</span>`:""}</button></div>
   ${DIF.filtre?`<div class="filter-bar fb-acik">${secim("dDon","Tarih",[["","Tümü"],["1","Bugün"],["7","Son 7 Gün"],["30","Son 30 Gün"]],DIF.donem)}${secim("dKisi","Kişi",[["","Bütün Kişiler"],...[...new Set(A.map(a=>a.kullanici))]],DIF.kisi)}${secim("dIslem","İşlem",[["","Bütün işlemler"],...[...new Set(A.map(a=>a.islem))].sort((a,b)=>a.localeCompare(b,"tr"))],DIF.islem)}${secim("dMod","Kayıt",[["","Bütün kayıt türleri"],...[...new Set(A.map(a=>a.modul))].map(x=>[x,modAd(x)])],DIF.modul)}<button class="pc-link" data-ftemizle>Temizle</button></div>`:""}
   <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Kayıt</th><th>İşlem</th><th>Zaman</th><th>IP</th><th>İstek kimliği</th><th class="acts">İşlemler</th></tr></thead><tbody>
   ${p.dilim.map(a=>{ const [bas,...kalan]=a.detay.split(" · ").filter(x=>x&&x!=="—"); return `<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(bas)}</div><span class="rcp-by">${ico(a.kullanici==="Sistem"?"robot":"user")} ${esc(modAd(a.modul))} · ${esc(a.kullanici)}${kalan.length?" · "+esc(kalan.join(" · ")):""}</span></div></td>
     <td data-l="İşlem">${pstat(a.islem,islemRenk(a.islem)+" dot")}</td><td class="nw" data-l="Zaman">${tarih(a.t)}</td><td data-l="IP"><span class="mono">${esc(a.kullanici==="Sistem"?"—":a.ip)}</span></td><td data-l="İstek kimliği"><span class="mono">${esc(a.req)}</span></td>
     <td class="acts"><span class="row-acts">${iaBtn("eye","Görüntüle",`data-dgor="${a.req}"`)}${iaBtn("ellipsis","Diğer işlemler",`data-ddiger="${a.req}" aria-haspopup="true"`)}</span></td></tr>`; }).join("")}
   </tbody></table>${p.top?"":`<div class="bos">${ico("clipboard-list")}<b>Bu süzgeçle kayıt yok</b></div>`}</div>${pagerHtml(p)}</section>`;
  const qi=$("#dQ"); qi.addEventListener("input",()=>{DIF.q=qi.value;DIF.sayfa=1;const c=qi.selectionStart;yenile();const n=$("#dQ");n.focus();n.setSelectionRange(c,c);});
  $("#dDon")?.addEventListener("change",e=>{DIF.donem=e.target.value;DIF.sayfa=1;yenile();});
  [["dKisi","kisi"],["dIslem","islem"],["dMod","modul"]].forEach(([id,k])=>$("#"+id)?.addEventListener("change",e=>{DIF[k]=e.target.value;DIF.sayfa=1;yenile();}));
  const bul=r=>A.find(a=>a.req===r);
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-dk]"); if(c){DIF.kat=c.dataset.dk;DIF.sayfa=1;return yenile();}
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){DIF.sayfa=+pg.dataset.sayfa;return yenile();}
    if(t.closest("[data-filtre]")){ DIF.filtre=!DIF.filtre; return yenile(); }
    if(t.closest("[data-ftemizle]")){ DIF.kisi=DIF.islem=DIF.modul=DIF.donem=""; return yenile(); }
    if(t.closest("[data-loglar]")) return sistemLoglari();
    if(t.closest("[data-dcsv]")) return csvIndir("denetim-izi",["Zaman","Kişi","IP","Kayıt türü","İşlem","Detay","Seviye","İstek kimliği"],l.map(a=>[tarih(a.t),a.kullanici,a.ip,modAd(a.modul),a.islem,a.detay,a.seviye,a.req]));
    const g=t.closest("[data-dgor]"); if(g) return denetimKayit(bul(g.dataset.dgor));
    const dg=t.closest("[data-ddiger]"); if(dg){ e.stopPropagation(); const a=bul(dg.dataset.ddiger);
      return digerAc(dg,[["Kayıt",[["İstek kimliğini kopyala","copy",()=>{ try{ navigator.clipboard.writeText(a.req); }catch(_){} toast("Kopyalandı: "+a.req,"copy"); }],["Bu isteğin loglarını gör","terminal",()=>sistemLoglari(a.req)],["Önceki Hale Döndür","rotate-left",()=>geriDondur(a),"",!a.onceki]]]]); }
  };
};
function geriDondur(a){
  onayla({baslik:"Önceki hale döndürülsün mü?",metin:`<b>${esc(a.detay)}</b><br>Bu işlem yeni bir denetim kaydı oluşturur; mevcut kayıt değişmez.`,ok:"Önceki Hale Döndür",tehlike:false,ikon:"rotate-left"}).then(ok=>{ if(!ok) return;
    const o=a.onceki||{};
    if(a.modul==="ayarlar"){ Object.keys(o).forEach(k=>{ if(k in S.ayarlar) S.ayarlar[k]=o[k]; }); }
    if(a.modul==="kullanicilar"&&o.rol){ const k=S.kullanicilar.find(x=>a.detay.startsWith(x.ad)); if(k) k.rol=o.rol; }
    if(a.modul==="entegrasyonlar"&&o.durum){ const x=S.entegrasyonlar.find(y=>a.detay.startsWith(y.ad)); if(x) x.durum=o.durum; }
    if(a.modul==="guvenlik") Object.assign(S.guvenlik,o);
    if(a.modul==="yasal-metinler"&&o.surum!==undefined){ const d=S.yasal.find(x=>a.detay.startsWith(x.ad)); if(d&&d.surumler.length>1){ d.surumler.shift(); d.surum=d.surumler[0].no; } }
    log("Geri aldı","denetim",`${a.detay} · ${a.req} geri alındı`,"uyari",a.sonraki,a.onceki); toast("Önceki hale döndürüldü · yeni kayıt oluştu","rotate-left"); yenile(); });
}
function denetimKayit(a){
  const kv=o=>o?Object.entries(o).map(([k,v])=>`<div class="ozet-satir"><span>${esc(k)}</span><b>${esc(String(v))}</b></div>`).join(""):'<p class="mut" style="margin:0">—</p>';
  cekmece({baslik:esc(a.islem),alt:`${tarih(a.t)} · ${esc(a.kullanici)}`,govde:`<dl class="kv"><dt>Kayıt</dt><dd>${esc(a.detay)}</dd><dt>Tür</dt><dd>${esc((MODULLER.find(y=>y[0]===a.modul)||[,a.modul])[1])}</dd><dt>Seviye</dt><dd>${pstat(a.seviye==="kritik"?"Kritik":(a.seviye==="uyari"?"Uyarı":"Bilgi"),a.seviye==="kritik"?"warm":(a.seviye==="uyari"?"wait":"info"))}</dd><dt>IP</dt><dd class="mono">${esc(a.ip)}</dd><dt>İstek kimliği</dt><dd class="mono">${esc(a.req)}</dd></dl>
    <div class="dash-eq" style="margin-top:18px"><div class="bilgi-kutu" style="margin:0"><b>Önceki</b>${kv(a.onceki)}</div><div class="bilgi-kutu" style="margin:0"><b>Sonraki</b>${kv(a.sonraki)}</div></div>`,
    alt_cubuk:`<span class="sol"><button class="btn btn-ghost btn-sm" data-log>${ico("terminal")} Bu isteğin logları</button></span><button class="btn btn-ghost btn-sm" data-kapat>Kapat</button>${a.onceki?`<button class="btn btn-acc btn-sm" data-geri>${ico("rotate-left")} Önceki Hale Döndür</button>`:""}`,
    acilis:c=>{ c.querySelector("[data-log]").addEventListener("click",()=>sistemLoglari(a.req)); c.querySelector("[data-geri]")?.addEventListener("click",()=>{ cekKapat(); geriDondur(a); }); }});
}
function sistemLoglari(req){
  const l=[...(req?[[tarih(nowIso()).split(" ").pop()+".00","bilgi","istek",req+" · 200 OK · 84 ms"]]:[]),...S.saglik.olaylar];
  cekmece({baslik:"Sistem Logları",alt:req?"İstek: "+req:"Son olaylar · seviye · kaynak · mesaj",genis:true,govde:l.map(([s,sv,k,msg])=>`<div class="olay"><span class="mono">${esc(s)}</span>${pstat(sv,sv==="hata"?"warm":(sv==="uyari"?"wait":"info"))}<span class="mono ol-kay">${esc(k)}</span><span>${esc(msg)}</span></div>`).join(""),
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Kapat</button><button class="btn btn-acc btn-sm" data-indir>${ico("download")} Günlüğü indir</button>`,
    acilis:c=>c.querySelector("[data-indir]").addEventListener("click",()=>csvIndir("sistem-log",["Saat","Seviye","Kaynak","Mesaj"],l))});
}

/* =========================================================
   SİSTEM SAĞLIĞI (cekirdek/sistem-sagligi)
   ========================================================= */
const SSF={sekme:"genel",d:"Tümü",q:"",grup:""};
P["sistem-sagligi"] = m => {
  const H=S.saglik, ed=duzenleyebilir("sistem-sagligi"), E=S.entegrasyonlar;
  const hata=H.gorevler.filter(g=>g.durum==="Hata").length+E.filter(x=>x.durum==="Hata").length, uyari=H.gorevler.filter(g=>g.durum==="Gecikmeli").length+H.kuyruklar.filter(k=>k[6]==="Yoğun").length;
  const q=SSF.q.toLocaleLowerCase("tr"); const gl=H.gorevler.filter(g=>(SSF.d==="Tümü"||g.durum===SSF.d)&&(!SSF.grup||g.grup===SSF.grup)&&(!q||g.ad.toLocaleLowerCase("tr").includes(q)));
  const kart=(i,b,v,alt,cls="")=>`<div class="kpi-card ${cls}"><span class="kpi-ico">${ico(i)}</span><div class="kpi-txt"><div class="kpi-lbl" style="margin:0 0 4px">${b}</div><div class="kpi-num" style="font-size:22px">${v}</div><div class="kpi-delta">${alt}</div></div></div>`;
  m.innerHTML = pageHead("Sistem Sağlığı",`${esc(S.ayarlar.web)} · son kontrol ${tarih(gunOnce(0,15,58))} · her dakika kendiliğinden yenilenir`,
    `<button class="btn btn-ghost btn-sm" data-loglar>${ico("terminal")} Sistem Logları</button><button class="btn btn-ghost btn-sm" data-bakimgit>${ico("screwdriver-wrench")} Bakım Modu</button>${ed?`<button class="btn btn-acc btn-sm" data-temizle>${ico("broom")} Önbellek ve Temizlik</button>`:""}`)+
  (hata||uyari?kbBant(hata?"tehlike":"uyari",`<b>${hata} hata, ${uyari} uyarı.</b> ${E.filter(x=>x.durum==="Hata").map(x=>`${esc(x.ad)} ${esc(x.sonHata)}; kargo takip numaraları son alınan veriyi gösteriyor ve kuyruk eşiğin üstünde.`).join(" ")}`,`<button class="btn btn-ghost btn-xs" data-git="entegrasyonlar">Entegrasyonlar</button>`):kbBant("tamam","Bütün sistemler çalışıyor."))+
  `<section class="pnl-card">${sekmeHtml("ss",[["genel","Genel Bakış","gauge"],["kuyruk",`Kuyruklar (${H.kuyruklar.filter(k=>k[6]!=="Normal").length})`,"layer-group"],["gorev",`Zamanlanmış Görevler (${H.gorevler.filter(g=>g.durum!=="Çalışıyor").length})`,"clock"]],SSF.sekme)}
   ${SSF.sekme==="genel"?`<div class="pc-body"><div class="kpi-grid">${kart("globe","Site",S.ayarlar.bakim?"Bakımda":"Yayında","SSL 68 gün · son bakım "+tarih(gunOnce(13,2,0),false),S.ayarlar.bakim?"wait":"ok")}${kart("broom","Son temizlik",tarih(H.temizlik.t).split(/\s/).pop(),esc(H.temizlik.tur)+" · "+esc(H.temizlik.k))}${kart("database","Veritabanı (MySQL 8.4)","9 ms","Bağlantı 22 / 300","ok")}${kart("bolt","Önbellek (Redis)","0,7 ms","Bellek %33 · isabet %97","ok")}${kart("layer-group","Kuyruk",H.kuyruklar.reduce((a,k)=>a+k[2],0)+" iş",H.kuyruklar.filter(k=>k[6]==="Yoğun").map(k=>k[0]).join(", ")||"normal",H.kuyruklar.some(k=>k[6]==="Yoğun")?"wait":"")}${kart("plug","Dış bağlantılar",`${E.filter(x=>x.durum==="Bağlı").length} / ${E.filter(x=>x.durum!=="Kapalı").length}`,E.filter(x=>x.durum==="Hata").map(x=>x.ad).join(", ")||"hepsi bağlı",E.some(x=>x.durum==="Hata")?"warm":"ok")}${kart("clock","Zamanlanmış görev",H.gorevler.length+" görev",`${H.gorevler.filter(g=>g.durum==="Hata").length} hata · ${H.gorevler.filter(g=>g.durum==="Gecikmeli").length} gecikmeli`,H.gorevler.some(g=>g.durum==="Hata")?"warm":"")}${kart("hard-drive","Disk","%41","82 / 200 GB · yedek 03.00 tamam","ok")}</div>
     <div class="pnl-card kb-ust-bosluk"><div class="pc-head"><span class="pc-title">${ico("list")} Son olaylar</span><button class="pc-link" data-loglar>Bütün loglar</button></div><div class="pc-body" style="padding-top:6px;padding-bottom:6px">${H.olaylar.map(([s,sv,k,msg])=>`<div class="olay"><span class="mono">${esc(s)}</span>${pstat(sv,sv==="hata"?"warm":(sv==="uyari"?"wait":"info"))}<span class="mono ol-kay">${esc(k)}</span><span>${esc(msg)}</span></div>`).join("")}</div></div></div>`
   :SSF.sekme==="kuyruk"?`<div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Kuyruk</th><th class="say">Bekleyen</th><th class="say">Saatlik işlenen</th><th class="say">Başarısız · 24 sa</th><th>En eski</th><th>Durum</th></tr></thead><tbody>${H.kuyruklar.map(k=>`<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(k[0])}</div><span class="rcp-by mono">${esc(k[1])}</span></div></td><td class="say" data-l="Bekleyen">${k[2]}</td><td class="say" data-l="Saatlik">${k[3]}</td><td class="say" data-l="Başarısız">${k[4]}</td><td data-l="En eski">${esc(k[5])}</td><td data-l="Durum">${dur(k[6])}</td></tr>`).join("")}</tbody></table></div>`
   :`<div class="filter-bar">${chipHtml(["Tümü","Hata","Gecikmeli","Çalışıyor","Duraklatıldı"].map(d=>[d,d,H.gorevler.filter(g=>d==="Tümü"||g.durum===d).length]),SSF.d,"data-sd")}</div><div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="gvQ" placeholder="Görevlerde Ara" value="${esc(SSF.q)}"></div>${secim("gvGrup","Grup",[["","Bütün Gruplar"],...["İçerik","Dağıtım","Veri","Bakım"].map(g=>[g,`${g} (${H.gorevler.filter(x=>x.grup===g).length})`])],SSF.grup)}</div>
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Görev</th><th>Sıklık</th><th>Son çalışma</th><th>Süre</th><th>Sonraki</th><th>Durum</th><th class="acts">İşlemler</th></tr></thead><tbody>${gl.map(g=>{ const i=H.gorevler.indexOf(g); return `<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(g.ad)}</div><span class="rcp-by">${esc(g.grup)}</span></div></td><td data-l="Sıklık">${esc(g.siklik)}</td><td data-l="Son çalışma">${esc(g.son)}</td><td data-l="Süre">${esc(g.sure)}</td><td data-l="Sonraki">${esc(g.sonraki)}</td><td data-l="Durum">${dur(g.durum)}</td><td class="acts"><span class="row-acts">${ed?iaBtn("play","Şimdi çalıştır",`data-gcal="${i}"`,"",)+(g.durum==="Duraklatıldı"?iaBtn("circle-play","Sürdür",`data-gsur="${i}"`):iaBtn("pause","Duraklat",`data-gdur="${i}"`)):""}</span></td></tr>`; }).join("")}</tbody></table>${gl.length?"":bosHtml("Bu süzgeçle görev yok","clock")}</div>`}
   <div class="kb-alt-not" style="display:flex;gap:16px;align-items:center;flex-wrap:wrap"><button class="pc-link" data-loglar>${ico("download")} Günlüğü indir</button><label style="display:flex;gap:8px;align-items:center"><input type="checkbox" id="ssHaber" ${H.haber?"checked":""} style="accent-color:var(--marka-2)"> Hata olunca bana haber ver</label></div></section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="ss"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{SSF.sekme=b.dataset.ad;yenile();}));
  const qi=$("#gvQ"); if(qi){ qi.addEventListener("input",()=>{SSF.q=qi.value;const c=qi.selectionStart;yenile();const n=$("#gvQ");n.focus();n.setSelectionRange(c,c);}); $("#gvGrup").addEventListener("change",e=>{SSF.grup=e.target.value;yenile();}); }
  m.onchange=e=>{ if(e.target.id==="ssHaber"){ H.haber=e.target.checked; toast(H.haber?"Hata bildirimleri açık":"Hata bildirimleri kapalı","bell"); } };
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-sd]"); if(c){SSF.d=c.dataset.sd;return yenile();}
    if(t.closest("[data-loglar]")) return sistemLoglari();
    if(t.closest("[data-bakimgit]")){ AF.sekme="bakim"; return git("ayarlar"); }
    const gc=t.closest("[data-gcal]"); if(gc){ const g=H.gorevler[+gc.dataset.gcal]; g.son=new Date().toLocaleTimeString("tr-TR",{hour:"2-digit",minute:"2-digit"}); if(g.durum==="Hata"&&S.entegrasyonlar.some(x=>x.durum==="Hata"&&g.ad.toLowerCase().includes("kargo"))){ toast(g.ad+" · yine hata verdi (Kargo API yanıt yok)","circle-exclamation"); } else { if(g.durum!=="Duraklatıldı") g.durum="Çalışıyor"; toast(g.ad+" çalıştırıldı","play"); } log("Görev çalıştırdı","sistem-sagligi",g.ad); return yenile(); }
    const gd=t.closest("[data-gdur]"); if(gd){ const g=H.gorevler[+gd.dataset.gdur]; g.durum="Duraklatıldı"; g.sonraki="—"; log("Duraklattı","sistem-sagligi",g.ad,"uyari"); return yenile(); }
    const gs=t.closest("[data-gsur]"); if(gs){ const g=H.gorevler[+gs.dataset.gsur]; g.durum="Çalışıyor"; g.sonraki="sıradaki çalışma"; log("Sürdürdü","sistem-sagligi",g.ad); return yenile(); }
    if(t.closest("[data-temizle]")) return onayla({baslik:"Önbellek ve Temizlik",metin:"Seçilen önbellekler temizlenir; site birkaç saniye yavaş açılabilir.",ok:"Temizle",tehlike:false,ikon:"broom",govde:["Genel önbellek","Ürün ve fiyat","Vitrin ve raflar","Görsel küçük resimleri"].map((x,i)=>tglRow("c"+i,i<2,x)).join("")}).then(md=>{ if(!md) return; const v=formVeri(md); const s=["Genel önbellek","Ürün ve fiyat","Vitrin ve raflar","Görsel küçük resimleri"].filter((x,i)=>v["c"+i]); if(!s.length) return toast("En az birini seçin","circle-exclamation"); H.temizlik={t:nowIso(),k:AKTIF_KUL[AKTIF_ROL],tur:s.join(", ")}; log("Önbellek temizledi","sistem-sagligi",s.join(", ")); toast("Önbellek temizlendi","broom"); yenile(); });
  };
};
