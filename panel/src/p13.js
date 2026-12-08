/* =========================================================
   13 · TİCARİ PLATFORM (07.12.2026) — sitede ayrı Bayi Platformu (bayi.html) için panel modülleri
   Insert Yönetimi · Müşteri Grupları ve Özel Fiyatlar · Ürün Fiyat Yönetimi (liste / ticari alış / ÖSF, fiyat geçmişi)
   Ticari müşteri güvenliği (kullanıcı adı, onay, engelleme, oturum kapatma, işlem kaydı) · stok bildirimleri ve stok senkronizasyonu
   ========================================================= */
const SITE_KAT = {2:"İçecekler",3:"Atıştırmalık",4:"Temel Gıda",6:"Deterjan, Temizlik",7:"Kağıt, Islak Mendil",8:"Kişisel Bakım",9:"Ev, Yaşam"}; /* site AZ_CATS.id → panel ana kategori adı */
const yerelIso = () => { const d=new Date(); return new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16); }; /* insert yayın saatleri yerel saattir */
const GERCEK_BUGUN = new Date(); /* insert ve ÖSF tarihleri sitedeki Bayi Platformu gibi gerçek bugüne göre */
const katAdId = ad => (S.kats.find(k=>k.ad===ad)||{}).id;
const INS_BOLUM = {gunluk:["Bugünün fırsatları","Yeni gelen ürünler","Günlük fiyat avantajları","Stokla sınırlı kampanyalar"],haftalik:["Haftanın ürünleri","Gıda ve temel tüketim","Temizlik ürünleri","İçecekler","Karton bardak ve ambalaj","Sakız, şekerleme ve çakmak"]};
const INS_RENK = ["#d6304a","#3662a2","#7a4bd1","#a35f00","#1a114d","#1d7a4f","#0e7490","#2563eb","#9a3412","#be185d"];
(function ticariVeri(){
  const g=n=>katAdId(SITE_KAT[n]);
  S.musteriGruplari=[
    {id:"g-std",ad:"Standart bayi",isk:6,kat:{},aciklama:"Varsayılan bayi grubu · sitede DEALER_RATE 0,94",guncel:gunOnce(30,10,0)},
    {id:"g-altin",ad:"Altın bayi",isk:8,kat:{[g(2)]:10,[g(4)]:9},aciklama:"Yıllık hedefi geçen bayiler",guncel:gunOnce(12,10,0)},
    {id:"g-bufe",ad:"Büfe ve kafe",isk:6,kat:{[g(3)]:9,[g(9)]:12},aciklama:"Kahve, çay, kullan-at ağırlıklı işletmeler",guncel:gunOnce(5,10,0)}
  ];
  const KUL={"AZM-1042":"yildizgida","AZM-2210":"kuzeymarket"};
  S.cariler.filter(c=>c.tip==="Ticari").forEach((c,i)=>{
    c.grup = c.kod==="AZM-1042"?"g-altin":c.kod==="AZM-2210"?"g-bufe":(i%3===2?"g-bufe":"g-std");
    c.ozelFiyat = c.kod==="AZM-1042"?{"karton-bardak-7-oz-50-adet":1950,"balkupu-toz-seker-1-kg":1410}:{};
    if(c.giris&&c.giris.kullanici) c.giris.kullanici = KUL[c.kod] || (c.firma||c.ad).toLocaleLowerCase("tr").replace(/[^a-zçğıöşü0-9]/g,"").replace(/[çğıöşü]/g,ch=>({ç:"c",ğ:"g",ı:"i",ö:"o",ş:"s",ü:"u"}[ch])).slice(0,14);
    c.engelli = false;
    c.oturumlar = c.giris&&c.giris.kullanici ? [{id:"o1",cihaz:"Chrome · Windows",konum:"İstanbul",t:gunOnce(0,9,12)},...(i%2?[]:[{id:"o2",cihaz:"Safari · iPhone",konum:"İstanbul",t:gunOnce(1,21,40)}])] : [];
    c.islemKaydi = c.giris&&c.giris.kullanici ? [{t:gunOnce(0,9,12),a:"Giriş yapıldı · Chrome · Windows"},{t:gunOnce(1,21,40),a:"Insert açıldı · Bugünün fırsatları"},{t:gunOnce(5,11,0),a:"Sipariş verildi"},{t:gunOnce(9,10,30),a:"Fatura bilgileri güncellendi"}] : [];
  });
  /* fiyat geçmişi: kim, ne zaman, hangi fiyatı değiştirdi (liste · ÖSF · özel fiyat · grup) */
  S.fiyatGecmis=[];
  S.urunler.filter(u=>u.osfT&&u.osfT>="2026-12-01").forEach((u,i)=>S.fiyatGecmis.push({t:u.osfT+"T10:"+String(10+i).padStart(2,"0")+":00",urunId:u.id,tur:"ÖSF",eski:r2(u.osf*0.95),yeni:u.osf,kim:i%2?"Mehmet Azem":"Ayşe Kaya",not:"Haftalık fiyat kontrolü"}));
  S.fiyatGecmis.push({t:gunOnce(1,10,0).slice(0,16)+":00",urunId:"karton-bardak-7-oz-50-adet",tur:"Özel fiyat",cariId:S.cariler.find(c=>c.kod==="AZM-1042").id,eski:1990,yeni:1950,kim:"Mehmet Azem",not:"Yıllık anlaşma"});
  S.fiyatGecmis.push({t:gunOnce(3,9,30).slice(0,16)+":00",urunId:"balkupu-toz-seker-1-kg",tur:"Liste",eski:1450,yeni:urunBul("balkupu-toz-seker-1-kg").fiyat,kim:"Ayşe Kaya",not:"Tedarikçi zammı"});
  S.fiyatGecmis.sort((a,b)=>b.t.localeCompare(a.t));
  /* insertler: sitedeki Bayi Platformu ile aynı seed, tarihler bugüne göre */
  const G=GERCEK_BUGUN, gs=t=>new Date(t-G.getTimezoneOffset()*6e4).toISOString().slice(0,10), bugun=gs(G.getTime()), w=(G.getDay()+6)%7, ws=gs(G.getTime()-w*864e5), we=gs(G.getTime()+(6-w)*864e5);
  const ix=q=>{ const u=S.urunler.find(x=>x.ad.toLocaleUpperCase("tr").includes(q)||x.id===q); return u?u.id:null; };
  const it=(q,off,limit=0)=>{ const id=ix(q), u=id&&urunBul(id); return u?{urunId:id,fiyat:r2(u.fiyat*(1-off/100)),limit}:null; };
  const kat=(f,off)=>S.urunler.filter(f).slice(0,8).map(u=>({urunId:u.id,fiyat:r2(u.fiyat*(1-off/100)),limit:0}));
  const sk=n=>S.urunler.filter(u=>u.kat[0]===katAdId(SITE_KAT[n]));
  const mk=(id,tur,bolum,baslik,alt,renk,gruplar,urunler,bas=bugun,bit=bugun,ek={})=>({id,tur,bolum,baslik,alt,renk,gruplar,urunler:urunler.filter(Boolean),bas:bas+"T06:00",bit:bit+"T23:59",otomatikKaldir:true,gorsel:"",whatsapp:true,musteriler:[],goruntulenme:rint(40,900),tiklama:rint(8,160),siparis:rint(1,24),olusturan:"Ayşe Kaya",taslak:false,...ek});
  const d=bugun.replace(/-/g,"").slice(4), alt=(n,s)=>S.urunler.filter(u=>{const k=katBul(u.kat[1]); return k&&n.includes(k.k.ad);});
  S.insertler=[
    mk("ins-gunluk-"+d,"gunluk","Bugünün fırsatları","Bugünün fırsatları","Sadece bugün, stoklarla sınırlı",INS_RENK[0],[],[it("BALKÜPÜ TOZ",14),it("BALKÜPÜ KÜP",12),it("FRUTTI EXTRA LIMON",15),it("KARTON BARDAK 7",10),it("DOMESTOS ÇAMAŞIR",12),it("ETI BURÇAK BISKÜVI SADE",13)]),
    mk("ins-yeni-"+d,"gunluk","Yeni gelen ürünler","Rafa yeni girenler","Bu hafta depoya giren ürünler",INS_RENK[1],[],S.urunler.filter(u=>u.yeni).slice(0,8).map(u=>({urunId:u.id,fiyat:r2(u.fiyat*0.92),limit:0}))),
    mk("ins-avantaj-"+d,"gunluk","Günlük fiyat avantajları","Büfe ve kafe avantajı","Kahve, çay ve kullan-at ürünlerde",INS_RENK[2],["g-bufe","g-altin"],[it("JACOBS",12),it("LIPTON BARDAK YEŞIL",11),it("KARTON BARDAK 12",12),it("LIPTON BARDAK ADA",10)]),
    mk("ins-stok-"+d,"gunluk","Stokla sınırlı kampanyalar","Stokla sınırlı","Her üründe sınırlı koli",INS_RENK[3],[],[it("BLACK BURN",16,40),it("FRUTTI EXTRA ORMAN",18,25),it("JUMBO ORTA BOY",15,30)]),
    mk("ins-hafta-urun","haftalik","Haftanın ürünleri","Haftanın ürünleri","Pazartesi–pazar geçerli",INS_RENK[4],[],[it("BALKÜPÜ TOZ",9),it("KARTON BARDAK 7",8),it("BLACK BURN",9),it("PRO JUMBO",10),it("IHLAMUR",8),it("ETI BURÇAK BISKÜVI SADE",9)],ws,we),
    mk("ins-hafta-gida","haftalik","Gıda ve temel tüketim","Gıda ve temel tüketim","Şeker, makarna, pratik yemek",INS_RENK[5],[],kat(u=>sk(4).includes(u),10),ws,we),
    mk("ins-hafta-temizlik","haftalik","Temizlik ürünleri","Temizlik haftası","Deterjan, çamaşır, genel temizlik",INS_RENK[6],[],kat(u=>sk(6).includes(u)&&!/Çöp Poşeti/.test(u.ad),10),ws,we),
    mk("ins-hafta-icecek","haftalik","İçecekler","İçecek rafı","Çay, kahve, gazlı ve gazsız",INS_RENK[7],[],kat(u=>sk(2).includes(u),9),ws,we),
    mk("ins-hafta-ambalaj","haftalik","Karton bardak ve ambalaj","Bardak ve ambalaj","Karton bardak, poşet, kullan-at",INS_RENK[8],[],kat(u=>/Bardak|Poşet|Eldiven|Kase|Çatal|Peçete/i.test(u.ad),10),ws,we),
    mk("ins-hafta-seker","haftalik","Sakız, şekerleme ve çakmak","Kasa önü ürünleri","Şekerleme, çikolata, bar",INS_RENK[9],[],kat(u=>/Çikolata|Şeker|Damak|Bar|Bounty|Snickers/i.test(u.ad)&&sk(3).includes(u),9),ws,we),
    mk("ins-gecen-hafta","haftalik","Haftanın ürünleri","Geçen haftanın ürünleri","Süresi bitti, otomatik kaldırıldı",INS_RENK[4],[],[it("BALKÜPÜ KÜP",8),it("BLACK BURN",8)],gs(G.getTime()-(w+7)*864e5),gs(G.getTime()-(w+1)*864e5)),
    mk("ins-yilbasi","haftalik","Haftanın ürünleri","Yılbaşı hazırlığı","Gelecek hafta yayına girer",INS_RENK[0],["g-altin"],[it("NESCAFE 2",9),it("ETI BURÇAK BISKÜVI SADE",10)],gs(G.getTime()+(7-w)*864e5),gs(G.getTime()+(13-w)*864e5)),
    mk("ins-ozel-1042","haftalik","Haftanın ürünleri","Yıldız Gıda'ya özel","Yalnız bu müşteriye bu hafta",INS_RENK[6],[],[it("JACOBS",14),it("ETI BURÇAK BISKÜVI SADE",15),it("DOMESTOS",14)],ws,we,{musteriler:[S.cariler.find(c=>c.kod==="AZM-1042").id]}),
    mk("ins-taslak","gunluk","Bugünün fırsatları","Hafta sonu fırsatları (taslak)","Cumartesi yayına alınacak",INS_RENK[3],[],[it("FLOREX",12)],bugun,bugun,{taslak:true,goruntulenme:0,tiklama:0,siparis:0})
  ];
  const yz=S.cariler.find(c=>c.kod==="AZM-1042"), kz=S.cariler.find(c=>c.kod==="AZM-2210");
  S.stokTalepleri=[{id:"st1x",cariId:yz.id,urunId:"knorr-kremali-tavuk-corbasi-65-gr-12-adet",t:gunOnce(1,15,0),durum:"Bekliyor"},{id:"st2x",cariId:kz.id,urunId:"domestos-camasir-suyu-ultra-beyaz-3240-ml",t:gunOnce(2,11,20),durum:"Bekliyor"},{id:"st3x",cariId:yz.id,urunId:"balkupu-kup-seker-1-kg",t:gunOnce(14,10,0),durum:"Bildirildi"}].filter(x=>urunBul(x.urunId));
  S.stokSenk={aktif:false,kaynak:"Firmanın mevcut ticari programı",durum:"Yazılım tamamlanınca bağlanacak",yontem:"Belirlenecek (servis, veritabanı köprüsü ya da zamanlanmış Excel)",aralik:15,son:null,alanlar:["Barkod","Stok kodu","Stok","Alış fiyatı","Satış (liste) fiyatı"],kayit:[]};
  const bb=urunBul("black-burn-enerji-icecegi-1-lt"); if(bb) bb.ozelSatis={aktif:true,not:"Enerji içeceği: 18 yaşından küçüklere satılmaz, okul çevresinde satış yapılmaz. Yalnız Altın bayi grubuna açık.",gruplar:["g-altin"],musteriler:[]};
  S.ayarlar.ticari={kdvGosterim:"Hariç",osfGoster:true,kazancGoster:true,osfTarihGoster:true,osfNot:"Önerilen satış fiyatı tavsiye niteliğindedir; satış fiyatınızı siz belirlersiniz.",osfBirim:"adet",osfYeniGun:7,varsayilanGrup:"g-std",insertWhatsapp:true,platformAdres:"bayi.azemtoptan.com",
    odeme:{kart:true,saglayici:"PayTR",mod:"Test",taksit:false,havale:true,cari:true}};
  const en4=S.entegrasyonlar.find(x=>x.id==="en4"); if(en4) Object.assign(en4,{saglayici:"Firmanın mevcut ticari programı",anahtar:"",durum:"Kapalı",son:null,sonHata:"",yer:"Stok, fiyat ve cari eşitlemesi · yazılım tamamlanınca bağlanacak"});
  const en2=S.entegrasyonlar.find(x=>x.id==="en2"); if(en2) Object.assign(en2,{aciklama:"Kredi / banka kartı · güvenli ödeme sayfası · iyzico ya da PayTR",saglayici:"PayTR",yer:"Bireysel ödeme sayfası, Bayi Platformu sepeti, iade"});
})();
/* belirli müşteri seçimi (özel satış koşulu, insert): arama + ekle + çipler */
function musteriSecici(ad,secili){
  const T=S.cariler.filter(c=>c.tip==="Ticari"&&c.giris&&c.giris.kullanici);
  return `<div class="ms-sec" data-mssec="${ad}"><div style="display:flex;gap:8px"><select class="finput" data-msadd style="flex:1"><option value="">Müşteri seçin…</option>${T.map(c=>`<option value="${c.id}">${esc(cariAd(c))} · ${esc(c.kod||"")}</option>`).join("")}</select></div>
    <div class="ms-cip" style="display:flex;gap:6px;flex-wrap:wrap;margin-top:8px">${(secili||[]).map(id=>{ const c=cariBul(id); return c?`<span class="etk" data-msid="${id}">${esc(cariAd(c))} <button type="button" class="pc-link" data-msx="${id}" aria-label="Çıkar" style="padding:0 0 0 4px">×</button></span>`:""; }).join("")}</div></div>`;
}
function musteriSeciciBagla(kok){
  kok.querySelectorAll("[data-mssec]").forEach(s=>{
    s.addEventListener("change",e=>{ const x=e.target.closest("[data-msadd]"); if(!x||!x.value) return; if(!s.querySelector(`[data-msid="${x.value}"]`)){ const c=cariBul(x.value); s.querySelector(".ms-cip").insertAdjacentHTML("beforeend",`<span class="etk" data-msid="${c.id}">${esc(cariAd(c))} <button type="button" class="pc-link" data-msx="${c.id}" aria-label="Çıkar" style="padding:0 0 0 4px">×</button></span>`); } x.value=""; });
    s.addEventListener("click",e=>{ const x=e.target.closest("[data-msx]"); if(x) x.parentElement.remove(); });
  });
}
const musteriSecilen = (kok,ad) => [...kok.querySelectorAll(`[data-mssec="${ad}"] [data-msid]`)].map(x=>x.dataset.msid);
const hedefUygun = (o,c) => { const g=o.gruplar||[], mu=o.musteriler||[]; if(!g.length&&!mu.length) return true; return !!c&&(g.includes(c.grup)||mu.includes(c.id)); };
const grupBul = id => S.musteriGruplari.find(g=>g.id===id)||S.musteriGruplari[0];
const grupIsk = (g,u) => g.kat&&g.kat[u.kat[0]]!=null ? g.kat[u.kat[0]] : g.isk;
const insDurum = I => I.taslak?"Taslak":(yerelIso()<I.bas?"Planlandı":(yerelIso()>=I.bit?(I.otomatikKaldir?"Bitti":"Süresi geçti"):"Yayında"));
/* ticari alış fiyatı (varsayılan çeşit, KDV dahil): müşteriye özel → grup (kategori) iskontosu; yayındaki insert fiyatı daha düşükse o */
function ticariFiyat(u,c){
  const g=grupBul(c&&c.grup); let f=c&&c.ozelFiyat&&c.ozelFiyat[u.id]!=null?c.ozelFiyat[u.id]:r2(u.fiyat*(1-grupIsk(g,u)/100)), kay=c&&c.ozelFiyat&&c.ozelFiyat[u.id]!=null?"Özel":"Grup %"+grupIsk(g,u);
  S.insertler.filter(I=>insDurum(I)==="Yayında"&&hedefUygun(I,c)).forEach(I=>I.urunler.forEach(x=>{ if(x.urunId===u.id&&x.fiyat<f){ f=x.fiyat; kay="Insert · "+I.baslik; } }));
  return {f,kay};
}
/* ÖSF perakende biriminde (adet ya da paket), KDV dahil; kazanç varsayılan çeşit başına, KDV hariç */
function osfHesap(u,c){
  const rn=u.osfU==="paket"?((u.secenekler.find(s=>s.tip==="Paket")||{}).adet||1):1, n=u.adet||1, k=(u.kdv||20)/100, al=ticariFiyat(u,c).f;
  const satis=r2(u.osf/rn*n), brut=r2(satis/(1+k)-al/(1+k));
  return {birim:u.osfU==="paket"?`paket (${rn} adet)`:"adet",satis,brut,oran:al?brut/(al/(1+k))*100:0};
}

