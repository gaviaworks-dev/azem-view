# 6 · Panel geliştirme

Panel prototipi (`panel/dist/azem-toptan-panel.html`) 34 sayfa ve 5 rolle hazır. Yazılımda ekranlar aynı kalacak, veri API'ye bağlanacak. Tasarım Dada Haber panel çekirdeğiyle ortaktır.

## Kaynak dosyalar (`panel/src/`)

`build.sh` parçaları şu sırayla birleştirir: `p3 p4 p5 p6 p7 p9 p10 p11 p12 p8` (JS), `p1.css` (stil), `p2.html` (kabuk). Çıktı: `panel/dist/azem-toptan-panel.html`.

| Dosya | İçerik |
| --- | --- |
| `p1.css` | Bütün stiller, responsive kurallar (kart modu ≤760 px, tablet sütun gizleme `gzN`) |
| `p2.html` | Kabuk: menü, üst çubuk, çekmece, modal |
| `p3.js` | Veri katmanı: katalog (sitedeki 93 ürün), üyeler, siparişler, sabitler, roller ve yetkiler |
| `p4.js` | Yardımcılar: form alanları, çekmece, onay, sekmeler, sayfalama, sipariş toplamı |
| `p5.js` | Kabuk davranışı, menü, arama, Kontrol Paneli, Kategoriler |
| `p6.js` | Ürünler, Markalar, Stok, Medya |
| `p7.js` | Siparişler, sipariş detayı, manuel sipariş, Sevkiyat, Üyeler / Cari |
| `p8.js` | Gelen kutusu, başlatma |
| `p9.js` | Vitrin, Kampanya ve Kupon, Site Veri Eşlemesi |
| `p10.js` | Kullanıcılar, Roller, Site Ayarları, Entegrasyonlar, Yasal Metinler, Denetim, Güvenlik, Sistem Sağlığı |
| `p11.js` | Sipariş sınırı, Excel aktarımı, Puan, Hediye promosyonu, Ticari Müşteri Alanı |
| `p12.js` | Kargo Operasyonu, kargocuya aktarım, İade ve Değişim |

## Bu turda değişen modüller

