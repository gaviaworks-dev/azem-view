-- =====================================================================
-- Azem Toptan · Veritabanı şeması (PostgreSQL 15+)
-- Bireysel site + Bayi Platformu + Yönetim Paneli + Kargo kullanıcısı
-- Hazırlayan: Gavia Works · 7 Aralık 2026 · paket v7
--
-- Kurallar
--  * Tutarlar NUMERIC(12,2), TL, KDV DAHİL saklanır. KDV hariç tutar
--    tutar / (1 + kdv_orani/100) ile hesaplanır, ayrıca saklanmaz.
--  * Liste (perakende) fiyatı (urun_cesitleri.fiyat), müşteriye özel ticari alış
--    (ozel_fiyatlar, musteri_gruplari) ve ÖSF (urunler.osf) ayrı yerlerde tutulur.
--  * Fiyat, ÖSF, grup ve özel fiyat değişiklikleri fiyat_gecmisi'ne yazılır;
--    bu tablo ve denetim_kaydi yalnız eklemeye açıktır (tetikleyici).
--  * Şifreler yalnız argon2id (yoksa bcrypt) özeti olarak saklanır.
--  * Ağırlıklar gram, zamanlar timestamptz (Europe/Istanbul gösterim).
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS pgcrypto;   -- gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS citext;     -- büyük/küçük harf duyarsız e-posta ve kullanıcı adı

-- ---------------------------------------------------------------------
-- 1. Ayarlar
-- ---------------------------------------------------------------------
CREATE TABLE ayarlar (
  anahtar      text PRIMARY KEY,   -- site | bayi_platformu | siparis_sinir | kargo | odeme | teslimat | puan | uyelik | stok_senkron
  deger        jsonb NOT NULL,
  guncelleyen  uuid,
  guncellendi  timestamptz NOT NULL DEFAULT now()
);
COMMENT ON TABLE ayarlar IS
'Panel › Site Ayarları. sepet_firsat = {bireysel: {aktif, baslik, alt, kaynak: "karma"|"otomatik"|"elle", urunler: [urunId sıralı], adet 4-16, kargoEsik, stoksuzGizle}, bayi: {aynı alanlar, kargoEsik yok}}. bayi_platformu = {kdvGosterim: "Hariç"|"Dahil", osfGoster, kazancGoster, osfTarihGoster, osfYeniGun, osfNot, osfBirim: "adet"|"paket", varsayilanGrup, odeme: {kart, saglayici: "iyzico"|"PayTR", mod: "Test"|"Canlı", taksit, havale, cari}}. Örnek: data/ayarlar.json';