/* ---------- INSERT YÖNETİMİ ---------- */
const INF={tur:"gunluk",d:"Tümü"};
P["insertler"] = m => {
  const ed=duzenleyebilir("insertler"), L=S.insertler, say=(t,d)=>L.filter(I=>I.tur===t&&(d==="Tümü"||insDurum(I)===d)).length;
  const l=L.filter(I=>I.tur===INF.tur&&(INF.d==="Tümü"||insDurum(I)===INF.d)).sort((a,b)=>b.bas.localeCompare(a.bas));
  const DS={"Yayında":"","Planlandı":"zamanli","Bitti":"taslak","Süresi geçti":"uyari","Taslak":"taslak"};
  const yay=L.filter(I=>insDurum(I)==="Yayında");
  m.innerHTML=pageHead("Insert Yönetimi",`WhatsApp'tan gönderilen günlük ve haftalık insertler Bayi Platformu'nda da yayınlanır · ${yay.length} yayında · süresi bitince otomatik kaldırılır`,ed?`<button class="btn btn-acc btn-sm" data-iyeni>${ico("plus")} Yeni insert</button>`:"")+
  `<div class="kpi-grid">${kpi("newspaper",yay.filter(I=>I.tur==="gunluk").length,"Bugün yayında (günlük)",`${yay.filter(I=>I.tur==="haftalik").length} haftalık`,"info")}${kpi("eye",sayi(L.reduce((a,I)=>a+I.goruntulenme,0)),"Görüntülenme","bayi platformunda")}${kpi("hand-pointer",sayi(L.reduce((a,I)=>a+I.tiklama,0)),"Ürüne tıklama","insertten sipariş ekranına")}${kpi("cart-shopping",sayi(L.reduce((a,I)=>a+I.siparis,0)),"Insert fiyatlı sipariş","","ok")}</div>
  <section class="pnl-card">${sekmeHtml("in",[["gunluk","Günlük insertler","sun"],["haftalik","Haftalık insertler","calendar-week"]],INF.tur)}
  <div class="filter-bar" style="margin-top:12px">${chipHtml(["Tümü","Yayında","Planlandı","Taslak","Bitti"].map(d=>[d,d,say(INF.tur,d)]),INF.d,"data-id")}</div>
  <div class="ptable-wrap"><table class="ptable kartla gz2"><thead><tr><th>Insert</th><th>Bölüm</th><th>Yayın</th><th>Gösterilen gruplar</th><th class="say">Ürün · ilgi</th><th>Durum</th><th class="acts">İşlemler</th></tr></thead><tbody>
  ${l.map(I=>`<tr><td class="t-ana"><div style="display:flex;gap:10px;align-items:center"><span style="width:10px;align-self:stretch;border-radius:4px;background:${esc(I.renk)}"></span><div class="rcp-id"><div class="rcp-name">${esc(I.baslik)}</div><span class="rcp-by">${esc(I.alt)}${I.gorsel?" · görsel yüklü":""}</span></div></div></td><td data-l="Bölüm">${esc(I.bolum)}</td>
    <td data-l="Yayın">${tarih(I.bas)}<br><small class="mut">${tarih(I.bit)}${I.otomatikKaldir?" · otomatik kaldır":""}</small></td><td data-l="Gruplar">${I.gruplar.length||(I.musteriler||[]).length?I.gruplar.map(g=>`<span class="etk">${esc(grupBul(g).ad)}</span>`).join(" ")+((I.musteriler||[]).length?` <span class="etk" title="${esc(I.musteriler.map(id=>cariAd(cariBul(id))).join(", "))}">${I.musteriler.length} müşteriye özel</span>`:""):'<span class="mut">Bütün ticari müşteriler</span>'}</td>
    <td class="say" data-l="Ürün · ilgi">${I.urunler.length} ürün<br><small class="mut nw">${sayi(I.goruntulenme)} gör. · ${sayi(I.tiklama)} tık</small></td><td data-l="Durum"><span class="dur"><span class="status-dot" data-state="${DS[insDurum(I)]}"></span>${insDurum(I)}</span></td>
    <td class="acts"><span class="row-acts">${iaBtn("eye","Önizle",`data-igor="${I.id}"`)}${ed?iaBtn("pen","Düzenle",`data-iduz="${I.id}"`)+iaBtn("ellipsis","Diğer işlemler",`data-idiger="${I.id}" aria-haspopup="true"`):""}</span></td></tr>`).join("")}
  </tbody></table>${l.length?"":bosHtml("Bu süzgeçte insert yok","newspaper")}</div>
  <p class="kb-alt-not">Bayi Platformu'nda: ana ekranda “Günlük insertler / Haftalık insertler”, Insertler sayfasında bölümlere göre. Bayi ürüne dokununca ürünün sipariş ekranı açılır; insert fiyatı müşterinin alış fiyatından düşükse sepete o fiyatla girer. Bayi görseli telefonuna indirip WhatsApp'ta paylaşabilir. Yayına alınca ilgili gruptaki bayilere “Yeni insert” bildirimi gider.</p></section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="in"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{ INF.tur=b.dataset.ad; INF.d="Tümü"; yenile(); }));
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-id]"); if(c){ INF.d=c.dataset.id; return yenile(); }
    if(t.closest("[data-iyeni]")) return insertForm(null);
    const du=t.closest("[data-iduz]"); if(du) return insertForm(L.find(I=>I.id===du.dataset.iduz));
    const go=t.closest("[data-igor]"); if(go) return insertOnizle(L.find(I=>I.id===go.dataset.igor));
    const dg=t.closest("[data-idiger]"); if(dg){ e.stopPropagation(); const I=L.find(x=>x.id===dg.dataset.idiger), d=insDurum(I);
      return digerAc(dg,[["Yayın",[["Şimdi yayına al","play",()=>{ I.taslak=false; if(yerelIso()<I.bas) I.bas=yerelIso(); if(yerelIso()>I.bit){ const b=new Date(); b.setHours(23,59); I.bit=new Date(b.getTime()-b.getTimezoneOffset()*6e4).toISOString().slice(0,16); } log("Yayına aldı","insertler",I.baslik); toast("Insert yayında · bayilere bildirim gitti","newspaper"); yenile(); },"",d==="Yayında"],["Yayından kaldır","pause",()=>{ { const d=new Date(Date.now()-6e4); I.bit=new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,16); if(I.bas>I.bit) I.bas=I.bit; } log("Yayından kaldırdı","insertler",I.baslik,"uyari"); yenile(); },"",d!=="Yayında"],["Kopyala (yarın için)","copy",()=>{ const y=JSON.parse(JSON.stringify(I)); const k=s=>{const x=new Date(s);x.setDate(x.getDate()+(I.tur==="gunluk"?1:7));return new Date(x.getTime()-x.getTimezoneOffset()*6e4).toISOString().slice(0,16);}; Object.assign(y,{id:uid("ins"),baslik:I.baslik+" (kopya)",bas:k(I.bas),bit:k(I.bit),taslak:true,goruntulenme:0,tiklama:0,siparis:0}); L.push(y); log("Oluşturdu","insertler",y.baslik); insertForm(y); }]]],["Kayıt",[["Sil","trash",()=>onayla({baslik:`"${I.baslik}" silinsin mi?`,metin:"Bayi Platformu'ndan hemen kalkar.",ok:"Sil"}).then(ok=>{ if(ok){ S.insertler=L.filter(x=>x!==I); log("Sildi","insertler",I.baslik,"uyari"); yenile(); } }),"danger"]]]]); }
  };
};
function insertOnizle(I){
  cekmece({baslik:esc(I.baslik),alt:`${esc(I.bolum)} · ${tarih(I.bas)} – ${tarih(I.bit)}`,genis:true,govde:`${I.gorsel?`<img src="${esc(I.gorsel)}" alt="" style="max-width:100%;border-radius:12px;margin-bottom:12px">`:""}
    <div style="border:1px solid var(--line);border-radius:14px;overflow:hidden"><div style="background:${esc(I.renk)};color:#fff;padding:14px 16px"><small style="opacity:.85;font-weight:700">${esc(I.bolum.toLocaleUpperCase("tr"))}</small><div style="font-size:22px;font-weight:800">${esc(I.baslik)}</div><div>${esc(I.alt)}</div></div>
    <table class="kalem-tbl"><thead><tr><th>Ürün</th><th class="num">Liste</th><th class="num">Insert fiyatı</th><th class="num">İndirim</th><th class="num">Sınır</th></tr></thead><tbody>${I.urunler.map(x=>{ const u=urunBul(x.urunId); return u?`<tr><td>${esc(u.ad)}<br><small class="mut">${esc(u.kod)} · ${esc(u.varsayilan)}${u.stok?"":" · stok yok"}</small></td><td class="num">${tl(u.fiyat)}</td><td class="num"><b>${tl(x.fiyat)}</b></td><td class="num">%${Math.round((1-x.fiyat/u.fiyat)*100)}</td><td class="num">${x.limit||"—"}</td></tr>`:""; }).join("")}</tbody></table></div>
    <p class="fhint">Fiyatlar KDV dahil girilir; Bayi Platformu'nda KDV hariç gösterilir. Müşterinin kendi fiyatı daha düşükse kendi fiyatı geçerlidir.</p>`});
}
function insertForm(I){
  const yeni=!I, bugun=yerelIso().slice(0,10);
  I=I||{id:uid("ins"),tur:INF.tur,bolum:INS_BOLUM[INF.tur][0],baslik:"",alt:"",renk:INS_RENK[0],gruplar:[],urunler:[],bas:bugun+"T06:00",bit:bugun+"T23:59",otomatikKaldir:true,gorsel:"",whatsapp:true,goruntulenme:0,tiklama:0,siparis:0,olusturan:AKTIF_KUL[AKTIF_ROL],taslak:true};
  let satir=JSON.parse(JSON.stringify(I.urunler)), gorsel=I.gorsel;
  const satirCiz=()=>{ $("#inUr").innerHTML=satir.length?satir.map((x,i)=>{ const u=urunBul(x.urunId); return `<tr><td>${esc(u?u.ad:x.urunId)}<br><small class="mut">liste ${u?tl(u.fiyat):"—"} · ${esc(u?u.varsayilan:"")}</small></td><td><div class="inp-suffix"><input class="finput" type="number" step="0.01" min="0" data-inf="${i}" value="${x.fiyat}" aria-label="Insert fiyatı"><span>₺</span></div></td><td><input class="finput" type="number" min="0" data-inl="${i}" value="${x.limit||""}" placeholder="Sınırsız" aria-label="Stok sınırı"></td><td>${iaBtn("xmark","Çıkar",`data-insil="${i}"`)}</td></tr>`; }).join(""):`<tr><td colspan="4">${bosHtml("Ürün ekleyin","box")}</td></tr>`; };
  cekmece({baslik:yeni?"Yeni insert":esc(I.baslik),alt:"Günlük ya da haftalık insert · Bayi Platformu ve WhatsApp",genis:true,govde:`<form id="inF" novalidate>
    <div class="fgrid">${frow("Tür",sel("tur",[["gunluk","Günlük insert"],["haftalik","Haftalık insert"]],I.tur))}${frow("Bölüm",sel("bolum",INS_BOLUM[I.tur],I.bolum,'id="inBol"'))}</div>
    ${frow("Başlık",inp("baslik",I.baslik,{z:true,ph:"Bugünün fırsatları"}),{z:true})}${frow("Alt başlık",inp("alt",I.alt,{ph:"Sadece bugün, stoklarla sınırlı"}))}
    <div class="fgrid">${frow("Başlangıç",inp("bas",I.bas,{tip:"datetime-local",z:true}),{z:true})}${frow("Bitiş",inp("bit",I.bit,{tip:"datetime-local",z:true}),{z:true})}</div>
    ${tglRow("otomatikKaldir",I.otomatikKaldir,"Süresi bitince otomatik yayından kaldır","Bitiş saatinde Bayi Platformu'ndan kalkar, fiyatlar normale döner")}
    <div class="frow"><label>Hangi müşteri gruplarına gösterilsin</label><div style="display:flex;gap:14px;flex-wrap:wrap">${S.musteriGruplari.map(g=>`<label><input type="checkbox" name="g_${g.id}" ${I.gruplar.includes(g.id)?"checked":""}> ${esc(g.ad)}</label>`).join("")}</div></div>
    <div class="frow"><label>Belirli müşteriler (müşteriye özel kampanya)</label>${musteriSecici("insMus",I.musteriler||[])}<span class="fhint">Grup ve müşteri seçilmezse bütün ticari müşterilere gösterilir. İkisi birlikte seçilirse ikisine de gösterilir.</span></div>
    <div class="fgrid">${frow("Renk",`<div style="display:flex;gap:6px;flex-wrap:wrap">${INS_RENK.map(r=>`<label style="cursor:pointer"><input type="radio" name="renk" value="${r}" ${I.renk===r?"checked":""} style="position:absolute;opacity:0"><span style="display:block;width:28px;height:28px;border-radius:8px;background:${r};outline:${I.renk===r?"3px solid var(--ink)":"0"}" data-renk="${r}"></span></label>`).join("")}</div>`)}${frow("Insert görseli (WhatsApp'taki görsel)",`<input type="file" accept="image/*" id="inGor" class="finput"><span class="fhint" id="inGorN">${gorsel?"Görsel yüklü · değiştirmek için yeni dosya seçin":"İsteğe bağlı · yüklenmezse afiş ürünlerden otomatik çizilir"}</span>`)}</div>
    ${tglRow("whatsapp",I.whatsapp,"Bayiler indirip WhatsApp'ta paylaşabilsin","")}
    <div class="fsec">Ürünler ve kampanya fiyatı <span class="etk">KDV dahil · varsayılan satış çeşidi</span></div>
    <div style="display:flex;gap:8px;margin-bottom:8px"><select class="finput" id="inUrSec" style="flex:1"><option value="">Ürün seçin…</option>${S.urunler.filter(satilabilir).map(u=>`<option value="${u.id}">${esc(u.ad)} · ${esc(u.kod)}</option>`).join("")}</select><div class="inp-suffix" style="width:110px"><input class="finput" type="number" id="inIsk" value="10" min="0" max="80" aria-label="İndirim"><span>%</span></div><button type="button" class="btn btn-2 btn-sm" data-inekle>${ico("plus")} Ekle</button></div>
    <table class="kalem-tbl"><thead><tr><th>Ürün</th><th>Insert fiyatı</th><th>Stok sınırı</th><th></th></tr></thead><tbody id="inUr"></tbody></table></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-2 btn-sm" data-intaslak>Taslak kaydet</button><button class="btn btn-acc btn-sm" data-inyay>${ico("paper-plane")} Kaydet ve yayınla</button>`,
    acilis:cc=>{ const f=$("#inF",cc); satirCiz(); musteriSeciciBagla(cc);
      f.querySelector("[name=tur]").addEventListener("change",e=>{ $("#inBol").innerHTML=INS_BOLUM[e.target.value].map(b=>`<option>${esc(b)}</option>`).join(""); });
      $("#inGor",cc).addEventListener("change",e=>{ const fl=e.target.files[0]; if(!fl) return; if(fl.size>3e6) return toast("Görsel 3 MB'tan büyük olamaz","circle-exclamation"); const r=new FileReader(); r.onload=()=>{ gorsel=r.result; $("#inGorN").textContent="Yüklendi: "+fl.name; }; r.readAsDataURL(fl); });
      cc.addEventListener("click",e=>{ const t=e.target;
        const rk=t.closest("[data-renk]"); if(rk){ f.querySelectorAll("[data-renk]").forEach(x=>x.style.outline="0"); rk.style.outline="3px solid var(--ink)"; }
        if(t.closest("[data-inekle]")){ const id=$("#inUrSec").value, u=urunBul(id); if(!u) return toast("Ürün seçin","circle-exclamation"); if(satir.some(x=>x.urunId===id)) return toast("Bu ürün listede","circle-exclamation"); satir.push({urunId:id,fiyat:r2(u.fiyat*(1-(Number($("#inIsk").value)||0)/100)),limit:0}); satirCiz(); }
        const sl=t.closest("[data-insil]"); if(sl){ satir.splice(+sl.dataset.insil,1); satirCiz(); }
        const yay=t.closest("[data-inyay]"), tas=t.closest("[data-intaslak]");
        if(yay||tas){ if(!zorunluKontrol(f)) return; const v=formVeri(f);
          cc.querySelectorAll("[data-inf]").forEach(x=>satir[+x.dataset.inf].fiyat=Number(x.value)||0); cc.querySelectorAll("[data-inl]").forEach(x=>satir[+x.dataset.inl].limit=Number(x.value)||0);
          if(v.bit<=v.bas) return toast("Bitiş başlangıçtan sonra olmalı","circle-exclamation"); if(!satir.length) return toast("En az bir ürün ekleyin","circle-exclamation");
          const pahali=satir.filter(x=>{ const u=urunBul(x.urunId); return !(x.fiyat>0)||x.fiyat>u.fiyat; }); if(pahali.length) return toast("Insert fiyatı 0'dan büyük ve liste fiyatından düşük olmalı","circle-exclamation");
          Object.assign(I,{tur:v.tur,bolum:v.bolum,baslik:v.baslik,alt:v.alt,bas:v.bas,bit:v.bit,otomatikKaldir:v.otomatikKaldir,renk:v.renk||I.renk,gruplar:S.musteriGruplari.filter(g=>v["g_"+g.id]).map(g=>g.id),musteriler:musteriSecilen(cc,"insMus"),urunler:satir,gorsel,whatsapp:v.whatsapp,taslak:!!tas});
          if(yeni) S.insertler.push(I); log(yeni?"Oluşturdu":"Güncelledi","insertler",`${I.baslik} · ${I.urunler.length} ürün · ${tas?"taslak":insDurum(I)}`);
          INF.tur=I.tur; cekKapat(); toast(tas?"Taslak kaydedildi":(insDurum(I)==="Yayında"?"Insert yayında · bayilere bildirim gitti":"Insert planlandı"),"newspaper"); yenile(); }
      }); }});
}

