# Testler

Gereken: Python 3, `pip install playwright openpyxl`, Google Chrome (`/usr/bin/google-chrome`; başka yoldaysa testlerdeki `executable_path` değerini değiştirin).

Testler paket içindeki dosyaları göreli yolla açar; komutları ilgili klasörde çalıştırın.

```
cd tests/panel
python3 mkxlsx.py        # t8 için örnek Excel dosyası (/tmp/test-urunler.xlsx)
python3 t1.py            # 34 sayfa açılış, taşma, genel işaret çakışması
python3 t4.py            # veri bütünlüğü, çekmeceler, rol × sayfa, tıklama taraması
python3 t5.py            # sipariş / stok / üye / sevkiyat senaryoları
python3 t8.py            # yeni özellikler (sınır, Excel, kargo, iade, puan, hediye, bayi)
python3 t14.py           # v8: Sepet Fırsatları modülü
python3 t13.py           # v7: Site Ayarları › Bayi Platformu, ÖSF birimi, müşteri seçimi, rapor
python3 t12.py           # v6: Insert, müşteri grupları / özel fiyat, ÖSF, fiyat geçmişi, engelle, oturum, stok senkron
python3 t6.py t7.py t9.py t10.py t11.py hiza.py hiza2.py   # menü ve yerleşim (ayrı ayrı çalıştırın)
python3 lim.py           # site ↔ panel sipariş sınırı karşılaştırması (93 ürün)
python3 fiyat.py         # site ↔ panel fiyat / puan / barkod karşılaştırması

cd ../site
python3 s1.py            # 34 sayfa açılış
python3 s2.py            # giriş, sepet, bayi, kargo akışı, alt bilgi, taşma
python3 b1.py            # v6 Bayi Platformu: 22 rota, masaüstü + mobil, taşma
python3 b2.py            # v6 Bayi Platformu akışı (38 adım)
python3 b4.py            # v6 özel satış koşulu (grup izni)
python3 b5.py            # v7 ayara bağlı gösterim, kartla ödeme, müşteriye özel insert, durum adları
python3 b7.py            # v8 sepette fırsat ürünleri (bireysel + bayi)
python3 b6.py            # v7 çerez bandı, kupon (bireysel + bayi), teklif iste, ilk girişte şifre
```

Panelde kod değiştirdikten sonra önce `bash ../../panel/src/build.sh` ile `panel/dist/` dosyasını yeniden üretin.

## Veritabanı

```
createdb azem && psql -d azem -f backend/schema.sql && psql -d azem -f backend/seed.sql
cd tests/backend && python3 t_db.py "psql -d azem -tAc \"{}\""
```
`t_db.py`: veritabanındaki `ticari_alis` ile paneldeki fiyat hesabını 93 ürün × 2 bayi karşılaştırır; özel satış, durum adı, silinemez fiyat geçmişi ve bcrypt girişi kontrol eder.
