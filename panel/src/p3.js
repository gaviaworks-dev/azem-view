"use strict";
/* =========================================================
   VERİ KATMANI · azemtoptan/assets/data/catalog.js + products.js
   (kategori ağacı ve ürünler sitedeki veriden; stok/cari/sipariş örnek)
   ========================================================= */
const KAT_HAM = [
  ["İçecekler","bottle-water",10,[
    ["Gazlı İçecek","bottle-water",["Kola","Enerji İçeceği","Gazoz"]],
    ["Gazsız İçecek","lemon",["Meyve Suyu","Şalgam Suyu","Limonata","Ayran","Kefir","Boza","Toz İçecek"]],
    ["Çay","mug-hot",["Dökme Çay","Atom Çayı","Demlik Poşet Çay","Bardak Poşet Çay","Form Çayı","Soğuk Çay"]],
    ["Kahve","mug-saucer",["Türk Kahvesi","Hazır Kahve","Soğuk Kahve","Sıcak Çikolata ve Salep"]],
    ["Su","droplet",[]],["Maden Suyu","glass-water",[]],["Süt","cow",[]]]],
  ["Atıştırmalık","cookie-bite",10,[
    ["Kuruyemiş","seedling",[]],["Cips","cookie-bite",[]],["Çikolata","cookie-bite",[]],["Gofret","cookie-bite",[]],
    ["Bar, Kaplamalılar","cookie-bite",[]],["Bisküvi","cookie",[]],["Kek","cake-candles",[]],["Şekerleme","candy-cane",[]],
    ["Draje","candy-cane",[]],["Kraker","cookie",[]],["Sakız","cookie-bite",[]]]],
  ["Temel Gıda","wheat-awn",1,[
    ["Hamur, Pasta Malzemeleri","bread-slice",["Kabartma Tozu","Vanilin","Karbonat","Puding"]],
    ["Pratik Yemek","bowl-food",["Çorba"]],
    ["Şeker","cubes-stacked",["Küp Şeker","Toz Şeker","Esmer Şeker","Pudra Şekeri"]],
    ["Un","wheat-awn",["Sade Un","Pirinç Unu","Mısır Unu","Galeta Unu","Nişasta"]],
    ["Sos","bottle-droplet",["Ketçap","Mayonez","Hardal","Barbekü Sos","Acı Sos","Soya Sosu","Sirke","Limon Sosu","Nar Ekşisi"]],
    ["Konserve","jar",["Salça","Turşu","Ton Balığı","Garnitür","Közlenmiş","Haşlanmış"]],
    ["Bulyon","cube",[]],
    ["Tuz, Baharat, Harç","pepper-hot",["Baharat","Tuz","Harç"]],
    ["Sıvı Yağ","bottle-droplet",["Ayçiçek Yağı","Zeytinyağı"]],
    ["Bakliyat","bowl-rice",["Pirinç","Bulgur","Buğday","Fasülye","Mercimek","Nohut","Barbunya","Mantı"]],
    ["Süt, Kahvaltılık","cheese",["Peynir","Reçel","Sucuk","Tereyağı","Zeytin","Bal","Kavurma"]],
    ["Makarna","plate-wheat",[]]]],
  ["Deterjan, Temizlik","spray-can-sparkles",20,[
    ["Çamaşır Yıkama","shirt",["Çamaşır Deterjanı","Yumuşatıcı","Kireç Önleyiciler","Çamaşır Suyu","Renk Koruyucular"]],
    ["Bulaşık Yıkama","sink",["Bulaşık Makinesi Ürünleri","Sıvı Bulaşık Deterjanı"]],
    ["Genel Temizlik","spray-can-sparkles",["Ahşap Temizleyiciler","Cam Temizleyiciler","Halı Şampuanları","Haşere Öldürücüler","Leke Çıkarıcı Ve Koruyucular","Hava Temizleyiciler","Tuvalet Temizleyiciler"]],
    ["Temizlik Malzemeleri","broom",["Maske","Eldiven","Temizlik Bezi","Temizlik Süngeri","Temizlik Teli","Temizlik Fırçası","Tuz Ruhu","Lavabo Açıcı","Tüy Toplayıcı Rulo"]],
    ["Çöp Poşeti","trash-can",[]]]],
  ["Kağıt, Islak Mendil","toilet-paper",20,[
    ["Islak Mendil","hand-sparkles",[]],["Tuvalet Kağıdı","toilet-paper",[]],["Kağıt Havlu","toilet-paper",[]],
    ["Peçete","toilet-paper",[]],["Servis Peçetesi","toilet-paper",[]],["Kağıt Mendil","box-tissue",[]]]],
  ["Kişisel Bakım","pump-soap",20,[
    ["Güneş Bakım","sun",["Güneş Kremi, Losyonu","Güneş Sonrası Ürünler","Güneşsiz Bronzlaştırıcılar","Güneş Yağı","Bebek, Çocuk Güneş Bakımı"]],
    ["Kolonya","spray-can",[]],
    ["Sağlık Ürünleri","kit-medical",["Pamuk","Kulak Çubuğu","Ayak Bakım","Yara Bandı","İlaç","18+ Yetişkin"]],
    ["Cilt Bakım","hand-holding-droplet",["El ve Vücut Bakım","Yüz Maskesi"]],
    ["Hijyenik Ped","pump-soap",["Ultra Ped"]],
    ["Parfüm, Deodorant","spray-can",["Deodorant","Parfüm"]],
    ["Tıraş Malzemeleri","pump-soap",["Tıraş Bıçağı","Tıraş Makinaları","Tıraş Jeli","Tıraş Köpüğü","Tıraş Kremi","Tıraş Sabunu"]],
    ["Duş, Banyo, Sabun","shower",["Duş Jeli","Lif, Sünger, Setler","Sabun"]],
    ["Saç Bakım","pump-soap",["Şampuan","Bebek Şampuanı","Saç Kremi","Saç Şekillendiriciler"]],
    ["Ağız Bakım Ürünleri","tooth",["Diş Macunu","Diş Fırçası","Ağız Bakım Suyu","Diş Parlatıcı, Beyazlatma","Diş İpi","Çocuk Diş Bakımı","Kürdan"]],
    ["Makyaj","pump-soap",["Tırnak Ürünleri"]]]],
  ["Ev, Yaşam","house",20,[
    ["Mutfak Sarf Malzemesi","scroll",["Buzdolabı Poşeti","Alüminyum Folyo","Streç Film","Pişirme Kağıdı","Fırın Torbası","Dondurulmuş Gıda Torbası"]],
    ["Kullan At Ürünler","utensils",[]],["Pil","battery-full",[]],
    ["Mobilya, Dekorasyon","couch",["Mum Mumluk"]],
    ["Pet Shop","paw",["Kedi Maması","Kuş Yemi","Kedi Kumu"]],
    ["Ampul","lightbulb",[]],["Fare İlacı","bug",[]],
    ["Hırdavat","hammer",["Japon Yapıştırıcı","Koli Bandı"]],
    ["Çakmak","fire",["Çakmak Gazı"]],
    ["Bahçe ve Piknik Malzemeleri","tree",["Kibrit"]],
    ["Poşet","bag-shopping",[]],["Bebek","baby",["Bebek Bezi"]],["Diğer","house",[]],
    ["Elektronik","plug",["Telefon ve Aksesuarları"]],["Mutfak Eşyaları","kitchen-set",["Bardak"]]]]
];
const KAT_RENK = ["#1a114d","#3662a2","#1d7a4f","#2a4f86","#6c6987","#a35f00","#4a4766"];
const slug = s => s.toLocaleLowerCase("tr").replace(/ı/g,"i").replace(/ğ/g,"g").replace(/ü/g,"u").replace(/ş/g,"s").replace(/ö/g,"o").replace(/ç/g,"c").replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,"");
let _kid = 1;
function katKur(){
  return KAT_HAM.map((a,i)=>({id:"k"+(_kid++),ad:a[0],slug:slug(a[0]),ico:a[1],renk:KAT_RENK[i%KAT_RENK.length],kdv:a[2],iskonto:0,aktif:true,menu:true,populer:i<6,aciklama:"",seo:"",
    alt:a[3].map(b=>({id:"k"+(_kid++),ad:b[0],slug:slug(b[0]),ico:b[1],kdv:null,iskonto:0,aktif:true,menu:true,populer:false,aciklama:"",seo:"",
      alt:b[2].map(c=>({id:"k"+(_kid++),ad:c,slug:slug(c),ico:b[1],aktif:true,menu:true,populer:false,kdv:null,iskonto:0,aciklama:"",seo:"",alt:[]}))}))}));
}