/* ---------- MÜŞTERİ GRUPLARI VE ÖZEL FİYATLAR ---------- */
const MGF={sekme:"grup",cari:"",q:""};
P["musteri-gruplari"] = m => {
  const ed=duzenleyebilir("musteri-gruplari"), T=S.cariler.filter(c=>c.tip==="Ticari"&&c.durum!=="Onay Bekliyor");
  if(!MGF.cari) MGF.cari=(T.find(c=>c.kod==="AZM-1042")||T[0]).id;
  let govde="";
  if(MGF.sekme==="grup") govde=`<div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Grup</th><th class="say">Genel iskonto</th><th>Kategoriye özel iskonto</th><th class="say">Müşteri</th><th>Son değişiklik</th><th class="acts">İşlemler</th></tr></thead><tbody>
    ${S.musteriGruplari.map(g=>`<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(g.ad)}</div><span class="rcp-by">${esc(g.aciklama||"")}</span></div></td><td class="say" data-l="İskonto"><b>%${g.isk}</b></td><td data-l="Kategori">${Object.entries(g.kat||{}).map(([k,v])=>`<span class="etk">${esc((katBul(k)||{k:{ad:k}}).k.ad)} %${v}</span>`).join(" ")||'<span class="mut">—</span>'}</td><td class="say" data-l="Müşteri">${T.filter(c=>c.grup===g.id).length}</td><td data-l="Değişiklik">${tarih(g.guncel)}</td><td class="acts"><span class="row-acts">${ed?iaBtn("pen","Düzenle",`data-mgduz="${g.id}"`):""}</span></td></tr>`).join("")}</tbody></table></div>
    <p class="kb-alt-not">Ticari alış fiyatı = liste fiyatı × (1 − iskonto). Kategoriye özel oran varsa o geçerlidir. Bir gruptaki değişiklik yalnız o gruptaki müşterileri etkiler; müşteriye özel fiyat her zaman önce gelir.</p>`;
  if(MGF.sekme==="musteri") govde=`<div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Müşteri</th><th>Bayi kodu</th><th>Grup</th><th class="say">Özel fiyatlı ürün</th><th class="acts"></th></tr></thead><tbody>
    ${T.map(c=>`<tr><td class="t-ana"><b>${esc(cariAd(c))}</b></td><td data-l="Kod"><span class="mono">${esc(c.kod||"—")}</span></td><td data-l="Grup">${ed?`<select class="finput" data-mgata="${c.id}" style="max-width:200px">${S.musteriGruplari.map(g=>`<option value="${g.id}" ${c.grup===g.id?"selected":""}>${esc(g.ad)}</option>`).join("")}</select>`:esc(grupBul(c.grup).ad)}</td><td class="say" data-l="Özel">${Object.keys(c.ozelFiyat||{}).length}</td><td class="acts"><button class="btn btn-ghost btn-xs" data-mgozel="${c.id}">${ico("tags")} Özel fiyatlar</button></td></tr>`).join("")}</tbody></table></div>`;
  if(MGF.sekme==="ozel"){ const c=cariBul(MGF.cari), q=MGF.q.toLocaleLowerCase("tr"), ls=S.urunler.filter(u=>satilabilir(u)&&(!q||(u.ad+" "+u.kod).toLocaleLowerCase("tr").includes(q))).sort((a,b)=>(c.ozelFiyat[b.id]!=null)-(c.ozelFiyat[a.id]!=null)).slice(0,60);
    govde=`<div class="filter-bar"><select class="finput" id="mgCari" style="max-width:320px">${T.map(x=>`<option value="${x.id}" ${x.id===c.id?"selected":""}>${esc(cariAd(x))} · ${esc(grupBul(x.grup).ad)}</option>`).join("")}</select><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="mgQ" placeholder="Ürün adı veya barkod" value="${esc(MGF.q)}"></div></div>
    ${kbBant("bilgi",`<b>${esc(cariAd(c))}</b> için girilen fiyat yalnız bu müşteriyi etkiler; diğer müşterilerin fiyatı değişmez ve kimse başkasının özel fiyatını göremez. Boş bırakılırsa grup fiyatı (${esc(grupBul(c.grup).ad)}) geçerlidir.`)}
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Ürün</th><th class="say">Liste</th><th class="say">Grup fiyatı</th><th>Müşteriye özel fiyat (KDV dahil)</th><th class="say">Geçerli</th></tr></thead><tbody>
    ${ls.map(u=>{ const gf=r2(u.fiyat*(1-grupIsk(grupBul(c.grup),u)/100)), tf=ticariFiyat(u,c); return `<tr><td class="t-ana"><b>${esc(u.ad)}</b><br><small class="mut">${esc(u.kod)} · ${esc(u.varsayilan)}</small></td><td class="say" data-l="Liste">${tl(u.fiyat)}</td><td class="say" data-l="Grup">${tl(gf)}</td><td data-l="Özel"><div class="inp-suffix" style="max-width:160px"><input class="finput" type="number" step="0.01" min="0" data-mgof="${u.id}" value="${c.ozelFiyat[u.id]??""}" placeholder="Grup fiyatı" ${ed?"":"disabled"}><span>₺</span></div></td><td class="say" data-l="Geçerli"><b>${tl(tf.f)}</b><br><small class="mut">${esc(tf.kay)}</small></td></tr>`; }).join("")}</tbody></table></div><p class="kb-alt-not">Değişiklikler kaydedilince Fiyat Yönetimi › Fiyat geçmişi'ne kim, ne zaman, eski ve yeni fiyatla yazılır; müşteriye “Fiyat değişimi” bildirimi gider.</p>`; }
  m.innerHTML=pageHead("Müşteri Grupları ve Özel Fiyatlar","Fiyat grupları, grup iskontosu ve müşteriye özel fiyat · Bayi Platformu'nda ticari alış fiyatı buradan hesaplanır",ed?`<button class="btn btn-acc btn-sm" data-mgyeni>${ico("plus")} Yeni grup</button>`:"")+
    `<div class="kpi-grid">${kpi("layer-group",S.musteriGruplari.length,"Müşteri grubu","","info")}${kpi("building-user",T.length,"Ticari müşteri",`${T.filter(c=>c.grup==="g-std").length} standart`)}${kpi("tags",T.reduce((a,c)=>a+Object.keys(c.ozelFiyat||{}).length,0),"Müşteriye özel fiyat",`${T.filter(c=>Object.keys(c.ozelFiyat||{}).length).length} müşteride`)}${kpi("percent","%"+Math.min(...S.musteriGruplari.map(g=>g.isk))+"–"+Math.max(...S.musteriGruplari.map(g=>g.isk)),"Genel iskonto aralığı","")}</div>
    <section class="pnl-card">${sekmeHtml("mg",[["grup","Gruplar","layer-group"],["musteri","Müşteri ataması","users"],["ozel","Müşteriye özel fiyat","tags"]],MGF.sekme)}<div style="padding-top:12px">${govde}</div>${MGF.sekme==="ozel"&&ed?`<div style="display:flex;justify-content:flex-end;margin-top:10px"><button class="btn btn-acc btn-sm" data-mgkaydet>${ico("floppy-disk")} Özel fiyatları kaydet</button></div>`:""}</section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="mg"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{ MGF.sekme=b.dataset.ad; yenile(); }));
  const qi=$("#mgQ"); qi&&qi.addEventListener("input",()=>{ MGF.q=qi.value; const p=qi.selectionStart; yenile(); const n=$("#mgQ"); n.focus(); n.setSelectionRange(p,p); });
  m.onchange=e=>{ const t=e.target;
    if(t.id==="mgCari"){ MGF.cari=t.value; return yenile(); }
    if(t.dataset.mgata){ const c=cariBul(t.dataset.mgata), once=grupBul(c.grup).ad; c.grup=t.value; log("Grup değiştirdi","musteri-gruplari",`${cariAd(c)} · ${once} → ${grupBul(c.grup).ad}`,"kritik"); S.fiyatGecmis.unshift({t:nowIso(),urunId:"",tur:"Grup",cariId:c.id,eski:null,yeni:null,kim:AKTIF_KUL[AKTIF_ROL],not:`${once} → ${grupBul(c.grup).ad}`}); toast("Grup değişti · fiyatları hemen güncellendi","layer-group"); yenile(); }
  };
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-mgyeni]")) return grupForm(null);
    const du=t.closest("[data-mgduz]"); if(du) return grupForm(grupBul(du.dataset.mgduz));
    const oz=t.closest("[data-mgozel]"); if(oz){ MGF.cari=oz.dataset.mgozel; MGF.sekme="ozel"; return yenile(); }
    if(t.closest("[data-mgkaydet]")){ const c=cariBul(MGF.cari); let n=0;
      m.querySelectorAll("[data-mgof]").forEach(x=>{ const id=x.dataset.mgof, eski=c.ozelFiyat[id], v=x.value===""?undefined:r2(Number(x.value)); if(v!==undefined&&!(v>0)) return; if(eski===v) return;
        if(v===undefined) delete c.ozelFiyat[id]; else c.ozelFiyat[id]=v; n++;
        S.fiyatGecmis.unshift({t:nowIso(),urunId:id,tur:"Özel fiyat",cariId:c.id,eski:eski??null,yeni:v??null,kim:AKTIF_KUL[AKTIF_ROL],not:v===undefined?"Grup fiyatına döndü":""}); });
      if(!n) return toast("Değişiklik yok","circle-info");
      log("Özel fiyat değiştirdi","musteri-gruplari",`${cariAd(c)} · ${n} ürün`,"kritik"); toast(`${n} özel fiyat kaydedildi · müşteriye bildirim gitti`,"tags"); yenile(); }
  };
};
function grupForm(g){
  const yeni=!g; g=g||{id:uid("g"),ad:"",isk:6,kat:{},aciklama:""};
  cekmece({baslik:yeni?"Yeni müşteri grubu":esc(g.ad),alt:"Fiyat grubu · ticari alış = liste × (1 − iskonto)",govde:`<form id="mgF" novalidate>${frow("Grup adı",inp("ad",g.ad,{z:true,ph:"Altın bayi"}),{z:true})}${frow("Açıklama",inp("aciklama",g.aciklama))}
    ${frow("Genel iskonto",`<div class="inp-suffix">${inp("isk",g.isk,{tip:"number",ek:'min="0" max="50" step="0.5"'})}<span>%</span></div>`)}
    <div class="fsec">Kategoriye özel iskonto <span class="etk">boş = genel iskonto</span></div><div class="fgrid">${S.kats.map(k=>frow(k.ad,`<div class="inp-suffix">${inp("k_"+k.id,g.kat[k.id]??"",{tip:"number",ek:'min="0" max="50" step="0.5"',ph:String(g.isk)})}<span>%</span></div>`)).join("")}</div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>c.querySelector("[data-kaydet]").addEventListener("click",()=>{ const f=$("#mgF",c); if(!zorunluKontrol(f)) return; const v=formVeri(f);
      const isk=Number(v.isk); if(!(isk>=0&&isk<=50)) return toast("İskonto 0–50 arası olmalı","circle-exclamation");
      const once=JSON.stringify(g); Object.assign(g,{ad:v.ad,aciklama:v.aciklama,isk,kat:Object.fromEntries(S.kats.map(k=>[k.id,v["k_"+k.id]]).filter(([,x])=>x!==""&&x!=null).map(([k,x])=>[k,Number(x)])),guncel:nowIso()});
      if(yeni) S.musteriGruplari.push(g); if(once!==JSON.stringify(g)) { log(yeni?"Oluşturdu":"Güncelledi","musteri-gruplari",`${g.ad} · %${g.isk}`,"kritik"); S.fiyatGecmis.unshift({t:nowIso(),urunId:"",tur:"Grup",eski:null,yeni:null,kim:AKTIF_KUL[AKTIF_ROL],not:`${g.ad}: genel %${g.isk}`}); }
      cekKapat(); toast("Grup kaydedildi","layer-group"); yenile(); })});
}