-- ---------------------------------------------------------------------
-- 2. Panel kullanıcıları, roller, yetkiler
-- ---------------------------------------------------------------------
CREATE TABLE roller (
  id  text PRIMARY KEY,                     -- yonetici | satis | depo | muhasebe | bayi_temsilcisi
  ad  text NOT NULL
);
CREATE TABLE rol_yetkileri (
  rol_id  text REFERENCES roller(id) ON DELETE CASCADE,
  modul   text NOT NULL,                    -- panel modül kimliği (urunler, insertler, musteri-gruplari, fiyat-yonetimi ...)
  seviye  smallint NOT NULL CHECK (seviye BETWEEN 0 AND 3),   -- 0 yok · 1 görüntüle · 2 düzenle · 3 tam
  PRIMARY KEY (rol_id, modul)
);
CREATE TABLE panel_kullanicilari (
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  ad_soyad     text NOT NULL,
  eposta       citext UNIQUE NOT NULL,
  sifre_ozet   text NOT NULL,
  rol_id       text NOT NULL REFERENCES roller(id),
  aktif        boolean NOT NULL DEFAULT true,
  son_giris    timestamptz,
  olusturuldu  timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 3. Katalog
-- ---------------------------------------------------------------------
CREATE TABLE kategoriler (
  id          serial PRIMARY KEY,
  ust_id      int REFERENCES kategoriler(id),
  ad          text NOT NULL,
  slug        text UNIQUE NOT NULL,
  kdv_orani   numeric(4,2),                 -- ana kategoride dolu: İçecek ve Atıştırmalık 10, Temel gıda 1, diğer 20
  ikon        text,
  sira        int NOT NULL DEFAULT 0,
  aktif       boolean NOT NULL DEFAULT true,
  sinir_b_max int,                          -- bireysel en fazla (gram)
  sinir_t_min int,                          -- ticari en az (gram)
  sinir_t_max int                           -- ticari en fazla (gram)
);
CREATE TABLE dijital_raflar (               -- Bayi Platformu › Dijital mağaza (fiziksel raf düzeni)
  id               text PRIMARY KEY,        -- icecek | gida | atistirmalik | temizlik | ambalaj | bakim | market
  ad               text NOT NULL,
  ikon             text,
  sira             int NOT NULL DEFAULT 0,
  kategori_ids     int[]  NOT NULL DEFAULT '{}',
  alt_adlar        text[] NOT NULL DEFAULT '{}',
  haric_alt_adlar  text[] NOT NULL DEFAULT '{}'
);
CREATE TABLE markalar (
  id     serial PRIMARY KEY,
  ad     text UNIQUE NOT NULL,
  slug   text UNIQUE NOT NULL,
  logo   text,
  aktif  boolean NOT NULL DEFAULT true
);
CREATE TABLE urunler (
  id               text PRIMARY KEY,        -- slug (ör. karton-bardak-7-oz-50-adet)
  barkod           text NOT NULL,
  stok_kodu        text UNIQUE NOT NULL,
  ad               text NOT NULL,
  kisa_ad          text,
  marka_id         int REFERENCES markalar(id),
  kategori_id      int NOT NULL REFERENCES kategoriler(id),     -- en alt kategori
  varsayilan_cesit text NOT NULL CHECK (varsayilan_cesit IN ('Adet','Paket','Koli')),
  kdv_orani        numeric(4,2) NOT NULL,
  eski_fiyat       numeric(12,2),
  gramaj           int,
  gramaj_tur       text CHECK (gramaj_tur IN ('g','ml')),
  gramaj_tahmini   boolean NOT NULL DEFAULT false,
  sinir_mod        text NOT NULL DEFAULT 'kategori' CHECK (sinir_mod IN ('kategori','ozel','yok')),
  sinir_t_min      int,
  sinir_t_max      int,
  puan             int NOT NULL DEFAULT 0,
  stok             int NOT NULL DEFAULT 0,
  kritik_esik      int NOT NULL DEFAULT 10,
  alis_maliyet     numeric(12,2),           -- yalnız panel (Excel / ERP)
  osf              numeric(12,2),           -- önerilen satış fiyatı, KDV dahil, tavsiye niteliğinde
  osf_birim        text NOT NULL DEFAULT 'adet' CHECK (osf_birim IN ('adet','paket')),
  osf_guncellendi  date,
  depoya_giris     date,                    -- "Yeni gelen ürünler"
  aciklama         text,
  aktif            boolean NOT NULL DEFAULT true,
  olusturuldu      timestamptz NOT NULL DEFAULT now(),
  guncellendi      timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX urunler_barkod_tekil ON urunler(barkod) WHERE aktif;
CREATE INDEX urunler_kategori ON urunler(kategori_id);
CREATE INDEX urunler_ad_ara ON urunler USING gin (to_tsvector('turkish', ad));

CREATE TABLE urun_cesitleri (               -- Adet / Paket / Koli · LİSTE (perakende) fiyatı, KDV dahil
  urun_id  text REFERENCES urunler(id) ON DELETE CASCADE,
  tip      text CHECK (tip IN ('Adet','Paket','Koli')),
  ic_adet  int NOT NULL DEFAULT 1,
  fiyat    numeric(12,2) NOT NULL DEFAULT 0,
  aktif    boolean NOT NULL DEFAULT true,
  kaynak   text,                            -- Azem | Türetilmiş
  PRIMARY KEY (urun_id, tip)
);
CREATE TABLE urun_gorselleri (
  urun_id  text REFERENCES urunler(id) ON DELETE CASCADE,
  sira     int NOT NULL,
  yol      text NOT NULL,
  PRIMARY KEY (urun_id, sira)
);
CREATE TABLE urun_kademeleri (
  urun_id   text REFERENCES urunler(id) ON DELETE CASCADE,
  min_adet  int NOT NULL,
  fiyat     numeric(12,2) NOT NULL,
  PRIMARY KEY (urun_id, min_adet)
);

-- ---------------------------------------------------------------------
-- 4. Müşteriler (bireysel + ticari), gruplar, bayi hesapları
-- ---------------------------------------------------------------------
CREATE TABLE musteri_gruplari (
  id        text PRIMARY KEY,               -- g-std | g-altin | g-bufe | ...
  ad        text NOT NULL,
  iskonto   numeric(5,2) NOT NULL CHECK (iskonto BETWEEN 0 AND 50),
  aciklama  text,
  guncellendi timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE grup_kategori_iskonto (        -- kategoriye özel oran (ana kategori)
  grup_id      text REFERENCES musteri_gruplari(id) ON DELETE CASCADE,
  kategori_id  int  REFERENCES kategoriler(id),
  iskonto      numeric(5,2) NOT NULL CHECK (iskonto BETWEEN 0 AND 50),
  PRIMARY KEY (grup_id, kategori_id)
);
CREATE TABLE cariler (
  id             uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tip            text NOT NULL CHECK (tip IN ('Bireysel','Ticari')),
  durum          text NOT NULL DEFAULT 'Aktif' CHECK (durum IN ('Onay Bekliyor','Aktif','Pasif')),
  ad             text NOT NULL,
  soyad          text,
  firma          text,
  eposta         citext,
  telefon        text NOT NULL,
  -- ticari
  bayi_kodu      text UNIQUE,               -- AZM-####
  grup_id        text REFERENCES musteri_gruplari(id),
  vergi_dairesi  text,
  vergi_no       text,
  cari_limit     numeric(12,2) NOT NULL DEFAULT 0,
  vade_gun       int NOT NULL DEFAULT 0,
  acik_hesap     boolean NOT NULL DEFAULT false,
  bakiye         numeric(12,2) NOT NULL DEFAULT 0,   -- eksi = bayinin borcu (panel gösterimi)
  -- bireysel
  tckn           text,
  sifre_ozet     text,                      -- bireysel giriş (e-posta + şifre)
  kayit          timestamptz NOT NULL DEFAULT now(),
  son_giris      timestamptz,
  CHECK (tip = 'Bireysel' OR grup_id IS NOT NULL OR durum = 'Onay Bekliyor')
);
CREATE UNIQUE INDEX cariler_eposta_bireysel ON cariler(eposta) WHERE tip = 'Bireysel';
CREATE TABLE cari_adresler (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cari_id   uuid NOT NULL REFERENCES cariler(id) ON DELETE CASCADE,
  baslik    text NOT NULL, alici text NOT NULL, telefon text NOT NULL,
  il text NOT NULL, ilce text NOT NULL, adres text NOT NULL,
  varsayilan boolean NOT NULL DEFAULT false
);
CREATE TABLE cari_fatura (
  cari_id   uuid PRIMARY KEY REFERENCES cariler(id) ON DELETE CASCADE,
  unvan text, vergi_dairesi text, vkn text, tckn text, yetkili text, adres_id uuid REFERENCES cari_adresler(id)
);

-- Bayi Platformu girişi: yalnız Azem açar
CREATE TABLE bayi_hesaplari (
  cari_id        uuid PRIMARY KEY REFERENCES cariler(id) ON DELETE CASCADE,
  kullanici_adi  citext UNIQUE NOT NULL,    -- bayi kodundan ayrı; giriş kullanıcı adı veya bayi kodu ile
  sifre_ozet     text NOT NULL,
  durum          text NOT NULL DEFAULT 'Geçici şifre' CHECK (durum IN ('Geçici şifre','Aktif','Kilitli')),
  engelli        boolean NOT NULL DEFAULT false,
  sifre_tarihi   timestamptz NOT NULL DEFAULT now(),
  hatali_deneme  int NOT NULL DEFAULT 0,
  acan           uuid REFERENCES panel_kullanicilari(id),
  acildi         timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE bayi_alt_kullanicilar (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cari_id       uuid NOT NULL REFERENCES cariler(id) ON DELETE CASCADE,
  ad            text NOT NULL,
  kullanici_adi citext UNIQUE NOT NULL,
  sifre_ozet    text NOT NULL,
  yetki         text NOT NULL CHECK (yetki IN ('Sipariş verir','Yalnız görüntüler','Onaya gönderir')),
  aktif         boolean NOT NULL DEFAULT true
);
CREATE TABLE oturumlar (                    -- bayi + bireysel + panel oturumları
  id           uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  sahip_tip    text NOT NULL CHECK (sahip_tip IN ('bayi','bireysel','panel','kargo')),
  sahip_id     uuid NOT NULL,
  cihaz        text, konum text, ip inet,
  token_ozet   text NOT NULL,               -- yenileme belirtecinin özeti
  olusturuldu  timestamptz NOT NULL DEFAULT now(),
  son_islem    timestamptz NOT NULL DEFAULT now(),
  kapatildi    timestamptz,
  kapatan      text                         -- 'kendisi' | 'azem' | 'şifre değişimi' | 'engelleme'
);
CREATE INDEX oturumlar_acik ON oturumlar(sahip_tip, sahip_id) WHERE kapatildi IS NULL;
CREATE TABLE islem_kayitlari (              -- müşterinin kendi hesap / işlem kaydı (bayiye de gösterilir)
  id       bigserial PRIMARY KEY,
  cari_id  uuid NOT NULL REFERENCES cariler(id) ON DELETE CASCADE,
  t        timestamptz NOT NULL DEFAULT now(),
  islem    text NOT NULL,
  ip       inet
);
CREATE TABLE bayi_sifre_talepleri (
  id      uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  bayi_kodu text NOT NULL, telefon text NOT NULL,
  t       timestamptz NOT NULL DEFAULT now(),
  durum   text NOT NULL DEFAULT 'Bekliyor' CHECK (durum IN ('Bekliyor','Şifre gönderildi','Reddedildi'))
);

-- Müşteriye özel ticari alış fiyatı (varsayılan çeşit, KDV dahil). Yalnız o müşteriyi etkiler.
CREATE TABLE ozel_fiyatlar (
  cari_id  uuid REFERENCES cariler(id) ON DELETE CASCADE,
  urun_id  text REFERENCES urunler(id) ON DELETE CASCADE,
  fiyat    numeric(12,2) NOT NULL CHECK (fiyat > 0),
  guncellendi timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cari_id, urun_id)
);

-- Özel satış koşulu (sigara, tekel, enerji içeceği ...): grup ve/veya müşteri seçerek
CREATE TABLE urun_ozel_satis (
  urun_id   text PRIMARY KEY REFERENCES urunler(id) ON DELETE CASCADE,
  aktif     boolean NOT NULL DEFAULT true,
  not_metni text NOT NULL
);
CREATE TABLE urun_ozel_satis_hedef (        -- hiç satır yoksa bütün bayiler alabilir (yalnız uyarı)
  urun_id  text REFERENCES urun_ozel_satis(urun_id) ON DELETE CASCADE,
  grup_id  text REFERENCES musteri_gruplari(id) ON DELETE CASCADE,
  cari_id  uuid REFERENCES cariler(id) ON DELETE CASCADE,
  CHECK ((grup_id IS NULL) <> (cari_id IS NULL))
);
CREATE UNIQUE INDEX urun_ozel_satis_hedef_tekil ON urun_ozel_satis_hedef(urun_id, coalesce(grup_id,''), coalesce(cari_id,'00000000-0000-0000-0000-000000000000'));

-- Fiyat geçmişi: silinemez
CREATE TABLE fiyat_gecmisi (
  id        bigserial PRIMARY KEY,
  t         timestamptz NOT NULL DEFAULT now(),
  tur       text NOT NULL CHECK (tur IN ('Liste','ÖSF','ÖSF birimi','Özel fiyat','Grup','Insert')),
  urun_id   text REFERENCES urunler(id),
  cari_id   uuid REFERENCES cariler(id),
  grup_id   text REFERENCES musteri_gruplari(id),
  eski      numeric(12,2),
  yeni      numeric(12,2),
  kim       uuid REFERENCES panel_kullanicilari(id),
  kaynak    text NOT NULL DEFAULT 'panel',  -- panel | excel | erp
  not_metni text
);
CREATE INDEX fiyat_gecmisi_urun ON fiyat_gecmisi(urun_id, t DESC);

-- ---------------------------------------------------------------------
-- 5. Insertler (günlük / haftalık · WhatsApp + Bayi Platformu)
-- ---------------------------------------------------------------------
CREATE TABLE insertler (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tur              text NOT NULL CHECK (tur IN ('gunluk','haftalik')),
  bolum            text NOT NULL,
  baslik           text NOT NULL,
  alt_baslik       text,
  renk             text,
  gorsel           text,                    -- yüklenen WhatsApp görseli; boşsa sunucu ürünlerden çizer
  baslangic        timestamptz NOT NULL,
  bitis            timestamptz NOT NULL CHECK (bitis > baslangic),
  otomatik_kaldir  boolean NOT NULL DEFAULT true,
  taslak           boolean NOT NULL DEFAULT true,
  whatsapp         boolean NOT NULL DEFAULT true,
  goruntulenme     int NOT NULL DEFAULT 0,
  tiklama          int NOT NULL DEFAULT 0,
  siparis          int NOT NULL DEFAULT 0,
  olusturan        uuid REFERENCES panel_kullanicilari(id),
  olusturuldu      timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE insert_urunleri (
  insert_id  uuid REFERENCES insertler(id) ON DELETE CASCADE,
  urun_id    text REFERENCES urunler(id),
  fiyat      numeric(12,2) NOT NULL CHECK (fiyat > 0),   -- varsayılan çeşit, KDV dahil; liste fiyatından düşük olmalı
  limit_adet int NOT NULL DEFAULT 0,                     -- 0 = sınırsız
  sira       int NOT NULL DEFAULT 0,
  PRIMARY KEY (insert_id, urun_id)
);
CREATE TABLE insert_hedefleri (             -- hiç satır yoksa bütün bayiler; varsa seçilen grup ve müşteriler
  insert_id  uuid REFERENCES insertler(id) ON DELETE CASCADE,
  grup_id    text REFERENCES musteri_gruplari(id) ON DELETE CASCADE,
  cari_id    uuid REFERENCES cariler(id) ON DELETE CASCADE,
  CHECK ((grup_id IS NULL) <> (cari_id IS NULL))
);
CREATE INDEX insert_hedefleri_ins ON insert_hedefleri(insert_id);

-- ---------------------------------------------------------------------
-- 6. Siparişler, ödemeler, cari
-- ---------------------------------------------------------------------
CREATE TABLE siparisler (
  no            text PRIMARY KEY,           -- AZyymmdd-#### (sunucuda üretilir)
  tarih         timestamptz NOT NULL DEFAULT now(),
  cari_id       uuid NOT NULL REFERENCES cariler(id),
  kanal         text NOT NULL CHECK (kanal IN ('site','bayi','panel')),
  durum         text NOT NULL DEFAULT 'Aktarım bekliyor' CHECK (durum IN ('Aktarım bekliyor','Kargocuya aktarıldı','Teslim alındı','Dağıtımda','Teslim edildi','Sorunlu / İade','İptal')),
  hazirlik      text NOT NULL DEFAULT 'Bekliyor' CHECK (hazirlik IN ('Bekliyor','Hazırlanıyor','Hazır')),
  teslimat      text NOT NULL CHECK (teslimat IN ('Standart kargo','Mağazadan teslim al','Azem aracıyla teslim')),
  odeme_yontemi text NOT NULL CHECK (odeme_yontemi IN ('Kredi / banka kartı','Havale / EFT','Kapıda ödeme','Cari hesap (vadeli)')),
  odendi        boolean NOT NULL DEFAULT false,
  ara_toplam    numeric(12,2) NOT NULL,
  kupon_indirim numeric(12,2) NOT NULL DEFAULT 0,
  puan_kullanim int NOT NULL DEFAULT 0,
  kargo_ucreti  numeric(12,2) NOT NULL DEFAULT 0,
  toplam        numeric(12,2) NOT NULL,
  kdv_toplam    numeric(12,2) NOT NULL,
  agirlik_g     int,
  paket_sayisi  int,
  puan_kazanim  int NOT NULL DEFAULT 0,
  teslim_adresi jsonb NOT NULL,             -- sipariş anındaki kopya
  fatura        jsonb NOT NULL,             -- sipariş anındaki kopya
  musteri_notu  text,
  kargo         jsonb,                      -- {firma, arac, takip, paket, sorun, teslimAlan, depo, aktarim}
  hediye        jsonb,
  iptal_nedeni  text
);
CREATE INDEX siparisler_cari ON siparisler(cari_id, tarih DESC);
CREATE INDEX siparisler_kanal_durum ON siparisler(kanal, durum);
CREATE TABLE siparis_kalemleri (
  siparis_no  text REFERENCES siparisler(no) ON DELETE CASCADE,
  sira        int NOT NULL,
  urun_id     text NOT NULL REFERENCES urunler(id),
  urun_adi    text NOT NULL,                -- anlık kopya
  cesit       text NOT NULL,                -- Adet | Paket | Koli
  cesit_adet  int NOT NULL,
  adet        int NOT NULL CHECK (adet > 0),
  birim_fiyat numeric(12,2) NOT NULL,       -- KDV dahil, o anki geçerli fiyat
  kdv_orani   numeric(4,2) NOT NULL,
  fiyat_kaynagi text NOT NULL CHECK (fiyat_kaynagi IN ('liste','grup','ozel','insert','kademe')),
  insert_id   uuid REFERENCES insertler(id),
  PRIMARY KEY (siparis_no, sira)
);
CREATE TABLE siparis_durum_gecmisi (
  id          bigserial PRIMARY KEY,
  siparis_no  text REFERENCES siparisler(no) ON DELETE CASCADE,
  t           timestamptz NOT NULL DEFAULT now(),
  durum       text NOT NULL,
  yapan_tip   text NOT NULL CHECK (yapan_tip IN ('panel','kargo','sistem','musteri')),
  yapan_id    uuid,
  not_metni   text
);
CREATE TABLE odemeler (                     -- iyzico / PayTR
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  siparis_no    text REFERENCES siparisler(no),
  saglayici     text NOT NULL CHECK (saglayici IN ('iyzico','PayTR')),
  ortam         text NOT NULL CHECK (ortam IN ('Test','Canlı')),
  tutar         numeric(12,2) NOT NULL,
  taksit        int NOT NULL DEFAULT 1,
  durum         text NOT NULL DEFAULT 'Başlatıldı' CHECK (durum IN ('Başlatıldı','Onaylandı','Reddedildi','İade edildi','Kısmi iade')),
  saglayici_ref text,                       -- sağlayıcının işlem / token kimliği
  ham_yanit     jsonb,                      -- bildirim (callback) gövdesi; kart verisi İÇERMEZ
  olusturuldu   timestamptz NOT NULL DEFAULT now(),
  guncellendi   timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE cari_hareketler (
  id        bigserial PRIMARY KEY,
  cari_id   uuid NOT NULL REFERENCES cariler(id),
  t         date NOT NULL,
  aciklama  text NOT NULL,
  borc      numeric(12,2) NOT NULL DEFAULT 0,
  alacak    numeric(12,2) NOT NULL DEFAULT 0,
  siparis_no text REFERENCES siparisler(no)
);
CREATE TABLE faturalar (
  no          text PRIMARY KEY,             -- e-Fatura / e-Arşiv numarası
  siparis_no  text NOT NULL REFERENCES siparisler(no),
  tur         text NOT NULL CHECK (tur IN ('e-Fatura','e-Arşiv')),
  ettn        uuid,
  pdf_yolu    text,
  kesildi     timestamptz NOT NULL DEFAULT now()
);

-- ---------------------------------------------------------------------
-- 7. Stok, bildirim, favori, sepet
-- ---------------------------------------------------------------------
CREATE TABLE stok_hareketleri (
  id        bigserial PRIMARY KEY,
  t         timestamptz NOT NULL DEFAULT now(),
  urun_id   text NOT NULL REFERENCES urunler(id),
  tip       text NOT NULL CHECK (tip IN ('Giriş','Çıkış','Sipariş','İptal iadesi','Düzeltme','Sayım','Senkron')),
  adet      int NOT NULL,
  aciklama  text,
  yapan     uuid
);
CREATE TABLE stok_talepleri (               -- Bayi Platformu › Gelince haber ver
  cari_id  uuid REFERENCES cariler(id) ON DELETE CASCADE,
  urun_id  text REFERENCES urunler(id) ON DELETE CASCADE,
  t        timestamptz NOT NULL DEFAULT now(),
  durum    text NOT NULL DEFAULT 'Bekliyor' CHECK (durum IN ('Bekliyor','Bildirildi','Vazgeçildi')),
  PRIMARY KEY (cari_id, urun_id)
);
CREATE TABLE stok_senkron_kayit (           -- firmanın mevcut programıyla bağlantı (yazılım sonrası)
  id        bigserial PRIMARY KEY,
  t         timestamptz NOT NULL DEFAULT now(),
  okunan    int, stok_guncellenen int, fiyat_guncellenen int,
  durum     text NOT NULL CHECK (durum IN ('Tamam','Uyarı','Hata')),
  mesaj     text
);
CREATE TABLE bildirimler (
  id        uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  cari_id   uuid NOT NULL REFERENCES cariler(id) ON DELETE CASCADE,
  t         timestamptz NOT NULL DEFAULT now(),
  tur       text NOT NULL CHECK (tur IN ('kampanya','fiyat','stok','siparis')),
  baslik    text NOT NULL,
  metin     text,
  hedef     text,                           -- 'insert:<id>' | 'urun:<id>' | 'siparis:<no>'
  okundu    boolean NOT NULL DEFAULT false
);
CREATE INDEX bildirimler_okunmamis ON bildirimler(cari_id) WHERE NOT okundu;
CREATE TABLE bildirim_tercihleri (
  cari_id   uuid PRIMARY KEY REFERENCES cariler(id) ON DELETE CASCADE,
  kampanya  boolean NOT NULL DEFAULT true,
  fiyat     boolean NOT NULL DEFAULT true,
  stok      boolean NOT NULL DEFAULT true,
  siparis   boolean NOT NULL DEFAULT true
);
CREATE TABLE sepet_firsat_olaylari (        -- Sepet Fırsatları sayaçları (gösterim, sepete ekleme, sipariş)
  id        bigserial PRIMARY KEY,
  t         timestamptz NOT NULL DEFAULT now(),
  kanal     text NOT NULL CHECK (kanal IN ('bireysel','bayi')),
  olay      text NOT NULL CHECK (olay IN ('gosterim','ekleme','siparis')),
  cari_id   uuid REFERENCES cariler(id) ON DELETE SET NULL,
  oturum    text,                           -- giriş yapmamış bireysel ziyaretçi
  urun_id   text REFERENCES urunler(id),
  tutar     numeric(12,2)                   -- ekleme / sipariş anında satır tutarı
);
CREATE INDEX sepet_firsat_olaylari_t ON sepet_firsat_olaylari(kanal, t DESC);
CREATE TABLE favoriler (
  cari_id  uuid REFERENCES cariler(id) ON DELETE CASCADE,
  urun_id  text REFERENCES urunler(id) ON DELETE CASCADE,
  t        timestamptz NOT NULL DEFAULT now(),
  PRIMARY KEY (cari_id, urun_id)
);
CREATE TABLE sepetler (                     -- sunucu tarafı sepet (cihazlar arası)
  cari_id  uuid REFERENCES cariler(id) ON DELETE CASCADE,
  urun_id  text REFERENCES urunler(id) ON DELETE CASCADE,
  cesit    text NOT NULL,
  adet     int NOT NULL CHECK (adet > 0),
  PRIMARY KEY (cari_id, urun_id, cesit)
);

-- ---------------------------------------------------------------------
-- 8. Puan, promosyon, kupon, iade
-- ---------------------------------------------------------------------
CREATE TABLE puan_hareketleri (
  id        bigserial PRIMARY KEY,
  cari_id   uuid NOT NULL REFERENCES cariler(id),
  t         timestamptz NOT NULL DEFAULT now(),
  tur       text NOT NULL CHECK (tur IN ('Kazanım','Kullanım','Kampanya','Süresi doldu','Manuel','İade','Açılış')),
  puan      int NOT NULL,
  siparis_no text REFERENCES siparisler(no),
  not_metni text
);
CREATE TABLE hediye_promosyonlari (
  id text PRIMARY KEY, ad text NOT NULL, aciklama text,
  bas date NOT NULL, bit date NOT NULL, esik numeric(12,2) NOT NULL,
  hedef text NOT NULL CHECK (hedef IN ('Tümü','Bireysel','Ticari')),
  hediye_ad text NOT NULL, ikon text, deger numeric(12,2),
  urun_id text REFERENCES urunler(id), stok_limit int, aktif boolean NOT NULL DEFAULT true
);
CREATE TABLE kuponlar (
  kod text PRIMARY KEY, tur text NOT NULL CHECK (tur IN ('yuzde','tutar')), deger numeric(12,2) NOT NULL,
  min_tutar numeric(12,2) NOT NULL DEFAULT 0, bas date, bit date, kullanim_limit int, kullanilan int NOT NULL DEFAULT 0, aktif boolean NOT NULL DEFAULT true
);
CREATE TABLE iadeler (
  id          text PRIMARY KEY,             -- IT-####
  cari_id     uuid NOT NULL REFERENCES cariler(id),
  siparis_no  text NOT NULL REFERENCES siparisler(no),
  tip         text NOT NULL CHECK (tip IN ('İade (para iadesi)','Değişim')),
  neden       text NOT NULL, yontem text NOT NULL,
  st          smallint NOT NULL DEFAULT 0 CHECK (st BETWEEN 0 AND 4),  -- 0 talep · 1 onay · 2 teslim alındı · 3 tamamlandı · 4 red
  kod         text,                         -- AZR…
  tutar       numeric(12,2),
  gecmis      jsonb NOT NULL DEFAULT '[]'
);

-- ---------------------------------------------------------------------
-- 9. Entegrasyonlar, denetim
-- ---------------------------------------------------------------------
CREATE TABLE entegrasyonlar (
  id          text PRIMARY KEY,             -- kargo_api | sanal_pos | e_fatura | erp_stok | eposta | sms | analytics
  saglayici   text,
  durum       text NOT NULL CHECK (durum IN ('Bağlı','Hata','Kapalı')),
  anahtar_ref text,                         -- gizli kasadaki anahtarın adı; anahtar burada TUTULMAZ
  son         timestamptz,
  son_hata    text
);
CREATE TABLE denetim_kaydi (
  id        bigserial PRIMARY KEY,
  t         timestamptz NOT NULL DEFAULT now(),
  kullanici uuid REFERENCES panel_kullanicilari(id),
  modul     text NOT NULL,
  islem     text NOT NULL,
  detay     text,
  seviye    text NOT NULL DEFAULT 'bilgi' CHECK (seviye IN ('bilgi','uyari','kritik')),
  once      jsonb,
  sonra     jsonb,
  ip        inet
);

-- Yalnız eklemeye açık tablolar
CREATE OR REPLACE FUNCTION yalniz_ekleme() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN RAISE EXCEPTION '% tablosu yalnız eklemeye açıktır', TG_TABLE_NAME; END $$;
CREATE TRIGGER fiyat_gecmisi_kilit BEFORE UPDATE OR DELETE ON fiyat_gecmisi FOR EACH ROW EXECUTE FUNCTION yalniz_ekleme();
CREATE TRIGGER denetim_kaydi_kilit BEFORE UPDATE OR DELETE ON denetim_kaydi FOR EACH ROW EXECUTE FUNCTION yalniz_ekleme();
CREATE TRIGGER fiyat_gecmisi_kilit_t BEFORE TRUNCATE ON fiyat_gecmisi FOR EACH STATEMENT EXECUTE FUNCTION yalniz_ekleme();
CREATE TRIGGER denetim_kaydi_kilit_t BEFORE TRUNCATE ON denetim_kaydi FOR EACH STATEMENT EXECUTE FUNCTION yalniz_ekleme();

-- ---------------------------------------------------------------------
-- 10. Ticari alış fiyatı (tek kaynak). Uygulama bu fonksiyonu ya da aynı kuralı kullanır.
--     Sıra: müşteriye özel → grup iskontosu (kategoriye özel oran) → yayındaki, müşteriye açık insert daha düşükse o.
--     Sonuç: varsayılan çeşit, KDV dahil. Diğer çeşitler aynı oranla ölçeklenir.
-- ---------------------------------------------------------------------
CREATE OR REPLACE FUNCTION ticari_alis(p_cari uuid, p_urun text, p_an timestamptz DEFAULT now())
RETURNS TABLE (fiyat numeric, kaynak text, insert_id uuid) LANGUAGE plpgsql STABLE AS $$
DECLARE
  v_liste numeric; v_ana int; v_grup text; v_isk numeric; v_f numeric; v_k text; v_ins uuid; r record;
BEGIN
  SELECT c.fiyat INTO v_liste FROM urunler u JOIN urun_cesitleri c ON c.urun_id = u.id AND c.tip = u.varsayilan_cesit WHERE u.id = p_urun;
  SELECT coalesce(k.ust_id, k.id) INTO v_ana FROM urunler u JOIN kategoriler k ON k.id = u.kategori_id WHERE u.id = p_urun;
  SELECT grup_id INTO v_grup FROM cariler WHERE id = p_cari;
  SELECT o.fiyat INTO v_f FROM ozel_fiyatlar o WHERE o.cari_id = p_cari AND o.urun_id = p_urun;
  IF v_f IS NOT NULL THEN v_k := 'ozel';
  ELSE
    SELECT coalesce((SELECT gk.iskonto FROM grup_kategori_iskonto gk WHERE gk.grup_id = v_grup AND gk.kategori_id = v_ana), g.iskonto)
      INTO v_isk FROM musteri_gruplari g WHERE g.id = v_grup;
    v_f := round(v_liste * (1 - coalesce(v_isk,0) / 100), 2); v_k := 'grup';
  END IF;
  FOR r IN
    SELECT i.id, iu.fiyat FROM insertler i JOIN insert_urunleri iu ON iu.insert_id = i.id
    WHERE iu.urun_id = p_urun AND NOT i.taslak AND p_an >= i.baslangic AND p_an < i.bitis
      AND ( NOT EXISTS (SELECT 1 FROM insert_hedefleri h WHERE h.insert_id = i.id)
            OR EXISTS (SELECT 1 FROM insert_hedefleri h WHERE h.insert_id = i.id AND (h.grup_id = v_grup OR h.cari_id = p_cari)) )
    ORDER BY iu.fiyat LIMIT 1
  LOOP
    IF r.fiyat < v_f THEN v_f := r.fiyat; v_k := 'insert'; v_ins := r.id; END IF;
  END LOOP;
  RETURN QUERY SELECT v_f, v_k, v_ins;
END $$;

-- ÖSF ve tahmini brüt kazanç (varsayılan çeşit başına, KDV hariç; oran maliyete göre)
CREATE OR REPLACE VIEW v_osf AS
SELECT u.id AS urun_id, u.osf, u.osf_birim, u.osf_guncellendi, u.kdv_orani, c.ic_adet AS cesit_adet,
       CASE WHEN u.osf_birim = 'paket' THEN coalesce((SELECT ic_adet FROM urun_cesitleri WHERE urun_id = u.id AND tip = 'Paket'), 1) ELSE 1 END AS osf_birim_adet
FROM urunler u JOIN urun_cesitleri c ON c.urun_id = u.id AND c.tip = u.varsayilan_cesit;
COMMENT ON VIEW v_osf IS 'satis = osf / osf_birim_adet * cesit_adet; brut = satis/(1+kdv) - alis/(1+kdv); oran = brut / (alis/(1+kdv)) * 100';

-- Özel satış kontrolü: true ise müşteri ürünü sepete ekleyebilir
CREATE OR REPLACE FUNCTION ozel_satis_uygun(p_cari uuid, p_urun text) RETURNS boolean LANGUAGE sql STABLE AS $$
  SELECT NOT EXISTS (SELECT 1 FROM urun_ozel_satis o WHERE o.urun_id = p_urun AND o.aktif)
      OR NOT EXISTS (SELECT 1 FROM urun_ozel_satis_hedef h WHERE h.urun_id = p_urun)
      OR EXISTS (SELECT 1 FROM urun_ozel_satis_hedef h JOIN cariler c ON c.id = p_cari
                 WHERE h.urun_id = p_urun AND (h.cari_id = p_cari OR h.grup_id = c.grup_id));
$$;

-- Bayi Platformu'nda bayiye görünen sipariş durumu
CREATE OR REPLACE FUNCTION bayi_durum_adi(p_durum text, p_teslimat text) RETURNS text LANGUAGE sql IMMUTABLE AS $$
  SELECT CASE p_durum
    WHEN 'Aktarım bekliyor'    THEN 'Hazırlanıyor'
    WHEN 'Kargocuya aktarıldı' THEN 'Kargoya verildi'
    WHEN 'Teslim alındı'       THEN 'Kargo teslim aldı'
    WHEN 'Dağıtımda'           THEN 'Yolda'
    WHEN 'Teslim edildi'       THEN CASE WHEN p_teslimat = 'Mağazadan teslim al' THEN 'Teslim alındı' ELSE 'Teslim edildi' END
    WHEN 'Sorunlu / İade'      THEN 'Sorun bildirildi'
    ELSE p_durum END;
$$;