/* ürün: [ad, marka, fiyat(koli/paket), birim, adet, katYolu, barkod] */
const URUN_HAM = [ /* sitedeki data.js (AZ_PRODUCTS) ile birebir: ad, marka, fiyat, varsayılan çeşit, içindeki adet, kategori yolu, barkod, puan, eski fiyat, birim gramaj, sıvı, paket adedi, görsel, site id, tahmini gramaj, stok kodu, stok, ÖSF, ÖSF birimi, ÖSF tarihi, geliş tarihi */
 ["Black Burn Enerji İçeceği 1 lt","BURN",614.25,"Paket",12,"İçecekler>Gazlı İçecek","196100001278",18,null,1000,1,0,1,"black-burn-enerji-icecegi-1-lt",0,"AZ02-0001",20,62.5,"adet","2026-11-10",null],
 ["Uludağ Frutti Extra Limon Aromalı 200 ml 24 Adet","ULUDAĞ",898.63,"Koli",24,"İçecekler>Maden Suyu","196100001824",0,null,200,1,0,1,"uludag-frutti-extra-limon-aromali-200-ml-24-adet",0,"AZ02-0002",6,50.5,"adet","2026-11-16",null],
 ["Uludağ Frutti Extra Orman Meyveli 200 ml 24 Adet","ULUDAĞ",898.63,"Koli",24,"İçecekler>Maden Suyu","196100001821",0,1033.42,200,1,0,1,"uludag-frutti-extra-orman-meyveli-200-ml-24-adet",0,"AZ02-0003",3,48,"adet","2026-11-13",null],
 ["İçim Süt 1 lt 12 ad","İÇİM",887.25,"Koli",12,"İçecekler>Süt","196100000466",27,null,1000,1,0,1,"icim-sut-1-lt-12-ad",0,"AZ02-0004",48,101,"adet","2026-11-08","2026-11-27"],
 ["Jacobs 3ü 1 Arada Kahve Yumuşak İçim 18 gr 40 Adet","JACOBS",489.13,"Paket",40,"İçecekler>Kahve","196100001311",0,null,18,0,0,1,"jacobs-3u-1-arada-kahve-yumusak-icim-18-gr-40-adet",0,"AZ02-0005",53,16.5,"adet","2026-12-05",null],
 ["Lipton Bardak Ada Çayı 30 gr 20 Adet","LİPTON",111.48,"Paket",20,"İçecekler>Çay","196100001800",0,null,30,0,0,1,"lipton-bardak-ada-cayi-30-gr-20-adet",0,"AZ02-0006",122,6.85,"adet","2026-11-19",null],
 ["Lipton Bardak Ihlamur 32 gr 20 Adet","LİPTON",111.48,"Paket",20,"İçecekler>Çay","196100001801",5,null,32,0,0,1,"lipton-bardak-ihlamur-32-gr-20-adet",0,"AZ02-0007",123,6.95,"adet","2026-11-20",null],
 ["Lipton Bardak Kuşburnu 50 gr 20 Adet","LİPTON",111.48,"Paket",20,"İçecekler>Çay","196100001802",0,128.2,50,0,0,1,"lipton-bardak-kusburnu-50-gr-20-adet",0,"AZ02-0008",124,7.05,"adet","2026-11-21",null],
 ["Lipton Bardak Papatya 30 gr 20 Adet","LİPTON",111.48,"Paket",20,"İçecekler>Çay","196100001803",0,null,30,0,0,1,"lipton-bardak-papatya-30-gr-20-adet",0,"AZ02-0009",125,7.15,"adet","2026-11-22",null],
 ["Lipton Bardak Yeşil Çay 30 gr 20 Adet","LİPTON",111.48,"Paket",20,"İçecekler>Çay","196100001804",5,null,30,0,0,1,"lipton-bardak-yesil-cay-30-gr-20-adet",0,"AZ02-0010",126,7.25,"adet","2026-11-23",null],
 ["Nazo Portakal Aromalı Toz İçecek 9 gr 24 Adet","NAZO",295.75,"Paket",24,"İçecekler>Gazsız İçecek","196100000759",0,null,9,0,0,1,"nazo-portakal-aromali-toz-icecek-9-gr-24-adet",0,"AZ02-0011",61,16,"adet","2026-11-04",null],
 ["Nazo Vişne Aromalı Toz İçecek 9 gr 24 Adet","NAZO",295.75,"Paket",24,"İçecekler>Gazsız İçecek","196100000758",0,null,9,0,0,1,"nazo-visne-aromali-toz-icecek-9-gr-24-adet",0,"AZ02-0012",60,15.75,"adet","2026-11-03","2026-11-30"],
 ["Nescafe 2 Si 1 Arada Kahve 10 gr 48 Adet","NESCAFE",534.63,"Paket",48,"İçecekler>Kahve","196100000759",16,614.82,10,0,0,1,"nescafe-2-si-1-arada-kahve-10-gr-48-adet",0,"AZ02-0013",61,14.5,"adet","2026-11-04",null],
 ["Nescafe 3 Ü 1 Arada Kahve 17,5 gr 56 Adet","NESCAFE",602.88,"Paket",56,"İçecekler>Kahve","196100000713",0,null,18,0,0,1,"nescafe-3-u-1-arada-kahve-17-5-gr-56-adet",0,"AZ02-0014",15,13.75,"adet","2026-12-04",null],
 ["Nescafe 3 Ü 1 Arada Sütlü Köpüklü Kahve 17,4 gr 48 Adet","NESCAFE",534.63,"Paket",48,"İçecekler>Kahve","196100000155",0,null,17,0,0,1,"nescafe-3-u-1-arada-sutlu-kopuklu-kahve-17-4-gr-48-adet",0,"AZ02-0015",17,14.25,"adet","2026-11-21",null],
 ["Nescafe 3 Ü 1 Arada Sütlü Köpüklü Kahve 17,4 gr 56 Adet","NESCAFE",602.88,"Paket",56,"İçecekler>Kahve","196100000192",18,null,17,0,0,1,"nescafe-3-u-1-arada-sutlu-kopuklu-kahve-17-4-gr-56-adet",0,"AZ02-0016",54,14,"adet","2026-11-04",null],
 ["Alpella Harby Karamelli Bisküvi 25 gr 24 Adet","ALPELLA",284.38,"Paket",24,"Atıştırmalık>Bisküvi","196100000982",0,null,25,0,0,1,"alpella-harby-karamelli-biskuvi-25-gr-24-adet",0,"AZ03-0001",4,14.75,"adet","2026-11-11",null],
 ["Big Babol Stick Çilek Aromalı 25 gr 18 Adet","BİG BABOL",318.5,"Paket",18,"Atıştırmalık>Şekerleme","196100001930",0,366.28,25,0,0,1,"big-babol-stick-cilek-aromali-25-gr-18-adet",0,"AZ03-0002",112,23.25,"adet","2026-11-14",null],
 ["Bounty Çikolata 57 gr 24 Adet","BOUNTY",1478.75,"Paket",24,"Atıştırmalık>Bar, Kaplamalılar","196100000917",44,null,57,0,0,1,"bounty-cikolata-57-gr-24-adet",0,"AZ03-0003",79,85.5,"adet","2026-11-27",null],
 ["Nestle Damak Baklava Kare Çikolata 60 gr 6 Adet","NESTLE",534.63,"Paket",6,"Atıştırmalık>Çikolata","196100001875",0,null,60,0,0,1,"nestle-damak-baklava-kare-cikolata-60-gr-6-adet",0,"AZ03-0004",57,114.5,"adet","2026-11-13","2026-11-30"],
 ["Nestle Damak Baton Çikolata 30 gr 12 Adet","NESTLE",284.38,"Paket",12,"Atıştırmalık>Çikolata","196100000418",0,null,30,0,0,1,"nestle-damak-baton-cikolata-30-gr-12-adet",0,"AZ03-0005",140,31,"adet","2026-11-14",null],
 ["Nestle Damak İnci Kare Çikolata 60 gr 6 Adet","NESTLE",534.63,"Paket",6,"Atıştırmalık>Çikolata","196100001876",16,null,60,0,0,1,"nestle-damak-inci-kare-cikolata-60-gr-6-adet",0,"AZ03-0006",58,116,"adet","2026-11-14",null],
 ["Nestle Damak Kare Çikolata 60 gr 6 Adet","NESTLE",523.25,"Paket",6,"Atıştırmalık>Çikolata","196100000163",0,601.74,60,0,0,1,"nestle-damak-kare-cikolata-60-gr-6-adet",0,"AZ03-0007",25,108.5,"adet","2026-12-03",null],
 ["Eti Browni İntense Gold Mini 135 gr","ETİ",102.38,"Paket",10,"Atıştırmalık>Kek","196100001404",0,null,135,0,0,1,"eti-browni-intense-gold-mini-135-gr",0,"AZ03-0008",6,12.5,"adet","2026-11-01",null],
 ["Eti Browni İntense Kahveli Mini 160 gr","ETİ",102.38,"Paket",10,"Atıştırmalık>Kek","196100001401",5,null,160,0,0,1,"eti-browni-intense-kahveli-mini-160-gr",0,"AZ03-0009",3,13.75,"adet","2026-11-25",null],
 ["Eti Browni İntense Çikolatalı Mini 160 gr","ETİ",102.38,"Paket",10,"Atıştırmalık>Kek","196100001402",0,null,160,0,0,1,"eti-browni-intense-cikolatali-mini-160-gr",0,"AZ03-0010",4,14,"adet","2026-11-26",null],
 ["Eti Browni İntense Karamelli Mini 160 gr","ETİ",102.38,"Paket",10,"Atıştırmalık>Kek","196100001403",0,null,160,0,0,1,"eti-browni-intense-karamelli-mini-160-gr",0,"AZ03-0011",5,14.25,"adet","2026-11-27",null],
 ["Eti Benimo Lokmalık 80 gr 18 Adet","ETİ",625.63,"Koli",18,"Atıştırmalık>Bisküvi","196100000716",19,719.47,80,0,0,1,"eti-benimo-lokmalik-80-gr-18-adet",0,"AZ03-0012",18,46,"adet","2026-11-15","2026-11-27"],
 ["Eti Browni Gold Mini Kakaolu 180 gr","ETİ",409.5,"Paket",9,"Atıştırmalık>Kek","196100001878",0,null,180,0,0,1,"eti-browni-gold-mini-kakaolu-180-gr",0,"AZ03-0013",60,61,"adet","2026-11-16",null],
 ["Eti Browni Kakaolu Kek 45 gr 24 Adet","ETİ",386.75,"Koli",24,"Atıştırmalık>Kek","196100000825",0,null,45,0,0,1,"eti-browni-kakaolu-kek-45-gr-24-adet",0,"AZ03-0014",127,21.75,"adet","2026-11-16",null],
 ["Eti Browni Vişneli Kek 45 gr 24 Adet","ETİ",386.75,"Koli",24,"Atıştırmalık>Kek","196100000921",12,null,45,0,0,1,"eti-browni-visneli-kek-45-gr-24-adet",0,"AZ03-0015",83,20.75,"adet","2026-11-04",null],
 ["Eti Burçak Sütlü Çikolatalı Bisküvi 114 gr 12 Adet","ETİ",511.88,"Koli",12,"Atıştırmalık>Bisküvi","196100000820",0,null,114,0,0,1,"eti-burcak-sutlu-cikolatali-biskuvi-114-gr-12-adet",0,"AZ03-0016",122,53,"adet","2026-12-02",null],
 ["Eti Burçak Bisküvi Sade 131 gr 24 Adet","ETİ",511.88,"Koli",24,"Atıştırmalık>Bisküvi","196100000796",0,588.66,131,0,0,1,"eti-burcak-biskuvi-sade-131-gr-24-adet",0,"AZ03-0017",98,27.75,"adet","2026-11-14",null],
 ["Eti Burçak Sütlü Kakao Kremalı Bisküvi 100 gr 12 Adet","ETİ",671.13,"Koli",12,"Atıştırmalık>Bisküvi","196100001485",20,null,100,0,0,1,"eti-burcak-sutlu-kakao-kremali-biskuvi-100-gr-12-adet",0,"AZ03-0018",87,68.5,"adet","2026-11-01",null],
 ["Balküpü Küp Şeker 1 kg","BALKÜPÜ",1638,"Koli",20,"Temel Gıda>Şeker","196100000183",0,null,1000,0,0,1,"balkupu-kup-seker-1-kg",0,"AZ04-0001",45,105,"adet","2026-11-22",null],
 ["Balküpü Toz Şeker 1 kg","BALKÜPÜ",1501.5,"Koli",20,"Temel Gıda>Şeker","196100000184",0,null,1000,0,0,1,"balkupu-toz-seker-1-kg",0,"AZ04-0002",46,98,"adet","2026-11-23","2026-11-30"],
 ["Boringer Hamur Kabartma Tozu 10 gr 36 Adet","BORİNGER",102.38,"Paket",36,"Temel Gıda>Hamur, Pasta Malzemeleri","196100001675",5,null,10,0,0,1,"boringer-hamur-kabartma-tozu-10-gr-36-adet",0,"AZ04-0003",137,3.55,"adet","2026-11-02",null],
 ["Boringer Şekerli Vanilin 5 gr 36 Adet","BORİNGER",102.38,"Paket",36,"Temel Gıda>Hamur, Pasta Malzemeleri","196100001676",0,117.74,5,0,0,1,"boringer-sekerli-vanilin-5-gr-36-adet",0,"AZ04-0004",138,3.6,"adet","2026-11-03",null],
 ["Dr Oetker Hamur Kabartma Tozu 5 Adet 50 gr","DR OETKER",34.13,"Paket",5,"Temel Gıda>Hamur, Pasta Malzemeleri","196100001926",0,null,50,0,0,1,"dr-oetker-hamur-kabartma-tozu-5-adet-50-gr",0,"AZ04-0005",108,8.35,"adet","2026-11-10",null],
 ["İndomie Körili Noodle 75 gr 40 Adet","İNDOMİE",625.63,"Koli",40,"Temel Gıda>Makarna","196100001042",19,null,75,0,0,1,"indomie-korili-noodle-75-gr-40-adet",0,"AZ04-0006",64,21.5,"adet","2026-11-17",null],
 ["İndomie Sebzeli Noodle 75 gr 40 Adet","İNDOMİE",625.63,"Koli",40,"Temel Gıda>Makarna","196100001594",0,null,75,0,0,1,"indomie-sebzeli-noodle-75-gr-40-adet",0,"AZ04-0007",56,19.5,"adet","2026-12-01",null],
 ["İndomie Tavuklu Noodle 70 gr 40 Adet","İNDOMİE",625.63,"Koli",40,"Temel Gıda>Makarna","196100001592",0,null,70,0,0,1,"indomie-tavuklu-noodle-70-gr-40-adet",0,"AZ04-0008",54,21.75,"adet","2026-11-27",null],
 ["Knorr Analı Kızlı Çorbası 92 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100001658",14,536.34,92,0,0,1,"knorr-anali-kizli-corbasi-92-gr-12-adet",0,"AZ04-0009",120,49,"adet","2026-11-12",null],
 ["Knorr Brokoli Çorbası 70 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100001659",0,null,70,0,0,1,"knorr-brokoli-corbasi-70-gr-12-adet",0,"AZ04-0010",121,49.75,"adet","2026-11-13","2026-11-30"],
 ["Knorr Domates Çorbası 69 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100000610",0,null,69,0,0,1,"knorr-domates-corbasi-69-gr-12-adet",0,"AZ04-0011",52,53,"adet","2026-11-17",null],
 ["Knorr Düğün Çorbası 72 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100000693",14,null,72,0,0,1,"knorr-dugun-corbasi-72-gr-12-adet",0,"AZ04-0012",135,47.5,"adet","2026-11-19",null],
 ["Knorr Ezogelin Çorbası 74 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100000608",0,null,74,0,0,1,"knorr-ezogelin-corbasi-74-gr-12-adet",0,"AZ04-0013",50,51.5,"adet","2026-11-15",null],
 ["Knorr İşkembe Çorbası 63 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100000687",0,536.34,63,0,0,1,"knorr-iskembe-corbasi-63-gr-12-adet",0,"AZ04-0014",129,49.75,"adet","2026-11-13",null],
 ["Knorr Kremalı Mantar Çorbası 63 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100000690",14,null,63,0,0,1,"knorr-kremali-mantar-corbasi-63-gr-12-adet",0,"AZ04-0015",132,52.5,"adet","2026-11-16",null],
 ["Knorr Kremalı Tavuk Çorbası 65 gr 12 Adet","KNORR",466.38,"Paket",12,"Temel Gıda>Pratik Yemek","196100000681",0,null,65,0,0,1,"knorr-kremali-tavuk-corbasi-65-gr-12-adet",0,"AZ04-0016",0,52.5,"adet","2026-12-05",null],
 ["Metan Lavobo Açıcı 40 gr 12 Adet","METAN",273,"Paket",12,"Deterjan, Temizlik>Temizlik Malzemeleri","196100000866",0,null,40,0,0,1,"metan-lavobo-acici-40-gr-12-adet",0,"AZ06-0001",28,28.75,"adet","2026-11-03",null],
 ["Florex Çöp Poşeti Jumbo Orta Boy 80 x 110 400 gr 10 Adet","FLOREX",1137.5,"Koli",20,"Deterjan, Temizlik>Çöp Poşeti","196100000428",34,null,400,0,10,1,"florex-cop-poseti-jumbo-orta-boy-80-x-110-400-gr-10-adet",0,"AZ06-0002",10,751,"paket","2026-11-24","2026-11-27"],
 ["Florex Çöp Poşeti Pro Jumbo 80 x 110 500 gr 10 Adet","FLOREX",1478.75,"Koli",20,"Deterjan, Temizlik>Çöp Poşeti","196100000553",0,1700.56,500,0,10,1,"florex-cop-poseti-pro-jumbo-80-x-110-500-gr-10-adet",0,"AZ06-0003",135,961.5,"paket","2026-11-14",null],
 ["Domestos WC Blok 5li Güç Çam Ferahlığı 50 g","DOMESTOS",89.7,"Adet",1,"Deterjan, Temizlik>Genel Temizlik","196100001751",0,null,250,0,0,1,"domestos-wc-blok-5li-guc-cam-ferahligi-50-g",0,"AZ06-0004",73,23.75,"adet","2026-11-24",null],
 ["Domestos WC Blok 5li Güç Manolya Ferahlığı 50 g","DOMESTOS",89.7,"Adet",1,"Deterjan, Temizlik>Genel Temizlik","196100001752",5,null,250,0,0,1,"domestos-wc-blok-5li-guc-manolya-ferahligi-50-g",0,"AZ06-0005",74,24.25,"adet","2026-11-25",null],
 ["Domestos WC Blok 5li Güç Okyanus Ferahlığı 50 g","DOMESTOS",89.7,"Adet",1,"Deterjan, Temizlik>Genel Temizlik","196100001939",0,null,250,0,0,1,"domestos-wc-blok-5li-guc-okyanus-ferahligi-50-g",0,"AZ06-0006",121,23.5,"adet","2026-11-23",null],
 ["Domestos Çamaşır Suyu Ultra Beyaz 3240 ml","DOMESTOS",263.49,"Adet",1,"Deterjan, Temizlik>Çamaşır Yıkama","196100001749",0,null,3240,1,0,1,"domestos-camasir-suyu-ultra-beyaz-3240-ml",0,"AZ06-0007",0,337.5,"adet","2026-11-22",null],
 ["Omo Matik Toz Çamaşır Deterjanı 6 kg","OMO",594.26,"Adet",1,"Deterjan, Temizlik>Çamaşır Yıkama","196100001016",18,683.4,6000,0,0,1,"omo-matik-toz-camasir-deterjani-6-kg",0,"AZ06-0008",38,820.5,"adet","2026-11-18",null],
 ["Acord Temizlik Bezi 3 Adet","ACCORD",34.13,"Paket",3,"Deterjan, Temizlik>Temizlik Malzemeleri","196100000817",0,null,400,0,0,1,"acord-temizlik-bezi-3-adet",1,"AZ06-0009",119,15.5,"adet","2026-12-04",null],
 ["Florex Çöp Poşeti Mini Boy 44 x 45 40 Adet","FLOREX",1137.5,"Koli",50,"Deterjan, Temizlik>Çöp Poşeti","196100001089",0,null,400,0,40,1,"florex-cop-poseti-mini-boy-44-x-45-40-adet",1,"AZ06-0010",111,1110.5,"paket","2026-11-10","2026-11-30"],
 ["Florex Büzgülü Çöp Poşeti Büyük Boy 10 Adet","FLOREX",682.5,"Koli",20,"Deterjan, Temizlik>Çöp Poşeti","196100001739",20,null,400,0,10,1,"florex-buzgulu-cop-poseti-buyuk-boy-10-adet",1,"AZ06-0011",61,430,"paket","2026-11-12",null],
 ["Florex Büzgülü Çöp Poşeti Orta Boy 10 Adet","FLOREX",682.5,"Koli",20,"Deterjan, Temizlik>Çöp Poşeti","196100001740",0,null,400,0,10,1,"florex-buzgulu-cop-poseti-orta-boy-10-adet",1,"AZ06-0012",62,437,"paket","2026-11-13",null],
 ["Berrak Kağıt Havlu 12 Adet","BERRAK",221.81,"Paket",12,"Kağıt, Islak Mendil>Kağıt Havlu","196100001877",0,255.08,350,0,0,1,"berrak-kagit-havlu-12-adet",1,"AZ07-0001",59,24.5,"adet","2026-11-15",null],
 ["Freshmaker Cep Islak Mendil 36 Adet","FRESMAKER",227.5,"Paket",36,"Kağıt, Islak Mendil>Islak Mendil","196100000901",7,null,350,0,0,1,"freshmaker-cep-islak-mendil-36-adet",1,"AZ07-0002",63,7.85,"adet","2026-11-11",null],
 ["Only Tuvalet Kağıdı 16 Adet","ONLY",193.38,"Paket",16,"Kağıt, Islak Mendil>Tuvalet Kağıdı","196100001059",0,null,350,0,0,1,"only-tuvalet-kagidi-16-adet",1,"AZ07-0003",81,16.25,"adet","2026-11-07",null],
 ["Elde Islak Mendil 100 Adet","ELDE",56.06,"Adet",1,"Kağıt, Islak Mendil>Islak Mendil","196100001384",0,null,35000,0,0,1,"elde-islak-mendil-100-adet",1,"AZ07-0004",126,0.8,"adet","2026-11-08",null],
 ["Elde Yüzey Temizleyici Mendil","ELDE",134.55,"Adet",1,"Kağıt, Islak Mendil>Islak Mendil","196100001826",5,null,350,0,0,1,"elde-yuzey-temizleyici-mendil",1,"AZ07-0005",8,186,"adet","2026-11-18",null],
 ["Arko Yağlı Krem 20 cc 12 Adet","ARKO",443.63,"Paket",12,"Kişisel Bakım>Cilt Bakım","196100000650",0,510.17,20,1,0,1,"arko-yagli-krem-20-cc-12-adet",0,"AZ08-0001",92,46.75,"adet","2026-12-03","2026-11-30"],
 ["Colgate Üçlü Etki Diş Macunu 50 ml 12 Adet","COLGATE",409.5,"Paket",12,"Kişisel Bakım>Ağız Bakım Ürünleri","196100000536",0,null,50,1,0,1,"colgate-uclu-etki-dis-macunu-50-ml-12-adet",0,"AZ08-0002",118,45.25,"adet","2026-11-24",null],
 ["Hacı Şakir Doğal Beyaz Sabun 150 gr 4 Adet","HACI ŞAKİR",170.63,"Paket",4,"Kişisel Bakım>Duş, Banyo, Sabun","196100001632",5,null,150,0,0,1,"haci-sakir-dogal-beyaz-sabun-150-gr-4-adet",0,"AZ08-0003",94,55,"adet","2026-11-13",null],
 ["Hacı Şakir Gül Kalıp Sabun 150 gr 4 Adet","HACI ŞAKİR",170.63,"Paket",4,"Kişisel Bakım>Duş, Banyo, Sabun","196100001906",0,null,150,0,0,1,"haci-sakir-gul-kalip-sabun-150-gr-4-adet",0,"AZ08-0004",88,58.5,"adet","2026-11-17",null],
 ["Dove Sabun Beauty Cream Bar 90 gr","DOVE",78.49,"Adet",1,"Kişisel Bakım>Duş, Banyo, Sabun","196100000646",0,null,90,0,0,1,"dove-sabun-beauty-cream-bar-90-gr",0,"AZ08-0005",88,107,"adet","2026-11-26",null],
 ["Dove Sabun Gentle Exfoliating 100 gr","DOVE",78.49,"Adet",1,"Kişisel Bakım>Duş, Banyo, Sabun","196100000644",5,90.26,100,0,0,1,"dove-sabun-gentle-exfoliating-100-gr",0,"AZ08-0006",86,104,"adet","2026-11-24",null],
 ["Dove Sabun Go Fresh Touch 90 gr","DOVE",78.49,"Adet",1,"Kişisel Bakım>Duş, Banyo, Sabun","196100001347",0,null,90,0,0,1,"dove-sabun-go-fresh-touch-90-gr",0,"AZ08-0007",89,105.5,"adet","2026-11-25",null],
 ["Dove Sabun Pink 90 gr","DOVE",78.49,"Adet",1,"Kişisel Bakım>Duş, Banyo, Sabun","196100001346",0,null,90,0,0,1,"dove-sabun-pink-90-gr",0,"AZ08-0008",88,104,"adet","2026-11-24",null],
 ["Boğaziçi Limon Kolonyası 200 ml","BOĞAZİÇİ",112.13,"Adet",1,"Kişisel Bakım>Kolonya","196100001905",5,null,200,1,0,1,"bogazici-limon-kolonyasi-200-ml",0,"AZ08-0009",87,150.5,"adet","2026-11-16","2026-11-27"],
 ["Dalin Bebe Şampuanı 500 ml","DALİN",145.76,"Adet",1,"Kişisel Bakım>Saç Bakım","196100001270",0,null,500,1,0,1,"dalin-bebe-sampuani-500-ml",0,"AZ08-0010",12,181,"adet","2026-12-02",null],
 ["Blendax Isırgan Özlü Şampuan 500 ml","BLENDAX",154.73,"Adet",1,"Kişisel Bakım>Saç Bakım","196100001897",0,177.94,500,1,0,1,"blendax-isirgan-ozlu-sampuan-500-ml",0,"AZ08-0011",79,210.5,"adet","2026-11-08",null],
 ["Blendax Kiraz Çiçeği Özlü Şampuan 500 ml","BLENDAX",154.73,"Adet",1,"Kişisel Bakım>Saç Bakım","196100001590",5,null,500,1,0,1,"blendax-kiraz-cicegi-ozlu-sampuan-500-ml",0,"AZ08-0012",52,207.5,"adet","2026-11-25",null],
 ["Blendax Zeytinyağı Özlü Şampuan 500 ml","BLENDAX",154.73,"Adet",1,"Kişisel Bakım>Saç Bakım","196100001588",0,null,500,1,0,1,"blendax-zeytinyagi-ozlu-sampuan-500-ml",0,"AZ08-0013",50,201.5,"adet","2026-11-23",null],
 ["Blendax Aloe Vera Özlü Şampuan 500 ml","BLENDAX",154.73,"Adet",1,"Kişisel Bakım>Saç Bakım","196100001589",0,null,500,1,0,1,"blendax-aloe-vera-ozlu-sampuan-500-ml",0,"AZ08-0014",51,204.5,"adet","2026-11-24",null],
 ["Efsane Kuş Yemi 250 gr","EFSANE",56.06,"Adet",1,"Ev, Yaşam>Pet Shop","196100001962",5,null,250,0,0,1,"efsane-kus-yemi-250-gr",0,"AZ09-0001",4,68.5,"adet","2026-11-19",null],
 ["Erdinç Muhabbet Kuş Yemi 250 gr","ERDİNÇ",56.06,"Adet",1,"Ev, Yaşam>Pet Shop","196100001158",0,64.47,250,0,0,1,"erdinc-muhabbet-kus-yemi-250-gr",0,"AZ09-0002",40,75.5,"adet","2026-11-25",null],
 ["Yumurta Poşeti 0.5lik 1 kg","AZM",201.83,"Adet",1,"Ev, Yaşam>Poşet","196100000512",0,null,1000,0,0,1,"yumurta-poseti-0-5lik-1-kg",0,"AZ09-0003",94,279,"adet","2026-11-27","2026-11-30"],
 ["Beybi Latex Eldiven L Beden 100 Adet","BEYBİ",227.5,"Paket",100,"Ev, Yaşam>Kullan At Ürünler","196100000699",7,null,60,1,0,1,"beybi-latex-eldiven-l-beden-100-adet",1,"AZ09-0004",141,3.05,"adet","2026-11-25",null],
 ["Beybi Latex Eldiven M Beden 100 Adet","BEYBİ",227.5,"Paket",100,"Ev, Yaşam>Kullan At Ürünler","196100000849",0,null,60,0,0,1,"beybi-latex-eldiven-m-beden-100-adet",1,"AZ09-0005",11,2.95,"adet","2026-12-01",null],
 ["Beybi Latex Eldiven S Beden 100 Adet","BEYBİ",227.5,"Paket",100,"Ev, Yaşam>Kullan At Ürünler","196100000733",0,null,60,0,0,1,"beybi-latex-eldiven-s-beden-100-adet",1,"AZ09-0006",35,3,"adet","2026-11-05",null],
 ["Duracell Kalem Pil 20 Adet","DURACELL",773.5,"Paket",20,"Ev, Yaşam>Pil","196100001312",23,889.53,60,0,0,1,"duracell-kalem-pil-20-adet",1,"AZ09-0007",54,53,"adet","2026-11-17",null],
 ["Duracell Kumanda Pil 20 Adet","DURACELL",773.5,"Paket",20,"Ev, Yaşam>Pil","196100001904",0,null,60,0,0,1,"duracell-kumanda-pil-20-adet",1,"AZ09-0008",86,51.5,"adet","2026-11-15",null],
 ["Quıckstar Japon Yapıştırıcı 50 ad","QUICKSTAR",216.13,"Paket",50,"Ev, Yaşam>Hırdavat","196100000745",0,null,60,0,0,1,"quickstar-japon-yapistirici-50-ad",1,"AZ09-0009",47,5.9,"adet","2026-11-17",null],
 ["Karton Bardak 7 Oz 50 Adet","AZM",2184,"Koli",3000,"Ev, Yaşam>Kullan At Ürünler","196100001125",66,null,60,0,50,1,"karton-bardak-7-oz-50-adet",1,"AZ09-0010",7,44.5,"paket","2026-11-19",null],
 ["Karton Bardak 12 Oz 40 Adet","AZM",68.25,"Paket",40,"Ev, Yaşam>Kullan At Ürünler","196100001967",0,null,60,0,0,1,"karton-bardak-12-oz-40-adet",1,"AZ09-0011",9,2.3,"adet","2026-11-24","2026-11-30"],
 ["Karton Çorba Kase + Kapak 25 Adet","AZM",85.31,"Paket",25,"Ev, Yaşam>Kullan At Ürünler","196100001729",0,98.11,60,0,0,1,"karton-corba-kase-kapak-25-adet",1,"AZ09-0012",51,4.25,"adet","2026-11-02",null]
];
/* deterministik rastgele (her açılışta aynı örnek veri) */
let _seed = 20261201;
const rnd = () => (_seed = (_seed * 16807) % 2147483647) / 2147483647;
const rint = (a,b) => Math.floor(a + rnd()*(b-a+1));
const pick = arr => arr[Math.floor(rnd()*arr.length)];