/* ---------- ÜRÜN FİYAT YÖNETİMİ ---------- */
const FYF={sekme:"fiyat",q:"",grup:"g-std",sayfa:1,f:"Tümü",gq:""};
P["fiyat-yonetimi"] = m => {
  const ed=duzenleyebilir("fiyat-yonetimi"), g=grupBul(FYF.grup), q=FYF.q.toLocaleLowerCase("tr"), ornek={grup:g.id,ozelFiyat:{}};
  const gun7=new Date(GERCEK_BUGUN.getTime()-7*864e5).toISOString().slice(0,10);
  let govde="";
  if(FYF.sekme==="fiyat"){
    const l=S.urunler.filter(u=>satilabilir(u)&&(!q||(u.ad+" "+u.kod+" "+u.sku).toLocaleLowerCase("tr").includes(q))&&(FYF.f==="Tümü"||(FYF.f==="Yeni ÖSF"?u.osfT>=gun7:FYF.f==="Düşük kâr"?osfHesap(u,ornek).oran<20:!u.osf)));
    const p=sayfala(l,FYF.sayfa,15); FYF.sayfa=p.sayfa;
    govde=`<div class="filter-bar">${chipHtml([["Tümü","Tümü",S.urunler.filter(satilabilir).length],["Yeni ÖSF","ÖSF son 7 gün",S.urunler.filter(u=>u.osfT>=gun7).length],["Düşük kâr","Brüt kâr %20 altı",S.urunler.filter(u=>satilabilir(u)&&osfHesap(u,ornek).oran<20).length]],FYF.f,"data-fyf")}<div class="fb-search">${ico("magnifying-glass")}<input type="search" id="fyQ" placeholder="Ürün, barkod, stok kodu" value="${esc(FYF.q)}"></div>${secim("fyG","Grup",S.musteriGruplari.map(x=>[x.id,x.ad]),FYF.grup)}</div>
    <div class="ptable-wrap"><table class="ptable kartla gz6"><thead><tr><th>Ürün</th><th class="say">Liste (perakende)</th><th class="say">Ticari alış · ${esc(g.ad)}</th><th>Önerilen satış fiyatı (KDV dahil)</th><th class="say">Brüt kazanç</th><th>ÖSF güncelleme</th><th class="acts"></th></tr></thead><tbody>
    ${p.dilim.map(u=>{ const tf=ticariFiyat(u,ornek), o=osfHesap(u,ornek); return `<tr><td class="t-ana"><b>${esc(u.ad)}</b><br><small class="mut">${esc(u.kod)} · ${esc(u.sku)} · ${esc(u.varsayilan)} ${u.adet} ad.</small></td>
      <td class="say" data-l="Liste">${ed?`<div class="inp-suffix" style="max-width:130px;margin-left:auto"><input class="finput" type="number" step="0.01" min="0" data-fyl="${u.id}" value="${u.fiyat}"><span>₺</span></div>`:tl(u.fiyat)}</td>
      <td class="say" data-l="Ticari alış"><b>${tl(tf.f)}</b><br><small class="mut">${esc(tf.kay)}</small></td>
      <td data-l="ÖSF">${ed?`<div style="display:flex;gap:4px;flex-direction:column;align-items:flex-start"><div class="inp-suffix" style="max-width:112px"><input class="finput" type="number" step="0.05" min="0" data-fyo="${u.id}" value="${u.osf}"><span>₺</span></div><select class="finput" data-fyu="${u.id}" style="width:112px;height:32px;padding-top:0;padding-bottom:0" aria-label="ÖSF birimi"><option value="adet" ${u.osfU!=="paket"?"selected":""}>/ adet</option><option value="paket" ${u.osfU==="paket"?"selected":""} ${u.secenekler.some(s=>s.tip==="Paket"&&s.adet>1)?"":"disabled"}>/ paket</option></select></div>`:tl(u.osf)+`<small class="mut"> / ${esc(o.birim)}</small>`}</td>
      <td class="say" data-l="Kazanç" style="color:${o.brut>0?"var(--ok,#1d7a4f)":"var(--danger)"}"><b>${tl(o.brut)}</b><br><small>%${o.oran.toFixed(1)}</small></td><td data-l="Güncelleme">${tarih(u.osfT+"T12:00",false)}${u.osfT>=gun7?' <span class="etk">yeni</span>':""}</td>
      <td class="acts">${iaBtn("clock-rotate-left","Fiyat geçmişi",`data-fygec="${u.id}"`)}</td></tr>`; }).join("")}</tbody></table>${p.top?"":bosHtml("Ürün yok","tags")}</div>${pagerHtml(p)}
    ${ed?`<div style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:10px"><div style="display:flex;gap:8px;align-items:center"><span class="mut">Görünen ürünlerde ÖSF'yi</span><div class="inp-suffix" style="width:110px"><input class="finput" type="number" id="fyTop" value="5" step="0.5"><span>%</span></div><button class="btn btn-ghost btn-sm" data-fytop>${ico("arrow-trend-up")} artır</button></div><button class="btn btn-acc btn-sm" data-fykaydet>${ico("floppy-disk")} Değişiklikleri kaydet</button></div>`:""}
    <p class="kb-alt-not">${esc(S.ayarlar.ticari.osfNot)} ÖSF tavsiye niteliğindedir ve zorunlu satış fiyatına dönüşmez (rekabet hukuku). Bayi Platformu'nda ÖSF'nin yanında son güncelleme tarihi görünür; ÖSF değişince ürünü sık alan bayilere “Fiyat değişimi” bildirimi gider. Kazanç KDV hariç tutarlar üzerinden hesaplanır.</p>`; }
  if(FYF.sekme==="gecmis"){ const gq=FYF.gq.toLocaleLowerCase("tr"), l=S.fiyatGecmis.filter(h=>!gq||((urunBul(h.urunId)||{}).ad+" "+h.kim+" "+h.tur+" "+(h.cariId?cariAd(cariBul(h.cariId)):"")).toLocaleLowerCase("tr").includes(gq)), p=sayfala(l,FYF.sayfa,20); FYF.sayfa=p.sayfa;
    govde=`<div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="fyGq" placeholder="Ürün, kişi, müşteri" value="${esc(FYF.gq)}"></div></div><div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Zaman</th><th>Tür</th><th>Ürün / müşteri</th><th class="say">Eski</th><th class="say">Yeni</th><th>Değiştiren</th><th>Not</th></tr></thead><tbody>
    ${p.dilim.map(h=>`<tr><td class="t-ana">${tarih(h.t)}</td><td data-l="Tür"><span class="etk">${esc(h.tur)}</span></td><td data-l="Ürün">${h.urunId?esc((urunBul(h.urunId)||{ad:h.urunId}).ad):""}${h.cariId?`<br><small class="mut">${esc(cariAd(cariBul(h.cariId)))}</small>`:""}</td><td class="say" data-l="Eski">${h.eski!=null?tl(h.eski):"—"}</td><td class="say" data-l="Yeni"><b>${h.yeni!=null?tl(h.yeni):"—"}</b></td><td data-l="Kişi">${esc(h.kim)}</td><td data-l="Not"><small>${esc(h.not||"")}</small></td></tr>`).join("")}</tbody></table>${p.top?"":bosHtml("Kayıt yok","clock-rotate-left")}</div>${pagerHtml(p)}<p class="kb-alt-not">Liste fiyatı, ÖSF, grup iskontosu ve müşteriye özel fiyat değişikliklerinin tamamı silinemez şekilde tutulur.</p>`; }
  if(FYF.sekme==="ayar"){ const A=S.ayarlar.ticari; govde=`<div class="pc-body">${kbBant("bilgi","Fiyat gösterimi, ÖSF birimi ve online ödeme <b>Site Ayarları › Bayi Platformu</b> sekmesinden yönetilir.")}
    <div class="ozet-satir"><span>Alış fiyatı gösterimi</span><b>KDV ${esc(A.kdvGosterim.toLocaleLowerCase("tr"))} (büyük)</b></div><div class="ozet-satir"><span>ÖSF · kazanç · ÖSF tarihi</span><b>${[A.osfGoster,A.kazancGoster,A.osfTarihGoster].map(x=>x?"Açık":"Kapalı").join(" · ")}</b></div><div class="ozet-satir"><span>Yeni ürünlerde varsayılan ÖSF birimi</span><b>${esc(A.osfBirim)}</b></div><div class="ozet-satir"><span>Online ödeme</span><b>${A.odeme.kart?esc(A.odeme.saglayici)+" · "+esc(A.odeme.mod):"Kapalı"}</b></div>
    <button class="btn btn-acc btn-sm" data-fyayar style="margin-top:10px">${ico("sliders")} Site Ayarları › Bayi Platformu</button></div>`; }
  m.innerHTML=pageHead("Ürün Fiyat Yönetimi","Liste (perakende) fiyatı, gruba göre ticari alış fiyatı ve önerilen satış fiyatı (ÖSF) · üç fiyat birbirine karışmaz",`<button class="btn btn-ghost btn-sm" data-git="musteri-gruplari">${ico("layer-group")} Müşteri grupları</button><button class="btn btn-ghost btn-sm" data-git="urun-aktarim">${ico("file-excel")} Excel ile aktar</button>`)+
    `<div class="kpi-grid">${kpi("tags",S.urunler.filter(u=>u.osf).length,"ÖSF tanımlı ürün",`${S.urunler.filter(satilabilir).length} satılabilir ürün`,"info")}${kpi("clock-rotate-left",S.urunler.filter(u=>u.osfT>=gun7).length,"Son 7 günde ÖSF güncellendi","")}${kpi("chart-line","%"+(S.urunler.filter(satilabilir).reduce((a,u)=>a+osfHesap(u,{grup:"g-std",ozelFiyat:{}}).oran,0)/Math.max(1,S.urunler.filter(satilabilir).length)).toFixed(1),"Ortalama brüt kâr","standart bayi, maliyete göre","ok")}${kpi("user-pen",S.fiyatGecmis.length,"Fiyat değişikliği kaydı","")}</div>
    <section class="pnl-card">${sekmeHtml("fy",[["fiyat","Fiyatlar","tags"],["gecmis","Fiyat geçmişi","clock-rotate-left"],["ayar","Gösterim ayarları","sliders"]],FYF.sekme)}<div style="padding-top:12px">${govde}</div></section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="fy"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{ FYF.sekme=b.dataset.ad; FYF.sayfa=1; yenile(); }));
  [["fyQ","q"],["fyGq","gq"]].forEach(([id,k])=>{ const qi=$("#"+id); qi&&qi.addEventListener("input",()=>{ FYF[k]=qi.value; FYF.sayfa=1; const p=qi.selectionStart; yenile(); const n=$("#"+id); n.focus(); n.setSelectionRange(p,p); }); });
  $("#fyG")?.addEventListener("change",e=>{ FYF.grup=e.target.value; yenile(); });
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-fyf]"); if(c){ FYF.f=c.dataset.fyf; FYF.sayfa=1; return yenile(); }
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ FYF.sayfa=+pg.dataset.sayfa; return yenile(); }
    const gc=t.closest("[data-fygec]"); if(gc){ const u=urunBul(gc.dataset.fygec), l=S.fiyatGecmis.filter(h=>h.urunId===u.id); return cekmece({baslik:esc(u.ad),alt:"Fiyat geçmişi",govde:l.length?`<table class="kalem-tbl"><thead><tr><th>Zaman</th><th>Tür</th><th class="num">Eski</th><th class="num">Yeni</th><th>Kişi</th></tr></thead><tbody>${l.map(h=>`<tr><td>${tarih(h.t)}</td><td>${esc(h.tur)}${h.cariId?`<br><small class="mut">${esc(cariAd(cariBul(h.cariId)))}</small>`:""}</td><td class="num">${h.eski!=null?tl(h.eski):"—"}</td><td class="num"><b>${h.yeni!=null?tl(h.yeni):"—"}</b></td><td>${esc(h.kim)}</td></tr>`).join("")}</tbody></table>`:bosHtml("Bu ürünün fiyatı değişmedi","clock-rotate-left")}); }
    if(t.closest("[data-fytop]")){ const k=1+(Number($("#fyTop").value)||0)/100; m.querySelectorAll("[data-fyo]").forEach(x=>{ x.value=(Math.ceil(Number(x.value)*k*20)/20).toFixed(2); x.classList.add("is-kirli"); }); return toast("Yeni ÖSF'ler hazır · kaydedin","arrow-trend-up"); }
    if(t.closest("[data-fykaydet]")){ let n=0; const bugun=nowIso().slice(0,10);
      m.querySelectorAll("[data-fyl]").forEach(x=>{ const u=urunBul(x.dataset.fyl), v=r2(Number(x.value)); if(!(v>0)||v===u.fiyat) return; const sec=u.secenekler.find(s=>s.tip===u.varsayilan); S.fiyatGecmis.unshift({t:nowIso(),urunId:u.id,tur:"Liste",eski:u.fiyat,yeni:v,kim:AKTIF_KUL[AKTIF_ROL],not:""}); sec.fiyat=v; urunSenk(u); n++; });
      m.querySelectorAll("[data-fyu]").forEach(x=>{ const u=urunBul(x.dataset.fyu); if(x.value!==(u.osfU||"adet")){ S.fiyatGecmis.unshift({t:nowIso(),urunId:u.id,tur:"ÖSF birimi",eski:null,yeni:null,kim:AKTIF_KUL[AKTIF_ROL],not:`${u.osfU||"adet"} → ${x.value}`}); u.osfU=x.value; u.osfT=nowIso().slice(0,10); n++; } });
      m.querySelectorAll("[data-fyo]").forEach(x=>{ const u=urunBul(x.dataset.fyo), v=r2(Number(x.value)); if(!(v>0)||v===u.osf) return; S.fiyatGecmis.unshift({t:nowIso(),urunId:u.id,tur:"ÖSF",eski:u.osf,yeni:v,kim:AKTIF_KUL[AKTIF_ROL],not:""}); u.osf=v; u.osfT=bugun; n++; });
      if(!n) return toast("Değişiklik yok","circle-info");
      log("Fiyat değiştirdi","fiyat-yonetimi",`${n} fiyat (liste / ÖSF)`,"kritik"); toast(`${n} fiyat kaydedildi · fiyat geçmişine yazıldı`,"floppy-disk"); yenile(); }
    if(t.closest("[data-fyayar]")){ AF.sekme="bayi"; return git("ayarlar"); }
    if(t.closest("[data-fyakaydet]")){ const v=formVeri($("#fyA")); Object.assign(S.ayarlar.ticari,{kdvGosterim:v.kdvGosterim,osfGoster:v.osfGoster,kazancGoster:v.kazancGoster,osfTarihGoster:v.osfTarihGoster,osfNot:v.osfNot}); log("Ayar değiştirdi","fiyat-yonetimi","Bayi Platformu fiyat gösterimi"); toast("Kaydedildi","floppy-disk"); }
  };
};

