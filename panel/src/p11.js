/* =========================================================
   EK GELİŞTİRMELER (Aralık 2026)
   1 Gramaja göre sipariş sınırı · 2 Excel ile ürün aktarımı · 3 Kargoya aktarım (kargo operasyonu p12)
   4 Puan sistemi · 5 Dönemsel hediye promosyonu · 6 Ticari / Bireysel ayrımı + Ticari müşteri alanı
   ========================================================= */

/* ---------- ortak yardımcılar ---------- */
function tcknGecerli(t){ t=String(t||""); if(!/^[1-9]\d{10}$/.test(t)) return false; const d=t.split("").map(Number);
  const tek=d[0]+d[2]+d[4]+d[6]+d[8], cift=d[1]+d[3]+d[5]+d[7]; if(((tek*7-cift)%10+10)%10!==d[9]) return false; return d.slice(0,10).reduce((a,b)=>a+b,0)%10===d[10]; }
function tcknYap(n9){ const d=String(n9).split("").map(Number); const tek=d[0]+d[2]+d[4]+d[6]+d[8], cift=d[1]+d[3]+d[5]+d[7]; d.push(((tek*7-cift)%10+10)%10); d.push(d.reduce((a,b)=>a+b,0)%10); return d.join(""); }
function gramajCoz(ad){ const m=String(ad||"").match(/(\d+(?:[.,]\d+)?)\s*(KG|GR|G|LT|L|ML|CL)(?![A-Za-zÇĞİÖŞÜçğıöşü])/i); if(!m) return null;
  const n=parseFloat(m[1].replace(",",".")), b=m[2].toUpperCase();
  if(b==="KG") return {deger:n*1000,tur:"g"}; if(b==="GR"||b==="G") return {deger:n,tur:"g"};
  if(b==="LT"||b==="L") return {deger:n*1000,tur:"ml"}; if(b==="CL") return {deger:n*10,tur:"ml"}; return {deger:n,tur:"ml"}; }
const gramajMetin = (g,tur="g") => !g?"—":(g>=1000?String(r2(g/1000)).replace(".",",")+(tur==="ml"?" lt":" kg"):String(g).replace(".",",")+(tur==="ml"?" ml":" gr"));
const sifreUret = () => { const h="ABCDEFGHJKLMNPRSTUVYZ", k="abcdefghjkmnprstuvyz", r="23456789"; const s=[h,k,r,h,k,r,k,r,h,k].map(x=>x[Math.floor(Math.random()*x.length)]).join(""); return s.slice(0,4)+"-"+s.slice(4); };

/* ---------- veri (sitedeki app.js / data.js ile birebir) ---------- */
(function ekVeri(){
  const A=S.ayarlar, ust=ad=>(S.kats.find(k=>k.ad===ad)||{}).id;
  /* 1 · sipariş sınırı: sitedeki LIMITS (kategori × bireysel/ticari, gram) */
  const L={"İçecekler":[60000,24000,600000],"Atıştırmalık":[15000,3000,200000],"Temel Gıda":[50000,20000,1000000],"Deterjan, Temizlik":[30000,10000,300000],"Kağıt, Islak Mendil":[25000,8000,250000],"Kişisel Bakım":[12000,3000,120000],"Ev, Yaşam":[10000,2000,100000]};
  A.siparisSinir={aktif:true,kategoriler:Object.fromEntries(Object.entries(L).map(([ad,[b,tn,tx]])=>[ust(ad),{bMax:b,tMin:tn,tMax:tx}]).filter(([k])=>k)),
    mesajEnAz:"Bu üründe en az {n} {birim} sipariş verilebilir",mesajEnFazla:"Bu üründe en fazla {n} {birim} sipariş verilebilir"};
  S.urunler.forEach(u=>{ if(!u.gramaj){ const g=gramajCoz(u.ad); u.gramaj=g?g.deger:0; u.gramajTur=g?g.tur:"g"; } u.sinir=u.sinir&&u.sinir.mod?u.sinir:{mod:"kategori",tMin:0,tMax:0}; u.puan=u.puan||0; });
  /* 4 · puan: sitedeki PT_TL=1 · sepette bakiyenin tamamı kullanılabilir */
  S.puanAyar={aktif:true,deger:1,minKullan:0,maxYuzde:100,kazanim:"Teslim edildiğinde",gecerlilikAy:12,tipler:{Bireysel:true,Ticari:true},kuponla:true,yuvarla:"Aşağı"};
  S.puanHar=[];
  const kazanc=s=>Math.round(s.kalemler.reduce((a,k)=>{ const u=urunBul(k.urunId); return a+(u&&u.puan?k.adet*u.puan*((k.birimAdet||1)/(u.adet||1)):0); },0));
  S.siparisler.forEach(s=>{ const p=kazanc(s); if(p>0) s.puanKazan=p; if(p>0&&s.durum==="Teslim edildi") S.puanHar.push({id:uid("ph"),t:s.tarih,cariId:s.cariId,tur:"Kazanım",puan:p,sipNo:s.no,not:"Teslim edildi"}); });
  /* sitedeki ptsLog ve hesap bakiyeleri (Elif Demir 450, Yıldız Gıda 3.200, Kuzey Market 820) */
  [["c3","2026-10-02T10:00:00","Kampanya",250,"Hoş geldin puanı"],["c3","2026-11-01T00:00:00","Süresi doldu",-40,"2025 Kasım puanlarının süresi doldu"],["c3","2026-11-15T10:00:00","Kampanya",80,"Kasım temizlik haftası ek puanı"],
   ["c1","2026-09-10T10:00:00","Kampanya",1500,"Bayi yıllık hedef primi"],["c1","2026-11-01T00:00:00","Süresi doldu",-120,"Süresi dolan puan"]].forEach(([c,t,tur,p,n])=>S.puanHar.push({id:uid("ph"),t:new Date(t).toISOString(),cariId:c,tur,puan:p,sipNo:"",not:n}));
  [["c1",3200],["c3",450],["c15",820]].forEach(([c,hedef])=>{ const b=S.puanHar.filter(h=>h.cariId===c).reduce((a,h)=>a+h.puan,0); if(b!==hedef) S.puanHar.push({id:uid("ph"),t:"2026-09-01T09:00:00.000Z",cariId:c,tur:"Açılış",puan:hedef-b,sipNo:"",not:"Açılış bakiyesi (mağaza kayıtlarından)"}); });
  S.puanHar.sort((a,b)=>b.t.localeCompare(a.t));
  /* 5 · dönemsel hediye kampanyaları: sitedeki PROMOS */
  S.hediyeler=[
    {id:"aralik-cakmak",ad:"Aralık hediyesi: 5.000 TL'ye çakmak bedava",aciklama:"5.000 TL ve üzeri alışverişe 50'li kutu çakmak hediye.",bas:"2026-12-01",bit:"2026-12-31",esik:5000,hedef:"Tümü",hediyeAd:"Çakmak 50'li Kutu",ikon:"fire-flame-curved",deger:275,urunId:"",stokLimit:0,aktif:true,olusturan:"Mehmet Azem",guncel:gunOnce(3,10,0)},
    {id:"yilbasi-bayi",ad:"Yılbaşı bayi kampanyası",aciklama:"15.000 TL ve üzeri bayi siparişine 1 koli kağıt havlu hediye.",bas:"2026-12-15",bit:"2027-01-05",esik:15000,hedef:"Ticari",hediyeAd:"Kağıt Havlu 12'li Koli",ikon:"toilet-paper",deger:340,urunId:"",stokLimit:0,aktif:true,olusturan:"Zeynep Satış",guncel:gunOnce(2,16,0)},
    {id:"kasim-temizlik",ad:"Kasım temizlik haftası",aciklama:"3.000 TL üzeri temizlik alışverişine bulaşık süngeri hediye.",bas:"2026-11-10",bit:"2026-11-30",esik:3000,hedef:"Tümü",hediyeAd:"Bulaşık Süngeri 10'lu",ikon:"soap",deger:60,urunId:"",stokLimit:0,aktif:true,olusturan:"Mehmet Azem",guncel:gunOnce(25,9,0)}];
  S.siparisler.forEach(s=>{ if(s.durum==="İptal") return; const g=s.tarih.slice(0,10), t=sipToplam(s).ara, c=cariBul(s.cariId);
    const ps=S.hediyeler.filter(h=>h.aktif&&h.bas<=g&&h.bit>=g&&(h.hedef==="Tümü"||h.hedef===(c&&c.tip))&&t>=h.esik);
    if(ps.length) s.hediye={promoId:ps.map(p=>p.id).join(","),urunId:"",ad:ps.map(p=>p.hediyeAd).join(", "),adet:ps.length}; });
  /* 3 · anlaşmalı kargo: kuyrukta / aktarıldı işaretleri */
  S.siparisler.forEach(s=>{ if(s.kargo&&s.kargo.takip) s.kargo.aktarim={durum:"Aktarıldı",t:s.kargo.sevk,gonderiNo:"G"+s.kargo.takip.slice(-7)}; });
  /* 6 · ticari / bireysel giriş ve fatura bilgileri */
  A.bayiIskonto=6; /* sitedeki DEALER_RATE 0.94 */
  A.uyelik={bireyselKayit:true,ticariKayit:"Bayilik talep formu",kodOnek:"AZM-",gecici:48,ilkGirisDegistir:true,kilitDeneme:5,sifreMin:8,sifreHarf:true,sifreRakam:true,
    faturaZorunlu:true,tcknZorunlu:true,alanlar:{ozet:true,hizliSiparis:true,siparisler:true,cari:true,kosullar:true,fatura:true,puan:true,adresFatura:true,favoriListe:true,iade:true}};
  S.cariler.forEach((c,i)=>{ const adr=(c.adresler.find(a=>a.varsayilan)||c.adresler[0]||{}).id||"";
    if(c.tip==="Ticari"){ c.fatura={unvan:c.firma,vd:c.vergiDairesi,vkn:c.vergiNo,yetkili:(c.ad+" "+c.soyad).trim(),adresId:adr,eFatura:i%3!==2};
      c.giris={kullanici:c.durum==="Onay Bekliyor"?"":c.kod,durum:c.durum==="Onay Bekliyor"?"Oluşturulmadı":(i===6?"Geçici şifre":(i===10?"Kilitli":"Aktif")),sifreT:c.durum==="Onay Bekliyor"?null:gunOnce(i===6?1:rint(40,300),11,0),olusturan:"Mehmet Azem"};
      c.alt=[]; c.acikHesap=c.vade>0; c.iskonto=c.segment==="Kurumsal Anlaşmalı"?8:A.bayiIskonto; c.fiyatListesi=`Bayi fiyatı · %${c.iskonto} iskonto`; }
    else { c.fatura={adSoyad:c.ad+" "+c.soyad,tckn:i===2?"10000000146":(i===4?"":tcknYap(String(1234567+i*1111).padEnd(9,"3").slice(0,9))),adresId:i===8?"":adr};
      c.giris={kullanici:c.email,durum:"Aktif",sifreT:c.kayit,olusturan:"Kendisi (Üye ol)"}; c.alt=[]; } });
  /* sitedeki şifre ve bayilik talepleri */
  S.bayiSifreTalep=[{id:"st1",kod:"AZM-2210",tel:"05332224455",t:gunOnce(0,9,12),durum:"Bekliyor"}];
})();
function faturaEksik(c){ const f=c.fatura||{}, adr=c.adresler.find(a=>a.id===f.adresId);
  if(c.tip==="Ticari") return [!f.unvan&&"Unvan",!(f.vd&&f.vd.length>=3)&&"Vergi dairesi",!/^\d{10,11}$/.test(f.vkn||"")&&"Vergi no",!adr&&"Fatura adresi"].filter(Boolean);
  return [!(f.adSoyad||"").trim()&&"Ad soyad",!tcknGecerli(f.tckn)&&"TC kimlik no",!adr&&"Fatura adresi"].filter(Boolean); }
const puanBakiye = cid => S.puanHar.filter(h=>h.cariId===cid).reduce((a,h)=>a+h.puan,0);

/* =========================================================
   1 · GRAMAJA GÖRE SİPARİŞ SINIRI
   ========================================================= */
/* sitedeki lim(p, mode, u): kategori sınırı (gram) · ticaride ürüne özel min–maks · bireysel üst sınır kategoriyi aşamaz */
function sinirHesap(u,tip="Ticari",birim){ const SS=S.ayarlar.siparisSinir; if(!u||!SS.aktif||(u.sinir&&u.sinir.mod==="yok")) return null;
  const kat=SS.kategoriler[u.kat&&u.kat[0]]; if(!kat) return null;
  const sec=u.secenekler.find(x=>x.tip===(birim||u.varsayilan))||{adet:u.adet||1}, ug=(u.gramaj||0)*(sec.adet||1); if(!ug) return null;
  const oz=u.sinir&&u.sinir.mod==="ozel"&&u.sinir.tMax>0;
  let [mn,mx]=tip==="Ticari"?(oz?[u.sinir.tMin,u.sinir.tMax]:[kat.tMin,kat.tMax]):[0,oz?Math.min(u.sinir.tMax,kat.bMax):kat.bMax];
  const minQ=Math.max(1,Math.ceil(mn/ug)), maxQ=Math.max(minQ,Math.floor(mx/ug));
  return {mn,mx,minQ,maxQ,ug,birim:sec.tip||u.varsayilan,kaynak:oz?"Ürüne özel (ticari)":"Kategori sınırı"}; }
function sinirMetin(u,tipVeyaLim){ const b=x=>x.toLocaleLowerCase("tr");
  const t=sinirHesap(u,"Ticari"), bi=sinirHesap(u,"Bireysel"); if(!t&&!bi) return "Sınırsız";
  return `Ticari ${sayi(t.minQ)}–${sayi(t.maxQ)} ${b(t.birim)} · Bireysel en fazla ${sayi(bi.maxQ)} ${b(bi.birim)}`; }
/* sepet / manuel sipariş kontrolü: [{urunId,adet,birim,birimAdet}] → hata listesi (aynı ürünün birimleri toplamda) */
function sinirKontrol(kalemler,tip="Ticari"){ const h=[], top={};
  kalemler.forEach(k=>{ const u=urunBul(k.urunId); if(!u) return; top[k.urunId]=(top[k.urunId]||0)+k.adet*(k.birimAdet||1)*(u.gramaj||0); });
  Object.entries(top).forEach(([id,g])=>{ const u=urunBul(id), L=sinirHesap(u,tip); if(!L) return; const w=L.birim.toLocaleLowerCase("tr");
    if(g<L.mn) h.push(`${u.ad}: ${tip.toLocaleLowerCase("tr")} siparişte en az ${sayi(L.minQ)} ${w}`);
    if(g>L.mx) h.push(`${u.ad}: ${tip.toLocaleLowerCase("tr")} siparişte en fazla ${sayi(L.maxQ)} ${w}`); });
  return h; }
