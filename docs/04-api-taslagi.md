# 4 · API uçları

> **Tam sözleşme:** `backend/openapi.yaml` (OpenAPI 3.1, 76 yol / 90 uç). Bu sayfa özet listedir; çelişkide `openapi.yaml` geçerlidir.

Aynı servisleri site ve panel kullanır; yetki rol ile ayrılır (bireysel, bayi, kargo kullanıcısı, panel rolleri). Bu bir başlangıç listesidir; adlandırma full-stack ekibin kararıdır. Hesaplar (sınır, kargo, bayi fiyatı, puan, hediye) her zaman sunucuda yapılır; istemcideki hesap yalnız gösterim içindir.

| Uç | Kullanan | Not |
| --- | --- | --- |
| `GET /ayarlar/site` | Site | Kargo, bayi, puan, sınır, teslimat/ödeme kuralları, bölge ücretleri tek pakette |
| `GET /urunler`, `GET /urunler/{id}`, `GET /kategoriler` | Site, panel | Bayi oturumunda fiyat bayi fiyatı olarak döner |
| `POST /urunler/excel/onizle`, `POST /urunler/excel/uygula` | Panel | Önizleme: yeni / güncellenecek / hatalı satırlar |
| `POST /sepet/dogrula` | Site | Sınır, kargo, puan, hediye; uyarı metinleri döner |
| `POST /siparisler` | Site, panel | Cari ödemede limit kontrolü ve ekstre kaydı; numara sunucuda üretilir |
| `GET /siparisler/{no}` | Site, panel, kargo | Kargo kullanıcısına fiyat ve üye bilgisi dönmez |
| `PATCH /siparisler/{no}/durum` | Panel, kargo kullanıcısı | Adım sırası, teslim alan ve sorun nedeni kuralları sunucuda |
| `POST /siparisler/kargoya-aktar` | Panel | Kargo API'ye gönderim; hata halinde kuyruk ve sonra yeniden deneme |
| `POST /kargo/cikis` | Kargo kullanıcısı, panel | Bölge çıkış onayı → Dağıtımda |
| `POST /iadeler`, `PATCH /iadeler/{id}` | Site, panel | IT-#### ve AZR kodu sunucuda üretilir |
| `GET /uyeler/{id}/puan` | Site, panel | Bakiye + bekleyen + hareketler |
| `GET /bayi/cari` | Site (bayi), panel | Limit, vade, bakiye, ekstre |
| `POST /auth/bireysel`, `POST /auth/bayi`, `POST /auth/kargo` | Site | Üç ayrı giriş; bayide ilk giriş şifre değişimi |
| `POST /bayi/sifre-talebi` | Site | Panelde Şifre talepleri sekmesine düşer |
| `POST /iletisim` | Site | İletişim formu ve Bayilik talebi → Gelen Kutusu |
| `GET /promosyonlar`, `PUT /promosyonlar/{id}` | Site, panel | Sitedeki PROMOS listesi |
| `GET/PUT /kargo/ayarlar` | Panel | Bölge, araç, sorun nedenleri, ücretler |

## Bayi Platformu (v6) uçları

Hepsi bayi oturumu ister; fiyat alanları yalnız oturumdaki müşteri için hesaplanır. Panel uçları rol yetkisiyle korunur.

| Uç | Kullanan | Not |
| --- | --- | --- |
| `POST /auth/bayi` | Bayi Platformu | Kullanıcı adı veya bayi kodu + şifre; engelli / onay bekleyen reddedilir; oturum kaydı açar |
| `GET /bayi/oturumlar`, `DELETE /bayi/oturumlar/{id}` | Bayi, panel | Bayi kendi oturumlarını kapatır; panel `DELETE /cariler/{id}/oturumlar` ile hepsini |
| `GET /bayi/katalog?raf=&q=` | Bayi | Her üründe `alis` {haric, dahil, kaynak: ozel / grup / insert}, `osf`, `osfT`, `kazanc` {tutar, oran}, `stokDurumu`, `ozelSatis` |
| `GET /bayi/ana` | Bayi | Özet blok + raylar tek pakette (fırsatlar, yeni, ÖSF güncellenen, öneriler, favoriler, son siparişler) |
| `GET /bayi/insertler?tur=` , `GET /bayi/insertler/{id}/gorsel` | Bayi | Yalnız müşterinin grubuna açık ve yayındaki insertler; PNG paylaşım görseli |
| `POST /bayi/siparisler/excel` | Bayi | Barkod / stok kodu + miktar dosyası → önizleme satırları |
| `POST /bayi/stok-bildirimi`, `DELETE /bayi/stok-bildirimi/{urunId}` | Bayi | Gelince haber ver |
| `GET /bayi/bildirimler`, `PATCH /bayi/bildirimler/{id}` | Bayi | Fiyat, kampanya, stok, sipariş bildirimleri |
| `GET /bayi/kazanc?ay=` | Bayi | Ay içindeki alımların ÖSF ile tahmini brüt kazancı |
| `GET/POST/PUT /panel/insertler` | Panel | Insert Yönetimi; durum sunucuda hesaplanır, bitişte otomatik yayından kalkar |
| `GET/POST/PUT /panel/musteri-gruplari`, `PUT /cariler/{id}/grup` | Panel | Grup iskontosu ve kategoriye özel oranlar |
| `GET/PUT /cariler/{id}/ozel-fiyatlar` | Panel | Müşteriye özel fiyatlar; değişiklik fiyat geçmişine yazılır |
| `PUT /urunler/{id}/fiyat`, `PUT /urunler/{id}/osf` | Panel | Liste fiyatı ve ÖSF ayrı uçlar; her değişiklik fiyat geçmişine yazılır |
| `GET /panel/fiyat-gecmisi?urunId=&cariId=` | Panel | Silinemez kayıt: kim, ne zaman, eski, yeni, tür |
| `GET /panel/stok-talepleri`, `POST /panel/stok-senkron` | Panel | Stok bildirim talepleri; mevcut ticari programdan senkron (zamanlanmış + elle) |
| `PATCH /cariler/{id}/engel` | Panel | Engelle / engeli kaldır; oturumları düşürür |
