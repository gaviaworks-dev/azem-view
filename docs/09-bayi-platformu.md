# 9 · Bayi Platformu (ticari bölüm, v6)

Tarih: 7 Aralık 2026 · Kaynak: Yasin Bey'in ticari bölüm dokümanı (13 sayfa)

Ana fikir: **bireysel site satış yapar, Bayi Platformu esnafın alışverişini yönetir.** Ticari bölüm artık bireysel sitenin renk değiştirmiş hali değil; ayrı giriş, ayrı kabuk ve ayrı ekranlarla çalışan bir platformdur.

## 9.1 Ayrım ve giriş

| | Bireysel site | Bayi Platformu |
| --- | --- | --- |
| Dosya | `index.html` ve diğer site sayfaları | `bayi-giris.html`, `bayi.html` (+ `bayi.js`, `bayi.css`, `bayi.webmanifest`) |
| Kimler girer | Herkes gezer, bireysel üye sipariş verir | Yalnız Azem'in açtığı ve onayladığı ticari müşteri |
| Giriş | E-posta + şifre | Kullanıcı adı **veya** bayi kodu + şifre |
| Kayıt | Sitede kayıt ol | Yok. Başvuru İletişim › Bayilik formundan; hesap panelden açılır |
| Fiyat | Liste fiyatı (KDV dahil) | Müşteriye özel ticari alış fiyatı (KDV hariç büyük, dahil küçük) + ÖSF + kazanç |

- Sitede "Ticari" seçeneği ya da `ticari-panel.html` artık Bayi Platformu'na yönlendirir.
- Engelli ya da onay bekleyen hesap giriş yapamaz (`bayi-giris.html#engelli`).
- Her giriş bir oturum kaydı açar. Bayi kendi oturumlarını görür ve kapatabilir; Azem de panelden bütün oturumları kapatabilir. Şifre değişince diğer oturumlar kapanır.
- "App" tarafı: Bayi Platformu PWA olarak çalışır (`bayi.webmanifest`, telefonda ana ekrana eklenir). 760 px altında alt sekme çubuklu uygulama düzenine geçer. Yerel (mağaza) uygulaması yoktur; yazılım aşamasında aynı ekranlar Flutter'a taşınabilir.

## 9.2 Sayfa haritası (`bayi.html#/…`)

| Rota | Ekran | Paneldeki karşılığı |
| --- | --- | --- |
| `ana` | Hoş geldiniz + işletme adı, özet blok (son sipariş tutarı, bu ay toplam, son sipariş tarihi, aktif kampanya, yeni ürün), günün fırsatları, günlük ve haftalık insertler, yeni gelenler, ÖSF güncellenenler, size özel öneriler, en çok satanlar, favoriler, son siparişler + tekrar sipariş, popüler ürünler, özel kampanyalar | Insert Yönetimi, Fiyat ve ÖSF, Müşteri Grupları |
| `magaza`, `magaza/{raf}`, `magaza/yeni` | Dijital mağaza: fiziksel raf düzeni (İçecekler, Gıda, Atıştırmalık ve şekerleme, Temizlik, Ambalaj ve kullan-at, Kişisel bakım, Tekel dışı market) | Kategoriler, Ürünler |
| `urun/{id}` | Ürün: görsel, ad, barkod, stok kodu, birim tablosu (koli/paket/adet, koli içeriği), ticari alış (KDV hariç/dahil), ÖSF, brüt kazanç tutarı ve oranı, stok durumu, alternatif ürünler, stok bildirimi | Ürünler, Fiyat ve ÖSF, Stok |
| `insertler`, `insertler/haftalik`, `insert/{id}` | Insert merkezi; ürüne dokununca sipariş ekranı; PNG indir, WhatsApp'ta paylaş | Insert Yönetimi |
| `hizli` | Hızlı sipariş: barkod / stok kodu / ürün adı, Excel veya CSV ile sipariş | — |
| `sepet` | Koli/paket seçimi, teslimat tercihi (Azem aracı, mağazadan teslim, kargo), ödeme (cari, havale) | Siparişler (Ticari süzgeci) |
| `siparisler`, `siparis/{no}` | Sipariş durumu: Hazırlanıyor → Kurye atandı → Kurye teslim aldı → Yolda → Teslim edildi | Siparişler, Sevkiyat |
| `favoriler`, `favoriler/son` | Favorilerim, son aldıklarım | — |
| `kazanc` | Kazanç ekranı: ay içindeki alımların ÖSF ile satılırsa tahmini brüt kazancı | — |
| `faturalar`, `cari`, `bildirimler` | Dijital faturalar, cari hareketler, fiyat / kampanya / stok / sipariş bildirimleri | Siparişler, Üye › Cari |
| `hesap/{profil,fatura,guvenlik,kayit}` | İşletme bilgileri, fatura bilgileri, şifre ve oturumlar, işlem kaydı | Ticari Müşteri Alanı |

