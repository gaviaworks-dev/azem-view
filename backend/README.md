# Sistem tarafı (backend) başlangıç seti

Bu klasör, prototipte tıklanarak doğrulanan iş kurallarını yazılım ekibinin doğrudan kullanacağı biçimde verir.

| Dosya | Ne |
| --- | --- |
| `schema.sql` | PostgreSQL 15+ veritabanı şeması: 48 tablo, ticari alış fiyatı fonksiyonu, özel satış kontrolü, bayi durum adları, silinemez fiyat geçmişi ve denetim kaydı |
| `seed.sql` | `data/*.json` dosyalarından üretilmiş başlangıç verisi (93 ürün, kategoriler, raflar, 3 müşteri grubu, örnek bayiler, insertler, özel fiyatlar, fiyat geçmişi) |
| `seed_olustur.py` | `seed.sql`'i yeniden üretir (`python3 backend/seed_olustur.py`) |
| `openapi.yaml` | API sözleşmesi (OpenAPI 3.1): 76 yol, 90 uç · site, Bayi Platformu, ödeme (iyzico / PayTR), kargo kullanıcısı, panel |

## Kurulum

```
createdb azem
psql -d azem -f backend/schema.sql
psql -d azem -f backend/seed.sql
```

Demo bayi girişleri (bcrypt): `yildizgida / azem2026`, `kuzeymarket / bayi2210`. Canlıda silinir.

## Tek kaynak kurallar

- **Ticari alış fiyatı:** `ticari_alis(cari, urun)` → müşteriye özel → grup iskontosu (kategoriye özel oran) → yayındaki, müşteriye açık insert daha düşükse o. Uygulama katmanı bu fonksiyonu çağırır ya da aynı kuralı uygular; prototipteki panel hesabıyla 93 ürün × 2 bayi = 186 karşılaştırmada fark 0 (`tests/backend/t_db.py`).
- **ÖSF ve kazanç:** `v_osf` görünümü + formül yorumu. ÖSF tavsiyedir; ekranda zorunlu fiyat gibi sunulmaz.
- **Özel satış:** `ozel_satis_uygun(cari, urun)`; hedef grup ve/veya müşteri seçilerek tanımlanır.
- **Bayiye görünen durum:** `bayi_durum_adi(durum, teslimat)` → Hazırlanıyor · Kargoya verildi · Kargo teslim aldı · Yolda · Teslim edildi.
- **Silinemez kayıt:** `fiyat_gecmisi` ve `denetim_kaydi` tablolarında UPDATE / DELETE / TRUNCATE tetikleyiciyle reddedilir.

## Bağlanacaklar

| Konu | Durum |
| --- | --- |
| Online ödeme | iyzico ya da PayTR; panelden seçilir (`ayarlar.bayi_platformu.odeme`). Uçlar: `/odeme/{saglayici}/baslat`, `/odeme/{saglayici}/bildirim`. Kart verisi Azem'de tutulmaz. |
| Stok / fiyat / cari eşitleme | Firmanın mevcut ticari programı; yazılım tamamlanınca bağlanacak. O zamana kadar Excel aktarımı (`/panel/urunler/excel/*`). Kayıt: `stok_senkron_kayit`. |
| e-Fatura / e-Arşiv | Özel entegratör; `faturalar` tablosu PDF yolunu tutar. |
| SMS / e-posta | Geçici şifre, sipariş ve kargo bildirimleri. |
| Mobil uygulama | Aynı API; bayi uçları uygulamaya hazır (kamera ile barkod: `/bayi/kod/{kod}`). |

## Notlar

- Örnek veride `196100000759` barkodu iki üründe var; şema barkodu tekil tutar. `seed_olustur.py` ikinciyi geçici olarak `-CIFT` ekiyle yazar ve uyarır. Gerçek barkodlar firmanın programından gelecek.
- Gizli anahtarlar (POS, kargo, SMS) veritabanında tutulmaz; `entegrasyonlar.anahtar_ref` yalnız kasadaki adı gösterir.