const BUGUN = new Date(2026,11,1,15,30);
const gunOnce = (g,s=10,d=0) => { const t = new Date(BUGUN); t.setDate(t.getDate()-g); t.setHours(s,d,0,0); return t.toISOString(); };

/* ---------- SİTE SABİTLERİ (main.js / checkout.js ile birebir) ---------- */
const SATIS_TIPLERI = ["Adet","Paket","Koli"];               /* sepet anahtarı id~k · k: 0 Adet, 1 Paket, 2 Koli */
const DURUMLAR = ["Aktarım bekliyor","Kargocuya aktarıldı","Teslim alındı","Dağıtımda","Teslim edildi","Sorunlu / İade","İptal"]; /* sitedeki ST[0..5] birebir · İptal yalnız panel durumu */
const YOLDA = ["Kargocuya aktarıldı","Teslim alındı","Dağıtımda"];
const HAZIRLIK = ["Bekliyor","Hazırlanıyor","Hazır"]; /* Aktarım bekliyor içindeki depo adımı (sitede görünmez) */
const DURUM_STIL = {"Aktarım bekliyor":"wait","Kargocuya aktarıldı":"brand","Teslim alındı":"brand","Dağıtımda":"info","Teslim edildi":"ok","Sorunlu / İade":"warm","İptal":"warm"};
const TESLIMATLAR = ["Standart kargo","Mağazadan teslim al","Azem aracıyla teslim"]; /* sitedeki DELIV: kargo · magaza · arac (yalnız bayi) */
const ODEMELER = ["Kredi / banka kartı","Havale / EFT","Kapıda ödeme","Cari hesap (vadeli)"]; /* sitedeki pay: kart · havale · kapida · cari (yalnız bayi) */
const KARGOLAR = ["Anlaşmalı kargo","Azem aracı"]; /* sitede: anlaşmalı kargo (Şişli şube) ve bölge araçları */
const ILLER = ["Adana","Adıyaman","Afyonkarahisar","Ağrı","Aksaray","Amasya","Ankara","Antalya","Ardahan","Artvin","Aydın","Balıkesir","Bartın","Batman","Bayburt","Bilecik","Bingöl","Bitlis","Bolu","Burdur","Bursa","Çanakkale","Çankırı","Çorum","Denizli","Diyarbakır","Düzce","Edirne","Elazığ","Erzincan","Erzurum","Eskişehir","Gaziantep","Giresun","Gümüşhane","Hakkari","Hatay","Iğdır","Isparta","İstanbul","İzmir","Kahramanmaraş","Karabük","Karaman","Kars","Kastamonu","Kayseri","Kırıkkale","Kırklareli","Kırşehir","Kilis","Kocaeli","Konya","Kütahya","Malatya","Manisa","Mardin","Mersin","Muğla","Muş","Nevşehir","Niğde","Ordu","Osmaniye","Rize","Sakarya","Samsun","Siirt","Sinop","Sivas","Şanlıurfa","Şırnak","Tekirdağ","Tokat","Trabzon","Tunceli","Uşak","Van","Yalova","Yozgat","Zonguldak"];
const telGecerli = t => /^05\d{9}$/.test(String(t||"").replace(/\D/g,""));
const telBicim = t => { const d=String(t||"").replace(/\D/g,""); return d.length===11?`${d.slice(0,4)} ${d.slice(4,7)} ${d.slice(7,9)} ${d.slice(9)}`:t; };
const vergiGecerli = v => /^\d{10,11}$/.test(String(v||""));
const epostaGecerli = e => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(e||""));

/* ürün satış çeşitleri: Azem'in kendi birimi + sitede türetilen Adet/Paket (Koli türetilmez) */
function secenekKur(birim,adet,fiyat,paketN=0){
  const s = {
    Adet:{tip:"Adet",adet:1,fiyat:0,aktif:false,kaynak:"Türetilmiş"},
    Paket:{tip:"Paket",adet:birim==="Paket"?adet:0,fiyat:0,aktif:false,kaynak:"Türetilmiş"},
    Koli:{tip:"Koli",adet:birim==="Koli"?adet:0,fiyat:0,aktif:false,kaynak:"Azem"}
  };
  s[birim]={tip:birim,adet,fiyat,aktif:true,kaynak:"Azem"};
  if(birim!=="Adet" && fiyat>0){ s.Adet={tip:"Adet",adet:1,fiyat:Math.round(fiyat/adet*100)/100,aktif:true,kaynak:"Türetilmiş"}; }
  /* sitedeki saleUnits: kolide farklı paket adedi varsa paket fiyatı adet fiyatından türetilir */
  if(birim==="Koli" && paketN>1 && paketN!==adet && fiyat>0) s.Paket={tip:"Paket",adet:paketN,fiyat:Math.round(fiyat/adet*paketN*100)/100,aktif:true,kaynak:"Türetilmiş"};
  return SATIS_TIPLERI.map(t=>s[t]);
}
function urunKur(kats){
  const yolBul = yol => {
    const p = yol.split(">"); let liste = kats, ids = [];
    for(const ad of p){ const k = liste.find(x=>x.ad===ad); if(!k) break; ids.push(k.id); liste = k.alt; }
    return ids;
  };
  return URUN_HAM.map((u,i)=>{
    const _rs = i%9===4 ? 0 : (i%7===2 ? rint(2,9) : rint(18,260)), stok = u[16]; /* stok sitedeki data.js ile aynı; rint sırası korunur */
    const katIds = yolBul(u[5]);
    const ana = kats.find(k=>k.id===katIds[0]);
    const o = {id:u[13],ad:u[0],kisa:u[0].replace(/^\S+\s/,""),marka:u[1],kod:u[6],sku:u[15],osf:u[17],osfU:u[18],osfT:u[19],yeni:u[20],
      varsayilan:u[3],secenekler:secenekKur(u[3],u[4],u[2],u[11]),
      eski:u[8],kdv:ana?ana.kdv:20,
      moq:1,kademe:[],
      stok,kritik:12,raf:"R"+rint(1,9)+"-"+rint(1,24),stokTakip:true,aktif:true,
      kat:katIds,satis:u[2]>0?rint(8,420):0,goruntulenme:rint(120,4800),gorsel:[],gorselKod:u[12]?u[6]:"",oneCikan:i<8,rozet:"",
      gramaj:u[9],gramajTur:u[10]?"ml":"g",gramajTahmini:!!u[14],puan:u[7],
      aciklama:u[0]+" — toptan "+u[3].toLocaleLowerCase("tr")+" satış."};
    return urunSenk(o);
  });
}
/* varsayılan satış çeşidini kısa alanlara yansıt (birim/adet/fiyat) */
function urunSenk(u){ const v=u.secenekler.find(s=>s.tip===u.varsayilan&&s.aktif)||u.secenekler.find(s=>s.aktif)||u.secenekler[0]; u.varsayilan=v.tip; u.birim=v.tip; u.adet=v.adet||1; u.fiyat=v.fiyat; return u; }
const satilabilir = u => u.aktif && u.secenekler.some(s=>s.aktif&&s.fiyat>0);