## 9.3 Fiyat kuralları (sunucuda hesaplanır)

Üç fiyat **birbirine karışmaz**: liste (perakende) fiyatı, müşteriye özel ticari alış fiyatı, önerilen satış fiyatı (ÖSF).

Ticari alış fiyatı (varsayılan çeşit, KDV dahil saklanır), sırayla:

1. **Müşteriye özel fiyat** (`cari.ozelFiyat[urunId]`) varsa o.
2. Yoksa **grup fiyatı** = liste × (1 − iskonto). İskonto: grubun kategoriye özel oranı varsa o, yoksa genel oran.
3. Müşterinin grubuna açık, **yayındaki bir insertte** ürün daha düşük fiyattaysa insert fiyatı (sınır varsa sınıra kadar).

- Bir müşterinin fiyatı değişince diğer müşterilerin fiyatı değişmez.
- Hiçbir müşteri başka bir müşterinin özel fiyatını göremez. API, fiyatı yalnız oturumdaki müşteri için döner.
- Diğer çeşitler (paket, adet) varsayılan çeşitle aynı oranla hesaplanır.

Örnek gruplar (prototip): Standart bayi %6 (sitedeki DEALER_RATE 0,94), Altın bayi %8 (İçecekler %10, Temel Gıda %9), Büfe ve kafe %6 (Atıştırmalık %9, Ev-Yaşam %12).

## 9.4 ÖSF ve kazanç

- `urun.osf`: önerilen raf fiyatı, KDV dahil. `urun.osfU`: hangi perakende birim için (adet ya da paket). `urun.osfT`: son güncelleme tarihi.
- Bayi ekranında ÖSF'nin yanında son güncelleme tarihi görünür; son 7 günde değişenler "ÖSF güncellendi" bölümünde listelenir.
- ÖSF yalnız **tavsiyedir**. Zorunlu satış fiyatı gibi sunulamaz, satış fiyatını bayi belirler (rekabet hukuku). Ekrandaki açıklama panelden değiştirilir.
- Formül (varsayılan çeşit başına, KDV hariç):
  - satış = ÖSF ÷ (birimdeki adet) × (çeşitteki adet)
  - brüt kazanç = satış ÷ (1 + KDV) − alış ÷ (1 + KDV)
  - oran = brüt kazanç ÷ (alış ÷ (1 + KDV)) × 100 (maliyete göre)
- Dokümandaki örnek: 7 OZ Karton Bardak, 1 koli, alış 1.000, ÖSF ile satış 1.250 → kazanç 250, %25.
- ÖSF değişince ürünü alan bayilere "Fiyat değişimi" bildirimi gider.

## 9.5 KDV gösterimi

Panel › Fiyat ve ÖSF › Gösterim ayarları: alış fiyatı **KDV hariç** (altında dahil) ya da **KDV dahil** (altında hariç). Prototipte varsayılan KDV hariç. KDV oranı kategoriden gelir: İçecekler ve Atıştırmalık %10, Temel Gıda %1, diğerleri %20.

## 9.6 Insert modeli

| Alan | Açıklama |
| --- | --- |
| `id`, `tur` | `gunluk` / `haftalik` |
| `bolum` | Günlük: Bugünün fırsatları, Yeni gelen ürünler, Günlük fiyat avantajları, Stokla sınırlı kampanyalar. Haftalık: Haftanın ürünleri, Gıda ve temel tüketim, Temizlik ürünleri, İçecekler, Karton bardak ve ambalaj, Sakız, şekerleme ve çakmak |
| `baslik`, `alt`, `renk`, `gorsel` | WhatsApp'taki görsel yüklenebilir; yoksa afiş ürünlerden otomatik çizilir |
| `gruplar[]` | Boşsa bütün ticari müşteriler |
| `urunler[]` | `{urunId, fiyat (KDV dahil, varsayılan çeşit), limit}`; insert fiyatı liste fiyatından düşük olmalı |
| `bas`, `bit`, `otomatikKaldir` | Bitişte otomatik yayından kalkar, fiyat normale döner |
| `taslak`, `whatsapp` | Taslak yayınlanmaz; WhatsApp paylaşımı açılıp kapatılabilir |
| `goruntulenme`, `tiklama`, `siparis` | İstatistik |