/* ---------- TİCARİ MÜŞTERİ GÜVENLİĞİ: engelle, oturum kapat, işlem kaydı (Ticari Müşteri Alanı'ndan çağrılır) ---------- */
function ticariGuvenlik(c){
  cekmece({baslik:esc(cariAd(c)),alt:`${esc(c.kod||"")} · kullanıcı adı ${esc(c.giris.kullanici||"—")} · ${c.engelli?"engelli":"aktif"}`,genis:true,govde:`
    <div class="fsec" style="margin-top:0">Açık oturumlar (${c.oturumlar.length})</div>${c.oturumlar.length?`<table class="kalem-tbl"><thead><tr><th>Cihaz</th><th>Konum</th><th>Son işlem</th></tr></thead><tbody>${c.oturumlar.map(o=>`<tr><td>${esc(o.cihaz)}</td><td>${esc(o.konum)}</td><td>${tarih(o.t)}</td></tr>`).join("")}</tbody></table>`:bosHtml("Açık oturum yok","right-from-bracket")}
    <div class="fsec">Hesap ve işlem kaydı</div><ul class="zaman-cizgi">${(c.islemKaydi||[]).map(h=>`<li><b>${esc(h.a)}</b><small class="mut">${tarih(h.t)}</small></li>`).join("")||"<li>Kayıt yok</li>"}</ul>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-tgoturum ${c.oturumlar.length?"":"disabled"}>${ico("power-off")} Bütün oturumları kapat</button><button class="btn ${c.engelli?"btn-2":"btn-danger"} btn-sm" data-tgengel>${ico(c.engelli?"unlock":"ban")} ${c.engelli?"Engeli kaldır":"Hesabı engelle"}</button>`,
    acilis:cc=>{ cc.querySelector("[data-tgoturum]").addEventListener("click",()=>{ c.oturumlar=[]; c.islemKaydi.unshift({t:nowIso(),a:"Bütün oturumlar Azem tarafından kapatıldı"}); log("Oturumları kapattı","ticari-alan",cariAd(c),"kritik"); cekKapat(); toast("Oturumlar kapatıldı · bayi yeniden giriş yapmalı","power-off"); yenile(); });
      cc.querySelector("[data-tgengel]").addEventListener("click",()=>onayla({baslik:c.engelli?"Engel kaldırılsın mı?":"Hesap engellensin mi?",metin:c.engelli?"Bayi yeniden giriş yapabilir.":"Bayi Platformu'na giriş kapanır, açık oturumlar sonlanır. Cari ve siparişler korunur.",ok:c.engelli?"Engeli kaldır":"Engelle",tehlike:!c.engelli}).then(ok=>{ if(!ok) return; c.engelli=!c.engelli; if(c.engelli) c.oturumlar=[]; c.islemKaydi.unshift({t:nowIso(),a:c.engelli?"Hesap engellendi":"Engel kaldırıldı"}); log(c.engelli?"Engelledi":"Engeli kaldırdı","ticari-alan",cariAd(c),"kritik"); cekKapat(); toast(c.engelli?"Hesap engellendi":"Engel kaldırıldı","ban"); yenile(); })); }});
}

