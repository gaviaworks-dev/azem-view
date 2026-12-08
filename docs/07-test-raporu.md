# 7 · Test raporu

Bütün testler son halde geçti. Testler gerçek tarayıcıda (Chrome, Playwright) tıklanarak yapıldı; dış ağ kapalıydı. Çalıştırma: `tests/README.md`.

| Test | Dosya | Kapsam | Sonuç |
| --- | --- | --- | --- |
| Site ↔ panel katalog | `tests/panel/fiyat.py` | 93 üründe fiyat, puan, barkod | 93 / 93 aynı |
| Site ↔ panel sınır | `tests/panel/lim.py` | 93 üründe ticari en az / en fazla, bireysel en fazla | 93 / 93 aynı |
| Site akışı | `tests/site/s2.py` | 34 sayfa, bireysel giriş, sepete ekleme, bayi yönlendirmesi, kargo girişi, 7 ek sayfa, 390 ve 768 px taşma, alt bilgi | 18 / 18 |
| Panel açılış | `t1.py` | 37 sayfa, masaüstü + 390 px, genel işaret çakışması | Hata yok |
| Panel bütünlük | `t4.py` | Veri kuralları, 478 çekmece, 5 rol × sayfa (170), 451 tıklama | Hata yok |
| Panel senaryoları | `t5.py` | Sipariş akışı, stok, iptal, üye, kupon, sevkiyat | 64 / 64 |
| Yeni özellikler | `t8.py` | Sınır, Excel (site şablonu dahil), kargoya aktar, kargo operasyonu, iade, puan, hediye, bayi hesabı, şifre talebi | 45 / 45 |
| Menüler | `t6.py` | 211 menü öğesi | Hata yok |
| **Bayi Platformu akışı (v6)** | `tests/site/b2.py` | Siteden yönlendirme, kullanıcı adıyla giriş, ana ekran bölümleri, insert aç / PNG indir / ürüne git, ÖSF ve kazanç, özel fiyat 1.950 → kazanç 600, raf, sepet, stoksuz üründe haber ver + alternatif, barkod / stok kodu / CSV sipariş, cari sipariş ve bakiye, tekrar sipariş, faturalar, bildirimler, oturum kapatma, zayıf şifre, engelli hesap, başka bayinin özel fiyatını görememe | 38 / 38 |
| Bayi Platformu ekranları (v6) | `tests/site/b1.py` | 22 rota, masaüstü + 390 px, taşma | Taşma yok (yalnız file:// SVG uyarıları) |
| Özel satış koşulu (v6) | `tests/site/b4.py` | Altın bayi alabilir, Büfe grubu alamaz; masaüstü + 390 px | 14 / 14 |
| **Panel v6 modülleri** | `t12.py` | Insert listesi / süzgeç / önizleme / yeni insert (pahalı fiyat reddi) / yayından kaldır, grup ve özel fiyat (diğer müşteri etkilenmez), fiyat geçmişi, ÖSF düzenleme, KDV gösterimi, oturum kapatma, engelleme, ayrı kullanıcı adı ile hesap açma, stok senkron, ürün formu ÖSF | 34 / 34 |
| **v7 · ayarlara bağlı Bayi Platformu** | `tests/site/b5.py` | KDV dahil / hariç gösterim, ÖSF ve kazancı gizleme, yalnız kart (iyzico) ile ödeme ve güvenli ödeme adımı, müşteriye özel insert (Kuzey göremez), özel satışta müşteri seçimi, “Kargoya verildi”; masaüstü + 390 px | 30 / 30 |
| **v7 · kapatılan eksikler** | `tests/site/b6.py` | Çerez bandı, bireysel kupon (süresi geçmiş, yalnız bayi, HOSGELDIN), bayi kuponu ile sipariş toplamı, teklif iste, geçici şifrede zorunlu şifre değişimi; masaüstü + 390 px | 34 / 34 |
| **v7 · panel kararları** | `t13.py` | Site Ayarları › Bayi Platformu kaydı ve kuralları, Sanal POS sağlayıcısı, ÖSF birimi, yeni ürün varsayılanı, özel satışta müşteri seçimi, müşteriye özel insert, Bayi raporu, 390 px | 18 / 18 |
| **v8 · sepette fırsatlar (site)** | `tests/site/b7.py` | Bireysel sepet: 8 ürün, sepettekiler yok, elle seçilen önce, kargo eşiği metni, raftan sepete ekleme, “yalnız elle”, kapalı · Bayi sepeti: 8 ürün, Altın bayi Black Burn'ü görür, Kuzey görmez, raftan ekleme, kapalı; masaüstü + 390 px | 28 / 28 |
| **v8 · Sepet Fırsatları (panel)** | `t14.py` | Önizleme, elle ürün ekle / sırala / çıkar, 4–16 kuralı, otomatik / elle kaynak, boş “yalnız elle” reddi, denetim kaydı, bayiye göre önizleme, ayrı aç / kapat, salt okunur rol, 390 px | 17 / 17 |
| **Veritabanı ↔ panel** | `tests/backend/t_db.py` | `ticari_alis` (PostgreSQL 16) ile panel fiyat hesabı 93 ürün × 2 bayi; özel satış; durum adı; silinemez fiyat geçmişi; bcrypt giriş | 186 / 186 aynı, diğerleri geçti |
| Yerleşim | `t7.py`, `t9.py`, `t10.py`, `t11.py`, `hiza.py`, `hiza2.py` | Kart yığını, tek satır filtre, 320–1440 px, metin sığması, modallar | Hata yok |

## Test sırasında bulunup düzeltilenler

- Panelde yeni sipariş numarası eski biçimde üretiliyordu; artık `AZyymmdd-####`.
- Kargo çıkış düğmesi kabuktaki "Çıkış" ile aynı işareti kullanıyordu (tıklayınca oturum kapanabilirdi). Düzeltildi; bütün sayfalara kalıcı kontrol eklendi.
- İptalde, stoğu yetmeyen siparişte düşülenden fazla stok geri ekleniyordu; artık tam düşülen miktar geri gelir.
- 4 üründe (Domestos WC blok 5'li ×3, Elde ıslak mendil 100'lü) sınır sitedekinden farklı hesaplanıyordu; birim gramı düzeltildi.
- Sitede olmayan 3 fiyatsız örnek ürün panelden çıkarıldı.

## v8'de bulunup düzeltilenler

- Veritabanı testi, sunucu kapalıyken boş sonucu “fark 0” sayıyordu; artık satır sayısını kontrol ediyor ve sunucu yoksa açıkça hata veriyor.
- Panelde kalem tabloları 390 px'te sayfayı yana kaydırabiliyordu; kural olarak dar ekranda tablo kendi içinde kayar (bütün kalem tabloları).

## v7'de bulunup düzeltilenler

- Kupon kodu Türkçe büyük harfe çevrilince “hosgeldin” → “HOSGELDİN” olup eşleşmiyordu; kodlar artık harf duyarsız ve noktalı İ'siz karşılaştırılıyor.
- Kupon hesabında tanımsız tarih fonksiyonu sepeti bozuyordu; düzeltildi ve testle kapsandı.
- Bayi sepetinde kupon sayfa yenilenince kayboluyordu; artık hesaba kaydediliyor.
- Site Ayarları › Bayi Platformu'ndaki durum tablosu 390 px'te sayfayı yana kaydırıyordu; düzeltildi.
- Örnek veride aynı barkod iki üründe: veritabanı tekil barkod kuralı bunu yakaladı; başlangıç verisinde ikinci kayıt “-CIFT” ekiyle yazılıyor.

## v6'da bulunup düzeltilenler

- Insert görseli file:// altında indirilemiyordu (ürün görselleri tuvali kilitliyordu); görsel olmadan yeniden çizilip indiriliyor.
- Afişte insert fiyatı, bayinin daha düşük özel fiyatının üstünde görünüyordu; artık geçerli en düşük fiyat ve "Size özel fiyatınız daha düşük" notu.
- Paneldeki insert ve fiyat tablolarında orta genişlikte önemli sütun gizleniyordu / tablo yana kayıyordu; sütunlar birleştirildi.
- "Yayından kaldır" aynı dakika içinde insert'i "Yayında" bırakıyordu; bitiş bir dakika geriye alındı.
- Katalog yeniden üretilince 4 üründeki gramaj düzeltmesi kayboluyordu; üretici betiğe kalıcı düzeltme tablosu eklendi.

## Doğrulanamayanlar

- Gerçek Kargo API, PayTR ve e-posta / SMS gönderimi prototipte taklittir.
- Sitede ödeme adımı sonuna kadar tıklanmadı; girişler ve sepete ekleme doğrulandı.
- Site ile panel ayrı prototipler; panelde yapılan insert / fiyat değişikliği Bayi Platformu'na yansımaz. Aradaki bağ yazılımda API ile kurulacak.
- WhatsApp paylaşım düğmesi (telefonda paylaşım menüsü, masaüstünde wa.me bağlantısı) tıklanarak test edilmedi; telefonda denenmedi.
- Stok senkronizasyonu kurulmadı (karar: yazılım bittikten sonra firmanın programına bağlanacak).
- Kartla ödeme prototipte test onayıyla tamamlanır; iyzico / PayTR'ye gerçek istek yapılmadı.
- `openapi.yaml` sözdizimi ve iç bağlantıları kontrol edildi; uçlar henüz kodlanmadı (yazılım ekibinin işi).
