# 3 · Veri sözleşmesi

Alan adları panel prototipindeki adlardır; backend'de aynı anlamla kullanılmalı. Tutarlar TL (KDV dahil), ağırlıklar gram. Örnek kayıtların tamamı `data/` klasöründe.

| Varlık | Temel alanlar | Not | Örnek |
| --- | --- | --- | --- |
| Ürün | `id` (site slug), `kod` (barkod), `ad`, `marka`, `kat` [kategori, alt], `varsayilan` (Adet/Paket/Koli), `secenekler` [{tip, fiyat, adet, aktif}], `eski`, `kdv`, `gramaj`, `gramajTahmini`, `puan`, `stok`, `sinir` {mod: kategori/ozel/yok, tMin, tMax} | Barkod benzersiz olmalı (bkz. açık kararlar) | `urunler.json` |
| Kategori | `id`, `ad`, alt kategoriler; sınır {bMax, tMin, tMax} ayarlarda | 7 üst kategori | `kategoriler.json`, `ayarlar.json › siparisSinir` |
| Üye (bireysel) | `id`, `tip`, `ad`, `soyad`, `email`, `telefon`, `adresler[]`, `fatura` {adSoyad, tckn, adresId}, `favoriler`, `giris` | Giriş e-posta + şifre | `ornek_uyeler.json` |
| Bayi (ticari üye) | `kod` (AZM-####), `firma`, `vergiNo`, `vergiDairesi`, `fatura` {unvan, vd, vkn, yetkili, adresId}, `iskonto` %, `limit`, `vade` (gün), `bakiye`, `hareket` [{t, a, b (borç), c (alacak)}] | Panelde bakiye eksi = bayinin borcu; sitede borç artı gösterilir | `ornek_uyeler.json` |
| Sipariş | `no`, `tarih`, `cariId`, `kalemler` [{urunId, birim, birimAdet, adet, fiyat, kdv}], `durum`, `hazirlik`, `teslimat`, `odeme`, `adres`, `fatura`, `kargo` {firma, arac, takip, paket, sorun, teslimAlan, depo, aktarim}, `puanKullan`, `puanKazan`, `hediye` {promoId (virgüllü liste), ad}, `gecmis[]` | Toplam = ara − kupon − puan + kargo | `ornek_siparisler.json` |
| Puan hareketi | `cariId`, `tur` (Kazanım, Kullanım, Kampanya, Süresi doldu, Manuel, İade, Açılış), `puan` (±), `sipNo`, `not` | Bakiye = hareketlerin toplamı; bekleyen = teslim edilmemiş siparişlerin `puanKazan` toplamı | `ornek_puan_hareketleri.json` |
| Hediye promosyonu | `id`, `ad`, `aciklama`, `bas`, `bit`, `esik`, `hedef` (Tümü/Bireysel/Ticari), `hediyeAd`, `ikon`, `deger`, `urunId` (isteğe bağlı stok ürünü), `stokLimit`, `aktif` | Sitedeki PROMOS ile birebir | `promosyonlar.json` |
| İade talebi | `id` (IT-####), `cariId`, `sipNo`, `tip` (İade (para iadesi) / Değişim), `neden`, `yontem`, `st` (0–4), `kod` (AZR…), `tutar`, `gecmis[]` | st: 0 Talep alındı, 1 Onaylandı, 2 Ürün teslim alındı, 3 İade tamamlandı, 4 Reddedildi | `ornek_iadeler.json` |
| Kargo ayarı | `bolgeler` (ilçe → bölge), `araclar` (bölge → plaka), `sorunlar`, `kullanicilar` (KRG-##), `sevkler` (çıkış kayıtları), `bolgeUcret`, `agirlik` | Sitedeki REGION, VEHICLE, PROBLEMS, ZONES, WBANDS | `kargo.json` |
| Bayi şifre talebi | `kod`, `tel`, `t`, `durum` (Bekliyor / Şifre gönderildi / Reddedildi) | Telefon kayıtla eşleşirse geçici şifre | — |
| Ürün (v6 ek alanlar) | `sku` (stok kodu), `stok`, `osf` (ÖSF, KDV dahil), `osfU` (adet / paket), `osfT` (ÖSF güncelleme tarihi), `yeni` (depoya giriş tarihi), `alis` (maliyet, yalnız panel), `ozelSatis` {aktif, not, gruplar[]} | ÖSF tavsiyedir | `urunler.json` |
| Müşteri grubu | `id`, `ad`, `isk` %, `kat` {anaKategoriId: %}, `aciklama` | Ticari alış = liste × (1 − iskonto) | `musteri_gruplari.json` |
| Bayi (v6 ek alanlar) | `grup`, `ozelFiyat` {urunId: fiyat}, `giris.kullanici` (bayi kodundan ayrı), `engelli`, `oturumlar[]` {cihaz, konum, t}, `islemKaydi[]` {t, a} | Özel fiyat yalnız o müşteriye | `ornek_uyeler.json` |
| Insert | `id`, `tur`, `bolum`, `baslik`, `alt`, `renk`, `gorsel`, `gruplar[]`, `urunler[]` {urunId, fiyat, limit}, `bas`, `bit`, `otomatikKaldir`, `taslak`, `whatsapp` | Ayrıntı: 09-bayi-platformu.md | `insertler.json` |
| Fiyat geçmişi | `t`, `urunId`, `tur` (Liste / ÖSF / Özel fiyat / Grup), `cariId`, `eski`, `yeni`, `kim`, `not` | Silinemez | `ornek_fiyat_gecmisi.json` |
| Dijital raf | `id`, `name`, `cats[]`, `subs[]`, `notSubs[]` | Fiziksel mağaza düzeni | `raflar.json` |
| Sepet fırsatı ayarı | `bireysel` / `bayi`: `aktif`, `baslik`, `alt`, `kaynak` (karma / otomatik / elle), `urunler[]` (sıralı), `adet` (4–16), `stoksuzGizle`, `kargoEsik` (yalnız bireysel) | Sepettekiler her zaman çıkarılır | `ayarlar.json` › `sepetFirsat` |
| Stok talebi | `cariId`, `urunId`, `t`, `durum` (Bekliyor / Bildirildi) | Gelince haber ver | — |
| Sabitler | sipariş durumları, teslimat ve ödeme yöntemleri, iade durumları ve nedenleri | — | `sabitler.json` |

## Excel ürün şablonu (sitedeki 11 sütun)

`Ürün Kodu · Ürün Adı · Kategori · Marka · Birim Gramaj (g/ml) · Koli İçi Adet · Min Sipariş (kg) · Maks Sipariş (kg) · Fiyat (TL) · Puan · Stok`

- Ürün Kodu = barkod (eşleşme anahtarı).
- Fiyat (TL) ürünün varsayılan çeşidinin fiyatına yazılır.
- Min/Maks Sipariş (kg) ürüne özel ticari sınıra yazılır.
- Ondalık ayraç virgül; fiyatlar KDV dahil.
- Panelin tam şablonu (23 sütun) Adet / Paket / Koli fiyatlarını ve içerik adetlerini ayrı ayrı da alır.