/* ---------- STOK BİLDİRİMLERİ VE SENKRONİZASYON (Stok ve Envanter sayfasına eklenir) ---------- */
function stokTicariKart(){
  const K=S.stokSenk, b=S.stokTalepleri.filter(x=>x.durum==="Bekliyor");
  return `<section class="pnl-card" style="margin-bottom:14px"><div class="pc-head"><span class="pc-title">${ico("arrows-rotate")} Stok senkronizasyonu ve stok bildirimleri</span><span class="mut" style="font-size:12px">${esc(K.kaynak)}</span></div>
    <div class="pc-body" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:14px">
      <div><div class="ozet-satir"><span>Durum</span><b>${K.aktif?pstat("Otomatik · "+K.aralik+" dk","ok"):pstat(K.durum||"Bağlanmadı","wait")}</b></div><div class="ozet-satir"><span>Bağlantı yöntemi</span><b style="text-align:right">${esc(K.yontem||"—")}</b></div><div class="ozet-satir"><span>Eşitlenecek alanlar</span><b style="text-align:right">${esc(K.alanlar.join(", "))}</b></div>${K.son?`<div class="ozet-satir"><span>Son senkronizasyon</span><b>${tarih(K.son)}</b></div>`:""}
        <p class="fhint">Bağlantı kurulana kadar stok ve fiyat <b>Excel ile Aktarım</b> ya da Hızlı stok güncelleme ile yüklenir.</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px">${K.aktif?`<button class="btn btn-2 btn-sm" data-ssenk>${ico("arrows-rotate")} Şimdi senkronize et</button>`:`<button class="btn btn-2 btn-sm" data-git="urun-aktarim">${ico("file-excel")} Excel ile stok yükle</button>`}<button class="btn btn-ghost btn-sm" data-ssayar>${ico("sliders")} Bağlantı ayarı</button>${K.kayit.length?`<button class="btn btn-ghost btn-sm" data-ssgec>${ico("list")} Kayıt</button>`:""}</div></div>
      <div><b style="display:block;margin-bottom:6px">Gelince haber ver talepleri (${b.length})</b>${b.length?b.map(x=>{ const u=urunBul(x.urunId), c=cariBul(x.cariId); return `<div class="ozet-satir"><span>${esc(u.ad)}<br><small class="mut">${esc(cariAd(c))} · ${tarih(x.t,false)} · stok ${u.stok}</small></span><button class="btn btn-ghost btn-xs" data-stbil="${x.id}" ${u.stok?"":"disabled"} title="${u.stok?"Bayiye bildirim gönder":"Stoğa girince gönderilir"}">${ico("bell")} Bildir</button></div>`; }).join(""):'<span class="mut">Bekleyen talep yok</span>'}<small class="mut">Ürün stoğa girince talep eden bayiye otomatik bildirim gider.</small></div>
    </div></section>`;
}
function stokTicariOlay(t){
  if(t.closest("[data-ssenk]")){ const K=S.stokSenk, n=rint(4,30); K.son=nowIso(); K.kayit.unshift({t:nowIso(),m:`${sayi(S.urunler.length)} ürün okundu · ${n} stok güncellendi`,d:"Tamam"}); log("Stok senkronizasyonu","stok",`${n} stok güncellendi`); toast(`Senkronizasyon tamam · ${n} stok güncellendi`,"arrows-rotate"); yenile(); return true; }
  if(t.closest("[data-ssayar]")){ AF.sekme="bayi"; git("ayarlar"); return true; }
  if(t.closest("[data-ssgec]")){ cekmece({baslik:"Senkronizasyon kaydı",alt:esc(S.stokSenk.kaynak),govde:`<table class="kalem-tbl"><thead><tr><th>Zaman</th><th>Sonuç</th><th>Durum</th></tr></thead><tbody>${S.stokSenk.kayit.map(k=>`<tr><td>${tarih(k.t)}</td><td>${esc(k.m)}</td><td>${pstat(k.d,k.d==="Tamam"?"ok":"warm")}</td></tr>`).join("")}</tbody></table>`}); return true; }
  const sb=t.closest("[data-stbil]"); if(sb){ const x=S.stokTalepleri.find(y=>y.id===sb.dataset.stbil); x.durum="Bildirildi"; log("Stok bildirimi gönderdi","stok",(urunBul(x.urunId)||{}).ad); toast("Bayiye “stoğa girdi” bildirimi gönderildi","bell"); yenile(); return true; }
  return false;
}