| Modül | Değişiklik |
| --- | --- |
| Ürünler, Stok | Katalog sitedeki 93 ürün; "Sınır ve puan" sekmesi kategori / ürüne özel ticari kg modeli |
| Excel ile Ürün Aktarımı | Site şablonu (11 sütun) indirme ve otomatik eşleme; Min/Maks kg ve Fiyat (TL) sütunları |
| Siparişler | 6 site durumu + İptal, depo hazırlığı, yeni sipariş no; bayiye %6 fiyat; cari hesap limit kontrolü ve ekstreye borç; Azem aracı ve cari yalnız bayide |
| Sevkiyat | Aktarım bekliyor / Yolda / Sorunlu / Mağaza / Teslim edildi sekmeleri, toplu "Kargocuya aktar" |
| Kargo Operasyonu (yeni) | Teslimat listesi, bölge çıkış onayı, sorunlu gönderi (yeniden sevk, depoya iade), KRG kullanıcıları, bölge / araç / ücret tabloları |
| İade ve Değişim (yeni) | IT talepleri: onay (AZR kodu), ürün teslim alındı, tamamla (cari alacak ya da karta iade, stoğa geri al), reddet |
| Ticari Müşteri Alanı | Bayi kodu AZM-####; iskonto / vade / limit ile hesap açma; şifre talepleri; sitedeki 10 ticari alan sekmesinin aç / kapa ayarı |
| Üyeler | Bayi kodu, iskonto, cari ekstre (borç / alacak) |
| Puan Sistemi | Sitedeki hareket türleri, bekleyen puan, 1 puan = 1 TL, %100'e kadar kullanım |
| Hediye Promosyonları | Sitedeki PROMOS modeli: hediye adı, ikon, değer; uyan bütün promosyonlar birlikte |
| Site Ayarları | Kategori sınır tablosu; Azem aracı ücreti / eşiği; yeni teslimat ve ödeme yöntemleri |
| Site Veri Eşlemesi | Site v4'e göre yeniden yazıldı (47 kalem) |
| Kaldırıldı | Kurye rolü ve Teslimatlarım ekranı |
| **Insert Yönetimi (v6)** | Günlük / haftalık insert, bölüm, görsel yükleme, tarih-saat, müşteri grupları, ürün + kampanya fiyatı + sınır, otomatik kaldırma, önizleme, kopyala, istatistik (`p13.js`) |
| **Müşteri Grupları ve Özel Fiyatlar (v6)** | Grup iskontosu, kategoriye özel oran, müşteri ataması, müşteriye özel fiyat tablosu (`p13.js`) |
| **Ürün Fiyat Yönetimi (v6)** | Liste fiyatı, gruba göre ticari alış, ÖSF + tarih, brüt kazanç; toplu ÖSF artırma; fiyat geçmişi; KDV gösterim ayarı (`p13.js`) |
| Ticari Müşteri Alanı (v6) | Hesap açarken ayrı kullanıcı adı ve müşteri grubu; ⋯ › Oturumlar ve işlem kaydı, Hesabı engelle, Özel fiyatlar |
| Stok ve Envanter (v6) | Stok senkronizasyonu kartı (şimdi senkronize et, kayıt), gelince haber ver talepleri |
| Ürünler (v6) | ÖSF, ÖSF birimi, özel satış koşulu (not + gruplar) |
| Excel ile Aktarım (v6) | ÖSF ve alış (maliyet) sütunları; ÖSF değişimi fiyat geçmişine yazılır (şablon 25 sütun) |
| Siparişler (v6) | Ticari + bireysel / Ticari / Bireysel süzgeci |
| **Sepet Fırsatları (v8)** | Bireysel sepet / Bayi sepeti sekmeleri: aç / kapat, başlık, alt metin, kaynak (karma · otomatik · elle), en fazla ürün, stoksuz gizle, kargo eşiği, elle ürün listesi (ekle, sırala, çıkar), bayiye göre önizleme, sayaçlar (`p13.js`) |
| Site Ayarları (v7) | Yeni **Bayi Platformu** sekmesi: fiyat gösterimi, ÖSF, varsayılan grup, ödeme (iyzico / PayTR), durum adları, stok senkronizasyonu |
| Fiyat ve ÖSF (v7) | Tablodan ÖSF birimi (adet / paket) seçimi; “Gösterim ayarları” sekmesi Site Ayarları'na yönlendirir |
| Ürünler / Insert (v7) | Özel satış ve insertte **belirli müşteri** seçimi |
| Kampanya ve Kupon (v7) | Kuponda “Geçerli üyelik” (bireysel / bayi) |
| Sistem Raporu (v7) | **Bayi Platformu** sekmesi: bayi bazında, ürün bazında (bayi kazancı), insert performansı |
| Entegrasyonlar (v7) | Sanal POS sağlayıcısı ayara bağlı; ERP / stok “yazılım tamamlanınca bağlanacak” |

## Roller

| Rol | Kapsam |
| --- | --- |
| Yönetici | Tam yetki |
| Satış / Teklif Sorumlusu | Siparişler, teklifler, üyeler, ticari alan, iade, kampanya, hediye, Insert Yönetimi (tam), müşteri grupları ve fiyat (düzenle) |
| Depo / Operasyon | Stok, sevkiyat, Kargo Operasyonu (tam), iade; fiyat ve insert yalnız görüntüleme |
| Muhasebe / Cari | Üyeler / cari, ticari alan, siparişler, iade, müşteri grupları (düzenle), fiyat (görüntüle) |
| Bayi / Müşteri Temsilcisi | Üyeler, ticari alan, siparişler (görüntüleme), teklifler, müşteri grupları ve insert (görüntüle) |

Her değişiklik Denetim kaydına yazılır; kritik ayarlar (kargo kuralı, sınırlar, bayi hesabı, şifre sıfırlama) "kritik" olarak işaretlenir.

## Kalıcı kurallar (kodda ve testlerde)

- Filtreler tek satır, arama sağda (`filtreBirlestir`).
- Mobilde tablolar kart moduna geçer; kart yığını yok.
- Sayfa içeriğinde kabuğun genel düğme işaretleri (`data-cikis`, `data-profil`, `data-rol`) kullanılmaz; `tests/panel/t1.py` her sayfada denetler.
- İptalde stok, tam düşülen miktar kadar geri alınır.
- Sipariş numarası `AZyymmdd-####`.
- Liste fiyatı, ticari alış (özel / grup / insert) ve ÖSF ayrı alanlardır; her değişiklik `fiyatGecmis`'e yazılır.
- Excel şablonuna sütun eklenirse `t8.py`'deki sütun sayısı kontrolü de güncellenir.