Durum sunucuda hesaplanır: Taslak · Planlandı · Yayında · Bitti.

## 9.7 Sipariş durumu: bayi ekranı ↔ panel

| Bayi görür | Panel durumu |
| --- | --- |
| Hazırlanıyor | Aktarım bekliyor (hazırlık: Bekliyor / Hazırlanıyor / Hazır) |
| Kargoya verildi | Kargocuya aktarıldı |
| Kargo teslim aldı | Teslim alındı |
| Yolda | Dağıtımda |
| Teslim edildi (mağazadan teslimde "Teslim alındı") | Teslim edildi |
| Sorun bildirildi | Sorunlu / İade |

Bayi Platformu siparişleri `channel: "bayi"` ile kaydedilir; panelde Siparişler › "Ticari siparişler" süzgeciyle ayrılır.

## 9.8 Panel modülleri

| Doküman (madde 9) | Panel |
| --- | --- |
| Ticari müşteriler: açma, onay, engelleme | Ticari Müşteri Alanı › Bayi hesapları, Başvurular; ⋯ › Hesabı engelle |
| Kullanıcı yönetimi: kullanıcı adı / şifre | Hesap aç: bayi kodu + ayrı kullanıcı adı + geçici şifre; ⋯ › Oturumlar ve işlem kaydı |
| Müşteri grupları | **Müşteri Grupları ve Özel Fiyatlar** › Gruplar, Müşteri ataması |
| Ürün fiyat yönetimi: alış ve ÖSF | **Fiyat ve ÖSF** › Fiyatlar (liste, gruba göre alış, ÖSF, kazanç), Fiyat geçmişi, Gösterim ayarları · Ürün formu › ÖSF ve özel satış koşulu |
| Müşteriye özel fiyat | Müşteri Grupları › Müşteriye özel fiyat |
| Insert yönetimi | **Insert Yönetimi** (günlük / haftalık, görsel, tarih, gruplar, ürün + kampanya fiyatı + sınır, otomatik kaldır) |
| Kampanya yönetimi: tarih + müşteri grubu | Insert Yönetimi (gruplu) + Kampanya ve Kupon + Hediye Promosyonları |
| Stok yönetimi: anlık senkron | Stok ve Envanter › Stok senkronizasyonu kartı, Gelince haber ver talepleri |
| Sipariş yönetimi: ticari siparişleri ayırma | Siparişler › Ticari / Bireysel süzgeci |
| Raporlama: müşteri ve ürün bazında | Sistem Raporu › Ürün, Üye sekmeleri |
| Yetkilendirme | Roller ve Yetki (yeni üç modül her role tanımlı) |
| Excel entegrasyonu (≈2.000 ürün) | Excel ile Aktarım: barkod, stok kodu, alış, satış (liste), stok, **ÖSF** sütunları |

Özel satış koşulu (sigara, tekel vb.): ürün formunda açılır, not ve satılabilecek gruplar seçilir; Bayi Platformu kartta uyarı gösterir. Hangi ürünlerin bu koşulda olacağı açık karardır.

## 9.9 Güvenlik

- Hesapları yalnız Azem açar; her müşterinin kendi hesabı vardır, alt kullanıcılar firma yetkilisinin altında.
- Şifre en az 8 karakter, harf ve rakam. Sunucuda yalnız güçlü özetle (argon2id ya da bcrypt) saklanır; geçici şifre bir kez gösterilir.
- Fiyat geçmişi silinemez: liste, ÖSF, grup ve özel fiyat değişikliklerinde kim, ne zaman, eski ve yeni değer.
- Yetkisiz oturum kapatılabilir (bayi kendi ekranından, Azem panelden). Engellenen hesabın oturumları hemen düşer.
- Hesap ve işlem kaydı: giriş, sipariş, fatura bilgisi, şifre, oturum işlemleri.
- Özel fiyat, perakende fiyatı ve ÖSF ayrı alanlarda tutulur; API bireysel oturuma ticari fiyat, bir bayiye başka bayinin fiyatını döndürmez.