/* ---------- SİTE AYARLARI › BAYİ PLATFORMU ---------- */
AYAR_SEKME.splice(AYAR_SEKME.findIndex(x=>x[0]==="odeme")+1,0,["bayi","Bayi Platformu","store"]);
function bayiAyarPane(){
  const A=S.ayarlar.ticari, O=A.odeme, K=S.stokSenk;
  return `${kbBant("bilgi",`Bayi Platformu (${esc(A.platformAdres)}) için fiyat gösterimi, ÖSF, ödeme ve bağlantı ayarları. Değişiklik yeni sayfa açılışlarında geçerli olur.`)}
    <div class="fsec" style="margin-top:0">Fiyat gösterimi</div>
    <div class="fgrid">${frow("Alış fiyatı",sel("tc_kdv",[["Hariç","KDV hariç büyük, KDV dahil küçük"],["Dahil","KDV dahil büyük, KDV hariç küçük"]],A.kdvGosterim),{ipucu:"Ürün kartı, ürün sayfası, sepet, insert ve hızlı sipariş"})}${frow("Yeni ürünlerde ÖSF birimi",sel("tc_osfBirim",[["adet","Adet"],["paket","Paket"]],A.osfBirim),{ipucu:"Ürün bazında Fiyat ve ÖSF ekranından ya da ürün formundan değiştirilir"})}</div>
    ${tglRow("tc_osf",A.osfGoster,"Önerilen satış fiyatını (ÖSF) göster","")}${tglRow("tc_kazanc",A.kazancGoster,"Tahmini brüt kazancı ve oranı göster","Ürün kartı, sepet ve Kazanç ekranı")}${tglRow("tc_osfT",A.osfTarihGoster,"ÖSF son güncelleme tarihini göster","")}
    <div class="fgrid">${frow("“ÖSF güncellendi” süresi",`<div class="inp-suffix">${inp("tc_yeniGun",A.osfYeniGun,{tip:"number",ek:'min="1" max="60"'})}<span>gün</span></div>`)}${frow("ÖSF açıklaması",inp("tc_osfNot",A.osfNot),{ipucu:"Rekabet hukuku: ÖSF tavsiyedir"})}</div>
    <div class="fsec">Hesaplar</div>
    <div class="fgrid">${frow("Yeni hesapta varsayılan müşteri grubu",sel("tc_grup",S.musteriGruplari.map(g=>[g.id,`${g.ad} · %${g.isk}`]),A.varsayilanGrup))}${frow("Platform adresi",inp("tc_adres",A.platformAdres,{ro:true}),{ipucu:"Adres değişikliği geliştirici işidir"})}</div>
    <div class="fsec">Ödeme (Bayi Platformu sepeti)</div>
    ${tglRow("tc_kart",O.kart,"Kredi / banka kartı ile online ödeme","Sağlayıcının güvenli ödeme sayfasında alınır; kart bilgisi Azem'de tutulmaz")}
    <div class="fgrid">${frow("Ödeme sağlayıcısı",sel("tc_saglayici",[["iyzico","iyzico"],["PayTR","PayTR"]],O.saglayici))}${frow("Ortam",sel("tc_mod",[["Test","Test (sandbox)"],["Canlı","Canlı"]],O.mod),{ipucu:"Canlıya geçmek için Entegrasyonlar › Sanal POS anahtarları girilmeli"})}</div>
    ${tglRow("tc_taksit",O.taksit,"Taksit seçeneği","Sağlayıcının taksit tablosu ödeme sayfasında gösterilir")}${tglRow("tc_havale",O.havale,"Havale / EFT","")}${tglRow("tc_cari",O.cari,"Cari hesaptan (vadeli)","Yalnız açık hesabı olan bayi · limit kontrolü")}
    <div class="fsec">Sipariş durumunun bayiye görünen adları</div>
    <div style="overflow-x:auto"><table class="kalem-tbl" style="min-width:0;width:100%"><thead><tr><th>Panel durumu</th><th>Bayi Platformu'nda</th></tr></thead><tbody>${[["Aktarım bekliyor","Hazırlanıyor"],["Kargocuya aktarıldı","Kargoya verildi"],["Teslim alındı","Kargo teslim aldı"],["Dağıtımda","Yolda"],["Teslim edildi","Teslim edildi (mağazada: Teslim alındı)"],["Sorunlu / İade","Sorun bildirildi"]].map(([a,b])=>`<tr><td style="white-space:normal">${esc(a)}</td><td style="white-space:normal"><b>${esc(b)}</b></td></tr>`).join("")}</tbody></table></div>
    <div class="fsec">Stok senkronizasyonu</div>
    ${kbBant("uyari","Firmanın mevcut ticari programıyla bağlantı yazılım tamamlanınca kurulacak. O zamana kadar stok Excel ile yüklenir.")}
    <div class="fgrid">${frow("Kaynak",inp("ss_kaynak",K.kaynak))}${frow("Bağlantı yöntemi",inp("ss_yontem",K.yontem))}</div>
    <div class="fgrid">${frow("Eşitleme aralığı",`<div class="inp-suffix">${inp("ss_aralik",K.aralik,{tip:"number",ek:'min="5"'})}<span>dk</span></div>`)}<div class="frow"><label>&nbsp;</label>${tglRow("ss_aktif2",K.aktif,"Otomatik eşitleme açık","Bağlantı kurulunca açılır")}</div></div>`;
}
function bayiAyarKaydet(v){
  const A=S.ayarlar.ticari, once=JSON.stringify(A), onceS=JSON.stringify(S.stokSenk);
  if(v.tc_kdv===undefined) return;
  const yg=Number(v.tc_yeniGun)||7; if(yg<1||yg>60) return toast("“ÖSF güncellendi” süresi 1–60 gün olmalı","circle-exclamation"),false;
  if(!v.tc_kart&&!v.tc_havale&&!v.tc_cari) return toast("Bayi Platformu'nda en az bir ödeme yöntemi açık olmalı","circle-exclamation"),false;
  Object.assign(A,{kdvGosterim:v.tc_kdv,osfBirim:v.tc_osfBirim,osfGoster:v.tc_osf,kazancGoster:v.tc_kazanc,osfTarihGoster:v.tc_osfT,osfYeniGun:yg,osfNot:v.tc_osfNot||A.osfNot,varsayilanGrup:v.tc_grup,
    odeme:{kart:v.tc_kart,saglayici:v.tc_saglayici,mod:v.tc_mod,taksit:v.tc_taksit,havale:v.tc_havale,cari:v.tc_cari}});
  Object.assign(S.stokSenk,{kaynak:v.ss_kaynak||S.stokSenk.kaynak,yontem:v.ss_yontem||S.stokSenk.yontem,aralik:Math.max(5,Number(v.ss_aralik)||15),aktif:!!v.ss_aktif2});
  const en2=S.entegrasyonlar.find(x=>x.id==="en2"); if(en2) en2.saglayici=A.odeme.saglayici;
  if(once!==JSON.stringify(A)) log("Ayar değiştirdi","ayarlar",`Bayi Platformu · alış KDV ${A.kdvGosterim.toLocaleLowerCase("tr")} · ÖSF birimi ${A.osfBirim} · ödeme ${A.odeme.kart?A.odeme.saglayici+" ("+A.odeme.mod+")":"kart kapalı"}`,"kritik",JSON.parse(once),{...A});
  if(onceS!==JSON.stringify(S.stokSenk)) log("Ayar değiştirdi","ayarlar",`Stok senkronizasyonu · ${S.stokSenk.aktif?"açık":"kapalı"} · ${S.stokSenk.aralik} dk`);
  return true;
}

/* ---------- SİSTEM RAPORU › BAYİ PLATFORMU ---------- */
function bayiRapor(sip,kpiRow,tbl,bar){
  const ts=sip.filter(s=>(cariBul(s.cariId)||{}).tip==="Ticari"), cc={}, uc={};
  ts.forEach(s=>{ const t=sipToplam(s).genel; cc[s.cariId]=cc[s.cariId]||{c:0,n:0,son:s.tarih}; cc[s.cariId].c+=t; cc[s.cariId].n++; if(s.tarih>cc[s.cariId].son) cc[s.cariId].son=s.tarih;
    s.kalemler.forEach(k=>{ uc[k.urunId]=uc[k.urunId]||{c:0,n:0,kz:0}; uc[k.urunId].c+=k.adet*k.fiyat; uc[k.urunId].n+=k.adet; const u=urunBul(k.urunId); if(u&&u.osf){ const o=osfHesap(u,cariBul(s.cariId)); uc[k.urunId].kz+=o.brut*k.adet; } }); });
  const L=Object.entries(cc).sort((a,b)=>b[1].c-a[1].c), U=Object.entries(uc).sort((a,b)=>b[1].c-a[1].c), ciro=L.reduce((a,x)=>a+x[1].c,0);
  const I=[...S.insertler].sort((a,b)=>b.siparis-a.siparis);
  const govde=kpiRow(kpi("building-user",L.length,"Sipariş veren bayi",`${S.cariler.filter(c=>c.tip==="Ticari"&&c.giris&&c.giris.kullanici).length} hesap içinde`,"info"),kpi("turkish-lira-sign",tlK(ciro),"Ticari ciro (KDV dahil)",""),kpi("newspaper",sayi(S.insertler.reduce((a,x)=>a+x.siparis,0)),"Insert fiyatlı sipariş",`${sayi(S.insertler.reduce((a,x)=>a+x.tiklama,0))} ürün tıklaması`,"ok"),kpi("chart-line",tlK(U.reduce((a,x)=>a+x[1].kz,0)),"Bayilerin tahmini brüt kazancı","ÖSF ile satılırsa"))+
    `<section class="pnl-card"><div class="pc-head"><span class="pc-title">${ico("building-user")} Bayi bazında</span></div>${tbl(["Bayi","Grup","Sipariş","Ciro","Son sipariş"],L.slice(0,15).map(([id,x])=>{ const c=cariBul(id); return [esc(cariAd(c)),esc(grupBul(c.grup).ad),x.n,tl(x.c),tarih(x.son,false)]; }),[2,3],[1])}</section>
     <section class="pnl-card kb-ust-bosluk"><div class="pc-head"><span class="pc-title">${ico("boxes-stacked")} Ürün bazında (bayi alımı)</span></div>${tbl(["Ürün","Birim","Ciro","Bayi kazancı"],U.slice(0,12).map(([id,x])=>[esc((urunBul(id)||{ad:id}).ad),sayi(x.n),tl(x.c),tl(x.kz)]),[1,2,3],[3])}</section>
    <section class="pnl-card kb-ust-bosluk"><div class="pc-head"><span class="pc-title">${ico("newspaper")} Insert performansı</span></div>${tbl(["Insert","Tür","Görüntülenme","Tık","Sipariş","Dönüşüm"],I.map(x=>[esc(x.baslik),x.tur==="gunluk"?"Günlük":"Haftalık",sayi(x.goruntulenme),sayi(x.tiklama),sayi(x.siparis),x.tiklama?"%"+(x.siparis/x.tiklama*100).toFixed(1):"—"]),[2,3,4,5],[1])}</section>`;
  const csv=["bayi-raporu",["Bayi","Bayi kodu","Grup","Sipariş","Ciro"],L.map(([id,x])=>{ const c=cariBul(id); return [cariAd(c),c.kod,grupBul(c.grup).ad,x.n,r2(x.c)]; })];
  return {govde,csv};
}

/* ---------- SEPET FIRSATLARI (07.12.2026) ----------
   Sepet sayfasında, ödeme öncesi gösterilen fırsat ürünleri: bireysel sitenin sepeti ve Bayi Platformu sepeti.
   kaynak: karma = elle seçilenler önce + otomatik · otomatik · elle
   otomatik (bireysel) = indirimli ürünler (eski fiyatı olan), indirim oranına göre
   otomatik (bayi)     = bayiye açık, yayındaki insert fırsatları + müşteriye özel fiyatlı ürünler
   Her iki tarafta: müşterinin sepetindeki ürünler ve (seçilirse) stokta olmayanlar gösterilmez. */
