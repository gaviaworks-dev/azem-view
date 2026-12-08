# 1 · Genel bakış ve sayfa ↔ modül haritası

## Sonuç

Site v4'ün 34 sayfası ile yönetim paneli birebir eşlendi: sitedeki her veri ve iş kuralının panelde yönetildiği bir karşılığı var. Site v5'te yalnız alt bilgi değişti (© 2027 ve sağ altta "</> Gavia Works").

- **Katalog:** paneldeki ürünler sitenin `data.js` dosyasından üretildi. 93 ürünün 93'ünde fiyat, puan, barkod ve sipariş sınırı iki tarafta aynı (tarayıcıda otomatik karşılaştırıldı).
- **Panelde yeni:** Kargo Operasyonu, İade ve Değişim, bayi kodu (AZM-####) ile hesap açma, bayi şifre talepleri, sitedeki 11 sütunlu Excel şablonu.
- **Panelde değişen:** sipariş durumları sitedeki 6 adıma, sipariş numarası `AZyymmdd-####` biçimine, sınır modeli kategori bazlı gram sınırına, hediye promosyonu sitedeki PROMOS modeline, kargo ücreti 149,90 TL'ye geçti; Azem aracı kuralı eklendi.
- **Panelden kalkan:** Kurye rolü ve Teslimatlarım ekranı (bu işi sitedeki kargo kullanıcısı yapıyor).

## v8 (7 Aralık 2026): sepette fırsat ürünleri

Bireysel sitenin sepetinde ve Bayi Platformu sepetinde ödeme öncesi fırsat ürünleri rafı. Panelde yeni **Sepet Fırsatları** modülü. Ayrıntı: `09-bayi-platformu.md` › 9.12.

## v7 (7 Aralık 2026): kararlar işlendi, sistem tarafı eklendi

Yasin Bey'in kararları panel ayarlarına bağlandı (KDV gösterimi, ÖSF birimi, gruplar, müşteri seçerek özel satış ve kampanya, iyzico / PayTR, “Kargoya verildi”). Sitede ve Bayi Platformu'nda kalan eksikler kapatıldı (kupon, teklif iste, ilk girişte şifre, çerez bandı, ana ekran bölümleri). Yazılım ekibi için `backend/` klasöründe PostgreSQL şeması, başlangıç verisi ve OpenAPI sözleşmesi var. Kararlar: `08-acik-kararlar.md`.

## v6 (7 Aralık 2026): Bayi Platformu

Ticari bölüm bireysel siteden ayrıldı ve **Bayi Platformu** oldu (`site/bayi-giris.html`, `site/bayi.html`). Yalnız Azem'in açtığı hesaplar girer. Ana ekran, dijital raflar, insert merkezi, ÖSF ve kazanç, hızlı / Excel sipariş, tekrar sipariş, stok ve fiyat bildirimleri, sipariş takibi, dijital faturalar, oturum yönetimi bu platformdadır. Telefonda alt sekmeli uygulama düzeninde açılır ve ana ekrana eklenebilir (PWA).

Panelde yeni: **Insert Yönetimi**, **Müşteri Grupları ve Özel Fiyatlar**, **Ürün Fiyat Yönetimi** (liste, ticari alış, ÖSF, fiyat geçmişi), Ticari Müşteri Alanı'nda ayrı kullanıcı adı + engelleme + oturumlar ve işlem kaydı, Stok sayfasında senkronizasyon ve stok bildirim talepleri, ürün formunda ÖSF ve özel satış koşulu, Excel'de ÖSF ve alış sütunları, Siparişler'de Ticari / Bireysel süzgeci.

Ayrıntılar: `09-bayi-platformu.md`.

## Sayfa ↔ modül haritası

| Site sayfası | Kimin için | Paneldeki karşılığı |
| --- | --- | --- |
| index, urunler, arama, urun-detay | Herkes | Ürünler, Kategoriler, Markalar, Vitrin |
| puanli-urunler, puan-gecmisim | Üye | Puan Sistemi (puanlı ürünler, hareketler, bekleyen puan) |
| kampanyalar | Herkes | Hediye Promosyonları |
| sepet, odeme, siparis-basarili | Üye | Siparişler; Site Ayarları › Sipariş Sınırları, Satış ve Kargo, Teslimat ve Ödeme |
| giris, sifremi-unuttum | Bireysel + bayi | Üyeler; Ticari Müşteri Alanı › Bayi hesapları, Şifre talepleri, Kurallar |
| hesabim, adres-fatura-defteri, favoriler-listelerim | Bireysel | Üyeler › Profil, Adresler, Fatura, Favoriler |
| bayi-giris, bayi (Bayi Platformu) | Bayi (kullanıcı adı veya AZM-####) | Ticari Müşteri Alanı, Müşteri Grupları, Fiyat ve ÖSF, Insert Yönetimi, Siparişler, Stok (ayrıntı `09-bayi-platformu.md`) |
| ticari-panel, hizli-siparis | Eski bayi alanı | Bayi Platformu'na yönlenir |
| siparis-detay, kargo-takip | Üye | Siparişler › Detay (zaman çizelgesi, takip no) |
| iade-talep | Üye | İade ve Değişim |
| kargo-operasyon, kargo-teslimat-detay | Kargo kullanıcısı (KRG-##) | Kargo Operasyonu › Teslimat listesi, Durum |
| kargo-sevkiyat-merkezi | Kargo kullanıcısı | Kargo Operasyonu › Sevkiyat ve rota |
| kargo-iade-sorunlu | Kargo kullanıcısı | Kargo Operasyonu › Sorunlu ve iade |
| kargo-bolge-ucretleri | Herkes | Kargo Operasyonu › Bölge, araç ve ücretler |
| excel-ice-aktar | Azem personeli | Excel ile Ürün Aktarımı (site şablonu otomatik eşleşir) |
| hakkimizda, iletisim, sss, odeme-guvenligi | Herkes | Sayfalar; İletişim formu ve Bayilik talebi → Gelen Kutusu |
| yasal-metinler | Herkes | Yasal Metinler |
| 404, 500, bakim | Herkes | Site Ayarları › Bakım Modu |

Panelde ek olan modüller (Stok, Kullanıcılar, Roller, Denetim, Güvenlik, Sistem Sağlığı, Entegrasyonlar) iç işleyiştir; sitede karşılık beklenmez.

Panelin **Site Veri Eşlemesi** ekranı aynı eşlemeyi alan alan gösterir: 47 kalem — 38 eşleşti, 4 panel ek alanı, 5 sitede eksik (bkz. `08-acik-kararlar.md`).