/* ---------- ÜYELER (kayit-ol.html / hesabim.html şeması) ---------- */
const UYELER = [
 /* tip, segment, ad, soyad, firma, faaliyet, ilce, il */
 ["Ticari","Bayi","Hakan","Yıldız","Yıldız Gıda Ltd. Şti.","Market","Şişli","İstanbul"], /* sitede AZM-1042 */
 ["Ticari","Bayi","Selin","Kaya","Anadolu Gıda Pazarlama A.Ş.","Gıda toptan dağıtım","Ümraniye","İstanbul"],
 ["Bireysel","Standart","Elif","Demir","","","Şişli","İstanbul"], /* sitede demo@azem.com */
 ["Ticari","Bayi","Ayşe","Demir","Ege Toptan Dağıtım","Toptan ticaret","Bornova","İzmir"],
 ["Bireysel","Standart","Ali","Kardeş","","","Beşiktaş","İstanbul"],
 ["Ticari","Kurumsal Anlaşmalı","Cem","Aksoy","Güneş Otel İşletmeleri A.Ş.","Otelcilik","Kepez","Antalya"],
 ["Ticari","Standart","Deniz","Uçar","Mavi Kafe & Restoran","Kafe ve restoran","Çankaya","Ankara"],
 ["Ticari","Bayi","Osman","Çaykaralı","Trabzon Gıda Dağıtım","Gıda dağıtım","Ortahisar","Trabzon"],
 ["Bireysel","Standart","Pınar","Ateş","","","Nilüfer","Bursa"],
 ["Ticari","Kurumsal Anlaşmalı","Burak","Er","Okul Kantini Hizmetleri","Kantin işletmeciliği","Bakırköy","İstanbul"],
 ["Ticari","Standart","Elif","Doğan","Doğa Ofis Çözümleri","Ofis hizmetleri","Ataşehir","İstanbul"],
 ["Ticari","Bayi","Mustafa","Kılıç","Selçuklu Toptan Gıda","Toptan gıda","Selçuklu","Konya"],
 ["Ticari","Standart","Hilal","Özkan","Hilal Şarküteri","Şarküteri","Esenyurt","İstanbul"],
 ["Ticari","Standart","Kerem","Polat","Liman Catering Ltd.","Catering","Tuzla","İstanbul"],
 ["Ticari","Bayi","","","Kuzey Market","Market","Beyoğlu","İstanbul"] /* sitede AZM-2210 · vergi no ve yetkili eksik */
];
const VD = ["Şişli","Ümraniye","","Bornova","","Antalya Kurumlar","Çankaya","Hopa","","Bakırköy","Ataşehir","Selçuk","Esenyurt","Tuzla","Beyoğlu"];
const BAYI_KOD = ["AZM-1042","AZM-1108","","AZM-1215","","AZM-1330","AZM-1377","AZM-1402","","AZM-1519","AZM-1566","AZM-1603","","","AZM-2210"];
function cariKur(urunler){
  return UYELER.map((f,i)=>{
    const demo = i===14;
    const tel = demo?"05000000000":"05"+rint(30,55)+String(rint(1000000,9999999));
    const c = {id:"c"+(i+1),tip:f[0],segment:f[1],ad:f[2],soyad:f[3],firma:f[4],faaliyet:f[5],ilce:f[6],il:f[7],
      vergiDairesi:VD[i],vergiNo:f[0]==="Ticari"?(demo?"1234567890":String(rint(1000000000,9999999999))):"",
      telefon:tel,email:demo?"demo@example.com":slug(f[2]+" "+f[3]).replace(/-/g,".")+"@"+(f[4]?slug(f[4].split(" ")[0]):"gmail")+(f[4]?".com.tr":".com"),
      adresler:[{id:"a"+i+"1",baslik:f[0]==="Ticari"?"Depo":"Ev",ad:f[2],soyad:f[3],telefon:tel,il:f[7],ilce:f[6],mahalle:demo?"Merkez Mah.":"Merkez Mah.",adres:demo?"Örnek Sok. No 1":rint(1,40)+". Sok. No:"+rint(1,90),varsayilan:true}],
      favoriler:urunler.filter(()=>rnd()<.08).map(u=>u.id).slice(0,6),
      tercihler:{kampanya:i%3!==0,siparis:true,eposta:true,sms:i%2===0,telefon:false},
      onaylar:{uyelikKvkk:gunOnce(rint(30,400)),acikRiza:i%4===0?null:gunOnce(rint(30,400))},
      bakiye:f[0]==="Ticari"&&i%3===0?-rint(2000,48000):0,limit:f[1]==="Bayi"?250000:(f[0]==="Ticari"?120000:0),
      vade:f[1]==="Bayi"?60:(f[1]==="Kurumsal Anlaşmalı"?30:0),
      durum:i===12||i===13?"Onay Bekliyor":(i===9?"Pasif":"Aktif"),demo,
      kayit:gunOnce(i===12||i===13?rint(0,2):rint(30,400)),sonGiris:gunOnce(rint(0,20),rint(8,20)),not:""};
    c.kod=BAYI_KOD[i]||""; c.puan=0;
    if(i===0){ Object.assign(c,{vergiNo:"4871203565",telefon:"05321112233",email:"hakan@yildizgida.com.tr",limit:150000,bakiye:-18450.75,vade:30,
      hareket:[{t:"2026-11-04",a:"Fatura AZF-24811",b:12840.40,c:0},{t:"2026-11-12",a:"Havale ödemesi",b:0,c:10000},{t:"2026-11-21",a:"Fatura AZF-25102",b:15610.35,c:0}]});
      c.adresler[0]=Object.assign(c.adresler[0],{baslik:"Merkez",telefon:"05321112233",mahalle:"",adres:"Ergenekon Cad. No: 41"}); }
    if(i===2){ Object.assign(c,{telefon:"05324567890",email:"demo@azem.com",ilce:"Şişli"}); c.adresler=[{id:"a21",baslik:"Ev",ad:"Elif",soyad:"Demir",telefon:"05324567890",il:"İstanbul",ilce:"Şişli",mahalle:"",adres:"Halaskargazi Cad. No: 112 D: 5",varsayilan:true},{id:"a22",baslik:"İş",ad:"Elif",soyad:"Demir",telefon:"05324567890",il:"İstanbul",ilce:"Beşiktaş",mahalle:"",adres:"Barbaros Bulv. No: 74 Kat: 3",varsayilan:false}];
      c.fatProfiller=[{id:"f-main",tip:"Bireysel",varsayilan:true,ad:"Elif Demir",tckn:"10000000146",adres:"Halaskargazi Cad. No: 112 D: 5",il:"İstanbul",ilce:"Şişli",tel:"05324567890"},{id:"f-2",tip:"Ticari",varsayilan:false,unvan:"Demir Kafe Ltd. Şti.",vd:"Beşiktaş",vkn:"4871203565",yetkili:"Elif Demir",adres:"Barbaros Bulv. No: 74",il:"İstanbul",ilce:"Beşiktaş",tel:"05324567890"}];
      c.listeler=[{id:"l1",ad:"Aylık market",kalem:3},{id:"l2",ad:"Ofis mutfağı",kalem:2}]; }
    if(i===14){ Object.assign(c,{vergiNo:"",telefon:"05332224455",email:"kuzeymarket@gmail.com",limit:60000,bakiye:-4200,vade:15,demo:false}); c.adresler[0]=Object.assign(c.adresler[0],{baslik:"Mağaza",ad:"",soyad:"",telefon:"05332224455",mahalle:"",adres:"Tarlabaşı Bulv. No: 7"}); }
    c.hareket=c.hareket||[];
    if(i===1) c.adresler.push({id:"a12",baslik:"Şube 2",ad:"Selin",soyad:"Kaya",telefon:tel,il:"İstanbul",ilce:"Kartal",mahalle:"Yalı Mah.",adres:"Sahil Yolu No:12",varsayilan:false});
    return c;
  });
}
const cariAd = c => c ? (c.firma || (c.ad+" "+c.soyad)) : "—";
const adresMetin = a => a ? `${a.mahalle?a.mahalle+", ":""}${a.adres} ${a.ilce}/${a.il}` : "—";

/* ---------- SİPARİŞLER (azem-siparisler şeması: lines, totals, adres, teslimat, odeme, fatura) ---------- */
let _sipNo = 90000002;
function siparisKur(urunler,cariler){
  const list = [], satis = urunler.filter(u=>u.fiyat>0);
  for(let i=0;i<46;i++){
    const g = i<5?0:(i<12?rint(1,3):rint(3,29));
    const kalemSay = rint(2,6), kalemler = [], kul = new Set();
    for(let k=0;k<kalemSay;k++){ const u = pick(satis); if(kul.has(u.id)) continue; kul.add(u.id);
      const sec = rnd()<.2 ? (u.secenekler.find(s=>s.tip==="Adet"&&s.aktif)||u.secenekler.find(s=>s.tip===u.varsayilan)) : u.secenekler.find(s=>s.tip===u.varsayilan);
      kalemler.push({urunId:u.id,ad:u.ad,birim:sec.tip,birimAdet:sec.adet,adet:rint(1,sec.tip==="Adet"?40:20),fiyat:sec.fiyat,kdv:u.kdv}); }
    let durum;
    if(g===0) durum = i<4?"Aktarım bekliyor":"Hazırlanıyor";
    else if(g<3) durum = pick(["Aktarım bekliyor","Hazırlanıyor","Hazırlanıyor","Kargocuya aktarıldı"]);
    else if(g<6) durum = pick(["Dağıtımda","Teslim edildi","Teslim alındı"]);
    else durum = pick(["Teslim edildi","Teslim edildi","Teslim edildi","Teslim edildi","İptal"]);
    const hazirlik = durum==="Hazırlanıyor"?"Hazırlanıyor":(durum==="Aktarım bekliyor"?"Bekliyor":"Hazır"); if(durum==="Hazırlanıyor") durum="Aktarım bekliyor";
    let cari = pick(cariler.filter(c=>c.durum==="Aktif"&&!c.demo));

    const adres = {...cari.adresler.find(a=>a.varsayilan)};
    const teslimat = i%9===3 ? "Mağazadan teslim al" : (cari.tip==="Ticari"&&i%5===1&&adres.il==="İstanbul"?"Azem aracıyla teslim":"Standart kargo");
    const odeme = cari.tip==="Ticari"&&i%2===0 ? "Cari hesap (vadeli)" : (teslimat==="Mağazadan teslim al" ? pick(["Kredi / banka kartı","Havale / EFT"]) : pick(ODEMELER.slice(0,3)));
    const kargo = [...YOLDA,"Teslim edildi","Sorunlu / İade"].includes(durum)&&teslimat!=="Mağazadan teslim al"?{firma:teslimat==="Azem aracıyla teslim"?"Azem aracı":"Anlaşmalı kargo",takip:"AZK"+rint(7700000,7799999),sevk:gunOnce(Math.max(g-1,0),16)}:{firma:"",takip:"",sevk:""};
    const tar=gunOnce(g,rint(8,19),rint(0,59)); const s = {no:"AZ"+tar.slice(2,10).replace(/-/g,"")+"-"+String(1000+((_sipNo--)*37)%9000),tarih:tar,cariId:cari.id,kalemler,durum,hazirlik,
      teslimat,adres,faturaAyni:true,
      fatura:{tip:cari.tip,firma:cari.firma,vergiDairesi:cari.vergiDairesi,vergiNo:cari.vergiNo,adres:{...adres}},
      odeme,odemeDurum:durum==="Teslim edildi"||odeme==="Kredi / banka kartı"?"Ödendi":(odeme==="Cari hesap (vadeli)"?"Cari hesaba işlendi":"Bekliyor"),
      kupon:i%11===2?{kod:"HOSGELDIN",tutar:250}:null,
      kargo,faturaNo:durum==="Teslim edildi"?"AZM2026"+String(rint(10000,99999)):"",irsaliye:"",not:i%5===0?"Teslimat sabah 09:00–12:00 arası.":"",
      kaynak:i%7===0?"Panel (telefon)":"Web",
      gecmis:[{t:gunOnce(g,9),m:"Sipariş alındı ("+(i%7===0?"panel":"web")+")"}]};
    list.push(s);
  }
  /* sitedeki seedOrders (app.js) ile birebir 16 sipariş */
  const SITE=[["AZ261201-4821","2026-12-01T09:20:00",0,[[0,6],[16,4],[40,5]],0],["AZ261130-1170","2026-11-30T14:05:00",2,[[3,1],[20,2]],1],["AZ261129-9033","2026-11-29T11:40:00",0,[[35,10],[50,6]],3,"AZK7731902"],
    ["AZ261127-5512","2026-11-27T16:10:00",2,[[60,2]],4,"AZK7730114"],["AZ261126-3307","2026-11-26T10:00:00",0,[[70,8]],5,"AZK7729980","Hasarlı / ezik koli"],["AZ261125-2290","2026-11-25T09:30:00",2,[[5,2],[9,1]],2,"AZK7729411"],
    ["AZ261124-8812","2026-11-24T15:20:00",0,[[12,6],[30,4]],3,"AZK7729102"],["AZ261122-1043","2026-11-22T11:00:00",2,[[44,3]],5,"AZK7728770","Adreste bulunamadı"],["AZ261120-5521","2026-11-20T13:40:00",0,[[2,12],[18,6]],4,"AZK7728400"],
    ["AZ261118-6620","2026-11-18T10:15:00",0,[[25,5]],4,"AZK7728011"],["AZ261115-3390","2026-11-15T17:05:00",2,[[60,1],[3,2]],5,"AZK7727650","Eksik ürün"],["AZ261112-7104","2026-11-12T09:00:00",2,[[15,2],[27,1]],4,"AZK7727201"],
    ["AZ261109-4478","2026-11-09T14:30:00",0,[[33,8],[48,3]],4,"AZK7726890"],["AZ261105-9921","2026-11-05T12:00:00",2,[[7,3]],4,"AZK7726402"],["AZ261102-2266","2026-11-02T10:45:00",0,[[52,4],[66,2]],1,"AZK7726011"],["AZ261201-7730","2026-12-01T16:30:00",2,[[11,2],[24,1]],0]];
  const ILCE={"AZ261129-9033":"Kağıthane","AZ261127-5512":"Beşiktaş","AZ261126-3307":"Bağcılar","AZ261125-2290":"Kadıköy","AZ261124-8812":"Esenler","AZ261122-1043":"Üsküdar","AZ261118-6620":"Beyoğlu","AZ261115-3390":"Ataşehir","AZ261109-4478":"Güngören","AZ261102-2266":"Ümraniye","AZ261201-7730":"Fatih"};
  SITE.forEach(([no,t,ci,its,st,track,prob])=>{ const c=cariler[ci], tic=c.tip==="Ticari";
    const kalemler=its.map(([ix,q])=>{ const u=urunler[ix], sec=u.secenekler.find(x=>x.tip===u.varsayilan); return {urunId:u.id,ad:u.ad,birim:sec.tip,birimAdet:sec.adet,adet:q,fiyat:sec.fiyat,kdv:u.kdv}; });
    const adres={...c.adresler.find(a=>a.varsayilan),ilce:ILCE[no]||c.adresler.find(a=>a.varsayilan).ilce,adres:"Örnek Mah. Teslimat Sk. No: 3",mahalle:""};
    list.push({no,tarih:new Date(t).toISOString(),cariId:c.id,kalemler,durum:DURUMLAR[st],hazirlik:st===0?"Bekliyor":"Hazır",teslimat:"Standart kargo",adres,faturaAyni:false,
      fatura:{tip:c.tip,firma:c.firma,vergiDairesi:c.vergiDairesi,vergiNo:c.vergiNo,adres:{...c.adresler.find(a=>a.varsayilan)}},odeme:tic?"Cari hesap (vadeli)":"Kredi / banka kartı",odemeDurum:tic?"Cari hesaba işlendi":"Ödendi",kupon:null,
      kargo:st>=1?{firma:"Anlaşmalı kargo",takip:track||"",sevk:new Date(new Date(t).getTime()+18e6).toISOString(),sorun:prob||"",not:prob?"Müşteri arandı, ulaşılamadı.":""}:{firma:"",takip:"",sevk:""},
      faturaNo:st===4?"AZF-"+no.slice(-4)+no.slice(2,6):"",irsaliye:st>=1?"IRS-"+no.slice(-4):"",not:"",kaynak:"Web (site demo)",siteDemo:true,
      gecmis:[{t:new Date(t).toISOString(),m:"Sipariş alındı (web)"}]}); });
  return list.sort((a,b)=>b.tarih.localeCompare(a.tarih));
}

