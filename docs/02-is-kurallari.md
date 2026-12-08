# 2 · Tek kaynak iş kuralları

Bu değerler sitedeki `app.js` sabitlerinden alındı ve panelde ayar olarak yönetiliyor. Backend'de tek yerde (ayarlar) durmalı; site ve panel aynı yerden okumalı. Başlangıç değerleri: `data/ayarlar.json`, `data/kargo.json`, `data/promosyonlar.json`.

| Kural | Değer | Sitede | Panelde |
| --- | --- | --- | --- |
| Ücretsiz kargo eşiği | 10.000 TL | `FREE_SHIP` | Site Ayarları › Satış ve Kargo |
| Standart kargo ücreti | 149,90 TL | `SHIP` | Site Ayarları › Satış ve Kargo |
| Azem aracıyla teslim | 249,90 TL; 5.000 TL üzeri ücretsiz; yalnız bayi | `DELIV.arac` | Satış ve Kargo; Ticari Alan › Kurallar |
| Mağazadan teslim | Ücretsiz, ertesi iş günü; kapıda ödeme kapalı | `DELIV.magaza` | Teslimat ve Ödeme |
| Bölge ücretleri | Avrupa 149,90 · Anadolu 149,90 · Marmara 179,90 · Diğer iller 199,90 TL | `ZONES` | Kargo Operasyonu › Bölge ve ücretler |
| Ağırlık ek ücreti | 0–10 kg 0 · 10–30 kg 40 · 30–60 kg 90 · 60+ kg 160 TL | `WBANDS` | Kargo Operasyonu › Bölge ve ücretler |
| Bayi fiyatı | Liste × 0,94 (%6 iskonto); bayiye özel oran üye kartından | `DEALER_RATE` | Ticari Alan › Kurallar; Üye › Cari / ticari |
| Cari hesapla ödeme | Yalnız bayi; kalan limit = limit − borç; sipariş tutarı cari ekstreye borç yazılır | Ödeme adımı | Sipariş oluşturmada limit kontrolü |
| Puan | 1 puan = 1 TL; sepette ürün toplamının %100'üne kadar; teslimde kazanılır; iptal/iadede geri alınır | `PT_TL` | Puan Sistemi › Kurallar |
| Hediye promosyonu | Tarih aralığı + ürün toplamı eşiği + Bireysel/Ticari; uyan hepsi verilir; müşteri reddedebilir | `PROMOS` | Hediye Promosyonları |
| Şifre kuralı | En az 8 karakter, harf ve rakam | Kayıt, şifre değiştirme | Ticari Alan › Kurallar |
| İade süresi | 14 gün | iade-talep | İade ve Değişim |

## Sipariş sınırı (gram üzerinden)

Sınır kategori bazında gramla tutulur ve satış birimine çevrilir:

- en az adet = yukarı yuvarla(en az gram ÷ birim gramı), en az 1
- en fazla adet = aşağı yuvarla(en fazla gram ÷ birim gramı), en az "en az adet"
- Bireyselde en az yoktur.
- Ürüne özel ticari sınır (Excel'deki Min/Maks Sipariş kg) kategori sınırının yerine geçer; bireysel üst sınır kategori sınırını aşamaz.
- Gramajı olmayan ürüne sınır uygulanmaz.
- Aynı ürünün farklı birimleri (Adet + Koli) toplam gramda birlikte sayılır.

| Kategori | Bireysel en fazla | Ticari en az | Ticari en fazla |
| --- | --- | --- | --- |
| İçecekler | 60 kg | 24 kg | 600 kg |
| Atıştırmalık | 15 kg | 3 kg | 200 kg |
| Temel Gıda | 50 kg | 20 kg | 1.000 kg |
| Deterjan, Temizlik | 30 kg | 10 kg | 300 kg |
| Kağıt, Islak Mendil | 25 kg | 8 kg | 250 kg |
| Kişisel Bakım | 12 kg | 3 kg | 120 kg |
| Ev, Yaşam | 10 kg | 2 kg | 100 kg |

Birim gramı = satılan birimin ağırlığı. "Adet" olarak satılan çoklu paketlerde (Domestos WC blok 5'li, Elde ıslak mendil 100'lü) paketin tamamı alınır.

Referans uygulama: site `app.js` › `lim()`; panel `panel/src/p11.js` › `sinirHesap()`, `sinirKontrol()`.

## Sipariş durumları

1. **Aktarım bekliyor** — depo içinde Bekliyor → Hazırlanıyor → Hazır (sitede görünmez). Panelde "Kargocuya aktar".
2. **Kargocuya aktarıldı** — stok burada düşer. Anlaşmalı kargoda takip no (AZK…) kargo API'sinden gelir; API hatalıysa aktarım kuyruğa alınır. Bayi siparişi bölgenin Azem aracına verilir.
3. **Teslim alındı** — kargo kullanıcısı işaretler.
4. **Dağıtımda** — bölge çıkış onayıyla toplu geçer.
5. **Teslim edildi** — teslim alan zorunlu; puan bu anda bakiyeye geçer.
6. **Sorunlu / İade** — sorun nedeni zorunlu (Adreste bulunamadı, Alıcı teslim almadı, Hasarlı / ezik koli, Eksik ürün, Adres hatalı, İade talebi); yeniden sevk (→ Dağıtımda) ya da depoya iade.

Panelde ayrıca **İptal** var; iptalde stok tam düşülen miktar kadar geri alınır. Mağazadan teslim siparişinde 2–4. adımlar seçilemez. Geri adım engellidir; yalnız Sorunlu / İade'den yeniden sevk yapılır.

Sipariş numarası: `AZyymmdd-####` (örnek AZ261127-5512).

## Bölgeler

İstanbul ilçesi → bölge (`data/kargo.json` › `bolgeler`): Avrupa 1 (Şişli, Beşiktaş, Beyoğlu, Kağıthane, Sarıyer), Avrupa 2 (Bağcılar, Esenler, Güngören, Bahçelievler, Fatih; eşleşmeyen İstanbul ilçesi de buraya), Anadolu (Kadıköy, Üsküdar, Ataşehir, Ümraniye). İstanbul dışı: Diğer (anlaşmalı kargo). Araçlar: 34 AZM 101 / 102 / 103.

## İade akışı

Talep alındı → Onaylandı (anlaşmalı kargoda AZR… iade kodu üretilir) → Ürün teslim alındı → İade tamamlandı (bayide cari alacak ya da karta iade; sağlamsa stoğa geri). Her adımdan Reddedildi'ye geçilebilir (neden zorunlu).
