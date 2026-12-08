# 8 · Kararlar ve kalan açık konular

## Alınan kararlar (7 Aralık 2026)

| Konu | Karar | Sistemde nerede |
| --- | --- | --- |
| Alış fiyatı KDV gösterimi | Firma sahibi panelden seçer (KDV hariç / dahil) | Panel › Site Ayarları › Bayi Platformu › Fiyat gösterimi · Bayi Platformu bütün ekranlarda bu ayara uyar |
| ÖSF listesi ve birimi | Değişken; panelden yönetilir | Ürün formu (ÖSF + birim), Fiyat ve ÖSF ekranı (tablodan birim seçimi, toplu artırma), Excel'de ÖSF sütunu, yeni ürünlerde varsayılan birim ayarı |
| Müşteri grupları ve iskonto | Panelden revize edilir | Müşteri Grupları ve Özel Fiyatlar (grup, kategoriye özel oran, müşteri ataması, müşteriye özel fiyat) |
| Özel satış (sigara, tekel vb.) | Müşteri seçerek tanımlanır (gerekirse grup da) | Ürün formu › Özel satış koşulu › Satılabilecek müşteriler / gruplar · Bayi Platformu izin dışındaki müşteriye sattırmaz |
| Müşteriye özel kampanya | Insert müşteri seçerek de hedeflenir | Insert Yönetimi › Belirli müşteriler · Bayi ana ekranında “Size özel kampanyalar” |
| Stok bağlantısı | Firmanın mevcut programı; yazılım bittikten sonra bağlanacak | Stok ve Envanter kartı “Yazılım tamamlanınca bağlanacak”; o zamana kadar Excel ile yükleme · Site Ayarları › Bayi Platformu › Stok senkronizasyonu |
| Sipariş durumu ifadesi | “Kargoya verildi” | Bayi Platformu: Hazırlanıyor → Kargoya verildi → Kargo teslim aldı → Yolda → Teslim edildi |
| Online ödeme | iyzico ya da PayTR | Site Ayarları › Bayi Platformu › Ödeme (sağlayıcı, test / canlı, taksit) · Bayi sepetinde “Kredi / banka kartı” · API `/odeme/{saglayici}/*` |
| Mobil uygulama | İleride yapılacak | Bayi Platformu şimdilik PWA; API uygulamaya hazır (`backend/openapi.yaml`) |
| Barkodlar | Örnek; gerçekleri firmanın programından gelecek | Veritabanı barkodu tekil tutar; örnek veride çift olan barkod seed'de “-CIFT” ekiyle yazılır |

## Bu turda kapatılan eksikler

- Bireysel sitede kupon alanı artık çalışıyor (panelin kupon listesi; süre, en az tutar, kapsam, kişi başı kullanım, üyelik türü).
- Bayi Platformu sepetinde kupon ve “Fiyat teklifi iste”; teklifler Siparişlerim › Teklif taleplerim'de.
- Geçici şifreyle ilk girişte şifre değişimi zorunlu (kapatılamayan ekran).
- Çerez bandı (Reddet / Kabul Et) bireysel sitede ve Bayi Platformu'nda; masaüstünde sol altta kart, mobilde altta tam genişlik (Bayi Platformu'nda alt sekme çubuğunun üstünde).
- Bayi ana ekranına “Tekrar sipariş ver”, “Size özel kampanyalar” ve “Popüler ürünler” eklendi.
- Sistem Raporu'na “Bayi Platformu” sekmesi (bayi, ürün, insert performansı).

## Kalan açık konular

- [ ] **Puan geçerlilik süresi:** sitede “Süresi doldu” hareketi var; kaç ay geçerli olacak?
- [ ] **Ana sayfa bannerları:** sabit görseller mi kalacak, panelin Vitrin modülünden mi yönetilecek? (Panel hazır.)
- [ ] **Ödeme sağlayıcısı:** iyzico mu PayTR mı ile sözleşme yapılacak? (İkisi de hazır; anahtarlar sözleşmeden sonra girilir.)
- [ ] **Stok bağlantı yöntemi:** firmanın programı belli olunca bağlantı yolu (servis, veritabanı köprüsü ya da zamanlanmış Excel).