function teklifKur(urunler){
  const T = [
   ["Liman Catering Ltd.","Kerem Polat","05324102233","kerem@limancatering.com","Aylık çay, kahve ve temizlik ürünleri sabit fiyat talebi.",[17,19,32,33],"Yeni"],
   ["Boğaziçi Otelcilik","Nur Er","05331124567","satinalma@bogazicotel.com","Otel kat hizmetleri için ıslak mendil, kolonya, deterjan teklifi.",[37,31,32],"Teklif Verildi"],
   ["Okul Kantini Hizmetleri","Burak Er","05413001212","burak@okulkantini.com.tr","Dönem başı atıştırmalık ve içecek toplu alım.",[24,26,27,4],"Kabul Edildi"],
   ["Kartal Market Zinciri","Serkan Uz","05358881010","serkan@kartalmarket.com","3 şube için bayilik ve toptan fiyat listesi.",[6,14,39,38],"Yeni"],
   ["Ada Kafe","Merve Ada","05462229011","merve@adakafe.com","Türk kahvesi ve hazır kahve aylık tedarik.",[16,13,15],"Reddedildi"]];
  return T.map((t,i)=>({no:"TKL-"+(2026140-i),tarih:gunOnce(i*2,11),firma:t[0],yetkili:t[1],tel:t[2],eposta:t[3],talep:t[4],
    kalemler:t[5].map(ix=>{const u=urunler[ix];return {urunId:u.id,ad:u.ad,birim:u.birim,birimAdet:u.adet,adet:rint(10,60),fiyat:u.fiyat,iskonto:i===1?6:0,kdv:u.kdv};}),
    durum:t[6],gecerlilik:gunOnce(-7*(i+1)).slice(0,10),not:"",kaynak:i===3?"Gelen kutusu":"Telefon"}));
}

/* iletişim sayfası formu (kurumsal.js'de onay metni var; form sitede eklenecek) */
function mesajKur(){
  const M = [
   ["Bayilik","Kartal Market Zinciri","Serkan Uz","serkan@kartalmarket.com","05358881010","Bayilik başvurusu","Merhaba, İstanbul Anadolu yakasında 3 şubemiz var. Bayilik koşullarınızı ve minimum sipariş tutarlarınızı öğrenmek istiyoruz.","Yeni",0],
   ["Toptan Fiyat","Ada Kafe","Merve Ada","merve@adakafe.com","05462229011","Türk kahvesi toptan fiyat","Kurukahveci Mehmet Efendi 100 gr için 50 koli üzeri fiyatınız nedir? Kampanya devam ediyor mu?","Yeni",0],
   ["İletişim","","Gökhan Taş","gokhan.tas@gmail.com","05445550102","Teslimat bölgeleri","Ankara'ya teslimat yapıyor musunuz? Kargo ücreti nasıl hesaplanıyor?","Okundu",1],
   ["Toptan Fiyat","Liman Catering Ltd.","Kerem Polat","kerem@limancatering.com","05324102233","Aylık sabit fiyat","Yıllık anlaşma ile sabit fiyat verebiliyor musunuz?","Yanıtlandı",3],
   ["İletişim","","Murat Yıldız","murat@yildiz.com","05330001122","Fatura talebi","Geçen haftaki siparişimin faturasını e-posta ile alabilir miyim?","Yeni",0],
   ["Bayilik","Selçuklu Toptan Gıda","Mustafa Kılıç","mustafa@selcuklu.com","05327776655","Konya bölge bayiliği","Konya ve çevresi için bölge bayiliği talep ediyoruz. Depomuz ve 2 aracımız mevcut.","Okundu",2],
   ["İletişim","","Zeynep Arı","zeynep.ari@outlook.com","05554443322","Şifre yenileme e-postası gelmiyor","Şifremi unuttum sayfasından e-posta gelmiyor, yardımcı olur musunuz?","Yeni",0]];
  return M.map((m,i)=>({id:"m"+(i+1),tip:m[0],firma:m[1],ad:m[2],eposta:m[3],tel:m[4],konu:m[5],mesaj:m[6],durum:m[7],tarih:gunOnce(m[8],rint(8,18),rint(0,59)),kvkkOnay:true,yanitlar:m[7]==="Yanıtlandı"?[{t:gunOnce(m[8]-1,10),m:"Merhaba Kerem Bey, yıllık anlaşma için satış ekibimiz sizi arayacaktır."}]:[]}));
}

function stokHarKur(urunler){
  const h = [], sat=urunler.filter(u=>u.fiyat>0);
  for(let i=0;i<28;i++){
    const u = pick(sat), tip = pick(["Giriş","Giriş","Çıkış","Çıkış","Çıkış","Düzeltme"]);
    h.push({id:"h"+i,tarih:gunOnce(rint(0,14),rint(8,18),rint(0,59)),urunId:u.id,tip,adet:tip==="Düzeltme"?-rint(1,4):rint(5,80),
      aciklama:tip==="Giriş"?"İrsaliye "+rint(10000,99999):(tip==="Çıkış"?"Sipariş AZ"+rint(89999960,90000002):"Sayım farkı"),kullanici:pick(["Mehmet Azem","Emre Depo","Sistem"])});
  }
  return h.sort((a,b)=>b.tarih.localeCompare(a.tarih));
}

const MODULLER = [
  ["kontrol-paneli","Kontrol Paneli"],["kategoriler","Kategoriler"],["urunler","Ürünler"],["markalar","Markalar"],["urun-aktarim","Excel ile Ürün Aktarımı"],["stok","Stok ve Envanter"],["medya","Medya Havuzu"],
  ["siparisler","Siparişler"],["teklifler","Teklif Talepleri"],["sevkiyat","Sevkiyat ve Kargo"],["iade-talepleri","İade ve Değişim"],["kargo-operasyon","Kargo Operasyonu"],["cariler","Üyeler / Cari"],["ticari-alan","Ticari Müşteri Alanı"],["musteri-gruplari","Müşteri Grupları ve Özel Fiyatlar"],["fiyat-yonetimi","Ürün Fiyat Yönetimi"],["insertler","Insert Yönetimi"],
  ["vitrin","Vitrin ve Banner"],["kampanyalar","Kampanya ve Kupon"],["sepet-firsatlari","Sepet Fırsatları"],["hediye-promosyon","Hediye Promosyonları"],["puan","Puan Sistemi"],["bulten","E-Bülten"],["gelen-kutusu","Gelen Kutusu"],
  ["kullanicilar","Kullanıcılar"],["roller","Roller ve Yetki"],["ayarlar","Site Ayarları"],["entegrasyonlar","Entegrasyonlar"],["yasal-metinler","Yasal Metinler"],["sayfalar","Sayfalar"],
  ["raporlar","Sistem Raporu"],["site-istatistikleri","Site İstatistikleri"],["denetim","Denetim İzi"],["sistem-sagligi","Sistem Sağlığı"],["site-esleme","Site Veri Eşlemesi"]
];
const ROLLER = ["Yönetici","Satış / Teklif Sorumlusu","Depo / Operasyon","Muhasebe / Cari","Bayi / Müşteri Temsilcisi"];
/* 0 yok · 1 görüntüle · 2 düzenle · 3 tam */
function yetkiKur(){
  const Y = {};
  const tanim = {
    "Yönetici":()=>3,
    "Satış / Teklif Sorumlusu":m=>({"kontrol-paneli":1,"sepet-firsatlari":3,"musteri-gruplari":2,"fiyat-yonetimi":2,insertler:3,urunler:1,kategoriler:1,markalar:1,stok:1,siparisler:2,teklifler:3,cariler:2,"ticari-alan":2,"iade-talepleri":2,kampanyalar:2,"hediye-promosyon":2,puan:1,vitrin:1,"gelen-kutusu":2,bulten:1,raporlar:1,"site-istatistikleri":1})[m]||0,
    "Depo / Operasyon":m=>({"kontrol-paneli":1,"fiyat-yonetimi":1,insertler:1,urunler:2,stok:3,medya:2,siparisler:2,sevkiyat:3,"kargo-operasyon":3,"iade-talepleri":2,"urun-aktarim":2,kategoriler:1,markalar:1,raporlar:1})[m]||0,
    "Muhasebe / Cari":m=>({"kontrol-paneli":1,"musteri-gruplari":2,"fiyat-yonetimi":1,siparisler:2,cariler:3,"ticari-alan":2,"iade-talepleri":2,puan:1,raporlar:3,urunler:1,teklifler:1,denetim:1,"yasal-metinler":1,"site-istatistikleri":1})[m]||0,
    "Bayi / Müşteri Temsilcisi":m=>({"kontrol-paneli":1,"sepet-firsatlari":1,"musteri-gruplari":1,insertler:1,cariler:2,"ticari-alan":1,"iade-talepleri":1,siparisler:1,teklifler:2,"gelen-kutusu":2,urunler:1})[m]||0
  };
  ROLLER.forEach(r=>{Y[r]={};MODULLER.forEach(([m])=>Y[r][m]=tanim[r](m));});
  return Y;
}

