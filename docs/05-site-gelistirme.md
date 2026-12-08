# 5 · Site (arayüz) geliştirme

Site v5 prototipi (`site/`) ekranların son halidir. Yazılımda değişecek olan, verinin `localStorage` ve sabitlerden API'ye taşınmasıdır; ekranlar, metinler ve akışlar aynı kalır.

## Dosyalar

| Dosya | İçerik |
| --- | --- |
| `*.html` (34 adet) | Her sayfa için giriş dosyası; içerik `app.js` tarafından çizilir |
| `app.js` | Uygulama: yardımcılar, kurallar (`LIMITS`, `DEALER_RATE`, `PROMOS`…), durum, sepet hesabı, sayfalar, Excel okuyucu, olaylar |
| `data.js` | `AZ_CATS` (7 kategori), `AZ_PRODUCTS` (93 ürün), ürün sayfası metinleri |
| `kurumsal.js`, `legal.js`, `iller.js` | Kurumsal sayfalar, yasal metinler, il/ilçe listesi |
| `app.css`, `fonts/`, `fa/`, `img/` | Stil, yazı tipleri, ikonlar, görseller |

## Yapılacaklar

1. **Sabitleri API'den okuyun:** `LIMITS`, `DEALER_RATE`, `PT_TL`, `FREE_SHIP`, `SHIP`, `DELIV`, `PROMOS`, `ZONES`, `WBANDS`, `REGION`, `VEHICLE`, `PROBLEMS`, `RET_REASONS` panelde yönetiliyor (`GET /ayarlar/site`).
2. **Katalog:** `data.js` yerine ürün ve kategori API'si. Excel içe aktarım ekranı (`excel-ice-aktar`) personel ekranıdır; yayında panele taşınmalı ya da yetkiyle korunmalı.
3. **Oturumlar:** bireysel (e-posta + şifre), bayi (AZM-#### + şifre), kargo kullanıcısı (KRG-## + şifre) üç ayrı rol. Prototipteki demo şifreler yalnız test içindir.
4. **Sipariş:** sınır, kargo, bayi fiyatı, puan ve hediye hesabı sunucuda tekrar yapılmalı; sitedeki hesap yalnız gösterim içindir.
5. **Kargo kullanıcısı ekranları:** fiyat ve üye bilgisi göstermemeli; yalnız adres, paket, ağırlık, kapıda tahsilat tutarı.
6. **Sitede eksik olanlar** (panelde hazır, sitede ekranı yok — karar için `08-acik-kararlar.md`):
    - Bayinin ilk girişte geçici şifreyi değiştirmesi
    - Çerez onay bandı (Çerez Politikası sayfası var, bant yok)
    - Ana sayfa bannerları ve vitrin rafları sabit kodlu; panelin Vitrin modülünden okunmalı
    - Kupon alanı ve teklif iste akışı
7. **v6 · Bayi Platformu:** `bayi-giris.html` + `bayi.html` (`bayi.js`, `bayi.css`, `bayi.webmanifest`). Ortak veri ve fonksiyonlar `app.js` içindeki `window.AZ` üzerinden alınır; `body data-shell="bayi"` olan sayfada bireysel sitenin kabuğu ve olayları çalışmaz. Yazılımda ayrı bir uygulama (ayrı alt alan, ör. `bayi.azemtoptan.com`) olarak kurulması önerilir; ekranlar, fiyat kuralları ve modeller `09-bayi-platformu.md`'de.
8. **v5'te yapılan:** 34 sayfanın alt bilgisinde © 2027 ve sağ altta "</> Gavia Works" imzası.

## Kurallar

- Bireysel sitede fiyatlar KDV dahil gösterilir. Bayi Platformu'nda alış fiyatı KDV hariç büyük, KDV dahil küçük (panelden değiştirilebilir); ÖSF KDV dahildir.
- Sipariş sınırı uyarısı sepette, hızlı siparişte ve ürün sayfasında aynı hesapla çalışır (`02-is-kurallari.md`).
- Hediye: uyan bütün promosyonlar sepete eklenir; müşteri "istemiyorum" diyebilir; eşiğe yaklaşınca "… TL daha ekleyin" gösterilir.
- Sitenin imzası (sağ altta "</> Gavia Works") her sayfada kalmalı.