(function sepetFirsatVeri(){
  S.ayarlar.sepetFirsat={
    bireysel:{aktif:true,baslik:"Sepetinize fırsat ürünleri",alt:"Bu hafta indirimde · tek dokunuşla sepete ekleyin",kaynak:"karma",urunler:["karton-bardak-7-oz-50-adet","jacobs-3u-1-arada-kahve-yumusak-icim-18-gr-40-adet"].filter(id=>urunBul(id)),adet:8,kargoEsik:true,stoksuzGizle:true,guncel:gunOnce(1,11,0),guncelleyen:"Ayşe Kaya"},
    bayi:{aktif:true,baslik:"Sepetinize fırsat ürünleri",alt:"Size açık insert fırsatları ve size özel fiyatlı ürünler",kaynak:"karma",urunler:[],adet:8,stoksuzGizle:true,guncel:gunOnce(1,11,0),guncelleyen:"Ayşe Kaya"},
    /* prototip örnek sayaçlar · yazılımda olay kaydından (POST /sepet/firsatlar/olay) hesaplanır */
    sayac:{bireysel:{gosterim:4812,ekleme:356,ciro:61840},bayi:{gosterim:1326,ekleme:214,ciro:187420}}
  };
})();
const SFF={sekme:"bireysel",cari:"",taslak:null};
function sfOnizle(tur,A,c){
  const stoklu=u=>!A.stoksuzGizle||u.stok>0, ozelOk=u=>!(u.ozelSatis&&u.ozelSatis.aktif)||hedefUygun(u.ozelSatis,c);
  const elle=(A.kaynak==="otomatik"?[]:A.urunler).map(urunBul).filter(u=>u&&satilabilir(u)&&stoklu(u)&&(tur==="bireysel"||ozelOk(u))).map(u=>({u,neden:"Elle seçildi"}));
  let oto=[];
  if(A.kaynak!=="elle"){
    if(tur==="bireysel") oto=S.urunler.filter(u=>satilabilir(u)&&stoklu(u)&&u.eski&&u.eski>u.fiyat).sort((a,b)=>(1-b.fiyat/b.eski)-(1-a.fiyat/a.eski)).map(u=>({u,neden:`İndirim %${Math.round((1-u.fiyat/u.eski)*100)}`}));
    else oto=S.urunler.filter(u=>satilabilir(u)&&stoklu(u)&&ozelOk(u)).map(u=>({u,t:ticariFiyat(u,c)})).filter(x=>x.t.kay.startsWith("Insert")||x.t.kay==="Özel").sort((a,b)=>(1-b.t.f/b.u.fiyat)-(1-a.t.f/a.u.fiyat)).map(x=>({u:x.u,neden:x.t.kay==="Özel"?"Müşteriye özel fiyat":x.t.kay.replace("Insert · ","Insert: ")+` · %${Math.round((1-x.t.f/x.u.fiyat)*100)}`,f:x.t.f}));
  }
  const ids=new Set(elle.map(x=>x.u.id));
  return [...elle,...oto.filter(x=>!ids.has(x.u.id))].slice(0,Math.max(1,A.adet));
}
P["sepet-firsatlari"] = m => {
  const ed=duzenleyebilir("sepet-firsatlari"), tur=SFF.sekme, K=S.ayarlar.sepetFirsat;
  if(!SFF.taslak||SFF.taslak._tur!==tur) SFF.taslak={...JSON.parse(JSON.stringify(K[tur])),_tur:tur};
  const A=SFF.taslak, T=S.cariler.filter(c=>c.tip==="Ticari"&&c.giris&&c.giris.kullanici);
  if(!SFF.cari) SFF.cari=(T.find(c=>c.kod==="AZM-1042")||T[0]||{}).id;
  const c=tur==="bayi"?cariBul(SFF.cari):null, L=sfOnizle(tur,A,c), Y=K.sayac[tur];
  m.innerHTML=pageHead("Sepet Fırsatları","Sepet sayfasında, ödeme öncesi gösterilen fırsat ürünleri · bireysel sitenin sepeti ve Bayi Platformu sepeti",ed?`<button class="btn btn-acc btn-sm" data-sfkaydet>${ico("floppy-disk")} Kaydet</button>`:"")+
  `<div class="kpi-grid">${kpi("bolt",K.bireysel.aktif&&K.bayi.aktif?"İkisinde açık":K.bireysel.aktif?"Yalnız bireysel":K.bayi.aktif?"Yalnız bayi":"Kapalı","Gösterim durumu","",K.bireysel.aktif||K.bayi.aktif?"ok":"warm")}${kpi("eye",sayi(Y.gosterim),"Sepette gösterim",tur==="bayi"?"Bayi sepeti · son 30 gün":"Bireysel sepet · son 30 gün","info")}${kpi("cart-plus",sayi(Y.ekleme),"Fırsattan sepete ekleme","%"+(Y.ekleme/Math.max(1,Y.gosterim)*100).toFixed(1)+" dönüşüm")}${kpi("turkish-lira-sign",tlK(Y.ciro),"Fırsattan gelen ciro","prototip örnek sayaç")}</div>
  <section class="pnl-card">${sekmeHtml("sf",[["bireysel","Bireysel sepet","user"],["bayi","Bayi sepeti","store"]],tur)}
   <div class="pc-body" style="display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:24px" id="sfGrid">
    <form id="sfF" novalidate>
      ${tglRow("aktif",A.aktif,tur==="bayi"?"Bayi Platformu sepetinde göster":"Bireysel sitenin sepetinde göster","Ürünler tablosunun altında, kupon alanından önce")}
      ${frow("Başlık",inp("baslik",A.baslik,{z:true,ph:"Sepetinize fırsat ürünleri"}),{z:true})}${frow("Alt metin",inp("alt",A.alt))}
      <div class="fgrid">${frow("Ürünler nereden gelsin",sel("kaynak",[["karma","Elle seçilenler önce, sonra otomatik"],["otomatik","Yalnız otomatik"],["elle","Yalnız elle seçilenler"]],A.kaynak),{ipucu:tur==="bayi"?"Otomatik: bayiye açık insert fırsatları + müşteriye özel fiyatlar":"Otomatik: indirimli ürünler (eski fiyatı olan), en yüksek indirim önce"})}${frow("En fazla ürün",`<div class="inp-suffix">${inp("adet",A.adet,{tip:"number",ek:'min="4" max="16"'})}<span>ürün</span></div>`)}</div>
      ${tglRow("stoksuzGizle",A.stoksuzGizle,"Stokta olmayanları gösterme","")}
      ${tur==="bireysel"?tglRow("kargoEsik",A.kargoEsik,"Kargo bedava eşiğine yaklaştır","Sepet "+tl(10000)+"'nin altındaysa kalan tutarı yazar, açığı kapatan ürünleri öne alır"):`<p class="fhint">Özel satış koşulu olan ürünler yalnız izinli bayilere gösterilir.</p>`}
      <div class="fsec">Elle seçilen ürünler (${A.urunler.length})</div>
      ${ed?`<div style="display:flex;gap:8px;margin-bottom:8px"><select class="finput" id="sfUr" style="flex:1"><option value="">Ürün seçin…</option>${S.urunler.filter(u=>satilabilir(u)&&!A.urunler.includes(u.id)).map(u=>`<option value="${u.id}">${esc(u.ad)} · ${esc(u.kod)}</option>`).join("")}</select><button type="button" class="btn btn-2 btn-sm" data-sfekle>${ico("plus")} Ekle</button></div>`:""}
      ${A.urunler.length?`<ol class="sf-liste" style="list-style:none;margin:0;padding:0;display:grid;gap:6px">${A.urunler.map((id,i)=>{ const u=urunBul(id); return `<li style="display:flex;gap:8px;align-items:center;border:1px solid var(--line);border-radius:10px;padding:8px 10px"><b style="width:20px">${i+1}</b><span style="flex:1;min-width:0">${esc(u?u.ad:id)}<br><small class="mut">${u?esc(u.kod)+" · "+tl(u.fiyat)+(u.stok?"":" · stok yok"):"ürün bulunamadı"}</small></span>${ed?iaBtn("arrow-up","Yukarı",`data-sfup="${i}" ${i?"":"disabled"}`)+iaBtn("arrow-down","Aşağı",`data-sfdown="${i}" ${i<A.urunler.length-1?"":"disabled"}`)+iaBtn("xmark","Çıkar",`data-sfsil="${i}"`):""}</li>`; }).join("")}</ol>`:`<p class="mut">Elle seçilen ürün yok${A.kaynak==="elle"?" · bu kaynakta en az bir ürün gerekir":""}.</p>`}
    </form>
    <div>
      <div class="fsec" style="margin-top:0">Önizleme · ${A.aktif?`${L.length} ürün`:"kapalı"}</div>
      ${tur==="bayi"?frow("Hangi bayi için",`<select class="finput" id="sfCari">${T.map(x=>`<option value="${x.id}" ${x.id===SFF.cari?"selected":""}>${esc(cariAd(x))} · ${esc(grupBul(x.grup).ad)}</option>`).join("")}</select>`,{ipucu:"Her bayi kendi fiyatına ve insert hedefine göre farklı liste görür"}):""}
      ${A.aktif?`<table class="kalem-tbl" style="min-width:0"><thead><tr><th>#</th><th>Ürün</th><th class="num">${tur==="bayi"?"Bayi fiyatı":"Fiyat"}</th><th>Neden</th></tr></thead><tbody>${L.map((x,i)=>`<tr><td>${i+1}</td><td style="white-space:normal">${esc(x.u.ad)}</td><td class="num">${tl(x.f||x.u.fiyat)}${tur==="bireysel"&&x.u.eski?`<br><small class="mut"><s>${tl(x.u.eski)}</s></small>`:""}</td><td style="white-space:normal"><small>${esc(x.neden)}</small></td></tr>`).join("")}</tbody></table>${L.length?"":bosHtml("Bu ayarla gösterilecek ürün yok","bolt")}`:bosHtml("Sepette fırsat bölümü kapalı","eye-slash")}
      <p class="fhint">Müşterinin sepetinde zaten olan ürünler listeden çıkarılır; yerine sıradaki ürün gelir.</p>
    </div>
   </div>
   <p class="kb-alt-not">Son değişiklik: ${tarih(K[tur].guncel)} · ${esc(K[tur].guncelleyen||"")}. Yazılımda: bireysel sepet GET /sepet/firsatlar, bayi sepeti GET /bayi/sepet/firsatlar; ayar PUT /panel/ayarlar/sepet_firsat.</p></section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="sf"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{ SFF.sekme=b.dataset.ad; SFF.taslak=null; yenile(); }));
  const f=$("#sfF");
  const oku=()=>{ const v=formVeri(f); Object.assign(A,{aktif:!!v.aktif,baslik:v.baslik,alt:v.alt,kaynak:v.kaynak,adet:Number(v.adet)||A.adet,stoksuzGizle:!!v.stoksuzGizle}); if(tur==="bireysel") A.kargoEsik=!!v.kargoEsik; };
  f.addEventListener("change",()=>{ oku(); yenile(); });
  $("#sfCari")?.addEventListener("change",e=>{ SFF.cari=e.target.value; yenile(); });
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-sfekle]")){ const id=$("#sfUr").value; if(!id) return toast("Ürün seçin","circle-exclamation"); oku(); A.urunler.push(id); return yenile(); }
    const up=t.closest("[data-sfup]"), dn=t.closest("[data-sfdown]"), sl=t.closest("[data-sfsil]");
    if(up||dn||sl){ oku(); const i=+(up||dn||sl).dataset[up?"sfup":dn?"sfdown":"sfsil"]; if(sl) A.urunler.splice(i,1); else { const j=up?i-1:i+1; [A.urunler[i],A.urunler[j]]=[A.urunler[j],A.urunler[i]]; } return yenile(); }
    if(t.closest("[data-sfkaydet]")){ oku();
      if(!zorunluKontrol(f)) return;
      if(!(A.adet>=4&&A.adet<=16)) return toast("En fazla ürün 4–16 arası olmalı","circle-exclamation");
      if(A.kaynak==="elle"&&!A.urunler.length) return toast("“Yalnız elle seçilenler” için en az bir ürün ekleyin","circle-exclamation");
      const once=JSON.stringify(K[tur]), {_tur,...yeni}=A; Object.assign(K[tur],yeni,{guncel:nowIso(),guncelleyen:AKTIF_KUL[AKTIF_ROL]});
      log("Ayar değiştirdi","sepet-firsatlari",`${tur==="bayi"?"Bayi sepeti":"Bireysel sepet"} · ${A.aktif?"açık":"kapalı"} · ${A.kaynak} · ${A.urunler.length} elle ürün · en fazla ${A.adet}`,"bilgi",JSON.parse(once),{...yeni});
      SFF.taslak=null; toast("Sepet fırsatları kaydedildi","bolt"); yenile(); }
  };
};