## 9.10 Aşamalar

1. Ticari giriş, müşteri yönetimi, katalog, özel fiyat
2. Insert merkezi, ÖSF, kazanç ekranı
3. Hızlı sipariş, Excel, barkod, tekrar sipariş
4. Kurye ekranı, teslimat takibi, bildirimler
5. Online ödeme

Prototipte 1–4 tıklanabilir durumda; 5 (online ödeme) yok.

## 9.11 v7 güncellemesi (7 Aralık 2026 kararları)

- **Ayarlar tek yerde:** Panel › Site Ayarları › **Bayi Platformu**: alış fiyatı KDV hariç / dahil, ÖSF · kazanç · ÖSF tarihi göster, “ÖSF güncellendi” süresi, ÖSF açıklaması, yeni ürünlerde ÖSF birimi, yeni hesapta varsayılan grup, ödeme (kart · sağlayıcı iyzico / PayTR · test / canlı · taksit · havale · cari), bayiye görünen durum adları, stok senkronizasyonu. Bayi Platformu bu ayarları `GET /ayarlar/bayi` ile okur.
- **Müşteri seçerek hedefleme:** özel satış koşulu ve insertler belirli müşterilere (ve/veya gruplara) tanımlanır. Hedef boşsa herkese açıktır.
- **Kartla ödeme:** sepette “Kredi / banka kartı” → sağlayıcının güvenli ödeme sayfası (3D Secure). Sipariş sağlayıcının onay bildirimiyle kesinleşir; kart bilgisi Azem'de tutulmaz. Prototipte test onayı ile tamamlanır.
- **Kupon:** panelin kuponları Bayi Platformu sepetinde de geçerli; “Geçerli üyelik” alanıyla yalnız bayi / yalnız bireysel kupon tanımlanır.
- **Teklif iste:** sepetteki ürünler için fiyat teklifi istenir; panelde Teklif Talepleri'ne düşer.
- **İlk giriş:** geçici şifreyle giren bayi kendi şifresini belirlemeden platformu kullanamaz.
- **Ana ekran:** Tekrar sipariş ver, Size özel kampanyalar, Popüler ürünler bölümleri eklendi (dokümandaki bütün başlıklar karşılandı).
- **Sistem tarafı:** veritabanı şeması, başlangıç verisi ve API sözleşmesi `backend/` klasöründe (`backend/README.md`).

## 9.12 Sepette fırsat ürünleri (v8)

Sepet sayfasında, ürün listesinin altında ve kupon alanından önce yatay bir fırsat rafı gösterilir. Hem bireysel sitenin sepetinde hem Bayi Platformu sepetinde vardır; ikisi ayrı ayarlanır.

| | Bireysel sepet | Bayi sepeti |
| --- | --- | --- |
| Otomatik ürünler | İndirimli ürünler (eski fiyatı olan), en yüksek indirim önce | Bayiye açık, yayındaki insert fırsatları (indirim oranına göre) + müşteriye özel fiyatlı ürünler |
| Elle seçilenler | Panelde sıralanan liste | Panelde sıralanan liste |
| Kaynak | Elle önce + otomatik · yalnız otomatik · yalnız elle | aynı |
| Çıkarılanlar | Sepetteki ürünler, (ayara göre) stokta olmayanlar | + özel satış koşulu bayiye açık olmayanlar |
| Ek | Sepet ücretsiz kargo eşiğinin altındaysa kalan tutar yazılır; açığı kapatan ilk iki ürün öne alınır | Fiyatlar bayinin kendi fiyatıdır (özel → grup → insert) |

- Raftaki ürün tek dokunuşla sepete eklenir; eklenen ürün raftan çıkar, yerine sıradaki gelir.
- Panel: **Vitrin ve Pazarlama › Sepet Fırsatları** (aç / kapat, başlık, alt metin, kaynak, en fazla ürün 4–16, stokta olmayanları gizle, kargo eşiği, elle ürün listesi ve sırası, bayiye göre önizleme, sayaçlar).
- Yazılım: ayar `ayarlar.sepet_firsat`; uçlar `GET /sepet/firsatlar`, `GET /bayi/sepet/firsatlar`, `POST /sepet/firsatlar/olay`; sayaç tablosu `sepet_firsat_olaylari`.