function durumKur(){
  const kats = katKur();
  /* sitedeki kategori slug'ları (catalog.js bağlantıları bunlara bakıyor) */
  const sabitSlug = {"Türk Kahvesi":"turk-kahvesi-93","Maden Suyu":"maden-suyu-15","Çamaşır Suyu":"camasir-suyu"};
  katHepsiHam(kats).forEach(k=>{ if(sabitSlug[k.ad]) k.slug=sabitSlug[k.ad]; });
  const urunler = urunKur(kats);
  const cariler = cariKur(urunler);
  const siparisler = siparisKur(urunler,cariler);
  const markalar = [...new Set(urunler.map(u=>u.marka))].sort((a,b)=>a.localeCompare(b,"tr")).map((m,i)=>({id:"b"+(i+1),ad:m,slug:slug(m),aktif:true,logo:"",aciklama:""}));
  const satis30 = Array.from({length:30},(_,i)=>{ const d=(i%7===0||i%7===6)?0.62:1; return Math.round((68000+rnd()*52000+i*900)*d); });
  const satisOnce30 = satis30.map(v=>Math.round(v*(0.78+rnd()*0.2)));
  const pid = ad => slug(ad);
  return {
    kats, urunler, cariler, siparisler, markalar,
    teklifler: teklifKur(urunler),
    mesajlar: mesajKur(),
    stokHar: stokHarKur(urunler),
    satis30, satisOnce30,
    sepetler:[
      {id:"s1",cariId:"c3",son:gunOnce(0,11,12),satirlar:[{urunId:urunler[6].id,birim:"Paket",adet:3},{urunId:urunler[17].id,birim:"Koli",adet:1},{urunId:urunler[24].id,birim:"Adet",adet:12}]},
      {id:"s2",cariId:"c5",son:gunOnce(1,17,40),satirlar:[{urunId:urunler[4].id,birim:"Koli",adet:2},{urunId:urunler[38].id,birim:"Koli",adet:1}]},
      {id:"s3",cariId:null,misafir:"Misafir · 78.165.x.x",son:gunOnce(0,9,5),satirlar:[{urunId:urunler[32].id,birim:"Koli",adet:1}]},
      {id:"s4",cariId:"c7",son:gunOnce(2,14,20),satirlar:[{urunId:urunler[19].id,birim:"Koli",adet:4},{urunId:urunler[13].id,birim:"Paket",adet:5},{urunId:urunler[35].id,birim:"Paket",adet:2}]}],
    vitrin:{
      /* D.hero · type panel: eyebrow,title,text,img,cta,link · type banner: alt, fill{wide,tall}, link */
      slaytlar:[
        {id:"sl1",tip:"panel",ust:"Özel Fırsat %30 İndirim",baslik:"Evde kalın & Günlük İhtiyaçlarınızı Karşılayın",metin:"Sebzeler sağlığınız için iyi olan birçok vitamin ve mineral içerir.",buton:"Keşfetmek İçin Tıklayın",alt:"",gorsel:"",gorselMobil:"",link:{tur:"yok",deger:""},aktif:true},
        {id:"sl2",tip:"banner",ust:"",baslik:"",metin:"",buton:"",alt:"365 Gün Avantajlı Fiyatlar",gorsel:"",gorselMobil:"",link:{tur:"yok",deger:""},aktif:true},
        {id:"sl3",tip:"banner",ust:"",baslik:"",metin:"",buton:"",alt:"Kurukahveci Mehmet Efendi Türk Kahvesi %20 İndirim",gorsel:"",gorselMobil:"",link:{tur:"cat",deger:"turk-kahvesi-93"},aktif:true}],
      /* D.promos · title, cta, img, fit, link */
      promolar:[
        {id:"p1",baslik:"Beypazarı Soda 24'lü Paket",buton:"İncele",gorsel:"",sigdir:"contain",link:{tur:"cat",deger:"maden-suyu-15"},aktif:true},
        {id:"p2",baslik:"Knorr Çorbalar",buton:"İncele",gorsel:"",sigdir:"cover",link:{tur:"match",deger:"KNORR.*ÇORBA"},aktif:true},
        {id:"p3",baslik:"Domestos Çamaşır Suyu Dağ Esintisi",buton:"İncele",gorsel:"",sigdir:"cover",link:{tur:"cat",deger:"camasir-suyu"},aktif:true},
        {id:"p4",baslik:"Azem Toptan",buton:"Detaylar",gorsel:"",sigdir:"cover",link:{tur:"product",deger:"eti-burcak-biskuvi-sade-131-gr-24-adet"},aktif:true}],
      /* D.shelves · title, products */
      raflar:[
        {id:"r1",baslik:"Ev & Yaşam",kaynak:"manuel",urunler:urunler.filter(u=>u.kat[0]===kats[6].id).map(u=>u.id).slice(0,10)},
        {id:"r2",baslik:"Temizlik Ürünleri",kaynak:"manuel",urunler:urunler.filter(u=>u.kat[0]===kats[3].id).map(u=>u.id).slice(0,6)},
        {id:"r3",baslik:"İçecekler",kaynak:"manuel",urunler:urunler.filter(u=>u.kat[0]===kats[0].id).map(u=>u.id).slice(0,10)},
        {id:"r4",baslik:"En çok görüntülenenler",kaynak:"goruntulenme",urunler:[]}],
      /* D.showcases · alt, ratio, link, img, fill, gizli */
      vitrinGorselleri:[
        {id:"sc1",alt:"Bu ürünler kaçmaz",oran:"1150 / 200",gorsel:"",link:{tur:"yok",deger:""},gizli:true},
        {id:"sc2",alt:"Aydınlatma Modelleri – Kreatif aydınlatma çözümleri",oran:"880 / 362",gorsel:"",link:{tur:"yok",deger:""},gizli:false}],
      /* D.announcements · 4,5 sn'de bir döner */
      duyurular:[
        {id:"d1",metin:"10.000 TL ve üzeri alışverişlerde kargo ücretsiz!",aktif:true},
        {id:"d2",metin:"Avantajlardan yararlan. Alışverişe hemen başla!",aktif:true},
        {id:"d3",metin:"Azem Toptan'a Hoşgeldiniz",aktif:true}],
      guven:[
        {ico:"shield-halved",metin:"Güvenli Alışveriş"},{ico:"truck-fast",metin:"10.000 TL Üzeri Ücretsiz Kargo"},
        {ico:"tags",metin:"Günlük Mega İndirimler"},{ico:"medal",metin:"Piyasadaki En İyi Fiyatlar"}],
      bulten:{baslik:"İNDİRİMLERİ YAKALA",metin:"Ücretsiz olarak e-bülten aboneliğinizi başlatarak yeni kampanya ve ürünlerimizden anında haberdar olun!",buton:"Abone Ol",aktif:true},
      yanBanner:{aktif:false,gorsel:"",alt:""},
      /* Bugünün Fırsatı · sitede veri kaynağı yok; boşken "Bugün için tanımlanmış bir fırsat ürünü yok." */
      firsat:{aktif:false,urunId:"",indirim:15,bas:"",bit:"",bosMetin:"Bugün için tanımlanmış bir fırsat ürünü yok."}
    },
    kuponlar:[
      {id:"kp1",kod:"HOSGELDIN",tip:"Tutar",deger:250,minTutar:2500,kapsam:"Tüm Ürünler",hedef:"",bas:"2026-11-01",bit:"2026-12-31",limit:500,kisiLimit:1,kullanim:38,aktif:true},
      {id:"kp2",kod:"BAYI500",tip:"Tutar",deger:500,minTutar:15000,kapsam:"Tüm Ürünler",hedef:"",kim:"Ticari",bas:"2026-10-01",bit:"2026-12-31",limit:100,kisiLimit:1,kullanim:9,aktif:true},
      {id:"kp3",kod:"KAHVE20",tip:"Yüzde",deger:20,minTutar:0,kapsam:"Kategori",hedef:"Türk Kahvesi",bas:"2026-11-15",bit:"2026-12-31",limit:0,kisiLimit:3,kullanim:42,aktif:true},
      {id:"kp4",kod:"YAZ10",tip:"Yüzde",deger:10,minTutar:5000,kapsam:"Tüm Ürünler",hedef:"",bas:"2026-06-01",bit:"2026-08-31",limit:0,kisiLimit:1,kullanim:211,aktif:false}],
    kampanyalar:[
      {id:"kr1",ad:"Lipton 10 Koli Al 9 Öde",tip:"X Al Y Öde",deger:"10/9",kapsam:"Marka",hedef:"LİPTON",minTutar:0,bas:"2026-12-01",bit:"2026-12-31",aktif:true,kullanim:4},
      {id:"kr2",ad:"Temizlik reyonu %5",tip:"Yüzde",deger:5,kapsam:"Kategori",hedef:"Deterjan, Temizlik",minTutar:0,bas:"2026-11-20",bit:"2026-12-10",aktif:true,kullanim:61}],
    bulten:Array.from({length:18},(_,i)=>({id:"e"+i,eposta:["info","satin.alma","muhasebe","ali","ayse","market","siparis","destek"][i%8]+(i>7?i:"")+"@"+["gmail.com","hotmail.com","firma.com.tr","outlook.com"][i%4],tarih:gunOnce(rint(0,90)),kaynak:pick(["Ana sayfa","Ana sayfa","Panel"]),durum:i%9===5?"Ayrıldı":"Aktif"})),
    /* kurumsal.js + legal.js · footer: "Kurumsal ve yardım" + "Yasal" */
    sayfalar:[
      {id:"hakkimizda",ad:"Hakkımızda",grup:"Kurumsal",tur:"metin",adres:"kurumsal.html?s=hakkimizda",footer:true,aktif:true,icerik:"Azem Toptan Gıda\n\nMüşterilerimiz Bize Güveniyor",istatistik:[{deger:"10",etiket:"İş Zamanı"},{deger:"80 K+",etiket:"Ürün Satışları"},{deger:"90%",etiket:"Memnun Müşteriler"}],guncel:gunOnce(40)},
      {id:"azem-kart",ad:"Azem Kart",grup:"Kurumsal",tur:"metin",adres:"kurumsal.html?s=azem-kart",footer:true,aktif:true,icerik:"",guncel:gunOnce(40)},
      {id:"iletisim",ad:"İletişim",grup:"Kurumsal",tur:"iletisim",adres:"kurumsal.html?s=iletisim",footer:true,aktif:true,icerik:"Bizimle İletişime Geçin",onayMetni:"Kişisel Verilerimin Kullanılması ve İşlemesi hakkında Aydınlatma Metnini Okudum ve Onaylıyorum",guncel:gunOnce(40)},
      {id:"musteri-hizmetleri",ad:"Müşteri Hizmetleri",grup:"Yardım",tur:"metin",adres:"kurumsal.html?s=musteri-hizmetleri",footer:true,aktif:true,icerik:"",guncel:gunOnce(40)},
      {id:"iade",ad:"Nasıl Kolay İade Yaparım?",grup:"Yardım",tur:"metin",adres:"kurumsal.html?s=iade",footer:true,aktif:true,icerik:"",guncel:gunOnce(40)},
      {id:"sss",ad:"Sıkça Sorulan Sorular (S.S.S.)",grup:"Yardım",tur:"sss",adres:"kurumsal.html?s=sss",footer:true,aktif:true,icerik:"Aklınıza takılan tüm soru ve cevapları sizin için derledik",guncel:gunOnce(40)},
      {id:"cerez-politikasi",ad:"Çerez Politikası",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=cerez-politikasi",footer:true,aktif:true,icerik:"Azem Toptan Kişisel Verileri Hangi Yasal Dayanaklarla Toplamaktadır?\n…",guncel:gunOnce(36)},
      {id:"uyelik-sozlesmesi",ad:"Üyelik Sözleşmesi",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=uyelik-sozlesmesi",footer:true,aktif:true,icerik:"AZEM TOPTAN ÜYELİK SÖZLEŞMESİ\n\nTaraflar\n…",guncel:gunOnce(36)},
      {id:"mesafeli-satis-sozlesmesi",ad:"Mesafeli Satış Sözleşmesi",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=mesafeli-satis-sözlesmesi",footer:true,aktif:true,icerik:"TİCARİ NİTELİKLİ MESAFELİ SATIŞ SÖZLEŞMESİ\n\n1. Sözleşmenin Tarafları\n…",guncel:gunOnce(36)},
      {id:"kvkk",ad:"KVKK",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=kvkk",footer:true,aktif:true,icerik:"AZEM TOPTAN İÇİN KİŞİSEL VERİLERİN İŞLENMESİ AYDINLATMA METNİ\n\nVeri Sorumlusu\n…",guncel:gunOnce(36)},
      {id:"iptal-ve-iade",ad:"İptal ve İade",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=iptal-ve-iade",footer:true,aktif:true,icerik:"İptal ve İade Politikası\n\nİade ve Değişim Süreci\n\nKargo Ücreti\n\nHatalı veya Yanlış Ürün Gönderimi",guncel:gunOnce(36)},
      {id:"gizlilik-politikasi",ad:"Gizlilik Politikası",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=gizlilik-politikasi",footer:false,aktif:true,icerik:"",guncel:gunOnce(36)},
      {id:"acik-riza-metni",ad:"Açık Rıza Metni",grup:"Yasal",tur:"metin",adres:"sayfa.html?s=acik-riza-metni",footer:false,aktif:true,icerik:"",guncel:gunOnce(36)}],
    sss:{kategoriler:["Başlarken","Satış Soruları","Fiyat ve Planlama","Destek Hattı"],sorular:[
      {id:"q1",kat:"Başlarken",soru:"Web sitenizden kredi kartı ile alışveriş yapmak güvenli mi?",cevap:"Ödemeler PayTR güvenli ödeme sayfasında alınır; kart bilgileriniz Azem Toptan'da saklanmaz."},
      {id:"q2",kat:"Satış Soruları",soru:"Sipariş kodum nerede yazıyor?",cevap:"Sipariş numaranız onay sayfasında ve Hesabım › Siparişlerim bölümünde yer alır."},
      {id:"q3",kat:"Satış Soruları",soru:"Özel günler için paketin içine not ekleyebilir miyiz?",cevap:""},
      {id:"q4",kat:"Fiyat ve Planlama",soru:"Ödeme Seçenekleriniz Nelerdir?",cevap:"Kredi / Banka Kartı, Havale / EFT ve Kapıda Ödeme."},
      {id:"q5",kat:"Fiyat ve Planlama",soru:"Kredi kartımı kullanmak istemiyorum, nasıl ödeme yapabilirim?",cevap:"Havale / EFT veya Kapıda Ödeme seçebilirsiniz."},
      {id:"q6",kat:"Satış Soruları",soru:"Adres değişikliği yapabilir miyim?",cevap:"Sipariş kargoya verilmeden önce müşteri hizmetlerimizi arayın."}]},
    medya:[],
    kullanicilar:[
      {id:"k1",ad:"Mehmet Azem",eposta:"mehmet@azemtoptan.com",tel:"05320000001",rol:"Yönetici",durum:"Aktif",iki:true,son:gunOnce(0,15,20)},
      {id:"k2",ad:"Zeynep Satış",eposta:"zeynep@azemtoptan.com",tel:"05320000002",rol:"Satış / Teklif Sorumlusu",durum:"Aktif",iki:true,son:gunOnce(0,13,2)},
      {id:"k3",ad:"Emre Depo",eposta:"emre@azemtoptan.com",tel:"05320000003",rol:"Depo / Operasyon",durum:"Aktif",iki:false,son:gunOnce(0,9,41)},
      {id:"k4",ad:"Fatma Muhasebe",eposta:"fatma@azemtoptan.com",tel:"05320000004",rol:"Muhasebe / Cari",durum:"Aktif",iki:true,son:gunOnce(1,17,55)},
      {id:"k5",ad:"Okan Temsilci",eposta:"okan@azemtoptan.com",tel:"05320000005",rol:"Bayi / Müşteri Temsilcisi",durum:"Askıda",iki:false,son:gunOnce(12,11,0)}],
    yetki: yetkiKur(),
    ayarlar:{
      /* firma */
      unvan:"Azem Toptan Gıda ve Tic. Ltd. Şti.",kisaAd:"Azem Toptan",slogan:"Toptan Alışverişin Adresi",web:"azemtoptan.com",vd:"",vno:"",mersis:"",logo:"",
      /* kurumsal.js iletişim bloğu + catalog.js contact */
      eposta:"iletisim@azemtoptan.com",kurumsalEposta:"siparis@azemtoptan.com",tel:"0212 706 2936",whatsapp:"0212 706 2936",
      magazaAdres:"Kurtuluş Cad. Şişli/İstanbul",magazaHarita:"https://maps.google.com/?q=Kurtuluş+Cad.+Şişli+İstanbul",depoAdres:"Şişli İstanbul",calismaSaatleri:"",
      /* satış (main.js FREE_SHIP / SHIPPING_FEE) */
      paraBirimi:"TRY",kdvGosterim:"KDV Dahil",varsayilanKdv:20,ucretsizKargo:10000,kargoUcret:149.9,aracUcret:249.9,aracEsik:5000,minSiparis:0,maxAdet:999,sayfaBasi:48,
      fiyatUyelere:false,stoksuzSatis:true,ticariOnay:true,
      /* teslimat ve ödeme (checkout.js) */
      teslimat:{"Standart kargo":true,"Mağazadan teslim al":true,"Azem aracıyla teslim":true},gonderimMin:1,gonderimMax:3,
      odeme:{"Kredi / banka kartı":true,"Havale / EFT":true,"Kapıda ödeme":true,"Cari hesap (vadeli)":true},kapidaUcret:0,
      havaleMetin:"Banka hesap bilgileri sipariş onayından sonra paylaşılır.",kapidaMetin:"Ödeme, sipariş teslim edilirken yapılır.",
      ibanlar:[{banka:"Ziraat Bankası",iban:"TR00 0001 0000 0000 0000 0000 00"},{banka:"İş Bankası",iban:"TR00 0006 4000 0000 0000 0000 00"}],
      kargolar:KARGOLAR.map((k,i)=>({ad:k,aktif:i<4})),
      odemeLogolari:{troy:true,visa:true,mastercard:true,paytr:true,amex:true},
      /* ürün sayfası metinleri (detail.js: DB.service, DB.priceNote, gönderim, iade sekmeleri) */
      hizmetMetin:"10.000 TL ve üzeri siparişlerde Ücretsiz Kargo !",fiyatNotu:"Fiyatlara KDV dahildir.",
      gonderimMetin:"Siparişleriniz 1-3 iş günü içerisinde kargoya teslim edilir.",iadeMetin:"Koli bütünlüğü bozulmamış ürünlerde 14 gün içinde iade yapılabilir. Ayrıntılar: İptal ve İade Koşulları.",
      /* bildirimler */
      bildirimEposta:"siparis@azemtoptan.com",kritikBildirim:true,yeniSiparisBildirim:true,formBildirim:true,
      entegrasyon:[
        {ad:"Sanal POS (güvenli ödeme sayfası)",ico:"credit-card",saglayici:"PayTR",anahtar:"paytr_live_••••••c3",durum:true},
        {ad:"e-Fatura / e-Arşiv",ico:"file-invoice",saglayici:"GİB Özel Entegratör",anahtar:"efat_live_8f2a••••••",durum:true},
        {ad:"Muhasebe / ERP",ico:"calculator",saglayici:"Logo Tiger",anahtar:"logo_••••••91",durum:true},
        {ad:"Kargo API",ico:"truck",saglayici:"Yurtiçi Kargo",anahtar:"yk_••••••02",durum:false},
        {ad:"SMS",ico:"comment-sms",saglayici:"Netgsm",anahtar:"",durum:false},
        {ad:"Google Analytics 4",ico:"chart-line",saglayici:"Google",anahtar:"G-AZEM2026",durum:true}],
      /* bakim.html */
      bakim:false,bakimBaslik:"Kısa bir bakım çalışması yapıyoruz",bakimMetin:"Sitemiz kısa süre içinde yeniden hizmetinizde olacak. Bu sırada siparişleriniz için bize WhatsApp ya da telefonla ulaşabilirsiniz.",
      sayfa404Baslik:"Aradığınız sayfa bulunamadı",sayfa404:"Sayfa kaldırılmış ya da adres yanlış yazılmış olabilir.",sayfa500Baslik:"Bir sorun oluştu",sayfa500:"Sayfa şu anda yüklenemedi. Birkaç dakika sonra yeniden deneyebilirsiniz.",
      /* çerez bandı (azem-cerez) */
      cerezAktif:true,cerezMetin:"Sitemizde deneyiminizi iyileştirmek için çerezler kullanıyoruz.",
      /* özellik bayrakları · "site" = sitede karşılığı var */
      ozellik:{kayitAcik:true,misafirSepet:true,kuponAlani:true,favoriler:true,hizliBakis:true,demoGiris:true,teklifButonu:true,whatsappButonu:false,stokGoster:false},
      metaBaslik:"Azem Toptan | Toptan Alışverişin Adresi",metaAciklama:"Gıda, içecek, temizlik, kişisel bakım ve kağıt ürünlerinde bilinen markaların toptan satışı.",
      /* footer (shell.js) */
      sosyal:{facebook:"",youtube:"",x:"",instagram:""},uygulama:{appStore:"",googlePlay:""},
      telif:"© 2027 Azem Toptan · Toptan Alışverişin Adresi"
    },
    audit:[], oturumlar:[
      {id:"o1",kullanici:"Mehmet Azem",ip:"88.241.12.40",cihaz:"Chrome · macOS",konum:"İstanbul",bas:gunOnce(0,8,55),aktif:true,bu:true},
      {id:"o2",kullanici:"Zeynep Satış",ip:"88.241.12.41",cihaz:"Edge · Windows",konum:"İstanbul",bas:gunOnce(0,9,10),aktif:true},
      {id:"o3",kullanici:"Emre Depo",ip:"176.88.40.2",cihaz:"Safari · iOS",konum:"İstanbul",bas:gunOnce(0,7,30),aktif:true},
      {id:"o4",kullanici:"Fatma Muhasebe",ip:"78.165.3.9",cihaz:"Chrome · Windows",konum:"İstanbul",bas:gunOnce(1,9,0),aktif:true}],
    girisDenemeleri:[
      {t:gunOnce(0,3,12),eposta:"admin@azemtoptan.com",ip:"45.155.205.11",sonuc:"Başarısız",neden:"Hatalı şifre"},
      {t:gunOnce(0,3,13),eposta:"admin@azemtoptan.com",ip:"45.155.205.11",sonuc:"Engellendi",neden:"5 hatalı deneme · IP 30 dk kilitlendi"},
      {t:gunOnce(0,8,55),eposta:"mehmet@azemtoptan.com",ip:"88.241.12.40",sonuc:"Başarılı",neden:"2FA doğrulandı"},
      {t:gunOnce(1,22,4),eposta:"okan@azemtoptan.com",ip:"31.223.1.77",sonuc:"Başarısız",neden:"Hesap askıda"}],
    guvenlik:{iki:false,oturumSure:120,sifreMin:10,sifreKarmasik:true,ipKisit:false,ipler:["88.241.12.0/24"],hataliLimit:5},
    bildirimler:[], bildirimOkundu:new Set()
  };
}
function katHepsiHam(l,out=[]){ l.forEach(k=>{out.push(k);katHepsiHam(k.alt,out);}); return out; }
const S = durumKur();
S.siparisler.forEach(s=>{ s.kargoBedeli = kargoKural(s.teslimat, s.kalemler.reduce((a,k)=>a+k.adet*k.fiyat,0)); });
function kargoKural(teslimat,ara){ const A=S.ayarlar; if(teslimat==="Mağazadan teslim al"||ara<=0) return 0; if(teslimat==="Azem aracıyla teslim") return ara>=A.aracEsik?0:A.aracUcret; return ara>=A.ucretsizKargo?0:A.kargoUcret; }
/* başlangıç denetim kayıtları */
[
 [0,15,2,"Mehmet Azem","88.241.12.40","Fiyat güncellendi","urunler","ÇAYKUR Rize 500 gr · Koli 2.820,00 → 2.900,63","kritik"],
 [0,14,40,"Emre Depo","176.88.40.2","Stok girişi","stok","LİPTON Yellow Label · +40 paket","bilgi"],
 [0,13,10,"Zeynep Satış","88.241.12.41","Sipariş durumu","siparisler","AZ261201-7730 · Aktarım bekliyor · depo: Bekliyor → Hazırlanıyor","bilgi"],
 [0,9,12,"Sistem","127.0.0.1","Toplu fiyat güncelleme","urunler","Atıştırmalık · 12 ürün · +%4","kritik"],
 [0,3,13,"—","45.155.205.11","Giriş engellendi","guvenlik","admin@azemtoptan.com · 5 hatalı deneme","uyari"],
 [1,17,50,"Fatma Muhasebe","78.165.3.9","Tahsilat girildi","cariler","Kurtuluş Market · 12.500,00 ₺","bilgi"],
 [1,16,5,"Mehmet Azem","88.241.12.40","Kupon oluşturuldu","kampanyalar","HOSGELDIN","bilgi"],
 [2,11,30,"Mehmet Azem","88.241.12.40","Rol yetkisi değişti","roller","Depo / Operasyon · Ürünler: Görüntüle → Düzenle","kritik"],
 [3,10,0,"Zeynep Satış","88.241.12.41","Sipariş iptal","siparisler","AZ261128-9852 · müşteri talebi","uyari"]
].forEach(a=>S.audit.push({t:gunOnce(a[0],a[1],a[2]),kullanici:a[3],ip:a[4],islem:a[5],modul:a[6],detay:a[7],seviye:a[8]}));

/* =========================================================
   ÇEKİRDEK (Dada Haber panel çekirdeğiyle ortak yapılar)
   ========================================================= */
/* roller (Dada: Rol · Seviye · İzin Grupları · Kullanıcı · Son değişiklik) */
S.roller = [
  {ad:"Yönetici",aciklama:"Sistem rolü · silinemez",seviye:100,kapsam:"Tüm Site",sistem:true,guncel:gunOnce(50,9,20),guncelleyen:"Mehmet Azem"},
  {ad:"Satış / Teklif Sorumlusu",aciklama:"Sipariş, teklif, üye ve kampanya; kupon tanımlar",seviye:60,kapsam:"Tüm Site",guncel:gunOnce(10,11,40),guncelleyen:"Mehmet Azem"},
  {ad:"Muhasebe / Cari",aciklama:"Cari bakiye, tahsilat, fatura ve raporlar",seviye:60,kapsam:"Tüm Site",guncel:gunOnce(13,16,15),guncelleyen:"Mehmet Azem"},
  {ad:"Depo / Operasyon",aciklama:"Stok, sevkiyat ve ürün güncelleme",seviye:50,kapsam:"Tüm Site",guncel:gunOnce(2,11,30),guncelleyen:"Mehmet Azem"},
  {ad:"Bayi / Müşteri Temsilcisi",aciklama:"Yalnız atandığı üyelerde sipariş ve teklif · üye sınırlı",seviye:40,kapsam:"Sınırlı",guncel:gunOnce(22,14,30),guncelleyen:"Mehmet Azem"},
  {ad:"Stajyer Satış",aciklama:"Çöpe taşındı "+tarih0(gunOnce(13))+" · Mehmet Azem · kullanıcısı yoktu",seviye:20,kapsam:"Tüm Site",cop:true,guncel:gunOnce(13,15,2),guncelleyen:"Mehmet Azem",yetki:{"kontrol-paneli":1,urunler:1,siparisler:1}}
];
function tarih0(iso){ const d=new Date(iso); return d.toLocaleDateString("tr-TR",{day:"2-digit",month:"2-digit",year:"numeric"}); }
/* izin grupları (Dada: İşlem İzni / Alan ve Kutu) · işlem izni grupları yetki matrisindeki modüllerden türetilir */
S.izinGruplari = [
  {id:"ig1",ad:"Katalog",aciklama:"Kategori, ürün, satış çeşidi, marka ve medya",tur:"İşlem İzni",moduller:["kategoriler","urunler","markalar","medya"],izin:24,guncel:gunOnce(13,16,15)},
  {id:"ig2",ad:"Stok",aciklama:"Stok girişi, çıkışı, sayım ve hızlı güncelleme",tur:"İşlem İzni",moduller:["stok"],izin:6,guncel:gunOnce(29,12,0)},
  {id:"ig3",ad:"Sipariş ve sevkiyat",aciklama:"Sipariş durumu, manuel sipariş, kargoya aktarım ve teslim",tur:"İşlem İzni",moduller:["siparisler","sevkiyat"],izin:14,guncel:gunOnce(22,14,30)},
  {id:"ig4",ad:"Teklif",aciklama:"Teklif hazırlama ve siparişe dönüştürme",tur:"İşlem İzni",moduller:["teklifler"],izin:6,guncel:gunOnce(22,14,30)},
  {id:"ig5",ad:"Üye ve cari",aciklama:"Üye profili, adres, onay ve cari hareket",tur:"İşlem İzni",moduller:["cariler"],izin:12,guncel:gunOnce(13,16,15)},
  {id:"ig6",ad:"Vitrin ve kampanya",aciklama:"Slider, raf, duyuru, kupon, kampanya kuralı, e-bülten",tur:"İşlem İzni",moduller:["vitrin","kampanyalar","sepet-firsatlari","bulten"],izin:18,guncel:gunOnce(22,14,30)},
  {id:"ig7",ad:"İletişim ve içerik",aciklama:"Gelen kutusu, kurumsal sayfalar, yasal metinler",tur:"İşlem İzni",moduller:["gelen-kutusu","sayfalar","yasal-metinler"],izin:11,guncel:gunOnce(22,14,30)},
  {id:"ig8",ad:"Raporlar",aciklama:"Kontrol paneli, sistem raporu, site istatistikleri ve dışa aktarım",tur:"İşlem İzni",moduller:["kontrol-paneli","raporlar","site-istatistikleri"],izin:9,guncel:gunOnce(22,14,30)},
  {id:"ig9",ad:"Sistem yönetimi",aciklama:"Kullanıcı, rol, site ayarı, entegrasyon, denetim izi",tur:"İşlem İzni",moduller:["kullanicilar","roller","ayarlar","entegrasyonlar","denetim","site-esleme"],izin:21,guncel:gunOnce(50,9,20)},
  {id:"ig12",ad:"Kargo operasyonu ve iade",aciklama:"Kargocuya aktarım, kargo kullanıcıları, bölge ve araçlar, iade ve değişim talepleri",tur:"İşlem İzni",moduller:["kargo-operasyon","iade-talepleri"],izin:9,guncel:gunOnce(0,9,0)},
  {id:"ig13",ad:"Puan ve hediye promosyonu",aciklama:"Puanlı ürünler, puan kuralları, dönemsel hediye promosyonları",tur:"İşlem İzni",moduller:["puan","hediye-promosyon"],izin:8,guncel:gunOnce(0,9,0)},
  {id:"ig14",ad:"Ticari müşteri alanı",aciklama:"Ticari hesap açma, kullanıcı adı ve geçici şifre, alan modülleri",tur:"İşlem İzni",moduller:["ticari-alan"],izin:7,guncel:gunOnce(0,9,0)},
  {id:"ig15",ad:"Excel ile ürün aktarımı",aciklama:"Excel dosyasından ürün ekleme ve güncelleme",tur:"İşlem İzni",moduller:["urun-aktarim"],izin:3,guncel:gunOnce(0,9,0)},
  {id:"ig10",ad:"Cari bakiye ve limit",aciklama:"Üye kartında bakiye, limit, vade ve tahsilat alanları",tur:"Alan ve Kutu",roller:["Yönetici","Muhasebe / Cari"],izin:5,guncel:gunOnce(13,16,15)},
  {id:"ig11",ad:"Cron ve sistem sağlığı",aciklama:"Zamanlanmış görev, kuyruk, entegrasyon hataları",tur:"Alan ve Kutu",roller:["Yönetici"],moduller:["sistem-sagligi"],izin:5,guncel:gunOnce(29,12,0)}
];
/* ekip (Dada Kullanıcılar: Durum · Doğrulama · 2FA · Son giriş) */
S.kullanicilar = [
  {id:"k1",ad:"Mehmet Azem",eposta:"mehmet@azemtoptan.com",tel:"05320000001",rol:"Yönetici",durum:"Aktif",dogrulama:"Onaylandı",iki:true,son:gunOnce(0,15,20)},
  {id:"k2",ad:"Zeynep Satış",eposta:"zeynep@azemtoptan.com",tel:"05320000002",rol:"Satış / Teklif Sorumlusu",durum:"Aktif",dogrulama:"Onaylandı",iki:true,son:gunOnce(0,13,2)},
  {id:"k3",ad:"Emre Depo",eposta:"emre@azemtoptan.com",tel:"05320000003",rol:"Depo / Operasyon",durum:"Aktif",dogrulama:"Onaylandı",iki:true,son:gunOnce(0,9,41)},
  {id:"k4",ad:"Fatma Muhasebe",eposta:"fatma@azemtoptan.com",tel:"05320000004",rol:"Muhasebe / Cari",durum:"Aktif",dogrulama:"Onaylandı",iki:true,son:gunOnce(1,17,55)},
  {id:"k5",ad:"Okan Temsilci",eposta:"okan@azemtoptan.com",tel:"05320000005",rol:"Bayi / Müşteri Temsilcisi",durum:"Askıda",dogrulama:"Onaylandı",iki:true,son:gunOnce(12,11,0),not:tarih0(gunOnce(10))+"'dan beri askıda"},
  {id:"k6",ad:"Hasan Sevkiyat",eposta:"hasan@azemtoptan.com",tel:"",rol:"Depo / Operasyon",durum:"Davetli",dogrulama:"Bekliyor",iki:false,son:null,not:"Davet "+tarih0(gunOnce(1))+" 14.30 · Mehmet Azem"},
  {id:"k7",ad:"Gül Satış",eposta:"gul@azemtoptan.com",tel:"",rol:"Satış / Teklif Sorumlusu",durum:"Davetli",dogrulama:"Süresi Doldu",iki:false,son:null,not:"Davet "+tarih0(gunOnce(9))+" 09.30 · Mehmet Azem"},
  {id:"k8",ad:"Serkan Eski",eposta:"serkan@azemtoptan.com",tel:"05320000008",rol:"Satış / Teklif Sorumlusu",durum:"Çöpte",dogrulama:"Onaylandı",iki:true,son:gunOnce(18,9,20),not:"çöpe taşındı "+tarih0(gunOnce(11))}
];
/* güvenlik politikası (Dada guvenlik.html) */
S.guvenlik = {yontem:"E-posta Kodu",kodSure:10,yenidenBekle:60,hataliLimit:5,kilitSure:15,kodsuzRoller:["Yönetici"],hatirlananSorma:true,yeniCihazHaber:true,
  oturumSayi:"3 Cihaz",hatirlaGun:30,zamanAsimi:12,tekrarYok:"son şifre",omur:"Süresiz",harf:true,rakam:true,ozel:false,sizinti:true,sifreMin:8,
  ipKisit:false,ipler:["88.241.12.0/24"],
  hassas:[["Rol değişikliği","Rol atama ve yetki matrisini uygulama",true,true],["API anahtarı","Oluşturma ve yenileme; değer yalnız oluşturulurken görünür",true,true],["Toplu ve kalıcı silme","Çöpten kalıcı silme ve toplu silme",true,true],["Bakım modunu açma","Site Ayarları › Bakım Modu",true,true],["Toplu fiyat güncelleme","Ürünler › toplu işlem ve CSV içe aktarma",true,false],["İki adımlı doğrulamayı sıfırlama","Bir ekip üyesinin 2FA kurulumunu sıfırlama",false,false],["Şifre değiştirme","Profilim › Güvenlik",true,true],["Kişisel veri dışa aktarımı","Üye listesi ve onay kayıtları (KVKK)",true,false],["Ekip üyesini askıya alma","Durum değişikliği · gerekçe zorunlu",false,false]],
  degisiklik:[{t:gunOnce(50,9,20),m:"Kişisel veri dışa aktarımı kodlu oldu",k:"Mehmet Azem"},{t:gunOnce(57,14,10),m:"Hatalı deneme sınırı 10 → 5",k:"Mehmet Azem"},{t:gunOnce(61,9,0),m:"Politika oluşturuldu",k:"Sistem"}]};
/* entegrasyonlar (Dada entegrasyonlar: ad · açıklama · durum · son kullanım · son hata · kullanıldığı yer) */
S.entegrasyonlar = [
  {id:"en1",ad:"Kargo API",ico:"truck",aciklama:"Gönderi oluşturma, takip numarası, teslim durumu",saglayici:"Yurtiçi Kargo",anahtar:"yk_live_••••••02",durum:"Hata",son:gunOnce(0,15,57),sonHata:"Zaman aşımı (30 sn) · 5 deneme · 15.58'den beri",yer:"Sevkiyat, sipariş takip numarası"},
  {id:"en2",ad:"Sanal POS",ico:"credit-card",aciklama:"Kredi / Banka Kartı · güvenli ödeme sayfası",saglayici:"PayTR",anahtar:"paytr_live_••••••c3",durum:"Bağlı",son:gunOnce(0,15,48),sonHata:"",yer:"Ödeme sayfası, iade",maliyet:"%1,79 + 0,25 ₺ · bu ay 4.812 ₺"},
  {id:"en3",ad:"e-Fatura / e-Arşiv",ico:"file-invoice",aciklama:"GİB özel entegratör · fatura ve e-irsaliye",saglayici:"Özel Entegratör",anahtar:"efat_live_8f2a••••••",durum:"Bağlı",son:gunOnce(0,15,30),sonHata:tarih0(gunOnce(9))+" 10.12 · 1 fatura yeniden gönderildi",yer:"Sipariş detayı, fatura no"},
  {id:"en4",ad:"Muhasebe / ERP",ico:"calculator",aciklama:"Stok, cari ve fiyat eşitlemesi",saglayici:"Logo Tiger",anahtar:"logo_••••••91",durum:"Bağlı",son:gunOnce(0,15,18),sonHata:"",yer:"Stok senkronizasyonu, cari bakiye"},
  {id:"en5",ad:"E-posta servisi",ico:"envelope",aciklama:"SMTP · sipariş, şifre yenileme, bülten, davet",saglayici:"SMTP (Yandex)",anahtar:"smtp_••••••7a",durum:"Bağlı",son:gunOnce(0,15,52),sonHata:tarih0(gunOnce(2))+" 07.03 · 3 adres geri döndü",yer:"Sipariş e-postaları, E-Bülten, Kullanıcı daveti"},
  {id:"en6",ad:"Analytics ve Tag Manager",ico:"chart-line",aciklama:"Ziyaretçi ölçümü, e-ticaret etiketleri",saglayici:"Google",anahtar:"G-AZEM2026",durum:"Bağlı",son:gunOnce(0,15,55),sonHata:"",yer:"Site İstatistikleri, Kontrol Paneli"},
  {id:"en7",ad:"Search Console",ico:"magnifying-glass-chart",aciklama:"Arama performansı, dizine ekleme",saglayici:"Google",anahtar:"",durum:"Bağlı",son:gunOnce(0,14,0),sonHata:"",yer:"Site İstatistikleri › Kaynaklar"},
  {id:"en8",ad:"SMS servisi",ico:"comment-sms",aciklama:"Sipariş ve kargo bildirimi SMS'i",saglayici:"Netgsm",anahtar:"",durum:"Kapalı",son:null,sonHata:"",yer:"Yapılandırılmadı"},
  {id:"en9",ad:"Harita",ico:"map-location-dot",aciklama:"Mağaza konumu · İletişim sayfası",saglayici:"Google Maps",anahtar:"",durum:"Bağlı",son:gunOnce(0,12,10),sonHata:"",yer:"İletişim, Mağazadan Teslim Al"}
];
/* yasal metinler (legal.js) · sürümlü · üye onayları */
S.yasal = [
  {id:"uyelik-sozlesmesi",ad:"Üyelik Sözleşmesi",aciklama:"Üyelik koşulları · Kayıt Ol'da KVKK ile birlikte onaylanır",onay:"Kayıt (zorunlu)",surum:"1.2"},
  {id:"kvkk",ad:"KVKK Aydınlatma Metni",aciklama:"Kişisel verilerin işlenmesi aydınlatma metni",onay:"Kayıt (zorunlu)",surum:"1.3",taslak:"2.0"},
  {id:"acik-riza-metni",ad:"Açık Rıza Metni",aciklama:"Kampanya iletişimi ve kişiselleştirme için açık rıza",onay:"Kayıt (opsiyonel)",surum:"1.1",zamanli:{surum:"2.0",tarih:"2027-01-01"}},
  {id:"mesafeli-satis-sozlesmesi",ad:"Mesafeli Satış Sözleşmesi",aciklama:"Ticari nitelikli mesafeli satış · ödeme adımında onaylanır",onay:"Ödeme (zorunlu)",surum:"1.4"},
  {id:"iptal-ve-iade",ad:"İptal ve İade",aciklama:"İade ve değişim süreci, kargo ücreti · ödeme adımında onaylanır",onay:"Ödeme (zorunlu)",surum:"1.2"},
  {id:"cerez-politikasi",ad:"Çerez Politikası",aciklama:"Çerez türleri ve kullanım amaçları · çerez bandı",onay:"Çerez bandı",surum:"1.1"},
  {id:"gizlilik-politikasi",ad:"Gizlilik Politikası",aciklama:"Gizlilik ilkeleri · içerik henüz girilmedi",onay:"Onay istenmez",surum:"1.0"},
  {id:"abonelik-sozlesmesi",ad:"Bayi Sözleşmesi",aciklama:"Taslak · hiç yayımlanmadı · bayilik süreci netleşmedi",onay:"—",surum:"",cop:true}
].map((d,i)=>{ const eski=S.sayfalar.find(p=>p.id===d.id); return {...d,adres:d.cop?"":"sayfa.html?s="+(d.id==="mesafeli-satis-sozlesmesi"?"mesafeli-satis-sözlesmesi":d.id),yururluk:d.cop?"":"2026-10-26",guncel:eski?eski.guncel:gunOnce(25),guncelleyen:"Mehmet Azem",icerik:eski?eski.icerik:"",
  surumler:d.surum?[{no:d.surum,tarih:"2026-10-26",not:"Site yayını ile ilk sürüm",kisi:"Mehmet Azem"}]:[]}; });
S.sayfalar = S.sayfalar.filter(p=>p.grup!=="Yasal").map(p=>({...p,guncelleyen:"Mehmet Azem",goruntulenme:{hakkimizda:4210,"azem-kart":612,iletisim:3184,"musteri-hizmetleri":904,iade:1418,sss:2730}[p.id]||0}));
S.sayfaCop = [];
/* dışa aktarımlar (Dada raporlar/disa-aktarim) */
S.disaAktarimlar = [{ad:"siparisler-2026-11-30.csv",kisi:"Fatma Muhasebe",t:gunOnce(1,17,40),satir:412},{ad:"urunler-2026-11-27.csv",kisi:"Mehmet Azem",t:gunOnce(4,10,5),satir:45}];
/* sistem sağlığı (Dada sistem-sagligi) */
S.saglik = {
  kuyruklar:[["Sipariş e-postaları","eposta",4,620,0,"1 dk","Normal"],["e-Fatura gönderimi","efatura",18,140,1,"6 dk","Normal"],["Kargo etiketi ve takip","kargo",57,40,23,"38 dk","Yoğun"],["Görsel işleme","gorsel",2,90,0,"1 dk","Normal"],["Stok eşitleme (ERP)","stok",0,360,0,"—","Normal"],["E-bülten","bulten",0,0,0,"—","Normal"]],
  gorevler:[
    {ad:"Kargo takip güncelleme",grup:"Dağıtım",siklik:"Her 10 dakika",son:"15.50",sure:"30 sn",sonraki:"16.00",durum:"Hata"},
    {ad:"Stok ve fiyat eşitleme (Logo)",grup:"Veri",siklik:"Her 15 dakika",son:"15.30",sure:"42 sn",sonraki:"15.45",durum:"Çalışıyor"},
    {ad:"e-Fatura kuyruğu",grup:"Dağıtım",siklik:"Her 5 dakika",son:"15.25",sure:"8 sn",sonraki:"15.30",durum:"Çalışıyor"},
    {ad:"Site haritası",grup:"İçerik",siklik:"Saatlik",son:"14.00",sure:"12 sn",sonraki:"15.00 (bekliyor)",durum:"Gecikmeli"},
    {ad:"Açık sepet hatırlatma",grup:"İçerik",siklik:"Günlük 10.00",son:"10.00",sure:"4 sn",sonraki:"yarın 10.00",durum:"Çalışıyor"},
    {ad:"Süresi dolan kuponları kapat",grup:"İçerik",siklik:"Günlük 00.05",son:"00.05",sure:"1 sn",sonraki:"yarın 00.05",durum:"Çalışıyor"},
    {ad:"Kritik stok bildirimi",grup:"Veri",siklik:"Saatlik",son:"15.00",sure:"2 sn",sonraki:"16.00",durum:"Çalışıyor"},
    {ad:"Döviz ve piyasa yok · Analytics eşitleme",grup:"Veri",siklik:"Saatlik",son:"15.05",sure:"6 sn",sonraki:"16.05",durum:"Çalışıyor"},
    {ad:"Veritabanı yedeği",grup:"Bakım",siklik:"Günlük 03.00",son:"03.00",sure:"3 dk 12 sn",sonraki:"yarın 03.00",durum:"Çalışıyor"},
    {ad:"Görsel optimizasyon",grup:"Bakım",siklik:"Günlük 04.00",son:"04.00",sure:"48 sn",sonraki:"yarın 04.00",durum:"Çalışıyor"},
    {ad:"Log arşivleme",grup:"Bakım",siklik:"Haftalık",son:"—",sure:"—",sonraki:"—",durum:"Duraklatıldı"},
    {ad:"Önbellek ısıtma",grup:"Bakım",siklik:"Her 30 dakika",son:"15.30",sure:"9 sn",sonraki:"16.00",durum:"Çalışıyor"}],
  olaylar:[["15.58.40","hata","kargo-api","Zaman aşımı: /shipments/track (30 sn)"],["15.55.10","bilgi","siparis","Yeni sipariş AZ261201-9963 · e-posta gönderildi"],["15.50.02","uyari","kuyruk","Kargo kuyruğu 57 iş (eşik 30)"],["15.30.40","bilgi","erp","Stok eşitleme tamam · 45 ürün"],["15.00.00","uyari","cron","Site haritası gecikti"],["14.12.30","bilgi","efatura","12 fatura gönderildi"]],
  temizlik:{t:gunOnce(0,14,2),k:"Mehmet Azem",tur:"Genel önbellek"},haber:true};
/* site istatistikleri (GA4 · örnek) */
S.ga = {gunluk:Array.from({length:30},(_,i)=>Math.round((5200+rnd()*2600+i*60)*((i%7===0||i%7===6)?0.7:1))),
  kanallar:[["Organik arama",41.2],["Doğrudan",24.8],["Sosyal",9.6],["Yönlendiren",6.1],["E-posta / bülten",8.9],["Ücretli arama",9.4]],
  sayfalar:[["Ana sayfa","/",22.4],["İçecekler › Çay","/kategori.html?k=cay",8.1],["Arama sonuçları","/kategori.html?q=",7.6],["Sepet","/sepet.html",5.2],["Kampanyalar","/kampanyalar.html",4.9],["ÇAYKUR Rize 500 gr","/urun.html?u=caykur-rize-500-gr",3.1],["Giriş / Kayıt","/giris-yap.html",3.0],["Hesabım","/hesabim.html",2.6]],
  iller:[["İstanbul",48.2],["Ankara",9.1],["İzmir",7.4],["Bursa",4.3],["Antalya",3.8],["Trabzon",3.1],["Konya",2.9],["Diğer",21.2]],
  cihaz:[["Mobil",61.4],["Masaüstü",34.9],["Tablet",3.7]],tarayici:[["Chrome",58.2],["Safari",27.4],["Samsung Internet",6.1],["Edge",4.6],["Firefox",1.9],["Diğer",1.8]],
  aramalar:[["çay",1840,0],["lipton",1210,0],["deterjan",980,0],["nescafe",860,0],["şeker",740,0],["kola",612,0],["filiz makarna",488,0],["pil",402,0],["paper towel",188,1],["zeytinyağı 5 lt",142,1]],
  sepetAdimlari:[["Ürün görüntüleme",100],["Sepete ekleme",18.4],["Ödemeye geçiş",9.2],["Sipariş",6.1]]};