const siparisAgirlik = s => s.kalemler.reduce((a,k)=>{ const u=urunBul(k.urunId); return a+(u?k.adet*(k.birimAdet||1)*(u.gramaj||0):0); },0);

/* =========================================================
   2 · EXCEL ile ÜRÜN AKTARIMI · .xlsx okuma/yazma (kütüphanesiz)
   ========================================================= */
const XL={
  async oku(buf){ const v=new DataView(buf), u8=new Uint8Array(buf); let e=-1;
    for(let i=u8.length-22;i>=Math.max(0,u8.length-66000);i--){ if(v.getUint32(i,true)===0x06054b50){ e=i; break; } }
    if(e<0) throw new Error("Excel dosyası okunamadı (zip yapısı yok)");
    const n=v.getUint16(e+10,true); let p=v.getUint32(e+16,true); const dosya={}, td=new TextDecoder();
    for(let i=0;i<n;i++){ const yon=v.getUint16(p+10,true), boy=v.getUint32(p+20,true), al=v.getUint16(p+28,true), ek=v.getUint16(p+30,true), yorum=v.getUint16(p+32,true), ofs=v.getUint32(p+42,true);
      const ad=td.decode(u8.subarray(p+46,p+46+al)); p+=46+al+ek+yorum;
      const ls=ofs+30+v.getUint16(ofs+26,true)+v.getUint16(ofs+28,true); dosya[ad]={yon,veri:u8.subarray(ls,ls+boy)}; }
    const metin=async ad=>{ const f=dosya[ad]; if(!f) return null; if(f.yon===0) return td.decode(f.veri);
      if(f.yon!==8) throw new Error("Desteklenmeyen sıkıştırma"); const ds=new Blob([f.veri]).stream().pipeThrough(new DecompressionStream("deflate-raw")); return await new Response(ds).text(); };
    const dp=x=>new DOMParser().parseFromString(x,"application/xml");
    const ss=[]; const sx=await metin("xl/sharedStrings.xml"); if(sx) dp(sx).querySelectorAll("si").forEach(si=>ss.push([...si.getElementsByTagName("t")].map(t=>t.textContent).join("")));
    let yol="xl/worksheets/sheet1.xml"; const wb=await metin("xl/workbook.xml"), rel=await metin("xl/_rels/workbook.xml.rels");
    if(wb&&rel){ const sh=dp(wb).getElementsByTagName("sheet")[0]; const rid=sh&&(sh.getAttribute("r:id")||sh.getAttributeNS("http://schemas.openxmlformats.org/officeDocument/2006/relationships","id"));
      const r=[...dp(rel).getElementsByTagName("Relationship")].find(x=>x.getAttribute("Id")===rid); if(r){ const t=r.getAttribute("Target").replace(/^\//,""); yol=t.startsWith("xl/")?t:"xl/"+t; } }
    const wx=await metin(yol); if(!wx) throw new Error("Çalışma sayfası bulunamadı");
    const kol=r=>{ const m=r.match(/^[A-Z]+/)[0]; let n=0; for(const ch of m) n=n*26+ch.charCodeAt(0)-64; return n-1; };
    const satirlar=[]; [...dp(wx).getElementsByTagName("row")].forEach(row=>{ const sat=[]; [...row.getElementsByTagName("c")].forEach(c=>{ const t=c.getAttribute("t"), vv=c.getElementsByTagName("v")[0]; let val="";
        if(t==="s") val=ss[+(vv&&vv.textContent)]??""; else if(t==="inlineStr") val=[...c.getElementsByTagName("t")].map(x=>x.textContent).join(""); else if(t==="b") val=vv&&vv.textContent==="1"?"Evet":"Hayır"; else val=vv?vv.textContent:"";
        sat[kol(c.getAttribute("r"))]=String(val).trim(); });
      satirlar.push(Array.from(sat,x=>x??"")); });
    return satirlar.filter(r=>r.some(x=>x!=="")); },
  crc(u8){ let c, t=XL._t||(XL._t=Array.from({length:256},(_,n)=>{ c=n; for(let k=0;k<8;k++) c=c&1?0xEDB88320^(c>>>1):c>>>1; return c>>>0; })); let crc=~0; for(let i=0;i<u8.length;i++) crc=t[(crc^u8[i])&255]^(crc>>>8); return (~crc)>>>0; },
  zip(dosyalar){ const te=new TextEncoder(), par=[], mer=[]; let ofs=0;
    dosyalar.forEach(([ad,ic])=>{ const a=te.encode(ad), d=te.encode(ic), crc=XL.crc(d), h=new DataView(new ArrayBuffer(30));
      h.setUint32(0,0x04034b50,true); h.setUint16(4,20,true); h.setUint16(8,0,true); h.setUint32(14,crc,true); h.setUint32(18,d.length,true); h.setUint32(22,d.length,true); h.setUint16(26,a.length,true);
      par.push(new Uint8Array(h.buffer),a,d); const m=new DataView(new ArrayBuffer(46));
      m.setUint32(0,0x02014b50,true); m.setUint16(4,20,true); m.setUint16(6,20,true); m.setUint32(16,crc,true); m.setUint32(20,d.length,true); m.setUint32(24,d.length,true); m.setUint16(28,a.length,true); m.setUint32(42,ofs,true);
      mer.push(new Uint8Array(m.buffer),a); ofs+=30+a.length+d.length; });
    const mb=mer.reduce((s,x)=>s+x.length,0), son=new DataView(new ArrayBuffer(22)); son.setUint32(0,0x06054b50,true); son.setUint16(8,dosyalar.length,true); son.setUint16(10,dosyalar.length,true); son.setUint32(12,mb,true); son.setUint32(16,ofs,true);
    return new Blob([...par,...mer,new Uint8Array(son.buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}); },
  yaz(sayfaAd,basliklar,satirlar,genislik=[]){ const x=s=>String(s??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;");
    const harf=i=>{ let s=""; i++; while(i){ const m=(i-1)%26; s=String.fromCharCode(65+m)+s; i=Math.floor((i-1)/26); } return s; };
    const hucre=(v,r,c,st)=>typeof v==="number"&&isFinite(v)?`<c r="${harf(c)}${r}"${st?` s="${st}"`:""}><v>${v}</v></c>`:`<c r="${harf(c)}${r}" t="inlineStr"${st?` s="${st}"`:""}><is><t xml:space="preserve">${x(v)}</t></is></c>`;
    const sat=[basliklar,...satirlar].map((s,r)=>`<row r="${r+1}">${s.map((v,c)=>hucre(v,r+1,c,r===0?1:0)).join("")}</row>`).join("");
    const cols=basliklar.map((b,i)=>`<col min="${i+1}" max="${i+1}" width="${genislik[i]||Math.max(12,String(b).length+4)}" customWidth="1"/>`).join("");
    return XL.zip([
      ["[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>`],
      ["_rels/.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ["xl/workbook.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${x(sayfaAd).slice(0,31)}" sheetId="1" r:id="rId1"/></sheets></workbook>`],
      ["xl/_rels/workbook.xml.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`],
      ["xl/styles.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF1B1464"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`],
      ["xl/worksheets/sheet1.xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols>${cols}</cols><sheetData>${sat}</sheetData></worksheet>`]]); },
  indir(ad,blob){ const a=document.createElement("a"); a.href=URL.createObjectURL(blob); a.download=ad; document.body.appendChild(a); a.click(); setTimeout(()=>{ URL.revokeObjectURL(a.href); a.remove(); },500); }
};
const AKT_ALAN=[ /* [anahtar, etiket, eşleşen başlıklar, örnek] */
  ["kod","Barkod / ürün kodu",["barkod","barcode","kod","ean","ürün kodu","urun kodu"],"196100001278"],["sku","Stok kodu (SKU)",["sku","stok kodu","stokkodu"],"AZM-1001"],["ad","Ürün adı",["ürün","ürün adı","urun","urun adi","ad","ürünadı"],"ÇAYKUR Rize Turist Çay 1 KG"],
  ["kisa","Kısa ad",["kısa ad","kisa ad"],"Rize Turist 1 kg"],["marka","Marka",["marka","brand"],"ÇAYKUR"],["kategori","Kategori",["kategori","kategori yolu"],"İçecekler > Çay"],
  ["varsayilan","Varsayılan çeşit",["varsayılan çeşit","varsayilan cesit","birim","satış birimi"],"Koli"],["fiyat","Fiyat (TL) · varsayılan çeşit",["fiyat (tl)","fiyat","satış fiyatı"],""],["adetF","Adet fiyatı",["adet fiyatı","adet fiyati"],""],["paketF","Paket fiyatı",["paket fiyatı","paket fiyati"],""],["paketA","Paket içi adet",["paket içi adet","paket ici adet"],""],
  ["koliF","Koli fiyatı",["koli fiyatı","koli fiyati"],"2.450,00"],["koliA","Koli içi adet",["koli içi adet","koli ici adet"],"6"],["eski","Eski fiyat",["eski fiyat"],""],["kdv","KDV",["kdv","kdv oranı"],"1"],
  ["stok","Stok",["stok","stok adedi"],"120"],["kritik","Kritik eşik",["kritik eşik","kritik"],"10"],["gramaj","Birim gramaj (g/ml)",["gramaj","ağırlık","hacim","gramaj / hacim","birim gramaj (g/ml)","birim gramaj"],"1000"],["tMin","Min sipariş (kg) · ticari",["min sipariş (kg)","min sipariş","en az sipariş (kg)"],""],["tMax","Maks sipariş (kg) · ticari",["maks sipariş (kg)","maks sipariş","en fazla sipariş (kg)"],""],
  ["puan","Puan",["puan"],"20"],["aktif","Aktif",["aktif","satışta"],"Evet"],["aciklama","Açıklama",["açıklama","aciklama"],""],
  ["osf","Önerilen satış fiyatı (ÖSF)",["ösf","osf","önerilen satış fiyatı","onerilen satis fiyati","tavsiye satış fiyatı","tavsiye fiyat","raf fiyatı"],"62,50"],["alis","Alış (maliyet) fiyatı",["alış fiyatı","alis fiyati","alış","maliyet","maliyet fiyatı"],"1.820,00"]];
const AKF={adim:1,dosya:"",satirlar:null,eslem:{},anahtar:"kod",yeni:"pasif",bos:"koru",onizleme:null,sonuc:null,f:"Tümü"};
S.aktarimlar=[{dosya:"azem-fiyat-listesi-kasim.xlsx",t:gunOnce(6,10,20),kisi:"Mehmet Azem",yeni:3,guncel:41,hata:2,degismeyen:0},{dosya:"stok-sayim-ekim.xlsx",t:gunOnce(33,17,5),kisi:"Emre Depo",yeni:0,guncel:44,hata:0,degismeyen:1}];
function aktSayi(v){ if(v===undefined||v===null||String(v).trim()==="") return null; let s=String(v).trim().replace(/[₺\s]/g,""); if(/,\d{1,2}$/.test(s)) s=s.replace(/\./g,"").replace(",","."); else if(/^\d{1,3}(\.\d{3})+$/.test(s)) s=s.replace(/\./g,""); const n=Number(s); return isNaN(n)?NaN:n; }
function aktKatBul(m){ if(!m) return null; const p=m.split(/\s*[>›\/]\s*/).filter(Boolean).map(x=>x.toLocaleLowerCase("tr")); const h=katHepsi(); const son=p[p.length-1];
  const ad=h.filter(x=>x.k.ad.toLocaleLowerCase("tr")===son); if(!ad.length) return null; if(ad.length===1||p.length===1) return ad[0].k.id; return (ad.find(x=>x.ust&&x.ust.ad.toLocaleLowerCase("tr")===p[p.length-2])||ad[0]).k.id; }
function aktOnizle(){
  const [bas,...veri]=AKF.satirlar, E=AKF.eslem, al=(r,k)=>E[k]!==undefined&&E[k]!==""?r[+E[k]]??"":undefined, sonuc=[], gorulen=new Set();
  veri.forEach((r,i)=>{ const sat={no:i+2,degisim:[],hata:[],uyari:[],r}; const anah=String(al(r,AKF.anahtar)||"").trim();
    if(!anah){ sat.hata.push((AKF.anahtar==="kod"?"Barkod":"SKU")+" boş"); sat.durum="Hatalı"; return sonuc.push(sat); }
    if(gorulen.has(anah)){ sat.hata.push("Dosyada aynı "+(AKF.anahtar==="kod"?"barkod":"SKU")+" ikinci kez"); } gorulen.add(anah);
    const u=S.urunler.find(x=>x[AKF.anahtar]===anah); sat.u=u; sat.anah=anah; sat.ad=al(r,"ad")||(u&&u.ad)||"";
    if(!u&&!al(r,"ad")) sat.hata.push("Yeni ürün için Ürün adı gerekli");
    const deg=(et,once,sonra)=>{ if(String(once??"")!==String(sonra??"")) sat.degisim.push([et,once,sonra]); };
    const sayiAl=(k,et,min=0)=>{ const v=al(r,k); if(v===undefined||v==="") return undefined; const n=aktSayi(v); if(isNaN(n)||n<min){ sat.hata.push(`${et} sayı değil: "${v}"`); return undefined; } return n; };
    const p={}; ["kisa","marka","aciklama"].forEach(k=>{ const v=al(r,k); if(v!==undefined&&(v!==""||AKF.bos==="temizle")) p[k]=v; });
    if(al(r,"ad")) p.ad=al(r,"ad"); if(AKF.anahtar==="kod"&&al(r,"sku")) p.sku=al(r,"sku"); if(AKF.anahtar==="sku"&&al(r,"kod")) p.kod=al(r,"kod");
    const vs=al(r,"varsayilan"); if(vs){ const t=["Adet","Paket","Koli"].find(x=>x.toLocaleLowerCase("tr")===vs.toLocaleLowerCase("tr")); if(t) p.varsayilan=t; else sat.hata.push(`Varsayılan çeşit Adet, Paket ya da Koli olmalı: "${vs}"`); }
    [["adetF","Adet fiyatı"],["paketF","Paket fiyatı"],["koliF","Koli fiyatı"],["eski","Eski fiyat"],["stok","Stok"],["kritik","Kritik eşik"],["paketA","Paket içi adet",2],["koliA","Koli içi adet",2],["tMin","Min sipariş (kg)"],["tMax","Maks sipariş (kg)"],["fiyat","Fiyat (TL)"],["puan","Puan"]].forEach(([k,et,mn])=>{ const n=sayiAl(k,et,mn||0); if(n!==undefined) p[k]=n; });
    if(p.fiyat!==undefined){ const vr=p.varsayilan||(S.urunler.find(x=>x[AKF.anahtar]===al(r,AKF.anahtar))||{}).varsayilan||"Koli", fk={Adet:"adetF",Paket:"paketF",Koli:"koliF"}[vr]; if(p[fk]===undefined) p[fk]=p.fiyat; delete p.fiyat; }
    if(p.tMin!==undefined&&p.tMax!==undefined&&p.tMax>0&&p.tMin>=p.tMax) sat.hata.push("Min sipariş, maks siparişten küçük olmalı");
    const of=sayiAl("osf","ÖSF"); if(of!==undefined) p.osf=of; const as=sayiAl("alis","Alış fiyatı"); if(as!==undefined) p.alis=as;
    const kd=sayiAl("kdv","KDV"); if(kd!==undefined){ if([0,1,10,20].includes(kd)) p.kdv=kd; else sat.hata.push("KDV 0, 1, 10 ya da 20 olmalı"); }
    const km=al(r,"kategori"); if(km){ const id=aktKatBul(km); if(id) p.kat=katIdYolu(id); else sat.uyari.push(`Kategori bulunamadı: "${km}" · kategorisiz kalır`); }
    const gm=al(r,"gramaj"); if(gm){ const g=gramajCoz(/^\d+([.,]\d+)?$/.test(gm)?gm+" gr":gm); if(g){ p.gramaj=g.deger; p.gramajTur=g.tur; } else sat.uyari.push(`Gramaj anlaşılamadı: "${gm}"`); }
    const ak=al(r,"aktif"); if(ak) p.aktif=/^(evet|e|1|true|aktif|var)$/i.test(ak);
    [["paketF","paketA","Paket","Paket"],["koliF","koliA","Koli","Koli"]].forEach(([fk,ak,t,et])=>{ if(p[fk]>0&&!p[ak]){ const mev=u&&u.secenekler.find(z=>z.tip===t); if(!(mev&&mev.adet>1)) sat.hata.push(`${et} fiyatı için “${et} içi adet” gerekli`); } });
    sat.p=p;
    if(u){ const sf=t=>(u.secenekler.find(s=>s.tip===t)||{}).fiyat;
      ["ad","kisa","marka","aciklama","sku","kod"].forEach(k=>{ if(p[k]!==undefined) deg({ad:"Ürün adı",kisa:"Kısa ad",marka:"Marka",aciklama:"Açıklama",sku:"SKU",kod:"Barkod"}[k],u[k],p[k]); });
      [["adetF","Adet","Adet fiyatı"],["paketF","Paket","Paket fiyatı"],["koliF","Koli","Koli fiyatı"]].forEach(([k,t,et])=>{ if(p[k]!==undefined) deg(et,sf(t)?tl(sf(t)):"—",p[k]?tl(p[k]):"—"); });
      [["stok","Stok"],["kritik","Kritik eşik"],["kdv","KDV"],["puan","Puan"]].forEach(([k,et])=>{ if(p[k]!==undefined) deg(et,u[k],p[k]); });
      if(p.eski!==undefined) deg("Eski fiyat",u.eski?tl(u.eski):"—",p.eski?tl(p.eski):"—");
      if(p.varsayilan) deg("Varsayılan çeşit",u.varsayilan,p.varsayilan); if(p.kat) deg("Kategori",katYol(u.kat),katYol(p.kat));
      if(p.gramaj!==undefined) deg("Gramaj",gramajMetin(u.gramaj,u.gramajTur),gramajMetin(p.gramaj,p.gramajTur)); if(p.tMin!==undefined||p.tMax!==undefined) deg("Ticari sınır (kg)",u.sinir&&u.sinir.mod==="ozel"?`${u.sinir.tMin/1000}–${u.sinir.tMax/1000}`:"kategori",`${p.tMin??"—"}–${p.tMax??"—"}`);
      if(p.osf!==undefined) deg("ÖSF",u.osf?tl(u.osf):"—",p.osf?tl(p.osf):"—"); if(p.alis!==undefined) deg("Alış fiyatı",u.alis?tl(u.alis):"—",p.alis?tl(p.alis):"—");
      if(p.aktif!==undefined) deg("Aktif",u.aktif?"Evet":"Hayır",p.aktif?"Evet":"Hayır");
      if(p.kod&&S.urunler.some(x=>x!==u&&x.kod===p.kod)) sat.hata.push("Barkod başka üründe kayıtlı: "+p.kod); }
    else { if(AKF.anahtar==="kod"&&S.urunler.some(x=>x.sku===p.sku&&p.sku)) sat.hata.push("SKU başka üründe kayıtlı"); if(AKF.yeni==="yok") sat.uyari.push("Yeni ürün ekleme kapalı · atlanır");
      if(!["adetF","paketF","koliF"].some(k=>p[k]>0)) sat.uyari.push("Fiyat yok · sitede “Fiyat bilgisi yok” görünür"); }
    sat.durum=sat.hata.length?"Hatalı":(!u?(AKF.yeni==="yok"?"Atlanacak":"Yeni"):(sat.degisim.length?"Güncellenecek":"Değişmeyen"));
    sonuc.push(sat); });
  AKF.onizleme=sonuc; }
function aktUygula(){
  const l=AKF.onizleme.filter(x=>x.durum==="Yeni"||x.durum==="Güncellenecek"); let y=0,g=0;
  l.forEach(x=>{ const p=x.p; let u=x.u;
    if(!u){ const vars=p.varsayilan||(p.koliF?"Koli":(p.paketF?"Paket":"Adet")); const ic=vars==="Koli"?(p.koliA||12):(vars==="Paket"?(p.paketA||6):1);
      let id=slug(p.ad); if(urunBul(id)) id+="-"+String(x.anah).slice(-4);
      u=urunSenk({id,ad:p.ad,kisa:"",marka:"",kod:AKF.anahtar==="kod"?x.anah:(p.kod||""),sku:AKF.anahtar==="sku"?x.anah:(p.sku||"AZM-"+(1000+S.urunler.length+1)),varsayilan:vars,secenekler:secenekKur(vars,ic,0),eski:null,kdv:S.ayarlar.varsayilanKdv||20,moq:1,kademe:[],stok:0,kritik:10,raf:"",stokTakip:true,aktif:AKF.yeni==="aktif",kat:[],satis:0,goruntulenme:0,gorsel:[],oneCikan:false,rozet:"",aciklama:"",gramaj:0,gramajTur:"g",sinir:{mod:"kural",adet:0},puan:0});
      S.urunler.unshift(u); y++; } else g++;
    ["ad","kisa","marka","aciklama","sku","kod","kdv","eski","kat","gramaj","gramajTur","puan","aktif"].forEach(k=>{ if(p[k]!==undefined&&!(k==="aktif"&&x.durum==="Yeni")) u[k]=k==="eski"?(p.eski||null):p[k]; });
    if(!x.u&&!u.gramaj){ const gg=gramajCoz(u.ad); if(gg){ u.gramaj=gg.deger; u.gramajTur=gg.tur; } }
    if(p.stok!==undefined){ const once=u.stok; u.stok=p.stok; if(x.u&&once!==p.stok) S.stokHar.unshift({id:uid("h"),tarih:nowIso(),urunId:u.id,tip:"Düzeltme",adet:p.stok-once,aciklama:"Excel aktarımı · "+AKF.dosya,kullanici:AKTIF_KUL[AKTIF_ROL]}); }
    if(p.osf!==undefined&&p.osf!==u.osf){ S.fiyatGecmis&&S.fiyatGecmis.unshift({t:nowIso(),urunId:u.id,tur:"ÖSF",eski:u.osf??null,yeni:p.osf,kim:AKTIF_KUL[AKTIF_ROL],not:"Excel aktarımı · "+AKF.dosya}); u.osf=p.osf; u.osfT=nowIso().slice(0,10); u.osfU=u.osfU||"adet"; }
    if(p.alis!==undefined) u.alis=p.alis;
    if(p.kritik!==undefined) u.kritik=p.kritik; if(p.tMin!==undefined||p.tMax!==undefined){ const es=u.sinir&&u.sinir.mod==="ozel"?u.sinir:{tMin:0,tMax:0}; u.sinir={mod:"ozel",tMin:p.tMin!==undefined?Math.round(p.tMin*1000):es.tMin,tMax:p.tMax!==undefined?Math.round(p.tMax*1000):es.tMax}; }
    [["Adet","adetF",null],["Paket","paketF","paketA"],["Koli","koliF","koliA"]].forEach(([t,fk,ak])=>{ const s=u.secenekler.find(z=>z.tip===t); if(p[fk]!==undefined){ s.fiyat=p[fk]; s.aktif=p[fk]>0||s.aktif; s.kaynak="Azem"; } if(ak&&p[ak]) s.adet=p[ak]; });
    if(p.varsayilan&&u.secenekler.find(s=>s.tip===p.varsayilan&&s.aktif)) u.varsayilan=p.varsayilan; urunSenk(u);
    if(u.marka&&!S.markalar.some(b=>b.ad===u.marka)) S.markalar.push({id:uid("b"),ad:u.marka,slug:slug(u.marka),aktif:true,logo:"",aciklama:""}); });
  const say=d=>AKF.onizleme.filter(x=>x.durum===d).length;
  AKF.sonuc={yeni:y,guncel:g,hata:say("Hatalı"),degismeyen:say("Değişmeyen")+say("Atlanacak")};
  S.aktarimlar.unshift({dosya:AKF.dosya,t:nowIso(),kisi:AKTIF_KUL[AKTIF_ROL],...AKF.sonuc});
  log("Excel aktarımı","urunler",`${AKF.dosya} · ${g} güncellendi · ${y} yeni${AKF.yeni==="pasif"?" (pasif)":""} · ${AKF.sonuc.hata} hatalı satır atlandı`,"kritik");
  AKF.adim=4; toast(`${g} ürün güncellendi, ${y} yeni ürün eklendi`,"file-excel"); yenile(); }
function urunXlsx(l=S.urunler){ const sf=(u,t)=>{const s=u.secenekler.find(x=>x.tip===t);return s&&s.aktif&&s.fiyat?s.fiyat:"";}, sa=(u,t)=>{const s=u.secenekler.find(x=>x.tip===t);return s&&s.aktif?s.adet:"";};
  return XL.yaz("Ürünler",AKT_ALAN.map(a=>a[1]),l.map(u=>[u.kod,u.sku,u.ad,u.kisa,u.marka,katYol(u.kat).replace(/ › /g," > "),u.varsayilan,sf(u,u.varsayilan),sf(u,"Adet"),sf(u,"Paket"),sa(u,"Paket"),sf(u,"Koli"),sa(u,"Koli"),u.eski??"",u.kdv,u.stok,u.kritik,u.gramaj||"",u.sinir&&u.sinir.mod==="ozel"?u.sinir.tMin/1000:"",u.sinir&&u.sinir.mod==="ozel"?u.sinir.tMax/1000:"",u.puan||"",u.aktif?"Evet":"Hayır",u.aciklama,u.osf||"",u.alis||""]),[16,12,40,20,14,30,14,12,12,12,12,12,12,10,6,8,10,12,12,12,8,8,40,14,14]); }
async function aktDosya(f){
  if(!f) return; AKF.dosya=f.name;
  try{ let rows;
    if(/\.xlsx$/i.test(f.name)) rows=await XL.oku(await f.arrayBuffer());
    else if(/\.(csv|txt)$/i.test(f.name)){ const t=await f.text(); const ay=(t.split("\n")[0].match(/;/g)||[]).length>=(t.split("\n")[0].match(/,/g)||[]).length?";":","; rows=t.replace(/^﻿/,"").split(/\r?\n/).filter(x=>x.trim()).map(x=>{ const o=[]; let c="",q=false; for(const ch of x){ if(ch==='"') q=!q; else if(ch===ay&&!q){ o.push(c.trim()); c=""; } else c+=ch; } o.push(c.trim()); return o; }); }
    else if(/\.xls$/i.test(f.name)) throw new Error("Eski .xls biçimi desteklenmiyor; Excel'de “Farklı Kaydet › Excel Çalışma Kitabı (.xlsx)” ile kaydedin");
    else throw new Error("Yalnız .xlsx ya da .csv yükleyin");
    if(rows.length<2) throw new Error("Dosyada başlık satırı ve en az bir ürün satırı olmalı");
    AKF.satirlar=rows; AKF.eslem={}; const bas=rows[0].map(b=>String(b).toLocaleLowerCase("tr").trim());
    AKT_ALAN.forEach(([k,,es])=>{ const i=bas.findIndex(b=>es.includes(b)); if(i>=0&&!Object.values(AKF.eslem).includes(String(i))) AKF.eslem[k]=String(i); });
    AKF.adim=2; AKF.onizleme=null; AKF.sonuc=null; yenile();
  }catch(err){ toast(err.message,"circle-exclamation"); }
}
P["urun-aktarim"] = m => {
  const ed=duzenleyebilir("urun-aktarim");
  const ADIM=[["1","Dosya"],["2","Sütun eşleme"],["3","Önizleme"],["4","Sonuç"]];
  const adimHtml=`<ol class="adimlar">${ADIM.map(([n,t])=>`<li class="${+n===AKF.adim?"is-on":(+n<AKF.adim?"is-tamam":"")}"><span>${+n<AKF.adim?ico("check"):n}</span>${t}</li>`).join("")}</ol>`;
  let govde="";
  if(AKF.adim===1) govde=`<div class="pc-body"><label class="yukle-alan" id="akAlan" style="min-height:170px">${ico("file-excel")}<b>Excel dosyasını seçin</b> veya sürükleyip bırakın<br><small>.xlsx (Excel 2007 ve sonrası) ya da .csv · ilk satır sütun başlıkları · tek sayfa okunur</small><input type="file" id="akDosya" accept=".xlsx,.csv,.txt,.xls" hidden></label>
    <div class="fgrid-3" style="margin-top:18px">${frow("Ürünler neye göre eşleşsin?",sel("akAnahtar",[["kod","Barkod"],["sku","Stok kodu (SKU)"]],AKF.anahtar))}${frow("Dosyada olup panelde olmayan ürünler",sel("akYeni",[["pasif","Pasif olarak ekle (önerilen)"],["aktif","Aktif olarak ekle"],["yok","Ekleme, atla"]],AKF.yeni))}${frow("Boş hücreler",sel("akBos",[["koru","Mevcut değeri koru"],["temizle","Metin alanlarını temizle"]],AKF.bos),{ipucu:"Fiyat ve stokta boş hücre hiçbir zaman sıfırlanmaz"})}</div>
    ${kbBant("bilgi",`Şablonu indirip doldurabilir ya da mevcut ürünleri Excel'e aktarıp düzenleyerek geri yükleyebilirsiniz. Sütun adları farklıysa bir sonraki adımda eşleştirirsiniz. Fiyatlar <b>KDV dahil</b>; ondalık ayraç virgül ya da nokta olabilir.`)}</div>`;
  if(AKF.adim===2){ const [bas,...veri]=AKF.satirlar; const ops=[["","— Kullanma —"],...bas.map((b,i)=>[String(i),`${String.fromCharCode(65+i%26)} · ${b||"(başlıksız)"}`])];
    const eksik=!AKF.eslem[AKF.anahtar];
    govde=`<div class="pc-body"><div class="ozet-satir" style="border:0"><span><b style="color:var(--ink)">${esc(AKF.dosya)}</b> · ${sayi(veri.length)} ürün satırı · ${bas.length} sütun</span><button class="pc-link" data-akbas>Başka dosya seç</button></div>
      ${eksik?kbBant("uyari",`Eşleşme anahtarı (<b>${AKF.anahtar==="kod"?"Barkod":"SKU"}</b>) için bir sütun seçin.`):""}</div>
      <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Panel alanı</th><th>Excel sütunu</th><th>İlk satırdaki değer</th></tr></thead><tbody>
      ${AKT_ALAN.map(([k,et])=>`<tr><td class="t-ana"><b>${esc(et)}</b>${k===AKF.anahtar?' <span class="etk">eşleşme anahtarı</span>':""}${k==="ad"?' <small class="mut">yeni ürün için zorunlu</small>':""}</td><td data-l="Excel sütunu"><select class="finput" data-eslem="${k}" style="min-width:220px">${ops.map(([v,t])=>`<option value="${esc(v)}" ${String(AKF.eslem[k]??"")===v?"selected":""}>${esc(t)}</option>`).join("")}</select></td><td data-l="Örnek"><span class="mut">${AKF.eslem[k]!==undefined&&AKF.eslem[k]!==""?esc(String(veri[0][+AKF.eslem[k]]??"")).slice(0,60)||"(boş)":"—"}</span></td></tr>`).join("")}
      </tbody></table></div><div class="pc-body" style="display:flex;justify-content:flex-end;gap:8px"><button class="btn btn-ghost btn-sm" data-akbas>Geri</button><button class="btn btn-acc btn-sm" data-akonizle ${eksik?"disabled":""}>${ico("eye")} Önizle</button></div>`; }
  if(AKF.adim===3){ const O=AKF.onizleme, say=d=>O.filter(x=>d==="Tümü"||x.durum===d).length, l=O.filter(x=>AKF.f==="Tümü"||x.durum===AKF.f), p=sayfala(l,AKF.sayfa||1,15); AKF.sayfa=p.sayfa;
    const DS={"Yeni":"","Güncellenecek":"zamanli","Değişmeyen":"taslak","Hatalı":"hata","Atlanacak":"taslak"};
    govde=`<div class="filter-bar">${chipHtml(["Tümü","Yeni","Güncellenecek","Değişmeyen","Hatalı","Atlanacak"].filter(d=>d==="Tümü"||say(d)).map(d=>[d,d,say(d)]),AKF.f,"data-akf")}</div>
      <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th class="say">Satır</th><th>Ürün</th><th>Durum</th><th>Değişiklikler / sorunlar</th></tr></thead><tbody>
      ${p.dilim.map(x=>`<tr><td class="say" data-l="Satır">${x.no}</td><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(x.ad||"—")}</div><span class="rcp-by mono">${esc(x.anah||"")}</span></div></td><td data-l="Durum"><span class="dur"><span class="status-dot" data-state="${DS[x.durum]}"></span>${x.durum}</span></td>
        <td data-l="Ayrıntı">${x.hata.map(h=>`<div style="color:var(--danger)">${ico("circle-exclamation")} ${esc(h)}</div>`).join("")}${x.uyari.map(h=>`<div style="color:var(--warn)">${ico("triangle-exclamation")} ${esc(h)}</div>`).join("")}${x.degisim.slice(0,5).map(([a,b,c])=>`<div><span class="mut">${esc(a)}:</span> ${esc(String(b??"—"))} → <b>${esc(String(c??"—"))}</b></div>`).join("")}${x.degisim.length>5?`<small class="mut">+${x.degisim.length-5} alan daha</small>`:""}${x.durum==="Yeni"&&!x.hata.length?`<small class="mut">${AKF.yeni==="aktif"?"Aktif":"Pasif"} olarak eklenecek</small>`:""}</td></tr>`).join("")}
      </tbody></table>${p.top?"":bosHtml("Bu süzgeçte satır yok","table")}</div>${pagerHtml(p)}
      <div class="kb-alt-not" style="display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;align-items:center"><span>Hatalı satırlar aktarılmaz. Uygulamadan önce hiçbir ürün değişmez; uyguladıktan sonra her değişiklik denetim izine ve stok hareketlerine yazılır.</span><span style="display:flex;gap:8px"><button class="btn btn-ghost btn-sm" data-akgeri>Eşlemeye dön</button>${ed?`<button class="btn btn-acc btn-sm" data-akuygula ${say("Yeni")+say("Güncellenecek")?"":"disabled"}>${ico("check")} ${say("Yeni")+say("Güncellenecek")} ürünü aktar</button>`:""}</span></div>`; }
  if(AKF.adim===4){ const r=AKF.sonuc; govde=`<div class="pc-body"><div class="kpi-grid">${kpi("plus",r.yeni,"Yeni ürün",AKF.yeni==="pasif"?"pasif eklendi · fiyat ve görselden sonra açın":"aktif eklendi","ok")}${kpi("pen",r.guncel,"Güncellenen ürün","","info")}${kpi("equals",r.degismeyen,"Değişmeyen / atlanan","")}${kpi("circle-exclamation",r.hata,"Hatalı satır","aktarılmadı",r.hata?"warm":"")}</div>
    <div style="display:flex;gap:8px;flex-wrap:wrap">${r.hata?`<button class="btn btn-ghost btn-sm" data-akhata>${ico("file-excel")} Hatalı satırları Excel olarak indir</button>`:""}<button class="btn btn-ghost btn-sm" data-akurun>${ico("boxes-stacked")} Ürünlere git</button><button class="btn btn-acc btn-sm" data-akbas>${ico("file-import")} Yeni aktarım</button></div></div>`; }
  m.innerHTML = pageHead("Excel ile Ürün Aktarımı",`Excel'den ürün ekleme ve toplu güncelleme · fiyat, stok, kategori, gramaj, sipariş sınırı ve puan · son aktarım ${S.aktarimlar[0]?tarih(S.aktarimlar[0].t):"—"}`,
    `<button class="btn btn-ghost btn-sm" data-sablon2 title="Sitedeki içe aktarım ekranıyla aynı 11 sütun">${ico("file-arrow-down")} Site şablonu (11 sütun)</button><button class="btn btn-ghost btn-sm" data-sablon>${ico("file-arrow-down")} Tam şablon</button><button class="btn btn-ghost btn-sm" data-akdisa>${ico("file-excel")} Ürünleri Excel'e aktar</button>`)+
  `<section class="pnl-card"><div class="pc-body" style="padding-bottom:0">${adimHtml}</div>${govde}</section>
  <section class="pnl-card kb-ust-bosluk"><div class="pc-head"><span class="pc-title">${ico("clock-rotate-left")} Aktarım geçmişi</span></div><div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Dosya</th><th>Kişi</th><th>Tarih</th><th class="say">Yeni</th><th class="say">Güncellenen</th><th class="say">Hatalı</th></tr></thead><tbody>
  ${S.aktarimlar.map(a=>`<tr><td class="t-ana"><b>${esc(a.dosya)}</b></td><td data-l="Kişi">${esc(a.kisi)}</td><td class="nw" data-l="Tarih">${tarih(a.t)}</td><td class="say" data-l="Yeni">${a.yeni}</td><td class="say" data-l="Güncellenen">${a.guncel}</td><td class="say" data-l="Hatalı">${a.hata?`<b style="color:var(--danger)">${a.hata}</b>`:0}</td></tr>`).join("")}</tbody></table></div></section>`;
  const fi=$("#akDosya"); if(fi){ fi.addEventListener("change",()=>aktDosya(fi.files[0]));
    const al=$("#akAlan"); ["dragover","dragenter"].forEach(ev=>al.addEventListener(ev,e=>{ e.preventDefault(); al.classList.add("is-uzerinde"); })); al.addEventListener("dragleave",()=>al.classList.remove("is-uzerinde"));
    al.addEventListener("drop",e=>{ e.preventDefault(); al.classList.remove("is-uzerinde"); aktDosya(e.dataTransfer.files[0]); });
    [["akAnahtar","anahtar"],["akYeni","yeni"],["akBos","bos"]].forEach(([n,k])=>m.querySelector(`[name=${n}]`).addEventListener("change",e=>AKF[k]=e.target.value)); }
  m.onchange=e=>{ const k=e.target.dataset&&e.target.dataset.eslem; if(k!==undefined){ AKF.eslem[k]=e.target.value; yenile(); } };
  m.onclick=e=>{ const t=e.target;
    if(t.closest("[data-sablon2]")){ XL.indir("azem-urun-sablonu-site.xlsx",XL.yaz("Ürünler",["Ürün Kodu","Ürün Adı","Kategori","Marka","Birim Gramaj (g/ml)","Koli İçi Adet","Min Sipariş (kg)","Maks Sipariş (kg)","Fiyat (TL)","Puan","Stok"],[["196100009001","Örnek Ayçiçek Yağı 5 lt 4 Adet","Temel Gıda","Örnek Marka",5000,4,20,800,"1249,90",35,120],["196100009002","Örnek Bisküvi 80 gr 24 Adet","Atıştırmalık","Örnek Marka",80,24,2,150,"289,50",0,400]],[16,40,18,16,14,10,12,12,12,8,8])); return toast("Site şablonu indirildi · sütunlar otomatik eşleşir","file-excel"); }
    if(t.closest("[data-sablon]")){ XL.indir("azem-urun-sablonu.xlsx",XL.yaz("Ürünler",AKT_ALAN.map(a=>a[1]),[AKT_ALAN.map(a=>a[3])],[16,12,40,20,14,30,14,12,12,12,12,12,12,10,6,8,10,12,12,12,8,8,40])); return toast("Şablon indirildi · ilk satır örnektir, silip doldurun","file-excel"); }
    if(t.closest("[data-akdisa]")){ XL.indir("azem-urunler-"+new Date().toISOString().slice(0,10)+".xlsx",urunXlsx()); S.disaAktarimlar.unshift({ad:"urunler.xlsx",kisi:AKTIF_KUL[AKTIF_ROL],t:nowIso(),satir:S.urunler.length}); return toast(S.urunler.length+" ürün Excel'e aktarıldı","file-excel"); }
    if(t.closest("[data-akbas]")){ Object.assign(AKF,{adim:1,satirlar:null,onizleme:null,sonuc:null,f:"Tümü",sayfa:1}); return yenile(); }
    if(t.closest("[data-akonizle]")){ aktOnizle(); AKF.adim=3; AKF.f="Tümü"; AKF.sayfa=1; return yenile(); }
    if(t.closest("[data-akgeri]")){ AKF.adim=2; return yenile(); }
    const c=t.closest("[data-akf]"); if(c){ AKF.f=c.dataset.akf; AKF.sayfa=1; return yenile(); }
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ AKF.sayfa=+pg.dataset.sayfa; return yenile(); }
    if(t.closest("[data-akuygula]")){ const n=AKF.onizleme.filter(x=>x.durum==="Yeni"||x.durum==="Güncellenecek").length; return onayla({baslik:`${n} ürün aktarılsın mı?`,metin:`Fiyat, stok ve diğer alanlar dosyadaki değerlerle değişir. Bu işlem toplu geri alınamaz; değişiklikler denetim izine yazılır.`,ok:"Aktar",tehlike:false,ikon:"file-import"}).then(ok=>ok&&aktUygula()); }
    if(t.closest("[data-akhata]")){ const [bas]=AKF.satirlar; const h=AKF.onizleme.filter(x=>x.durum==="Hatalı"); return XL.indir("hatali-satirlar.xlsx",XL.yaz("Hatalı satırlar",["Satır","Hata",...bas],h.map(x=>[x.no,x.hata.join(" · "),...x.r]))); }
    if(t.closest("[data-akurun]")) return git("urunler");
  };
};

/* =========================================================
   3 · KARGOYA AKTARIM (kargo firması sistemi / Azem kuryesi)
   ========================================================= */
function puanKazanimYaz(s){ if(!S.puanAyar.aktif||!s.puanKazan||S.puanHar.some(h=>h.sipNo===s.no&&h.tur==="Kazanım")) return; const c=cariBul(s.cariId); if(c&&!S.puanAyar.tipler[c.tip]) return;
  S.puanHar.unshift({id:uid("ph"),t:nowIso(),cariId:s.cariId,tur:"Kazanım",puan:s.puanKazan,sipNo:s.no,not:"Teslim edildi"}); }

/* =========================================================
   4 · PUAN SİSTEMİ
   ========================================================= */
const PNF={sekme:"urun",q:"",sayfa:1,hq:""};
P["puan"] = m => {
  const ed=duzenleyebilir("puan"), PA=S.puanAyar, H=S.puanHar;
  const puanli=S.urunler.filter(u=>u.puan>0), kaz=H.filter(h=>h.puan>0).reduce((a,h)=>a+h.puan,0), kul=-H.filter(h=>h.tur==="Kullanım").reduce((a,h)=>a+h.puan,0);
  const uyeler=[...new Set(H.map(h=>h.cariId))].map(id=>({c:cariBul(id),b:puanBakiye(id),k:H.filter(h=>h.cariId===id&&h.puan>0).reduce((a,h)=>a+h.puan,0),u:-H.filter(h=>h.cariId===id&&h.tur==="Kullanım").reduce((a,h)=>a+h.puan,0),son:H.find(h=>h.cariId===id),bk:S.siparisler.filter(x=>x.cariId===id&&x.puanKazan&&!["Teslim edildi","İptal"].includes(x.durum)).reduce((a,x)=>a+x.puanKazan,0)})).filter(x=>x.c).sort((a,b)=>b.b-a.b);
  const tlP=p=>tl(p*PA.deger);
  let govde="";
  if(PNF.sekme==="urun"){ const q=PNF.q.toLocaleLowerCase("tr"); const l=(q?S.urunler.filter(u=>!u.hediyeUrun&&(u.ad+" "+u.kod+" "+u.marka).toLocaleLowerCase("tr").includes(q)):puanli); const p=sayfala(l,PNF.sayfa,12); PNF.sayfa=p.sayfa;
    govde=`<div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="pnQ" placeholder="Puan verilecek ürünü ara (ad, barkod, marka)" value="${esc(PNF.q)}"></div><span class="mut" style="font-size:12.5px">${q?"Arama sonuçları · puanı buradan verin":`${puanli.length} puanlı ürün`}</span></div>
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Ürün</th><th>Satış birimi</th><th class="say">Fiyat</th><th style="width:190px">Puan (birim başına)</th><th class="say">Puan değeri</th><th class="say">Getiri</th></tr></thead><tbody>
    ${p.dilim.map(u=>`<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(u.ad)}</div><span class="rcp-by">${esc(u.marka)} · <span class="mono">${esc(u.kod)}</span></span></div></td><td data-l="Birim">${esc(u.birim)}${u.birim!=="Adet"?` <small class="mut">(${u.adet} adet)</small>`:""}</td><td class="say" data-l="Fiyat">${u.fiyat?tl(u.fiyat):"—"}</td>
      <td data-l="Puan"><div class="inp-suffix" style="max-width:170px"><input class="finput" type="number" min="0" step="1" value="${u.puan||""}" placeholder="0" data-puan="${esc(u.id)}" aria-label="${esc(u.ad)} puanı" ${ed?"":"disabled"}><span>puan</span></div></td><td class="say" data-l="Değer">${u.puan?tlP(u.puan):"—"}</td><td class="say" data-l="Getiri">${u.puan&&u.fiyat?"%"+(u.puan*PA.deger/u.fiyat*100).toFixed(1).replace(".",","):"—"}</td></tr>`).join("")}
    </tbody></table>${p.top?"":bosHtml(q?"Ürün bulunamadı":"Puanlı ürün yok · arama kutusundan ürün bulup puan verin","coins")}</div>${pagerHtml(p)}
    <p class="kb-alt-not">Hareket türleri sitedeki Puan geçmişim sayfasıyla aynıdır: Kazanım (teslimde), Kullanım (sepette), Kampanya (bonus), Süresi doldu, Manuel, İade. Siparişte kazanılacak puan teslim edilene kadar “Bekleyen” görünür. Puan satış biriminin (koli, paket ya da adet) bir tanesi içindir; sitede ürün sayfasında “Bu üründen X puan kazanırsınız” olarak gösterilir. 0 yazınca ürün puandan çıkar. Toplu puan için Excel ile Ürün Aktarımı'ndaki “Puan” sütununu kullanabilirsiniz.</p>`; }
  if(PNF.sekme==="uye"){ const q=PNF.hq.toLocaleLowerCase("tr"); const l=uyeler.filter(x=>!q||cariAd(x.c).toLocaleLowerCase("tr").includes(q));
    govde=`<div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="pnHq" placeholder="Üye ara" value="${esc(PNF.hq)}"></div></div><div class="ptable-wrap"><table class="ptable kartla gz3"><thead><tr><th>Üye</th><th class="say">Kazanılan</th><th class="say">Kullanılan</th><th class="say">Bakiye</th><th class="say">Bekleyen</th><th class="say">Sepette değeri</th><th>Son hareket</th><th class="acts">İşlemler</th></tr></thead><tbody>
    ${l.map(x=>`<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(cariAd(x.c))}</div><span class="rcp-by">${esc(x.c.tip)} üyelik</span></div></td><td class="say" data-l="Kazanılan">${sayi(x.k)}</td><td class="say" data-l="Kullanılan">${sayi(x.u)}</td><td class="say" data-l="Bakiye"><b>${sayi(x.b)}</b></td><td class="say" data-l="Bekleyen" title="Teslim edilince bakiyeye geçer">${x.bk?"+"+sayi(x.bk):"—"}</td><td class="say" data-l="Değer">${tlP(x.b)}</td><td class="nw" data-l="Son hareket">${x.son?tarih(x.son.t,false)+" · "+esc(x.son.tur):"—"}</td><td class="acts"><span class="row-acts">${iaBtn("list","Hareketler",`data-phar="${x.c.id}"`)}${ed?iaBtn("plus-minus","Puan ekle / düş",`data-pman="${x.c.id}"`):""}</span></td></tr>`).join("")}
    </tbody></table>${l.length?"":bosHtml("Puanı olan üye yok","coins")}</div>${ed?`<div class="kb-alt-not"><button class="btn btn-ghost btn-sm" data-pman="">${ico("plus-minus")} Üyeye puan ekle / düş</button></div>`:""}`; }
  if(PNF.sekme==="har"){ const p=sayfala(H,PNF.sayfa,15); PNF.sayfa=p.sayfa; const TS={"Kazanım":"ok","Kullanım":"info","Kampanya":"ok","Açılış":"brand","Manuel":"brand","Süresi doldu":"warm","İade":"warm"};
    govde=`<div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Üye</th><th>Tür</th><th class="say">Puan</th><th>Sipariş</th><th>Tarih</th><th>Not</th></tr></thead><tbody>${p.dilim.map(h=>`<tr><td class="t-ana"><b>${esc(cariAd(cariBul(h.cariId)))}</b></td><td data-l="Tür">${pstat(h.tur,TS[h.tur]||"")}</td><td class="say" data-l="Puan"><b style="color:${h.puan<0?"var(--danger)":"var(--ok)"}">${h.puan>0?"+":""}${sayi(h.puan)}</b></td><td data-l="Sipariş">${h.sipNo?`<button class="pc-link" data-sip="${h.sipNo}" style="padding:0">${h.sipNo}</button>`:"—"}</td><td class="nw" data-l="Tarih">${tarih(h.t)}</td><td data-l="Not"><small class="mut">${esc(h.not||"")}</small></td></tr>`).join("")}</tbody></table></div>${pagerHtml(p)}`; }
  if(PNF.sekme==="kural") govde=`<form id="pnF" class="pc-body" novalidate>${tglRow("aktif",PA.aktif,"Puan sistemi açık","Kapatılınca yeni puan kazanılmaz; mevcut bakiyeler korunur ve sepette kullanılamaz")}
    <div class="fgrid">${frow("1 puanın değeri",`<div class="inp-suffix">${inp("deger",PA.deger,{tip:"number",ek:'min="0.01" step="0.01"'})}<span>₺</span></div>`,{ipucu:"Sepette düşülecek tutar = puan × bu değer"})}${frow("En az kullanılabilir puan",inp("minKullan",PA.minKullan,{tip:"number",ek:'min="0"'}),{ipucu:"Bakiye bunun altındaysa sepette kullanılamaz"})}${frow("Sepette en fazla",`<div class="inp-suffix">${inp("maxYuzde",PA.maxYuzde,{tip:"number",ek:'min="1" max="100"'})}<span>% ürün toplamı</span></div>`,{ipucu:"Kargo ücretine puan uygulanmaz"})}${frow("Puan ne zaman kazanılır",sel("kazanim",["Teslim edildiğinde","Sipariş tamamlandığında"],PA.kazanim),{ipucu:"İptal ve iadede kazanılan puan geri alınır"})}${frow("Geçerlilik süresi",`<div class="inp-suffix">${inp("gecerlilikAy",PA.gecerlilikAy,{tip:"number",ek:'min="0"'})}<span>ay</span></div>`,{ipucu:"0 = süresiz · süresi dolan puan bakiyeden düşer"})}${frow("Kuruş yuvarlama",sel("yuvarla",["Aşağı","En yakın"],PA.yuvarla))}</div>
    <div class="fsec">Kimler kazanır ve kullanır</div>${tglRow("t_Bireysel",PA.tipler.Bireysel,"Bireysel üyeler")}${tglRow("t_Ticari",PA.tipler.Ticari,"Ticari üyeler","Açık hesapla verilen siparişlerde de kazanılır")}${tglRow("kuponla",PA.kuponla,"Kuponla birlikte kullanılabilir","Kapalıysa sepette kupon ya da puandan biri seçilir")}
    <div class="fsec">Sepette örnek</div><div class="bilgi-kutu" id="pnOrn"></div></form>${ed?kaydetCubugu("Mehmet Azem",gunOnce(3,10,0)):""}`;
  m.innerHTML = pageHead("Puan Sistemi",`Seçtiğiniz ürünlerde, belirlediğiniz miktarda puan · 1 puan = ${tl(PA.deger)} · sepette ürün toplamının en fazla %${PA.maxYuzde}'i puanla ödenir`,
    `${PA.aktif?pstat("Açık","ok dot"):pstat("Kapalı","dot")}<button class="btn btn-ghost btn-sm" data-pcsv>${ico("file-arrow-down")} Puan bakiyeleri CSV</button>`)+
  `<div class="kpi-grid">${kpi("coins",puanli.length,"Puanlı ürün",`${S.urunler.filter(satilabilir).length} satılabilir üründen`,"info")}${kpi("arrow-trend-up",sayi(kaz),"Kazanılan puan",tlP(kaz),"ok")}${kpi("cart-arrow-down",sayi(kul),"Sepette kullanılan",tlP(kul),"")}${kpi("wallet",sayi(uyeler.reduce((a,x)=>a+x.b,0)),"Açık puan bakiyesi",tlP(uyeler.reduce((a,x)=>a+x.b,0))+" yükümlülük","wait")}</div>
  <section class="pnl-card">${sekmeHtml("pn",[["urun","Puanlı ürünler","boxes-stacked"],["uye","Üye puanları","users"],["har","Puan hareketleri","list"],["kural","Kurallar","sliders"]],PNF.sekme)}${govde}</section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="pn"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{ PNF.sekme=b.dataset.ad; PNF.sayfa=1; yenile(); }));
  [["pnQ","q"],["pnHq","hq"]].forEach(([id,k])=>{ const qi=$("#"+id); if(qi) qi.addEventListener("input",()=>{ PNF[k]=qi.value; PNF.sayfa=1; const c=qi.selectionStart; yenile(); const n=$("#"+id); n.focus(); n.setSelectionRange(c,c); }); });
  const f=$("#pnF"); if(f){ if(!ed) f.querySelectorAll("input,select").forEach(x=>x.disabled=true); else kirliBagla(f);
    const orn=()=>{ const v=formVeri(f), ara=4000, b=1200, mx=Math.floor(ara*(v.maxYuzde||0)/100), kul_=Math.min(b*(v.deger||0),mx); $("#pnOrn").innerHTML=`Ürün toplamı ${tl(ara)} · puan bakiyesi ${sayi(b)} (${tl(b*(v.deger||0))}) → sepette en fazla <b>${tl(kul_)}</b> düşülür${b<(v.minKullan||0)?" · bakiye en az kullanım sınırının altında, kullanılamaz":""}.`; }; f.addEventListener("input",orn); orn(); }
  m.onchange=e=>{ const id=e.target.dataset&&e.target.dataset.puan; if(id===undefined) return; const u=urunBul(id), n=Math.max(0,Math.floor(Number(e.target.value)||0)), once=u.puan||0; if(n===once) return; u.puan=n; log("Puan değiştirdi","puan",`${u.ad} · ${once} → ${n} puan`,"bilgi",{puan:once},{puan:n}); toast(n?`${u.ad} · ${n} puan`:`${u.ad} puandan çıkarıldı`,"coins"); setTimeout(yenile,0); };
  m.onclick=e=>{ const t=e.target;
    const pg=t.closest("[data-sayfa]"); if(pg&&!pg.disabled){ PNF.sayfa=+pg.dataset.sayfa; return yenile(); }
    const sp=t.closest("[data-sip]"); if(sp) return siparisDetay(sp.dataset.sip);
    const hr=t.closest("[data-phar]"); if(hr){ const c=cariBul(hr.dataset.phar); return cekmece({baslik:esc(cariAd(c)),alt:`Puan bakiyesi ${sayi(puanBakiye(c.id))} · ${tlP(puanBakiye(c.id))}`,govde:`<table class="kalem-tbl"><thead><tr><th>Tarih</th><th>Tür</th><th class="num">Puan</th><th>Sipariş / not</th></tr></thead><tbody>${H.filter(h=>h.cariId===c.id).map(h=>`<tr><td>${tarih(h.t,false)}</td><td>${esc(h.tur)}</td><td class="num"><b>${h.puan>0?"+":""}${sayi(h.puan)}</b></td><td>${esc(h.sipNo||"")} <small class="mut">${esc(h.not||"")}</small></td></tr>`).join("")}</tbody></table>`}); }
    const mn=t.closest("[data-pman]"); if(mn){ const cid=mn.dataset.pman; return onayla({baslik:"Puan ekle / düş",metin:"Manuel puan hareketi denetim izine yazılır.",ok:"Kaydet",tehlike:false,ikon:"coins",govde:`${frow("Üye",`<select class="finput" name="cari">${S.cariler.filter(c=>S.puanAyar.tipler[c.tip]).map(c=>`<option value="${c.id}" ${c.id===cid?"selected":""}>${esc(cariAd(c))} · ${sayi(puanBakiye(c.id))} puan</option>`).join("")}</select>`)}<div class="fgrid">${frow("İşlem",sel("yon",[["ekle","Puan ekle"],["dus","Puan düş"]],"ekle"))}${frow("Puan",inp("puan","100",{tip:"number",ek:'min="1"'}))}</div>${frow("Gerekçe",inp("not","",{ph:"Telafi, hoş geldin, düzeltme…"}),{z:true})}`}).then(md=>{ if(!md) return; const v=formVeri(md), n=Math.abs(Math.floor(Number(v.puan)||0)); if(!n||!v.not) return toast("Puan ve gerekçe zorunlu","circle-exclamation");
      if(v.yon==="dus"&&n>puanBakiye(v.cari)) return toast("Üyenin bakiyesi yetersiz","circle-exclamation");
      H.unshift({id:uid("ph"),t:nowIso(),cariId:v.cari,tur:"Manuel",puan:v.yon==="dus"?-n:n,sipNo:"",not:v.not+" · "+AKTIF_KUL[AKTIF_ROL]}); log("Manuel puan","puan",`${cariAd(cariBul(v.cari))} · ${v.yon==="dus"?"−":"+"}${n} · ${v.not}`,"uyari"); toast("Puan hareketi kaydedildi","coins"); yenile(); }); }
    if(t.closest("[data-pcsv]")) return csvIndir("puan-bakiyeleri",["Üye","Tip","Kazanılan","Kullanılan","Bakiye","TL değeri"],uyeler.map(x=>[cariAd(x.c),x.c.tip,x.k,x.u,x.b,r2(x.b*PA.deger)]));
    if(t.closest("[data-vazgec]")) return yenile();
    if(t.closest("[data-kaydet]")&&f){ const v=formVeri(f); if(!(v.deger>0)) return toast("Puan değeri 0'dan büyük olmalı","circle-exclamation"); if(!(v.maxYuzde>=1&&v.maxYuzde<=100)) return toast("Sepette en fazla oranı 1–100 arası olmalı","circle-exclamation");
      const once={deger:PA.deger,maxYuzde:PA.maxYuzde,aktif:PA.aktif}; Object.assign(PA,{aktif:v.aktif,deger:v.deger,minKullan:v.minKullan||0,maxYuzde:v.maxYuzde,kazanim:v.kazanim,gecerlilikAy:v.gecerlilikAy||0,yuvarla:v.yuvarla,kuponla:v.kuponla,tipler:{Bireysel:v.t_Bireysel,Ticari:v.t_Ticari}});
      log("Ayar değiştirdi","puan","Puan kuralları",once.deger!==PA.deger||once.aktif!==PA.aktif?"kritik":"bilgi",once,{deger:PA.deger,maxYuzde:PA.maxYuzde,aktif:PA.aktif}); toast("Puan kuralları kaydedildi","coins"); yenile(); }
  };
};

/* =========================================================
   5 · HEDİYE PROMOSYONLARI (dönemsel: X TL üzeri alışverişe hediye ürün)
   ========================================================= */
const HPF={d:"Tümü"};
function hediyeDurum(h){ const b=BUGUN.toISOString().slice(0,10); if(!h.aktif) return "Pasif"; if(h.bit<b) return "Bitti"; if(h.bas>b) return "Planlandı"; if(h.stokLimit&&hediyeVerilen(h)>=h.stokLimit) return "Hediye bitti"; if(h.urunId){ const u=urunBul(h.urunId); if(u&&u.stokTakip&&u.stok<=0) return "Hediye bitti"; } return "Yayında"; }
const hediyeSip = h => S.siparisler.filter(s=>s.hediye&&String(s.hediye.promoId).split(",").includes(h.id)&&s.durum!=="İptal");
const hediyeVerilen = h => hediyeSip(h).length;
const HEDIYE_IKON=["gift","fire-flame-curved","toilet-paper","soap","mug-hot","bottle-water","cookie","box-open","star"];
function hediyeUygun(tip,ara,gun){ gun=gun||BUGUN.toISOString().slice(0,10); return S.hediyeler.filter(h=>h.aktif&&h.bas<=gun&&h.bit>=gun&&(h.hedef==="Tümü"||h.hedef===tip)&&ara>=h.esik&&hediyeDurum(h)==="Yayında"); }
P["hediye-promosyon"] = m => {
  const ed=duzenleyebilir("hediye-promosyon"), HL=S.hediyeler;
  const say=d=>HL.filter(h=>d==="Tümü"||hediyeDurum(h)===d).length;
  const l=HL.filter(h=>HPF.d==="Tümü"||hediyeDurum(h)===HPF.d).sort((a,b)=>b.bas.localeCompare(a.bas));
  const yay=HL.filter(h=>hediyeDurum(h)==="Yayında"), plan=HL.filter(h=>hediyeDurum(h)==="Planlandı");
  const DS={"Yayında":"","Planlandı":"zamanli","Bitti":"taslak","Pasif":"taslak","Hediye bitti":"uyari"};
  m.innerHTML = pageHead("Dönemsel Hediye Promosyonları",`Sitede PROMOS · belirli tarih aralığında eşiği geçen sepete hediye · ${yay.length} yayında · uyan bütün promosyonlar birlikte uygulanır`,ed?`<button class="btn btn-acc btn-sm" data-hyeni>${ico("plus")} Yeni promosyon</button>`:"")+
  `<div class="kpi-grid">${kpi("gift",yay.length,"Yayında",yay[0]?esc(yay[0].ad):"","info")}${kpi("box-open",sayi(HL.reduce((a,h)=>a+hediyeVerilen(h),0)),"Hediyeli sipariş","bütün dönemler","ok")}${kpi("calendar",plan.length,"Planlanan",plan[0]?`${esc(plan[0].ad)} · ${tarih(plan[0].bas,false)}`:"","")}${kpi("coins",tl(HL.reduce((a,h)=>a+hediyeVerilen(h)*(h.deger||0),0)),"Verilen hediye değeri","sitede “değeri” olarak görünür","")}</div>
  <section class="pnl-card"><div class="filter-bar">${chipHtml(["Tümü","Yayında","Planlandı","Hediye bitti","Bitti","Pasif"].map(d=>[d,d,say(d)]),HPF.d,"data-hd")}</div>
  <div class="ptable-wrap"><table class="ptable kartla gz5"><thead><tr><th>Promosyon</th><th>Dönem</th><th>Koşul</th><th>Hediye</th><th class="say">Verilen</th><th>Durum</th><th class="acts">İşlemler</th></tr></thead><tbody>
  ${l.map(h=>{ const u=h.urunId&&urunBul(h.urunId), d=hediyeDurum(h), v=hediyeVerilen(h); return `<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(h.ad)}</div><span class="rcp-by">${esc(h.aciklama)}</span></div></td><td class="nw" data-l="Dönem">${tarih(h.bas,false)} – ${tarih(h.bit,false)}</td>
    <td data-l="Koşul"><b>${tl(h.esik)}</b> ve üzeri<br><small class="mut">${h.hedef==="Tümü"?"Bireysel + ticari":h.hedef==="Ticari"?"Yalnız ticari (bayi)":"Yalnız bireysel"}</small></td><td data-l="Hediye">${ico(h.ikon||"gift")} ${esc(h.hediyeAd)}<br><small class="mut">değeri ${tl(h.deger||0)}${u?` · stok ${sayi(u.stok)}`:" · stok takipsiz"}</small></td>
    <td class="say" data-l="Verilen">${sayi(v)}${h.stokLimit?` / ${sayi(h.stokLimit)}`:""}</td><td data-l="Durum"><span class="dur"><span class="status-dot" data-state="${DS[d]}"></span>${d}</span></td>
    <td class="acts"><span class="row-acts">${iaBtn("eye","Siparişler",`data-hsip="${h.id}"`)}${ed?iaBtn("pen","Düzenle",`data-hduz="${h.id}"`)+iaBtn("ellipsis","Diğer işlemler",`data-hdiger="${h.id}" aria-haspopup="true"`):""}</span></td></tr>`; }).join("")}
  </tbody></table>${l.length?"":bosHtml("Bu süzgeçte promosyon yok","gift")}</div>
  <p class="kb-alt-not">Sitede: anasayfa ve sepet “Hediye” bandı, ürün toplamı eşiğe yaklaşınca “… TL daha ekleyin” göstergesi, sepette hediye satırı (müşteri “istemiyorum” diyebilir) ve sipariş özetinde hediye. Aynı anda uyan bütün promosyonlar birlikte verilir. Stok ürünü bağlanırsa hediye stoktan düşer, stok bitince promosyon durur.</p></section>`;
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-hd]"); if(c){ HPF.d=c.dataset.hd; return yenile(); }
    if(t.closest("[data-hyeni]")) return hediyeForm(null);
    const d=t.closest("[data-hduz]"); if(d) return hediyeForm(HL.find(h=>h.id===d.dataset.hduz));
    const hs=t.closest("[data-hsip]"); if(hs){ const h=HL.find(x=>x.id===hs.dataset.hsip), sl=hediyeSip(h);
      return cekmece({baslik:esc(h.ad),alt:`${sl.length} siparişe hediye verildi`,govde:sl.length?`<table class="kalem-tbl"><thead><tr><th>Sipariş</th><th>Üye</th><th class="num">Ürün toplamı</th><th>Durum</th></tr></thead><tbody>${sl.map(s=>`<tr><td><button class="pc-link" data-hs="${s.no}" style="padding:0">${s.no}</button></td><td>${esc(cariAd(cariBul(s.cariId)))}</td><td class="num">${tl(sipToplam(s).ara)}</td><td>${pstat(s.durum,DURUM_STIL[s.durum])}</td></tr>`).join("")}</tbody></table>`:bosHtml("Henüz hediye verilmedi","gift"),acilis:cc=>cc.addEventListener("click",e=>{ const x=e.target.closest("[data-hs]"); if(x) siparisDetay(x.dataset.hs); })}); }
    const dg=t.closest("[data-hdiger]"); if(dg){ e.stopPropagation(); const h=HL.find(x=>x.id===dg.dataset.hdiger);
      return digerAc(dg,[["Promosyon",[[h.aktif?"Durdur":"Yeniden başlat",h.aktif?"pause":"play",()=>{ h.aktif=!h.aktif; log(h.aktif?"Başlattı":"Durdurdu","hediye-promosyon",h.ad,"uyari"); yenile(); }],["Kopyasını oluştur","copy",()=>{ const y={...h,id:uid("hp"),ad:h.ad+" (kopya)",aktif:false,guncel:nowIso()}; HL.push(y); log("Oluşturdu","hediye-promosyon",y.ad); hediyeForm(y); }]]],["Kayıt",[["Denetim izinde gör","clipboard-list",()=>{ DIF.q=h.ad; git("denetim"); }],["Sil","trash",()=>onayla({baslik:`"${h.ad}" silinsin mi?`,metin:hediyeVerilen(h)?"Verilmiş hediyeler siparişlerde kalır.":"Promosyon kalıcı silinir.",ok:"Sil"}).then(ok=>{ if(ok){ S.hediyeler=HL.filter(x=>x!==h); log("Sildi","hediye-promosyon",h.ad,"uyari"); yenile(); } }),"danger"]]]]); }
  };
};
function hediyeForm(h){
  const yeni=!h; h=h||{id:uid("hp"),ad:"",aciklama:"",bas:BUGUN.toISOString().slice(0,10),bit:new Date(BUGUN.getTime()+30*864e5).toISOString().slice(0,10),esik:5000,hedef:"Tümü",hediyeAd:"",ikon:"gift",deger:0,urunId:"",stokLimit:0,aktif:true,olusturan:AKTIF_KUL[AKTIF_ROL]};
  const urunOps=[["","Stok ürünü bağlama (takipsiz)"],...S.urunler.filter(u=>u.hediyeUrun||u.aktif).sort((a,b)=>(b.hediyeUrun?1:0)-(a.hediyeUrun?1:0)).map(u=>[u.id,(u.hediyeUrun?"🎁 ":"")+u.ad+" · stok "+u.stok])];
  cekmece({baslik:yeni?"Yeni hediye promosyonu":esc(h.ad),alt:"Dönem içinde ürün toplamı eşiği geçen sepete hediye eklenir",genis:true,govde:`<form id="hpF" novalidate>${frow("Başlık (sitede)",sayacAlan("ad",h.ad,70,"Aralık hediyesi: 5.000 TL'ye çakmak bedava"),{z:true})}
    ${frow("Açıklama (sitede)",sayacAlan("aciklama",h.aciklama,120,"5.000 TL ve üzeri alışverişe 50'li kutu çakmak hediye."))}
    <div class="fgrid">${frow("Başlangıç",inp("bas",h.bas,{tip:"date",z:true}),{z:true})}${frow("Bitiş",inp("bit",h.bit,{tip:"date",z:true}),{z:true})}</div>
    <div class="fgrid">${frow("Ürün toplamı (en az)",`<div class="inp-suffix">${inp("esik",h.esik,{tip:"number",z:true,ek:'min="1" step="50"'})}<span>₺</span></div>`,{z:true,ipucu:"Kargo ve puan indirimi öncesi ürün toplamı"})}${frow("Kimler için",sel("hedef",[["Tümü","Bireysel + ticari"],["Bireysel","Yalnız bireysel"],["Ticari","Yalnız ticari (bayi)"]],h.hedef))}</div>
    <div class="fsec">Hediye</div><div class="fgrid">${frow("Hediye adı",inp("hediyeAd",h.hediyeAd,{z:true,ph:"Çakmak 50'li Kutu"}),{z:true})}${frow("Değeri",`<div class="inp-suffix">${inp("deger",h.deger,{tip:"number",ek:'min="0" step="0.01"'})}<span>₺</span></div>`,{ipucu:"Sitede “… TL değerinde” olarak görünür; fiyata eklenmez"})}</div>
    <div class="fgrid">${frow("İkon",sel("ikon",HEDIYE_IKON,h.ikon||"gift"))}${frow("Stok ürünü",sel("urunId",urunOps,h.urunId||""),{ipucu:"Bağlanırsa her hediyede 1 adet stoktan düşer"})}</div>
    <div class="fgrid">${frow("Toplam hediye sınırı",inp("stokLimit",h.stokLimit||"",{tip:"number",ek:'min="0"',ph:"Sınırsız"}),{ipucu:"Ulaşınca promosyon durur"})}<div></div></div>
    ${tglRow("aktif",h.aktif,"Aktif","Kapalıyken dönem içinde de uygulanmaz")}<div class="bilgi-kutu" id="hpOrn" style="margin-top:12px"></div></form>`,
    alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Vazgeç</button><button class="btn btn-acc btn-sm" data-kaydet>${ico("check")} Kaydet</button>`,
    acilis:c=>{ const f=$("#hpF",c); const orn=()=>{ const v=formVeri(f); const ayni=S.hediyeler.filter(x=>x!==h&&x.aktif&&x.bas<=v.bit&&x.bit>=v.bas).length; $("#hpOrn").innerHTML=`Sitede: ${ico(v.ikon||"gift")} <b>${esc(v.hediyeAd||"…")}</b> · ${tl(v.esik||0)} ve üzeri ${v.hedef==="Tümü"?"":v.hedef.toLocaleLowerCase("tr")+" "}sepete hediye${v.deger?` (${tl(v.deger)} değerinde)`:""}.${ayni?` Bu dönemde ${ayni} promosyon daha var; uyan hepsi birlikte verilir.`:""}`; }; f.addEventListener("input",orn); f.addEventListener("change",orn); orn();
      c.querySelector("[data-kaydet]").addEventListener("click",()=>{ if(!zorunluKontrol(f)) return; const v=formVeri(f);
        if(v.bit<v.bas) return toast("Bitiş, başlangıçtan önce olamaz","circle-exclamation"); if(!(v.esik>0)) return toast("Tutar 0'dan büyük olmalı","circle-exclamation");
        Object.assign(h,{ad:v.ad,aciklama:v.aciklama,bas:v.bas,bit:v.bit,esik:Number(v.esik),hedef:v.hedef,hediyeAd:v.hediyeAd,ikon:v.ikon,deger:Number(v.deger)||0,urunId:v.urunId,stokLimit:Number(v.stokLimit)||0,aktif:v.aktif,guncel:nowIso()});
        if(yeni) S.hediyeler.push(h); log(yeni?"Oluşturdu":"Güncelledi","hediye-promosyon",`${h.ad} · ${tl(h.esik)}+ → ${h.hediyeAd}`); cekKapat(); toast("Promosyon kaydedildi","gift"); yenile(); }); }});
}

/* =========================================================
   6 · TİCARİ MÜŞTERİ ALANI (ticari hesaplar Azem tarafından açılır)
   ========================================================= */
const TAF={sekme:"hesap",q:"",d:"Tümü"};
const ALAN_MOD=[["ozet","Özet","Cari bakiye, kalan limit, vade, puan ve son siparişler","gauge"],["hizliSiparis","Hızlı sipariş","Ürün kodu ya da adla listeden toplu sepete ekleme · Excel'den liste yükleme","bolt"],["siparisler","Siparişler","Sipariş geçmişi, tekrar sipariş, kargo takibi","box"],["cari","Cari hareketler","Borç, alacak, ödeme ve bakiye ekstresi","file-invoice-dollar"],
  ["kosullar","Ticari koşullar","Bayi iskontosu, vade, limit, ücretsiz araç teslim eşiği, en az sipariş kuralları","handshake"],["fatura","Fatura bilgileri","Unvan, vergi dairesi, VKN, yetkili; eksik alan uyarısı","file-lines"],["puan","Puan","Puan bakiyesi ve geçmişi","coins"],["adresFatura","Adres ve fatura defteri","Birden çok teslimat adresi ve fatura profili","address-book"],
  ["favoriListe","Favoriler ve listeler","Kayıtlı sipariş listeleri","heart"],["iade","İade ve değişim","İade / değişim talebi ve durumu","rotate-left"]];
const bayiKodYeni = () => { const U=S.ayarlar.uyelik, n=S.cariler.map(c=>parseInt(String(c.kod||"").replace(/\D/g,""),10)).filter(x=>!isNaN(x)); return U.kodOnek+String(Math.max(1000,...n)+7).padStart(4,"0"); };
const kulAdOner = c => { const b=(c.firma||cariAd(c)).toLocaleLowerCase("tr").replace(/[çğıöşü]/g,ch=>({ç:"c",ğ:"g",ı:"i",ö:"o",ş:"s",ü:"u"}[ch])).replace(/[^a-z0-9]/g,"").slice(0,14)||"bayi"; let k=b,i=2; while(S.cariler.some(x=>x!==c&&x.giris&&x.giris.kullanici===k)) k=b+(i++); return k; };
function ticariHesapAc(c,yenile_=true){
  const U=S.ayarlar.uyelik, var_=!!(c.giris&&c.giris.kullanici), yeniKul=var_?c.giris.kullanici:(c.kod||bayiKodYeni());
  onayla({baslik:var_?"Yeni geçici şifre":"Bayi hesabı aç",metin:`<b>${esc(cariAd(c))}</b> · <b>Bayi Platformu</b> girişi: kullanıcı adı (veya bayi kodu) + şifre. Müşteri ilk girişte kendi şifresini belirler (en az ${U.sifreMin} karakter${U.sifreHarf?", harf":""}${U.sifreRakam?" ve rakam":""}).`,ok:var_?"Şifre oluştur":"Hesabı aç",tehlike:false,ikon:"key",
    govde:`<div class="fgrid">${frow("Bayi kodu",inp("kul",var_?c.kod:yeniKul,{z:true,ro:var_}),{z:true,ipucu:var_?"Bayi kodu değişmez":`Biçim: ${U.kodOnek}#### (sitede AZM-1042 gibi)`})}${frow("Kullanıcı adı",inp("kadi",var_?c.giris.kullanici:kulAdOner(c),{z:true,ro:var_}),{z:true,ipucu:"Bayi Platformu girişi · küçük harf, 4–20 karakter"})}</div>${var_?"":frow("Müşteri grubu (fiyat grubu)",sel("grup",S.musteriGruplari.map(g=>[g.id,`${g.ad} · %${g.isk}`]),c.grup||S.ayarlar.ticari.varsayilanGrup||"g-std"))+`<div class="fgrid">${frow("Bayi iskontosu",`<div class="inp-suffix">${inp("isk",c.iskonto||S.ayarlar.bayiIskonto,{tip:"number",ek:'min="0" max="50" step="0.5"'})}<span>%</span></div>`)}${frow("Vade",`<div class="inp-suffix">${inp("vade",c.vade||30,{tip:"number",ek:'min="0"'})}<span>gün</span></div>`)}</div>${frow("Cari limit",`<div class="inp-suffix">${inp("limit",c.limit||50000,{tip:"number",ek:'min="0" step="1000"'})}<span>₺</span></div>`)}`}<div class="frow"><label>Gönderim</label><div style="display:flex;gap:14px;flex-wrap:wrap"><label><input type="checkbox" name="sms" checked> SMS · ${esc(telBicim(c.telefon))}</label><label><input type="checkbox" name="mail" checked> E-posta · ${esc(c.email)}</label></div></div>${kbBant("bilgi",`Geçici şifre ${U.gecici} saat geçerlidir. Şifre yalnız şimdi bir kez gösterilir.`)}`}).then(md=>{
    if(!md) return; const v=formVeri(md), kod=String(v.kul).trim().toUpperCase(); if(!new RegExp("^"+U.kodOnek.replace(/[-]/g,"\\-")+"\\d{4}$").test(kod)) return toast(`Bayi kodu ${U.kodOnek}#### biçiminde olmalı`,"circle-exclamation");
    if(S.cariler.some(x=>x!==c&&(x.kod===kod||(x.giris&&x.giris.kullanici===kod)))) return toast("Bu bayi kodu kullanılıyor","circle-exclamation");
    const kadi=String(v.kadi||"").trim().toLocaleLowerCase("tr"); if(!/^[a-z0-9._-]{4,20}$/.test(kadi)) return toast("Kullanıcı adı 4–20 karakter; küçük harf, rakam, nokta, tire","circle-exclamation");
    if(S.cariler.some(x=>x!==c&&x.giris&&x.giris.kullanici===kadi)) return toast("Bu kullanıcı adı kullanılıyor","circle-exclamation");
    const sf=sifreUret(); c.kod=kod; c.ozelFiyat=c.ozelFiyat||{}; c.oturumlar=[]; c.islemKaydi=c.islemKaydi||[]; c.islemKaydi.unshift({t:nowIso(),a:var_?"Yeni geçici şifre oluşturuldu · açık oturumlar kapatıldı":"Hesap açıldı (Azem onayı)"}); if(!var_) c.grup=v.grup||"g-std"; c.giris={kullanici:kadi,durum:"Geçici şifre",sifreT:nowIso(),olusturan:AKTIF_KUL[AKTIF_ROL]}; if(c.durum==="Onay Bekliyor") c.durum="Aktif";
    if(!var_){ c.iskonto=Number(v.isk)||0; c.vade=Number(v.vade)||0; c.limit=Number(v.limit)||0; c.acikHesap=c.vade>0; c.fiyatListesi=`${grupBul(c.grup).ad} · %${c.iskonto} iskonto`; c.segment=c.segment==="Standart"?"Bayi":c.segment; }
    log(var_?"Geçici şifre oluşturdu":"Bayi hesabı açtı","ticari-alan",`${cariAd(c)} · ${kod}${v.sms?" · SMS":""}${v.mail?" · e-posta":""}`,"kritik");
    onayla({baslik:"Giriş bilgileri",metin:`<dl class="kv"><dt>Bayi kodu</dt><dd class="mono">${esc(kod)}</dd><dt>Kullanıcı adı</dt><dd class="mono">${esc(kadi)}</dd><dt>Geçici şifre</dt><dd class="mono" style="font-size:18px">${sf}</dd></dl><p class="fhint">${[v.sms&&"SMS",v.mail&&"e-posta"].filter(Boolean).join(" ve ")||"Hiçbir kanal seçilmedi; bilgiyi müşteriye siz iletin"}${v.sms||v.mail?" ile gönderildi":""}. Bu şifre bir daha gösterilmez.</p>`,ok:"Tamam",tehlike:false,ikon:"key"}).then(()=>{ if(yenile_) yenile(); }); });
}
P["ticari-alan"] = m => {
  const ed=duzenleyebilir("ticari-alan"), U=S.ayarlar.uyelik, T=S.cariler.filter(c=>c.tip==="Ticari");
  const say=d=>T.filter(c=>d==="Tümü"?c.durum!=="Onay Bekliyor":(d==="Başvuru"?c.durum==="Onay Bekliyor":c.giris.durum===d)).length;
  let govde="";
  if(TAF.sekme==="hesap"){ const q=TAF.q.toLocaleLowerCase("tr"); const l=T.filter(c=>(TAF.d==="Tümü"?c.durum!=="Onay Bekliyor":(TAF.d==="Başvuru"?c.durum==="Onay Bekliyor":c.giris.durum===TAF.d))&&(!q||(cariAd(c)+" "+c.giris.kullanici+" "+(c.kod||"")+" "+c.vergiNo).toLocaleLowerCase("tr").includes(q)));
    const GD={"Aktif":"","Geçici şifre":"zamanli","Kilitli":"hata","Oluşturulmadı":"taslak"};
    govde=`<div class="filter-bar">${chipHtml([["Tümü","Hesaplar",say("Tümü")],["Başvuru","Başvurular",say("Başvuru")],["Geçici şifre","İlk giriş bekleyen",say("Geçici şifre")],["Kilitli","Kilitli",say("Kilitli")]],TAF.d,"data-tad")}</div>
    <div class="filter-bar"><div class="fb-search">${ico("magnifying-glass")}<input type="search" id="taQ" placeholder="Firma, bayi kodu, vergi no" value="${esc(TAF.q)}"></div></div>
    <div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Firma</th><th>Bayi kodu · kullanıcı adı</th><th>Giriş</th><th>Limit · bakiye</th><th class="c-gizle">Grup · vade</th><th>Fatura</th><th class="acts">İşlemler</th></tr></thead><tbody>
    ${l.map(c=>{ const fe=faturaEksik(c); return `<tr><td class="t-ana"><div class="rcp-id"><div class="rcp-name">${esc(cariAd(c))}</div><span class="rcp-by">${esc(c.ad+" "+c.soyad)} · VKN ${esc(c.vergiNo||"—")}${c.durum==="Onay Bekliyor"?" · başvuru "+tarih(c.kayit,false):""}</span></div></td>
      <td data-l="Kullanıcı adı">${c.giris.kullanici?`<span class="mono"><b>${esc(c.kod||"")}</b></span><br><small class="mono mut">${esc(c.giris.kullanici)}</small>`:'<span class="mut">—</span>'}</td><td data-l="Giriş">${c.engelli?`<span class="dur"><span class="status-dot" data-state="hata"></span>Engelli</span>`:`<span class="dur"><span class="status-dot" data-state="${GD[c.giris.durum]}"></span>${esc(c.giris.durum==="Oluşturulmadı"?"Hesap açılmadı":c.giris.durum)}</span>`}${(c.oturumlar||[]).length&&!c.engelli?`<br><small class="mut">${c.oturumlar.length} açık oturum</small>`:""}${c.giris.durum==="Geçici şifre"?`<br><small class="mut">${tarih(c.giris.sifreT)} gönderildi</small>`:(c.sonGiris&&c.giris.durum==="Aktif"?`<br><small class="mut">son giriş ${once(c.sonGiris)}</small>`:"")}</td>
      <td data-l="Limit">${c.acikHesap?tl(c.limit):'<span class="mut">Peşin</span>'}<br><small style="color:${c.bakiye<0?"var(--danger)":"var(--mut)"}">bakiye ${tl(c.bakiye)}</small></td><td class="c-gizle" data-l="Grup">${c.giris.kullanici?esc(grupBul(c.grup).ad):'<span class="mut">—</span>'}<br><small class="mut">${c.vade?c.vade+" gün":"peşin"}${Object.keys(c.ozelFiyat||{}).length?" · "+Object.keys(c.ozelFiyat).length+" özel fiyat":""}</small></td><td data-l="Fatura">${fe.length?`<span class="dur" title="${esc(fe.join(", "))}"><span class="status-dot" data-state="hata"></span>Eksik</span>`:dur("Tamam").replace("Tamam","Tamam")}</td>
      <td class="acts"><span class="row-acts">${iaBtn("eye","Ticari alan özeti",`data-tagor="${c.id}"`)}${ed?(c.giris.kullanici?iaBtn("key","Yeni geçici şifre",`data-tasifre="${c.id}"`):`<button class="btn btn-acc btn-xs" data-taac="${c.id}">${ico("user-plus")} Hesap aç</button>`)+iaBtn("ellipsis","Diğer işlemler",`data-tadiger="${c.id}" aria-haspopup="true"`):""}</span></td></tr>`; }).join("")}
    </tbody></table>${l.length?"":bosHtml("Bu süzgeçte ticari hesap yok","building-user")}</div>
    <p class="kb-alt-not">Bayi hesapları yalnız Azem tarafından açılır: bayi kodunu (AZM-####) siz verirsiniz, geçici şifre SMS ve e-postayla gider, bayi ilk girişte kendi şifresini belirler. Sitede ticari “Kayıt Ol” yoktur; İletişim › Bayilik talebi formu Gelen kutusuna düşer.</p>`; }
  if(TAF.sekme==="sifre"){ const l=S.bayiSifreTalep;
    govde=`${kbBant("bilgi","Sitede Bayi girişi › “Şifremi unuttum”: bayi kodu ve kayıtlı telefon girilir, talep buraya düşer. Telefon kayıtla eşleşirse yeni geçici şifre oluşturun; eşleşmezse reddedin.")}<div class="ptable-wrap"><table class="ptable kartla"><thead><tr><th>Bayi kodu</th><th>Firma</th><th>Telefon</th><th>Eşleşme</th><th>Durum</th><th class="acts"></th></tr></thead><tbody>${l.map(r=>{ const c=S.cariler.find(x=>x.kod===r.kod), es=c&&String(c.telefon).replace(/\D/g,"").slice(-10)===String(r.tel).replace(/\D/g,"").slice(-10); return `<tr><td class="t-ana"><span class="mono"><b>${esc(r.kod)}</b></span><br><small class="mut">${tarih(r.t)} · ${once(r.t)}</small></td><td data-l="Firma">${c?esc(cariAd(c)):'<span style="color:var(--danger)">Kod bulunamadı</span>'}</td><td data-l="Telefon">${esc(telBicim(r.tel))}</td><td data-l="Eşleşme">${es?pstat("Telefon eşleşiyor","ok"):pstat("Eşleşmiyor","warm")}</td><td data-l="Durum">${pstat(r.durum,r.durum==="Bekliyor"?"wait":(r.durum==="Şifre gönderildi"?"ok":"warm"))}</td><td class="acts"><span class="row-acts">${ed&&r.durum==="Bekliyor"?`${c?`<button class="btn btn-2 btn-xs" data-stgon="${r.id}">${ico("key")} Geçici şifre</button>`:""}<button class="btn btn-ghost btn-xs" data-stred="${r.id}">${ico("xmark")} Reddet</button>`:""}</span></td></tr>`; }).join("")}</tbody></table>${l.length?"":bosHtml("Şifre talebi yok","key")}</div>`; }
  if(TAF.sekme==="moduller"){ govde=`<div class="pc-body"><p class="fhint" style="margin-top:0">Ticari müşteri giriş yaptığında Hesabım'da “Ticari Alan” açılır. Açık olan bölümler bütün ticari hesaplarda görünür; firma bazında açık hesap ve fiyat listesi üye kartından değişir.</p>
    <div class="kart-izgara">${ALAN_MOD.map(([k,ad,ac,i])=>`<div class="ozellik-k"><b>${ico(i)} ${esc(ad)}</b>${tgl("am_"+k,U.alanlar[k],`aria-label="${esc(ad)}" ${ed?"":"disabled"}`)}<small>${esc(ac)}</small></div>`).join("")}</div></div>
    <div class="pc-body" style="padding-top:0"><div class="fsec" style="margin-top:0">Önizleme · ${esc(cariAd(T[1]))}</div>${ticariOnizleme(T[1])}</div>`; }
  if(TAF.sekme==="kural") govde=`<form id="taF" class="pc-body" novalidate><div class="fsec" style="margin-top:0">Bireysel üyelik (müşteri kendisi kaydolur)</div>${tglRow("bireyselKayit",U.bireyselKayit,"Bireysel “Kayıt Ol” açık","Müşteri bilgilerini girer ve kendi şifresini oluşturur")}${tglRow("faturaZorunlu",U.faturaZorunlu,"Fatura bilgileri kayıtta zorunlu","Ad soyad, TC kimlik no ve fatura adresi olmadan kayıt tamamlanmaz")}${tglRow("tcknZorunlu",U.tcknZorunlu,"TC kimlik no doğrulaması","11 hane ve algoritma kontrolü · e-Arşiv faturası için")}
    <div class="fgrid">${frow("Şifre en az",`<div class="inp-suffix">${inp("sifreMin",U.sifreMin,{tip:"number",ek:'min="6" max="32"'})}<span>karakter</span></div>`)}<div>${tglRow("sifreHarf",U.sifreHarf,"Harf zorunlu")}${tglRow("sifreRakam",U.sifreRakam,"Rakam zorunlu")}</div></div>
    <div class="fsec">Ticari üyelik (bayi hesabını Azem açar)</div><div class="fgrid">${frow("Sitede ticari giriş yolu",sel("ticariKayit",["Bayilik talep formu","Kapalı (yalnız Azem davet eder)"],U.ticariKayit),{ipucu:"İletişim › Bayilik talebi · talepler Gelen kutusuna düşer"})}${frow("Bayi kodu öneki",inp("kodOnek",U.kodOnek,{ek:'maxlength="6"'}),{ipucu:"Örnek: AZM-1042"})}${frow("Geçici şifre geçerliliği",`<div class="inp-suffix">${inp("gecici",U.gecici,{tip:"number",ek:'min="1" max="168"'})}<span>saat</span></div>`)}${frow("Hatalı giriş kilidi",`<div class="inp-suffix">${inp("kilitDeneme",U.kilitDeneme,{tip:"number",ek:'min="3" max="10"'})}<span>deneme</span></div>`)}${frow("Varsayılan bayi iskontosu",`<div class="inp-suffix">${inp("bayiIskonto",S.ayarlar.bayiIskonto,{tip:"number",ek:'min="0" max="50" step="0.5"'})}<span>%</span></div>`,{ipucu:"Sitede DEALER_RATE · bayi fiyatı = liste × (1 − iskonto)"})}${frow("Azem aracı ücretsiz eşiği",`<div class="inp-suffix">${inp("aracEsik",S.ayarlar.aracEsik,{tip:"number",ek:'min="0" step="500"'})}<span>₺</span></div>`,{ipucu:`Altında ${tl(S.ayarlar.aracUcret)} · yalnız bayi`})}</div>
    ${tglRow("ilkGirisDegistir",U.ilkGirisDegistir,"İlk girişte şifre değiştirmek zorunlu","Geçici şifreyle yalnız şifre belirleme ekranı açılır")}${kbBant("bilgi","Ticari fatura bilgileri (unvan, vergi dairesi, vergi no, fatura adresi) hesap açılırken zorunludur; eksik olan firma sipariş verebilir ama faturası kesilemez ve listede “Eksik” görünür.")}</form>${ed?kaydetCubugu("Mehmet Azem",gunOnce(1,16,0)):""}`;
  m.innerHTML = pageHead("Ticari Müşteri Alanı",`Ticari müşterilerin online işlem alanı · ${say("Tümü")} hesap · ${say("Başvuru")} başvuru · ${say("Geçici şifre")} ilk giriş bekliyor`,`<button class="btn btn-ghost btn-sm" data-git="cariler">${ico("users")} Üyeler / Cari</button>${ed?`<button class="btn btn-acc btn-sm" data-tayeni>${ico("user-plus")} Ticari hesap aç</button>`:""}`)+
  `<div class="kpi-grid">${kpi("building-user",say("Tümü"),"Ticari hesap",`${T.filter(c=>c.giris.durum==="Aktif").length} aktif giriş`,"info")}${kpi("user-clock",say("Başvuru"),"Bekleyen başvuru","hesap açılınca aktif olur","wait")}${kpi("handshake",T.filter(c=>c.acikHesap).length,"Açık hesap kullanan",tl(T.filter(c=>c.acikHesap).reduce((a,c)=>a+c.limit,0))+" toplam limit","")}${kpi("file-circle-exclamation",S.cariler.filter(c=>faturaEksik(c).length).length,"Fatura bilgisi eksik üye","bireysel + ticari",S.cariler.some(c=>faturaEksik(c).length)?"warm":"ok")}</div>
  <section class="pnl-card">${sekmeHtml("ta",[["hesap","Bayi hesapları","building-user"],["sifre","Şifre talepleri"+(S.bayiSifreTalep.filter(x=>x.durum==="Bekliyor").length?" ("+S.bayiSifreTalep.filter(x=>x.durum==="Bekliyor").length+")":""),"key"],["moduller","Ticari alan sekmeleri","table-cells-large"],["kural","Giriş, kayıt ve koşullar","user-lock"]],TAF.sekme)}${govde}</section>`;
  sekmeBagla(m); m.querySelectorAll('[data-sekmeler="ta"] .sa-form-tab').forEach(b=>b.addEventListener("click",()=>{ TAF.sekme=b.dataset.ad; yenile(); }));
  const qi=$("#taQ"); if(qi) qi.addEventListener("input",()=>{ TAF.q=qi.value; const c=qi.selectionStart; yenile(); const n=$("#taQ"); n.focus(); n.setSelectionRange(c,c); });
  const f=$("#taF"); if(f){ if(!ed) f.querySelectorAll("input,select").forEach(x=>x.disabled=true); else kirliBagla(f); }
  m.onchange=e=>{ const n=e.target.name||""; if(n.startsWith("am_")&&ed){ const k=n.slice(3); U.alanlar[k]=e.target.checked; log("Ayar değiştirdi","ticari-alan",`${ALAN_MOD.find(x=>x[0]===k)[1]} ${e.target.checked?"açıldı":"kapatıldı"}`); toast(`${ALAN_MOD.find(x=>x[0]===k)[1]} ${e.target.checked?"açıldı":"kapatıldı"}`,"toggle-on"); setTimeout(yenile,0); } };
  m.onclick=e=>{ const t=e.target;
    const c=t.closest("[data-tad]"); if(c){ TAF.d=c.dataset.tad; return yenile(); }
    if(t.closest("[data-tayeni]")) return cariForm(null,{tip:"Ticari",hesapAc:true});
    const ac=t.closest("[data-taac]"); if(ac){ const x=cariBul(ac.dataset.taac); const fe=faturaEksik(x); if(fe.length) return onayla({baslik:"Fatura bilgileri eksik",metin:`Hesap açmadan önce tamamlayın: <b>${esc(fe.join(", "))}</b>.`,ok:"Üye kartını aç",tehlike:false,ikon:"file-circle-exclamation"}).then(ok=>ok&&cariForm(x.id)); return ticariHesapAc(x); }
    const sf=t.closest("[data-tasifre]"); if(sf) return ticariHesapAc(cariBul(sf.dataset.tasifre));
    const g=t.closest("[data-tagor]"); if(g){ const x=cariBul(g.dataset.tagor); return cekmece({baslik:esc(cariAd(x)),alt:`Ticari alan · ${esc(x.giris.kullanici||"hesap açılmadı")}`,genis:true,govde:ticariOnizleme(x)+`<div class="fsec">Alt kullanıcılar (${x.alt.length})</div>${x.alt.length?`<table class="kalem-tbl"><thead><tr><th>Ad</th><th>Kullanıcı adı</th><th>Yetki</th><th>Son giriş</th></tr></thead><tbody>${x.alt.map(a=>`<tr><td>${esc(a.ad)}</td><td class="mono">${esc(a.kullanici)}</td><td>${esc(a.yetki)}</td><td>${once(a.son)}</td></tr>`).join("")}</tbody></table>`:'<p class="mut">Alt kullanıcı yok. Firma yetkilisi kendi alanından ekleyebilir.</p>'}`,alt_cubuk:`<button class="btn btn-ghost btn-sm" data-kapat>Kapat</button><button class="btn btn-acc btn-sm" data-uk>${ico("id-card")} Üye kartı</button>`,acilis:cc=>cc.querySelector("[data-uk]").addEventListener("click",()=>cariForm(x.id))}); }
    const dg=t.closest("[data-tadiger]"); if(dg){ e.stopPropagation(); const x=cariBul(dg.dataset.tadiger);
      return digerAc(dg,[["Giriş",[["Kilidi aç","unlock",()=>{ x.giris.durum="Aktif"; log("Kilidi açtı","ticari-alan",cariAd(x)); yenile(); },"",x.giris.durum!=="Kilitli"],["Girişi kapat","ban",()=>onayla({baslik:"Giriş kapatılsın mı?",metin:"Firma ve alt kullanıcılar giriş yapamaz.",ok:"Kapat"}).then(ok=>{ if(ok){ x.giris.durum="Kilitli"; log("Girişi kapattı","ticari-alan",cariAd(x),"uyari"); yenile(); } }),"danger",!x.giris.kullanici||x.giris.durum==="Kilitli"]]],
        ["Güvenlik",[["Oturumlar ve işlem kaydı","shield-halved",()=>ticariGuvenlik(x),"",!x.giris.kullanici],[x.engelli?"Engeli kaldır":"Hesabı engelle","user-slash",()=>{ x.engelli=!x.engelli; if(x.engelli) x.oturumlar=[]; (x.islemKaydi=x.islemKaydi||[]).unshift({t:nowIso(),a:x.engelli?"Hesap engellendi":"Engel kaldırıldı"}); log(x.engelli?"Engelledi":"Engeli kaldırdı","ticari-alan",cariAd(x),"kritik"); toast(x.engelli?"Hesap engellendi · oturumlar kapandı":"Engel kaldırıldı","user-slash"); yenile(); },x.engelli?"":"danger",!x.giris.kullanici],["Özel fiyatlar","tags",()=>{ MGF.cari=x.id; MGF.sekme="ozel"; git("musteri-gruplari"); },"",!x.giris.kullanici]]],
        ["Ticari alan",[[x.acikHesap?"Açık hesabı kapat":"Açık hesap ver","handshake",()=>{ x.acikHesap=!x.acikHesap; log("Ayar değiştirdi","ticari-alan",`${cariAd(x)} · açık hesap ${x.acikHesap?"açıldı":"kapatıldı"}`,"kritik"); yenile(); },"",!x.giris.kullanici],["Üye kartı","id-card",()=>cariForm(x.id)]]],["Kayıt",[["Denetim izinde gör","clipboard-list",()=>{ DIF.q=cariAd(x); git("denetim"); }]]]]); }
    const sg=t.closest("[data-stgon]"); if(sg){ const r=S.bayiSifreTalep.find(x=>x.id===sg.dataset.stgon), c=S.cariler.find(x=>x.kod===r.kod); r.durum="Şifre gönderildi"; return ticariHesapAc(c); }
    const sr=t.closest("[data-stred]"); if(sr){ const r=S.bayiSifreTalep.find(x=>x.id===sr.dataset.stred); r.durum="Reddedildi"; log("Şifre talebini reddetti","ticari-alan",r.kod,"uyari"); toast("Talep reddedildi","xmark"); return yenile(); }
    if(t.closest("[data-vazgec]")) return yenile();
    if(t.closest("[data-kaydet]")&&f){ const v=formVeri(f); if(!/^[A-Z0-9]{2,5}-?$/i.test(v.kodOnek)) return toast("Önek 2–5 harf/rakam (sonunda - olabilir)","circle-exclamation");
      Object.assign(U,{bireyselKayit:v.bireyselKayit,faturaZorunlu:v.faturaZorunlu,tcknZorunlu:v.tcknZorunlu,ticariKayit:v.ticariKayit,kodOnek:v.kodOnek.toUpperCase(),gecici:v.gecici||48,kilitDeneme:v.kilitDeneme||5,ilkGirisDegistir:v.ilkGirisDegistir,sifreMin:Math.max(6,Number(v.sifreMin)||8),sifreHarf:v.sifreHarf,sifreRakam:v.sifreRakam}); S.ayarlar.bayiIskonto=Number(v.bayiIskonto)||0; S.ayarlar.aracEsik=Number(v.aracEsik)||0;
      log("Ayar değiştirdi","ticari-alan","Giriş ve kayıt kuralları","kritik"); toast("Kurallar kaydedildi","user-lock"); yenile(); }
  };
};
function ticariOnizleme(c){ const U=S.ayarlar.uyelik, sip=S.siparisler.filter(s=>s.cariId===c.id), acik=ALAN_MOD.filter(([k])=>U.alanlar[k]&&(k!=="acikHesap"||c.acikHesap)&&(k!=="ozelFiyat"||c.fiyatListesi!=="Liste fiyatı"));
  return `<div class="ticari-onz"><div class="to-ust"><b>${esc(cariAd(c))}</b><span>${esc(c.giris.kullanici||"—")} · ${esc(c.fiyatListesi)}</span></div>
    <div class="to-kpi"><div><small>Cari bakiye</small><b style="color:${c.bakiye<0?"var(--danger)":"inherit"}">${tl(c.bakiye)}</b></div><div><small>Kalan limit</small><b>${c.acikHesap?tl(Math.max(0,c.limit+Math.min(0,c.bakiye))):"Açık hesap yok"}</b></div><div><small>Vade</small><b>${c.vade?c.vade+" gün":"Peşin"}</b></div><div><small>Puan</small><b>${sayi(puanBakiye(c.id))}</b></div></div>
    <div class="to-mod">${acik.map(([k,ad,,i])=>`<span>${ico(i)} ${esc(ad)}</span>`).join("")}</div>
    <div class="to-son"><small>Son siparişler</small>${sip.slice(0,3).map(s=>`<div><span>${s.no} · ${tarih(s.tarih,false)}</span><b>${tl(sipToplam(s).genel)}</b></div>`).join("")||'<div><span class="mut">Sipariş yok</span></div>'}</div></div>`; }
