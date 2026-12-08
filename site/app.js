/* Azem Toptan — etkileşimli prototip uygulaması
   Bölümler: 1 yardımcılar · 2 veri & kurallar · 3 durum · 4 sepet/fiyat hesapları · 5 doğrulama
             6 ortak bileşenler · 7 sayfalar · 8 Excel okuyucu · 9 olaylar & yönlendirme */
{
'use strict';
/* ================= 1. YARDIMCILAR ================= */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const TR = 'tr-TR';
const r2 = n => Math.round(n * 100) / 100;
const tl = n => (n || 0).toLocaleString(TR, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' ₺';
const num = n => (n || 0).toLocaleString(TR);
const wt = (g, liq) => g >= 1000 ? (g / 1000).toLocaleString(TR, { maximumFractionDigits: 2 }) + (liq ? ' lt' : ' kg') : Math.round(g) + (liq ? ' ml' : ' g');
const fdate = d => new Date(d).toLocaleDateString(TR, { day: '2-digit', month: '2-digit', year: 'numeric' });
const fdt = d => new Date(d).toLocaleString(TR, { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' });
const norm = s => String(s ?? '').toLocaleLowerCase(TR).replace(/\s+/g, ' ').trim();
function pname(raw) {
  const B = { 'lıpton': 'Lipton', 'cropıx': 'Cropix' }, U = { gr: 'gr', g: 'g', kg: 'kg', ml: 'ml', lt: 'lt', cc: 'cc', ad: 'ad', x: 'x' }, UP = { wc: 'WC', s: 'S', m: 'M', l: 'L', xl: 'XL' };
  const w = String(raw).trim().replace(/\s+/g, ' ').toLocaleLowerCase(TR).split(' ');
  return w.map((x, i) => B[x] || (U[x] && /\d$/.test(w[i - 1] || '') ? U[x] : UP[x] || (/^\d/.test(x) ? x : x.charAt(0).toLocaleUpperCase(TR) + x.slice(1)))).join(' ');
}

/* ================= 2. VERİ & İŞ KURALLARI ================= */
const CATS = window.AZ_CATS, TXT = window.AZ_TEXTS, ILLER = window.AZEM_ILLER || {};
const catById = id => CATS.find(c => c.id === id) || CATS[0];
/* Gramaja göre sipariş sınırı (gram). b: bireysel, t: ticari. [min, maks] — kategori varsayılanı; ürün Excel'den gelirse kendi sınırını taşır. */
const LIMITS = {
  2: { b: [0, 60000], t: [24000, 600000] }, 3: { b: [0, 15000], t: [3000, 200000] }, 4: { b: [0, 50000], t: [20000, 1000000] },
  6: { b: [0, 30000], t: [10000, 300000] }, 7: { b: [0, 25000], t: [8000, 250000] }, 8: { b: [0, 12000], t: [3000, 120000] }, 9: { b: [0, 10000], t: [2000, 100000] }
};
const DEALER_RATE = 0.94;           /* bayi fiyatı: liste fiyatından %6 iskonto */
const PT_TL = 1;                    /* 1 puan = 1 TL */
const FREE_SHIP = 10000, SHIP = 149.90;
const PROMOS = [
  { id: 'aralik-cakmak', title: "Aralık hediyesi: 5.000 TL'ye çakmak bedava", desc: "5.000 TL ve üzeri alışverişe 50'li kutu çakmak hediye.", start: '2026-12-01', end: '2026-12-31', min: 5000, modes: ['bireysel', 'ticari'], gift: { name: "Çakmak 50'li Kutu", icon: 'fire-flame-curved', value: 275 } },
  { id: 'yilbasi-bayi', title: 'Yılbaşı bayi kampanyası', desc: '15.000 TL ve üzeri bayi siparişine 1 koli kağıt havlu hediye.', start: '2026-12-15', end: '2027-01-05', min: 15000, modes: ['ticari'], gift: { name: 'Kağıt Havlu 12\'li Koli', icon: 'toilet-paper', value: 340 } },
  { id: 'kasim-temizlik', title: 'Kasım temizlik haftası', desc: '3.000 TL üzeri temizlik alışverişine bulaşık süngeri hediye.', start: '2026-11-10', end: '2026-11-30', min: 3000, modes: ['bireysel', 'ticari'], gift: { name: 'Bulaşık Süngeri 10\'lu', icon: 'soap', value: 60 } }
];
const ST = ['Aktarım bekliyor', 'Kargocuya aktarıldı', 'Teslim alındı', 'Dağıtımda', 'Teslim edildi', 'Sorunlu / İade'];
const ST_IC = ['box', 'right-left', 'hand-holding', 'truck-fast', 'circle-check', 'triangle-exclamation'];

const BASE = window.AZ_PRODUCTS.map((p, i) => ({
  ...p, img: p.img === '196100001826' ? null : p.img /* kaynak 60px: büyütülmez, ikonla gösterilir */, name: pname(p.raw), liq: /(^|[\s\d])(LT|ML|L|CC)(?=\s|$)/.test(p.raw),
  pts: i % 3 === 0 ? Math.max(5, Math.round(p.price * 0.03)) : 0,
  old: i % 5 === 2 ? r2(p.price * 1.15) : null
})).map(saleUnits);
/* Satış birimleri (sitenin ilk hali, main.js saleOptions): Adet · Paket (N adet) · Koli (N adet).
   Azem'in sattığı birim varsayılandır; adet fiyatı ondan türetilir; Azem'de olmayan birim "Fiyat bilgisi yok". */
function saleUnits(p) {
  const m = /^(paket|koli)[^(]*\((\d+)\s*adet\)/i.exec(p.opt || ''), T = m ? m[1].toLowerCase() : 'paket', N = m ? +m[2] : Math.max(1, p.cnt || 1);
  const each = r2(p.price / N);
  const pg = (p.unitG || p.g / N) || 1;
  const U = { adet: { k: 'adet', label: 'Adet', n: 1, price: each } };
  if (T === 'paket') { U.paket = { k: 'paket', label: 'Paket', n: N, price: p.price }; U.koli = { k: 'koli', label: 'Koli', n: 0, price: null }; }
  else { const pn = p.cnt > 1 && p.cnt !== N ? p.cnt : 0; U.paket = { k: 'paket', label: 'Paket', n: pn, price: pn ? r2(each * pn) : null }; U.koli = { k: 'koli', label: 'Koli', n: N, price: p.price }; }
  return { ...p, units: U, def: T, pieceG: pg, g: r2(pg * N) };
}

/* ================= 3. DURUM ================= */
const KEY = 'azem-proto-v3';
const seed = () => ({
  mode: 'bireysel', user: null, cart: [], usePts: 0, giftOff: {}, imported: [], kargoUser: null, simDate: null,
  users: [{ email: 'demo@azem.com', pass: 'Azem1234', name: 'Elif Demir', phone: '0532 456 78 90', points: 450, pending: 0,
    fatura: { ad: 'Elif Demir', tc: '10000000146', adres: 'Halaskargazi Cad. No: 112 D: 5', il: 'İstanbul', ilce: 'Şişli', tel: '0532 456 78 90' },
    addresses: [{ id: 'a1', title: 'Ev', alici: 'Elif Demir', tel: '0532 456 78 90', il: 'İstanbul', ilce: 'Şişli', adres: 'Halaskargazi Cad. No: 112 D: 5', def: true },
      { id: 'a2', title: 'İş', alici: 'Elif Demir', tel: '0532 456 78 90', il: 'İstanbul', ilce: 'Beşiktaş', adres: 'Barbaros Bulv. No: 74 Kat: 3', def: false }],
    fatProfiles: [{ id: 'f-main', type: 'bireysel', def: true, ad: 'Elif Demir', tc: '10000000146', adres: 'Halaskargazi Cad. No: 112 D: 5', il: 'İstanbul', ilce: 'Şişli', tel: '0532 456 78 90' },
      { id: 'f-2', type: 'ticari', def: false, unvan: 'Demir Kafe Ltd. Şti.', vd: 'Beşiktaş', vn: '4871203565', yetkili: 'Elif Demir', adres: 'Barbaros Bulv. No: 74', il: 'İstanbul', ilce: 'Beşiktaş', tel: '0532 456 78 90' }] }],
  ticari: [
    { code: 'AZM-1042', pass: 'azem2026', firm: 'Yıldız Gıda Ltd. Şti.', points: 3200, pending: 0, limit: 150000, bakiye: 18450.75, vade: 30,
      fatura: { unvan: 'Yıldız Gıda Ltd. Şti.', vd: 'Şişli', vn: '4871203565', adres: 'Ergenekon Cad. No: 41', il: 'İstanbul', ilce: 'Şişli', yetkili: 'Hakan Yıldız', tel: '0532 111 22 33' },
      hareket: [
        { d: '2026-11-04', a: 'Fatura AZF-24811', b: 12840.40, c: 0 }, { d: '2026-11-12', a: 'Havale ödemesi', b: 0, c: 10000 },
        { d: '2026-11-21', a: 'Fatura AZF-25102', b: 15610.35, c: 0 }, { d: '2026-11-28', a: 'Kredi kartı tahsilatı', b: 0, c: 0 + 0 }
      ] },
    { code: 'AZM-2210', pass: 'bayi2210', firm: 'Kuzey Market', points: 820, pending: 0, limit: 60000, bakiye: 4200, vade: 15,
      fatura: { unvan: 'Kuzey Market', vd: 'Beyoğlu', vn: '', adres: 'Tarlabaşı Bulv. No: 7', il: 'İstanbul', ilce: 'Beyoğlu', yetkili: '', tel: '0533 222 44 55' }, hareket: [] }
  ],
  orders: seedOrders(),
  fav: [BASE[0].id, BASE[3].id, BASE[16].id, BASE[21].id, BASE[40].id],
  lists: [{ id: 'l1', name: 'Aylık market', items: [{ id: BASE[0].id, q: 2 }, { id: BASE[16].id, q: 3 }, { id: BASE[40].id, q: 1 }] }, { id: 'l2', name: 'Ofis mutfağı', items: [{ id: BASE[3].id, q: 2 }, { id: BASE[21].id, q: 4 }] }],
  ptsLog: [{ key: 'b:demo@azem.com', d: '2026-10-02T10:00:00', kind: 'bonus', t: 'Hoş geldin puanı', v: 250, st: 'Hesaba geçti' }, { key: 'b:demo@azem.com', d: '2026-10-18T10:00:00', kind: 'kazanim', t: 'AZ261018-2201 siparişinden kazanım', v: 120, st: 'Hesaba geçti' }, { key: 'b:demo@azem.com', d: '2026-11-01T00:00:00', kind: 'sure', t: '2025 Kasım puanlarının süresi doldu', v: -40, st: 'Süresi doldu' }, { key: 'b:demo@azem.com', d: '2026-11-15T10:00:00', kind: 'bonus', t: 'Kasım temizlik haftası ek puanı', v: 80, st: 'Hesaba geçti' },
    { key: 't:AZM-1042', d: '2026-09-10T10:00:00', kind: 'bonus', t: 'Bayi yıllık hedef primi', v: 1500, st: 'Hesaba geçti' }, { key: 't:AZM-1042', d: '2026-10-05T10:00:00', kind: 'kazanim', t: 'AZ261005-4410 siparişinden kazanım', v: 640, st: 'Hesaba geçti' }, { key: 't:AZM-1042', d: '2026-11-01T00:00:00', kind: 'sure', t: 'Süresi dolan puan', v: -120, st: 'Süresi doldu' }],
  returns: [{ id: 'IT-1007', key: 'b:demo@azem.com', d: '2026-11-28T12:00:00', order: 'AZ261127-5512', tip: 'Değişim', neden: 'Hasarlı ürün geldi', yontem: 'Anlaşmalı kargo ile (kod verilir)', st: 1, items: [] },
    { id: 'IT-1003', key: 't:AZM-1042', d: '2026-11-20T12:00:00', order: 'AZ261118-6620', tip: 'İade (para iadesi)', neden: 'Eksik ürün', yontem: 'Anlaşmalı kargo ile (kod verilir)', st: 3, items: [] }],
  dispatches: [{ t: '2026-12-01T08:10:00', r: 'Avrupa 1', v: '34 AZM 101', n: 4, pk: 38, by: 'KRG-01' }, { t: '2026-11-30T08:05:00', r: 'Anadolu', v: '34 AZM 103', n: 2, pk: 14, by: 'KRG-01' }]
});
function seedOrders() {
  const mk = (no, d, name, type, ilce, items, status, track, problem) => {
    const its = items.map(([i, q]) => { const p = BASE[i]; return { id: p.id, name: p.name, q, price: p.price, g: p.g * q, liq: p.liq }; });
    const sub = r2(its.reduce((a, x) => a + x.price * x.q, 0));
    const log = []; for (let s = 0; s <= Math.min(status, 4); s++) log.push({ s, t: new Date(new Date(d).getTime() + s * 3.6e6 * 5).toISOString() });
    if (status === 5) log.push({ s: 5, t: new Date(new Date(d).getTime() + 3.6e7).toISOString() });
    return { no, date: d, type, userKey: type === 'ticari' ? 't:AZM-1042' : 'b:demo@azem.com', name, phone: '0532 000 00 00', items: its,
      fatura: type === 'ticari' ? { unvan: name, vd: 'Şişli', vn: '4871203565' } : { ad: name, tc: '10000000146' },
      ship: { adres: 'Örnek Mah. Teslimat Sk. No: 3', il: 'İstanbul', ilce, alici: name, tel: '0532 000 00 00' },
      sub, usePts: 0, shipFee: sub >= FREE_SHIP ? 0 : SHIP, total: r2(sub + (sub >= FREE_SHIP ? 0 : SHIP)), weight: its.reduce((a, x) => a + x.g, 0),
      packages: its.reduce((a, x) => a + x.q, 0), pay: type === 'ticari' ? 'cari' : 'kart', status, track: track || '', note: problem ? 'Müşteri arandı, ulaşılamadı.' : '', problem: problem || '', log, earn: its.reduce((a, x) => a + (BASE.find(b => b.id === x.id).pts || 0) * x.q, 0), credited: status === 4, gift: null, deliv: 'kargo' };
  };
  return [
    mk('AZ261201-4821', '2026-12-01T09:20:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Şişli', [[0, 6], [16, 4], [40, 5]], 0),
    mk('AZ261130-1170', '2026-11-30T14:05:00', 'Elif Demir', 'bireysel', 'Şişli', [[3, 1], [20, 2]], 1),
    mk('AZ261129-9033', '2026-11-29T11:40:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Kağıthane', [[35, 10], [50, 6]], 3, 'AZK7731902'),
    mk('AZ261127-5512', '2026-11-27T16:10:00', 'Elif Demir', 'bireysel', 'Beşiktaş', [[60, 2]], 4, 'AZK7730114'),
    mk('AZ261126-3307', '2026-11-26T10:00:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Bağcılar', [[70, 8]], 5, 'AZK7729980', 'Hasarlı / ezik koli'),
    mk('AZ261125-2290', '2026-11-25T09:30:00', 'Elif Demir', 'bireysel', 'Kadıköy', [[5, 2], [9, 1]], 2, 'AZK7729411'),
    mk('AZ261124-8812', '2026-11-24T15:20:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Esenler', [[12, 6], [30, 4]], 3, 'AZK7729102'),
    mk('AZ261122-1043', '2026-11-22T11:00:00', 'Elif Demir', 'bireysel', 'Üsküdar', [[44, 3]], 5, 'AZK7728770', 'Adreste bulunamadı'),
    mk('AZ261120-5521', '2026-11-20T13:40:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Şişli', [[2, 12], [18, 6]], 4, 'AZK7728400'),
    mk('AZ261118-6620', '2026-11-18T10:15:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Beyoğlu', [[25, 5]], 4, 'AZK7728011'),
    mk('AZ261115-3390', '2026-11-15T17:05:00', 'Elif Demir', 'bireysel', 'Ataşehir', [[60, 1], [3, 2]], 5, 'AZK7727650', 'Eksik ürün'),
    mk('AZ261112-7104', '2026-11-12T09:00:00', 'Elif Demir', 'bireysel', 'Şişli', [[15, 2], [27, 1]], 4, 'AZK7727201'),
    mk('AZ261109-4478', '2026-11-09T14:30:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Güngören', [[33, 8], [48, 3]], 4, 'AZK7726890'),
    mk('AZ261105-9921', '2026-11-05T12:00:00', 'Elif Demir', 'bireysel', 'Beşiktaş', [[7, 3]], 4, 'AZK7726402'),
    mk('AZ261102-2266', '2026-11-02T10:45:00', 'Yıldız Gıda Ltd. Şti.', 'ticari', 'Ümraniye', [[52, 4], [66, 2]], 1, 'AZK7726011'),
    mk('AZ261201-7730', '2026-12-01T16:30:00', 'Elif Demir', 'bireysel', 'Fatih', [[11, 2], [24, 1]], 0)
  ];
}
let S;
try { S = JSON.parse(localStorage.getItem(KEY)) || seed(); } catch (e) { S = seed(); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
/* Ticari platform verisi (07.12.2026): müşteri grupları, kullanıcı adı, hesap durumu, özel fiyat, oturumlar, bildirimler.
   Eski kayıtlı duruma eksik alanlar eklenir; gerçek sistemde bunlar paneldeki Müşteri Grupları / Ticari Müşteriler modüllerinden gelir. */
(function migrateB2B() {
  if (S.b2bv === 1) return;
  S.groups = [
    { id: 'g-std', name: 'Standart bayi', isk: 6, cat: {} },
    { id: 'g-altin', name: 'Altın bayi', isk: 8, cat: { 2: 10, 4: 9 } },
    { id: 'g-bufe', name: 'Büfe ve kafe', isk: 6, cat: { 3: 9, 9: 12 } }
  ];
  const D = { 'AZM-1042': { user: 'yildizgida', group: 'g-altin', special: { 'karton-bardak-7-oz-50-adet': 1950, 'balkupu-toz-seker-1-kg': 1410 } }, 'AZM-2210': { user: 'kuzeymarket', group: 'g-bufe', special: {} } };
  (S.ticari || []).forEach(t => { const d = D[t.code] || {}; t.user = t.user || d.user || t.code.toLowerCase(); t.status = t.status || 'Aktif'; t.group = t.group || d.group || 'g-std'; t.special = t.special || d.special || {};
    t.sessions = t.sessions || [{ id: 's1', dev: 'Chrome · Windows', loc: 'İstanbul', t: '2026-12-06T09:12:00' }, { id: 's2', dev: 'Safari · iPhone', loc: 'İstanbul', t: '2026-12-05T21:40:00' }];
    t.log = t.log || [{ t: '2026-12-05T21:40:00', a: 'Giriş yapıldı · Safari · iPhone' }, { t: '2026-12-01T09:20:00', a: 'Sipariş verildi · AZ261201-4821' }]; });
  S.bcart = S.bcart || []; S.stokTalep = S.stokTalep || []; S.insView = S.insView || {}; S.notif = S.notif || [
    { key: 't:AZM-1042', id: 'n1', t: '2026-12-06T08:00:00', kind: 'kampanya', title: 'Yeni günlük insert yayında', text: 'Bugünün fırsatları: Balküpü, Uludağ ve temizlik', go: 'insert:ins-gunluk-1206', read: false },
    { key: 't:AZM-1042', id: 'n2', t: '2026-12-05T10:00:00', kind: 'fiyat', title: 'Fiyat değişimi', text: 'Sık aldığınız Karton Bardak 7 Oz için size özel fiyat güncellendi', go: 'urun:karton-bardak-7-oz-50-adet', read: false },
    { key: 't:AZM-1042', id: 'n3', t: '2026-12-02T15:30:00', kind: 'siparis', title: 'Siparişiniz yolda', text: 'AZ261129-9033 dağıtıma çıktı', go: 'siparis:AZ261129-9033', read: true },
    { key: 't:AZM-1042', id: 'n4', t: '2026-12-01T11:00:00', kind: 'stok', title: 'Stok bildirimi kuruldu', text: 'Knorr Kremalı Tavuk Çorbası için gelince haber verilecek', go: 'urun:knorr-kremali-tavuk-corbasi-65-gr-12-adet', read: true }];
  S.b2bv = 1; save();
})();
try { if (!localStorage.getItem(KEY)) save(); } catch (e) {}
const V = { view: 'anasayfa', pid: null, list: { cat: null, q: '', subs: [], brands: [], w: [], pts: false, sale: false, imp: false, sort: 'rec' },
  tab: {}, payTab: null, paused: false, ann: 0, xl: { step: 1, rows: [], filter: 'all', done: null }, kSel: null, kFilter: 'all', kq: '', slide: 0 };
const VKEEP = ['unit', 'pq', 'pid', 'list', 'tab', 'payTab', 'orderNo', 'retNo', 'kSel', 'kFilter', 'kq', 'trackQ', 'lastOrder', 'fp', 'gal', 'sub', 'afterLogin', 'xl'];
try { const sv = JSON.parse(sessionStorage.getItem(KEY + 'v')); if (sv) { VKEEP.forEach(k => { if (sv[k] !== undefined) V[k] = k === 'list' ? { ...V.list, ...sv.list } : sv[k]; }); } } catch (e) {}
const saveV = () => { try { const o = {}; VKEEP.forEach(k => o[k] = V[k]); sessionStorage.setItem(KEY + 'v', JSON.stringify(o)); } catch (e) {} };

const allProducts = () => [...BASE, ...S.imported.filter(p => !p.upd)];
const prod = id => allProducts().find(p => p.id === id);
const today = () => S.simDate ? new Date(S.simDate + 'T12:00:00') : new Date();
/* kuponlar · panel › Kampanya ve Kupon (yazılımda POST /sepet/dogrula sunucuda hesaplar) */
const KUPONLAR = [
  { kod: 'HOSGELDIN', tip: 'Tutar', deger: 250, min: 2500, kapsam: 'Tüm Ürünler', hedef: '', bas: '2026-11-01', bit: '2026-12-31', kisi: 1, kim: 'Tümü' },
  { kod: 'BAYI500', tip: 'Tutar', deger: 500, min: 15000, kapsam: 'Tüm Ürünler', hedef: '', bas: '2026-10-01', bit: '2026-12-31', kisi: 1, kim: 'Ticari' },
  { kod: 'KAHVE20', tip: 'Yüzde', deger: 20, min: 0, kapsam: 'Kategori', hedef: 'Türk Kahvesi', bas: '2026-11-15', bit: '2026-12-31', kisi: 3, kim: 'Tümü' },
  { kod: 'YAZ10', tip: 'Yüzde', deger: 10, min: 5000, kapsam: 'Tüm Ürünler', hedef: '', bas: '2026-06-01', bit: '2026-08-31', kisi: 1, kim: 'Tümü', pasif: true }];
function kuponHesap(kod, lines, sub, tip, userKey) {
  const k = KUPONLAR.find(x => x.kod === String(kod || '').trim().toUpperCase().replace(/İ/g, 'I')), d0 = today(), d = new Date(d0.getTime() - d0.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
  if (!k) return { ok: false, mesaj: 'Kupon kodu bulunamadı.' };
  if (k.pasif || d < k.bas || d > k.bit) return { ok: false, mesaj: 'Bu kuponun süresi dolmuş ya da henüz başlamamış.' };
  if (k.kim !== 'Tümü' && k.kim.toLocaleLowerCase('tr-TR') !== tip) return { ok: false, mesaj: k.kim === 'Ticari' ? 'Bu kupon yalnız bayi hesaplarında geçerli.' : 'Bu kupon yalnız bireysel üyelerde geçerli.' };
  const kul = (S.orders || []).filter(o => userKey && o.userKey === userKey && o.kupon && o.kupon.kod === k.kod).length;
  if (userKey && kul >= k.kisi) return { ok: false, mesaj: `Bu kuponu en fazla ${k.kisi} kez kullanabilirsiniz.` };
  if (sub < k.min) return { ok: false, mesaj: `Kupon ${tl(k.min)} ve üzeri sepetlerde geçerli (${tl(r2(k.min - sub))} daha ekleyin).` };
  const taban = k.kapsam === 'Kategori' ? r2(lines.filter(l => (l.p.sub || '') === k.hedef).reduce((a, l) => a + l.total, 0)) : sub;
  if (!taban) return { ok: false, mesaj: `Kupon yalnız “${k.hedef}” ürünlerinde geçerli.` };
  const ind = r2(Math.min(taban, k.tip === 'Yüzde' ? taban * k.deger / 100 : k.deger));
  return { ok: true, kod: k.kod, indirim: ind, mesaj: `${k.kod} uygulandı · −${tl(ind)}` };
}
const userObj = () => {
  if (!S.user) return null;
  return S.user.type === 'ticari' ? S.ticari.find(t => t.code === S.user.key) : S.users.find(u => u.email === S.user.key);
};
const findByKey = k => k.startsWith('t:') ? S.ticari.find(t => 't:' + t.code === k) : S.users.find(u => 'b:' + u.email === k);
const isDealer = () => S.mode === 'ticari' && S.user?.type === 'ticari';
/* Bayi girişi: kullanıcı adı ya da bayi kodu + şifre. Engelli hesap ve onay bekleyen hesap giremez. (Gerçek sistemde doğrulama sunucuda, şifre hash ile.) */
function bayiAuth(id, pass) {
  const k = String(id || '').trim().toLocaleLowerCase(TR);
  const t = S.ticari.find(x => x.code.toLocaleLowerCase(TR) === k || (x.user || '').toLocaleLowerCase(TR) === k);
  if (!t || t.pass !== pass) return { err: 'Kullanıcı adı veya şifre hatalı' };
  if (t.status === 'Engelli') return { err: 'Hesabınız Azem Toptan tarafından durduruldu. Müşteri temsilcinizi arayın: 0212 706 2936' };
  if (t.status === 'Onay bekliyor') return { err: 'Hesabınız henüz onaylanmadı.' };
  return { t };
}

/* ================= 4. FİYAT, SINIR, SEPET HESABI ================= */
const dealerize = v => isDealer() ? r2(v * DEALER_RATE) : v;
const unitOf = (p, u) => (p.units && p.units[u || p.def]) || { k: 'paket', label: 'Paket', n: 1, price: p.price };
const unitPrice = (p, u) => dealerize(unitOf(p, u).price ?? p.price);
const unitName = (p, u) => { const x = unitOf(p, u); return x.n > 1 ? `${x.label} (${x.n} adet)` : x.label; };
const qtxt = i => `${i.q} ${uWord(i.u || prod(i.id)?.def)}`;
const uWord = u => ({ adet: 'adet', paket: 'paket', koli: 'koli' }[u] || 'adet');
/* Gramaj sınırı seçili satış birimine çevrilir; müşteri gram görmez, birim cinsinden uyarı görür */
function lim(p, mode = S.mode, u) {
  const k = mode === 'ticari' ? 't' : 'b', ug = (p.units ? p.pieceG * (unitOf(p, u).n || 1) : p.g);
  let [mn, mx] = p.lim ? (k === 't' ? p.lim : [0, Math.min(p.lim[1], LIMITS[p.cat].b[1])]) : LIMITS[p.cat][k];
  const minQ = Math.max(1, Math.ceil(mn / ug)), maxQ = Math.max(minQ, Math.floor(mx / ug));
  return { mn, mx, minQ, maxQ, ug };
}
const qtyErr = (p, q, u) => { const L = lim(p, S.mode, u), w = uWord(u || p.def); return q < L.minQ ? `Bu üründe en az ${L.minQ} ${w} sipariş verilebilir` : q > L.maxQ ? `Bu üründe en fazla ${L.maxQ} ${w} sipariş verilebilir` : ''; };
const lineU = (l, p) => l.u || (p || prod(l.id))?.def || 'paket';
const inCart = (id, u) => S.cart.find(l => l.id === id && (u == null ? lineU(l) === prod(id)?.def : lineU(l) === u));
function promoState(p, d = today()) {
  const s = new Date(p.start + 'T00:00:00'), e = new Date(p.end + 'T23:59:59');
  return d < s ? 'soon' : d > e ? 'ended' : 'active';
}
const activePromos = () => PROMOS.filter(p => promoState(p) === 'active' && p.modes.includes(S.mode));
function calc() {
  const lines = S.cart.map(l => { const p = prod(l.id); if (!p) return null; const u = lineU(l, p), x = unitOf(p, u); if (x.price == null) return null; const price = unitPrice(p, u), n = x.n || 1;
    return { p, u, n, q: l.q, price, total: r2(price * l.q), g: lim(p, S.mode, u).ug * l.q, pts: Math.round(p.pts * n / (unitOf(p).n || 1) * l.q), err: qtyErr(p, l.q, u) }; }).filter(Boolean);
  /* aynı ürünün farklı birimleri toplamda gramaj sınırını aşamaz */
  const byId = {}; lines.forEach(l => byId[l.p.id] = (byId[l.p.id] || 0) + l.g);
  lines.forEach(l => { if (!l.err && byId[l.p.id] > lim(l.p).mx && lines.filter(x => x.p.id === l.p.id).length > 1) l.err = 'Bu ürünün birimleri toplamda sipariş sınırını aşıyor; birini azaltın'; });
  const sub = r2(lines.reduce((a, x) => a + x.total, 0));
  const weight = lines.reduce((a, x) => a + x.g, 0), pk = lines.reduce((a, x) => a + x.q, 0);
  const earn = S.user ? lines.reduce((a, x) => a + x.pts, 0) : 0;
  const promos = activePromos().map(p => ({ ...p, ok: sub >= p.min, left: r2(Math.max(0, p.min - sub)), pct: Math.min(100, sub / p.min * 100), on: sub >= p.min && !S.giftOff[p.id] }));
  const u = userObj(), bal = u ? u.points : 0;
  const kp = S.kupon ? kuponHesap(S.kupon, lines, sub, S.mode, S.user ? S.user.key : null) : null, kInd = kp && kp.ok ? kp.indirim : 0;
  const maxPts = Math.min(bal, Math.floor((sub - kInd) / PT_TL));
  const usePts = Math.max(0, Math.min(S.usePts || 0, maxPts));
  const shipFee = sub === 0 || sub >= FREE_SHIP ? 0 : SHIP;
  const total = r2(Math.max(0, sub - kInd - usePts * PT_TL) + shipFee);
  return { lines, sub, weight, pk, earn, promos, gifts: promos.filter(p => p.on), bal, maxPts, usePts, shipFee, total, bad: lines.filter(l => l.err), kp, kInd };
}
function setQty(id, q, how, u) {
  const p = prod(id); if (!p) return;
  u = u || p.def; const L = lim(p, S.mode, u), w = uWord(u); q = Math.floor(Number(q) || 0);
  const line = inCart(id, u), drop = () => { S.cart = S.cart.filter(l => l !== line); };
  if (how === 'dec' && line && line.q <= L.minQ) { drop(); toast(`${p.name} sepetten çıkarıldı (en az ${L.minQ} ${w} sipariş verilebilir).`, 'warn'); return commit(); }
  if (q <= 0) { if (line) drop(); return commit(); }
  if (q > L.maxQ) { toast(`${p.name}: en fazla ${L.maxQ} ${w} sipariş verilebilir, miktar ${L.maxQ} olarak ayarlandı.`, 'warn'); q = L.maxQ; }
  if (how === 'type' && q < L.minQ) toast(`${p.name}: en az ${L.minQ} ${w} gerekli. Siparişi tamamlamadan önce artırın.`, 'err');
  if (line) line.q = q; else { S.cart.push({ id, q, u }); if (how === 'add') toast(`Sepete eklendi: ${p.name} · ${q} ${w}`, 'ok'); }
  commit();
}
function commit() { save(); renderChrome(); refreshDyn(); }

/* ================= 5. DOĞRULAMA (zorunlu fatura) ================= */
function tcOk(v) {
  if (!/^[1-9]\d{10}$/.test(v)) return false;
  const d = [...v].map(Number);
  const o = d[0] + d[2] + d[4] + d[6] + d[8], e = d[1] + d[3] + d[5] + d[7];
  return ((o * 7 - e) % 10 + 10) % 10 === d[9] && d.slice(0, 10).reduce((a, b) => a + b, 0) % 10 === d[10];
}
function vknOk(v) {
  if (!/^\d{10}$/.test(v)) return false;
  const d = [...v].map(Number); let s = 0;
  for (let i = 0; i < 9; i++) { const t = (d[i] + 9 - i) % 10; let x = (t * 2 ** (9 - i)) % 9; if (t !== 0 && x === 0) x = 9; s += x; }
  return (10 - (s % 10)) % 10 === d[9];
}
const telOk = v => /^0?5\d{9}$/.test(String(v).replace(/\D/g, '')) || /^0?[2-4]\d{9}$/.test(String(v).replace(/\D/g, ''));
const mailOk = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);
const FIELDS = {
  bireysel: [
    ['ad', 'Ad Soyad', v => v.trim().split(/\s+/).length >= 2 || 'Ad ve soyadınızı birlikte yazın'],
    ['tc', 'T.C. Kimlik No', v => tcOk(v.trim()) || 'Geçerli 11 haneli T.C. Kimlik No girin'],
    ['tel', 'Telefon', v => telOk(v) || 'Telefonu 05xx xxx xx xx biçiminde girin'],
    ['il', 'İl', v => !!v || 'İl seçin'], ['ilce', 'İlçe', v => !!v || 'İlçe seçin'],
    ['adres', 'Fatura Adresi', v => v.trim().length >= 10 || 'Mahalle, cadde, no ve daire bilgisiyle açık adres girin']
  ],
  ticari: [
    ['unvan', 'Firma Ünvanı', v => v.trim().length >= 3 || 'Firma ünvanını faturadaki gibi yazın'],
    ['vd', 'Vergi Dairesi', v => v.trim().length >= 2 || 'Vergi dairesini yazın'],
    ['vn', 'Vergi Numarası', v => vknOk(v.trim()) || tcOk(v.trim()) || '10 haneli geçerli vergi no (şahıs firmasında 11 haneli T.C.) girin'],
    ['yetkili', 'Yetkili Ad Soyad', v => v.trim().split(/\s+/).length >= 2 || 'Yetkilinin adını ve soyadını yazın'],
    ['tel', 'Yetkili Telefonu', v => telOk(v) || 'Telefonu 05xx xxx xx xx biçiminde girin'],
    ['il', 'İl', v => !!v || 'İl seçin'], ['ilce', 'İlçe', v => !!v || 'İlçe seçin'],
    ['adres', 'Fatura Adresi', v => v.trim().length >= 10 || 'Açık fatura adresini girin']
  ]
};
function faturaErrors(type, f) {
  const e = {}; for (const [k, , fn] of FIELDS[type]) { const r = fn(String(f?.[k] ?? '')); if (r !== true) e[k] = r; } return e;
}
function readForm(root) { const o = {}; $$('[data-k]', root).forEach(i => { o[i.dataset.k] = i.type === 'checkbox' ? i.checked : i.value; }); return o; }
function showErrs(root, errs) {
  $$('.f', root).forEach(f => { const i = $('[data-k]', f); if (!i) return; const m = errs[i.dataset.k]; f.classList.toggle('err', !!m); const em = $('.em', f); if (em) em.textContent = m || ''; });
  const first = $('.f.err [data-k]', root); if (first) { first.focus({ preventScroll: true }); first.scrollIntoView({ block: 'center', behavior: 'smooth' }); }
  return !Object.keys(errs).length;
}
function ilSelect(k, val, req = true) {
  return `<select data-k="${k}" data-il ${req ? 'required' : ''}><option value="">İl seçin</option>${Object.keys(ILLER).map(i => `<option ${i === val ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select>`;
}
function ilceSelect(k, il, val) {
  return `<select data-k="${k}" data-ilce><option value="">${il ? 'İlçe seçin' : 'Önce il seçin'}</option>${(ILLER[il] || []).map(i => `<option ${i === val ? 'selected' : ''}>${esc(i)}</option>`).join('')}</select>`;
}
function field(k, label, inner, opts = {}) {
  return `<div class="f ${opts.full ? 'f--full' : ''}"><label for="f-${opts.id || k}">${esc(label)} ${opts.opt ? '' : '<span class="req">*</span>'}</label>${inner.replace('data-k=', `id="f-${opts.id || k}" data-k=`)}${opts.hint ? `<span class="hint">${opts.hint}</span>` : ''}<span class="em" role="alert"></span></div>`;
}
function faturaForm(type, f = {}) {
  const inp = (k, ph, extra = '') => `<input data-k="${k}" value="${esc(f[k] || '')}" placeholder="${esc(ph)}" ${extra}>`;
  if (type === 'bireysel') return `<div class="form">
    ${field('ad', 'Ad Soyad', inp('ad', 'Faturadaki ad soyad', 'autocomplete="name"'))}
    ${field('tc', 'T.C. Kimlik No', inp('tc', '11 haneli', 'inputmode="numeric" maxlength="11"'), { hint: 'e-Arşiv fatura için zorunludur' })}
    ${field('tel', 'Telefon', inp('tel', '05xx xxx xx xx', 'inputmode="tel" autocomplete="tel"'))}
    ${field('il', 'İl', ilSelect('il', f.il))}
    ${field('ilce', 'İlçe', ilceSelect('ilce', f.il, f.ilce))}
    ${field('adres', 'Fatura Adresi', `<textarea data-k="adres" placeholder="Mahalle, cadde/sokak, bina no, daire">${esc(f.adres || '')}</textarea>`, { full: true })}
  </div>`;
  return `<div class="form">
    ${field('unvan', 'Firma Ünvanı', inp('unvan', 'Örn. Yıldız Gıda Ltd. Şti.'), { full: true })}
    ${field('vd', 'Vergi Dairesi', inp('vd', 'Örn. Şişli'))}
    ${field('vn', 'Vergi Numarası', inp('vn', '10 haneli VKN', 'inputmode="numeric" maxlength="11"'), { hint: 'Şahıs firmasında 11 haneli T.C. Kimlik No' })}
    ${field('yetkili', 'Yetkili Ad Soyad', inp('yetkili', 'Yetkili kişi'))}
    ${field('tel', 'Yetkili Telefonu', inp('tel', '05xx xxx xx xx', 'inputmode="tel"'))}
    ${field('il', 'İl', ilSelect('il', f.il))}
    ${field('ilce', 'İlçe', ilceSelect('ilce', f.il, f.ilce))}
    ${field('adres', 'Fatura Adresi', `<textarea data-k="adres" placeholder="Açık fatura adresi">${esc(f.adres || '')}</textarea>`, { full: true })}
  </div>`;
}

/* ================= 6. ORTAK BİLEŞENLER ================= */
function toast(msg, kind = '') {
  const t = document.createElement('div'); t.className = 'toast ' + (kind ? 'toast--' + kind : '');
  const ic = { ok: 'circle-check', err: 'circle-exclamation', warn: 'triangle-exclamation' }[kind] || 'circle-info';
  t.innerHTML = `<i class="fa-solid fa-${ic}"></i><span></span>`; t.lastChild.textContent = msg;
  $('#toasts').appendChild(t); setTimeout(() => t.remove(), 4200);
}
function modal(html) { $('#modalC').innerHTML = `<button class="x" style="position:absolute;right:12px;top:12px" data-act="closemodal" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button>` + html; $('#modal').classList.add('on'); }
const closeModal = () => $('#modal').classList.remove('on');
const img = (p, cls = '') => p.img
  ? `<img class="${cls}" src="img/p/${esc(p.img)}.webp" srcset="img/p/${esc(p.img)}.webp 1x, img/p/${esc(p.img)}@2x.webp 2x" alt="${esc(p.name)}" decoding="async" width="300" height="300">`
  : `<div class="pc__ph"><i class="fa-solid fa-${catById(p.cat).ico}"></i></div>`;
function stepper(p, q, sm, u) {
  u = u || p.def; const err = qtyErr(p, q, u), du = `data-u="${u}"`;
  return `<div class="step ${err ? 'bad' : ''}" data-step="${esc(p.id)}"><button data-act="dec" data-id="${esc(p.id)}" ${du} aria-label="Azalt"><i class="fa-solid ${q <= lim(p, S.mode, u).minQ ? 'fa-trash-can' : 'fa-minus'}"></i></button><input type="number" inputmode="numeric" value="${q}" data-qty="${esc(p.id)}" ${du} aria-label="${uWord(u)} sayısı"><button data-act="inc" data-id="${esc(p.id)}" ${du} aria-label="Artır"><i class="fa-solid fa-plus"></i></button></div>${sm ? '' : `${err ? `<div class="qnote err">${esc(err)}</div>` : ''}`}`;
}
/* Ürün kartı — yumuşak zeminli görsel sahne, marka, ad, kuruşu küçük fiyat, satır içi sepet düğmesi */
const priceHtml = n => { const [i, d] = tl(n).replace(' ₺', '').split(','); return `<span class="price"><span class="price__i">${i}</span><span class="price__d">,${d} ₺</span></span>`; };
function fab(p) {
  const l = inCart(p.id);
  if (!l) return `<button class="add-btn" data-act="add" data-id="${esc(p.id)}" aria-label="${esc(p.name)} sepete ekle"><i class="fa-solid fa-plus"></i></button>`;
  const err = qtyErr(p, l.q);
  return `<div class="stepper ${err ? 'stepper--bad' : ''}"><button class="stepper__btn" data-act="dec" data-id="${esc(p.id)}" aria-label="Azalt"><i class="fa-solid ${l.q <= lim(p).minQ ? 'fa-trash-can' : 'fa-minus'}"></i></button><span class="stepper__qty" aria-live="polite">${l.q}</span><button class="stepper__btn" data-act="inc" data-id="${esc(p.id)}" aria-label="Artır"><i class="fa-solid fa-plus"></i></button></div>`;
}
function cardNote(p) { const l = inCart(p.id), err = l && qtyErr(p, l.q); return `<span class="p-card__note ${err ? 'is-err' : ''}">${err ? `<i class="fa-solid fa-circle-exclamation"></i>${esc(err)}` : ''}</span>`; }
const isFav = id => (S.fav || []).includes(id);
function card(p) {
  const price = unitPrice(p), sale = p.old && !isDealer();
  const tags = [sale ? `<span class="tag tag--sale">%${Math.round((1 - p.price / p.old) * 100)}</span>` : '', p.pts ? `<span class="tag tag--pts"><i class="fa-solid fa-coins"></i>+${p.pts} puan</span>` : '', p.imp ? '<span class="tag tag--new">Yeni</span>' : ''].join('');
  return `<article class="p-card">
    <div class="p-card__media">
      <a class="p-card__img" href="#urun" data-act="pd" data-id="${esc(p.id)}" tabindex="-1" aria-hidden="true">${img(p)}</a>
      ${tags ? `<span class="p-card__tags">${tags}</span>` : ''}
      <button class="p-card__fav ${isFav(p.id) ? 'on' : ''}" data-act="fav" data-id="${esc(p.id)}" aria-label="Favorilere ekle" aria-pressed="${isFav(p.id)}"><i class="fa-${isFav(p.id) ? 'solid' : 'regular'} fa-heart"></i></button>
      <a class="p-card__quick" href="#urun" data-act="pd" data-id="${esc(p.id)}">Ürünü incele <i class="fa-solid fa-arrow-right"></i></a>
    </div>
    <div class="p-card__body">
      <span class="p-card__brand">${esc(p.brand)}</span>
      <a class="p-card__name" href="#urun" data-act="pd" data-id="${esc(p.id)}">${esc(p.name)}</a>
      <div class="p-card__foot">
        <div class="p-card__price">${sale ? `<span class="p-card__old"><s>${tl(p.old)}</s></span>` : isDealer() ? '<span class="p-card__old p-card__old--dealer">Bayi fiyatı</span>' : '<span class="p-card__old"></span>'}${priceHtml(price)}</div>
        <div class="p-card__cart" data-fab="${esc(p.id)}">${fab(p)}</div>
      </div>
      ${S.mode === 'ticari' && !isDealer() ? '<a class="p-card__dealer" href="#ticari"><i class="fa-solid fa-lock"></i>Bayi fiyatı için giriş yapın</a>' : ''}
      ${cardNote(p)}
    </div></article>`;
}
function giftBar(c, compact) {
  if (!c.promos.length) return '';
  return c.promos.map(p => `<div class="gift ${p.ok ? 'done' : ''}">
    <span class="gift__ic"><i class="fa-solid fa-${p.gift.icon}"></i></span>
    <div class="gift__t"><b>${p.ok ? `Tebrikler! ${esc(p.gift.name)} sepetinize hediye olarak eklendi.` : `${esc(p.gift.name)} hediyesi için ${tl(p.left)} daha ekleyin`}</b>
      <span>${esc(p.desc)} · ${fdate(p.start)}–${fdate(p.end)}</span><div class="bar"><i style="width:${p.pct}%"></i></div></div>
    ${compact ? '' : `<a class="btn btn--sm ${p.ok ? 'btn--ok' : 'btn--ghost'}" href="#sepet">${p.ok ? 'Sepete git' : 'Alışverişe devam'}</a>`}
  </div>`).join('<div style="height:8px"></div>');
}

/* ---------- üst kabuk ---------- */
/* çerez bandı · panel › Site Ayarları › Bakım Modu › Çerez bandı (anahtar azem-cerez); sol altta kart, mobilde altta tam genişlik */
function cerezBandi() {
  let v = null; try { v = localStorage.getItem('azem-cerez'); } catch (e) {}
  if (v || document.getElementById('czBand')) return;
  const b = document.createElement('div'); b.id = 'czBand'; b.className = 'cz-band'; b.setAttribute('role', 'region'); b.setAttribute('aria-label', 'Çerez bildirimi');
  b.innerHTML = `<span><i class="fa-solid fa-cookie-bite"></i> Sitemizde deneyiminizi iyileştirmek için çerezler kullanıyoruz. <a href="yasal-metinler.html#cerez-politikasi">Çerez Politikası</a></span><span class="cz-band__a"><button type="button" data-cz="red">Reddet</button><button type="button" data-cz="kabul">Kabul Et</button></span>`;
  b.addEventListener('click', e => { const x = e.target.closest('[data-cz]'); if (!x) return; try { localStorage.setItem('azem-cerez', x.dataset.cz + ':' + new Date().toISOString()); } catch (er) {} b.remove(); });
  document.body.prepend(b);
}
function renderChrome() {
  const c = calc(), u = userObj();
  $$('.modesw button').forEach(b => { b.classList.toggle('on', b.dataset.v === S.mode); b.setAttribute('aria-selected', b.dataset.v === S.mode); }); $$('.modesw').forEach(m => m.dataset.mode = S.mode);
  const nf = (S.fav || []).length;
  $('#accBtn').innerHTML = `<span class="hact__ic"><i class="fa-${u ? 'solid' : 'regular'} fa-${S.user?.type === 'ticari' ? 'user-tie' : 'user'}"></i></span><span class="hact__tx"><small>${u ? (S.user.type === 'ticari' ? 'Bayi hesabı' : 'Merhaba') : 'Giriş Yap'}</small><b>${u ? esc(S.user.type === 'ticari' ? u.code : u.name.split(' ')[0]) : 'Hesabım'}</b></span>`;
  $('#favBtn').innerHTML = `<span class="hact__ic"><i class="fa-regular fa-heart"></i>${nf ? `<span class="cnt">${nf}</span>` : ''}</span>`;
  $('#cartBtn').innerHTML = `<span class="hact__ic"><i class="fa-solid fa-basket-shopping"></i>${S.cart.length ? `<span class="cnt">${S.cart.length}</span>` : ''}</span><span class="hact__tx"><small>Sepetim</small><b>${tl(c.total)}</b></span>`;
  $('#hdrNav').innerHTML = CATS.map(k => `<a class="cnav__a ${V.view === 'kategori' && V.list.cat === k.id ? 'on' : ''}" href="#kategori" data-act="list" data-v="cat" data-id="${k.id}">${esc(k.name)}</a>`).join('');
  $('#hdrQuick').innerHTML = `<a class="qnav__a ${V.view === 'kategori' && V.list.pts ? 'on' : ''}" href="#kategori" data-act="list" data-v="pts"><i class="fa-solid fa-coins"></i>Puan Kazandıranlar</a><a class="qnav__a qnav__deal ${V.view === 'kategori' && V.list.sale ? 'on' : ''}" href="#kategori" data-act="list" data-v="sale"><i class="fa-solid fa-bolt"></i>Bugünün Fırsatı</a>`;
  if ($('#svcLinks')) $('#svcLinks').innerHTML = (S.mode === 'ticari'
      ? (isDealer() ? `<span class="svc__note"><i class="fa-solid fa-circle-check"></i>${esc(u.firm)} · bayi fiyatları geçerli</span>` : `<a class="svc__note" href="#ticari"><i class="fa-solid fa-lock"></i>Bayi fiyatı için giriş yapın</a>`)
      : (!S.user ? `<a href="#bireysel">Giriş Yap / Üye Ol</a>` : ''))
    + `<a href="#kategori" data-act="list" data-v="pts">Puan Kazan</a><a href="#kargo-takip">Kargo Takip</a><a href="#excel">Ürün Yükle</a><a href="#iletisim">Yardım &amp; İletişim</a>`;
  const bc = $('#bcnt'); bc.hidden = !S.cart.length; bc.textContent = S.cart.length;
  $$('.bnav [data-nav]').forEach(b => b.classList.toggle('on', b.dataset.nav === V.view || (b.dataset.nav === 'hesabim' && ['bireysel', 'ticari', 'hesabim'].includes(V.view))));
}
/* Tüm Kategoriler mega paneli: solda kategoriler, sağda seçili kategorinin alt kategorileri ve öne çıkan ürünleri */
function megaHtml(cid) {
  const k = catById(cid), ps = allProducts().filter(p => p.cat === cid), subs = [...new Set(ps.map(p => p.sub))];
  return `<div class="mega__list">${CATS.map(c => `<a href="#kategori" class="${c.id === cid ? 'on' : ''}" data-act="list" data-v="cat" data-id="${c.id}" data-mega="${c.id}"><span class="catm__ic"><i class="fa-solid fa-${c.ico}"></i></span><b>${esc(c.name)}</b><i class="fa-solid fa-chevron-right"></i></a>`).join('')}</div>
  <div class="mega__pane"><div class="mega__head"><b>${esc(k.name)}</b><a href="#kategori" data-act="list" data-v="cat" data-id="${cid}">Tümünü gör (${ps.length}) <i class="fa-solid fa-arrow-right"></i></a></div>
  <div class="mega__subs">${subs.map(sb => `<a href="#kategori" data-act="list" data-v="sub" data-id="${cid}" data-sub="${esc(sb)}">${esc(sb)}</a>`).join('')}</div>
  <div class="mega__picks">${ps.filter(p => p.img).slice(0, 3).map(p => `<a href="#urun" data-act="pd" data-id="${esc(p.id)}"><img src="img/p/${esc(p.img)}.webp" alt="" width="80" height="80"><span>${esc(p.name)}</span><b>${tl(unitPrice(p))}</b></a>`).join('')}</div></div>`;
}
/* sepet/kart değişiminde sayfayı bütünüyle çizmeden dinamik parçaları tazele */
function refreshDyn() {
  if (['sepet', 'odeme', 'hesabim', 'ticari', 'kargo', 'hizli-siparis', 'favoriler-listelerim', 'urun'].includes(V.view)) return render(true);
  $$('[data-buy]').forEach(el => { const p = prod(el.dataset.buy); const l = inCart(p.id); el.innerHTML = l ? stepper(p, l.q, false) : buyBtn(p); });
  $$('[data-fab]').forEach(el => { const p = prod(el.dataset.fab); el.innerHTML = fab(p); el.closest('.p-card').querySelector('.p-card__note').outerHTML = cardNote(p); });
  const g = $('#giftCard'); if (g) g.outerHTML = giftCard();
  $$('[data-ann]').forEach(el => { el.innerHTML = annMsgs()[+el.dataset.ann] || ''; });
}
const buyBtn = p => `<button class="btn btn--block" data-act="add" data-id="${esc(p.id)}"><i class="fa-solid fa-basket-shopping"></i>Sepete Ekle</button>`;

/* ================= 7. SAYFALAR ================= */
const P = {};
/* ---------- 7.1 Ana sayfa (A101 hattı) ---------- */
function annMsgs() {
  const c = calc(), p = c.promos[0];
  return [
    '<i class="fa-solid fa-truck-fast"></i>' + (c.sub && c.sub < FREE_SHIP ? `Ücretsiz kargoya ${tl(FREE_SHIP - c.sub)} kaldı` : '10.000 TL ve üzeri alışverişlerde kargo ücretsiz!'),
    '<i class="fa-solid fa-gift"></i>' + (p ? (p.ok ? `Tebrikler! ${esc(p.gift.name)} sepetinize hediye eklendi` : `${esc(p.gift.name)} hediyesine ${tl(p.left)} kaldı`) : 'Dönemsel kampanyaları kaçırmayın'),
    '<i class="fa-solid fa-coins"></i>Puan kazandıran ürünlerde puanınızı sepette TL olarak düşün'
  ];
}
function giftCard() {
  const c = calc(), p = c.promos[0] || PROMOS[0], st = c.promos.find(x => x.id === p.id), ps = promoState(p);
  const pct = st ? st.pct : 0;
  return `<a class="promo-card" id="giftCard" href="#sepet">
    <span class="promo-card__media promo-card__media--gift"><span class="gift-art"><i class="fa-solid fa-${p.gift.icon}"></i><b>HEDİYE</b></span>
      <span class="promo-card__period">${ps === 'active' ? '' : ps === 'soon' ? 'Yakında · ' : 'Sona erdi · '}${fdate(p.start)}–${fdate(p.end)}</span></span>
    <span class="promo-card__body"><span class="promo-card__text"><span class="promo-card__kicker">${esc(p.title)}</span>
      <span class="bar"><i style="width:${pct}%"></i></span>
      <span class="promo-card__cta">${st ? (st.ok ? 'Hediye sepetinizde' : `${tl(st.left)} kaldı`) : 'Kampanyayı incele'}</span></span>
      <span class="promo-card__arrow"><i class="fa-solid fa-arrow-right"></i></span></span></a>`;
}
function railSec(id, title, items, bg, more) {
  return `<section class="sec ${bg ? 'sec--bg' : ''}"><div class="wrap">
    <div class="sec-head"><h2 class="sec-head__title">${esc(title)}</h2><div class="sec-head__tools">${more ? `<a class="sec-head__more" href="#kategori" ${more}>Tümünü gör</a>` : ''}<button class="icon-btn rail-arrows" data-act="rail" data-v="-1" data-rail="${id}" aria-label="Önceki"><i class="fa-solid fa-chevron-left"></i></button><button class="icon-btn rail-arrows" data-act="rail" data-v="1" data-rail="${id}" aria-label="Sonraki"><i class="fa-solid fa-chevron-right"></i></button></div></div>
    <div class="rail" id="${id}">${items.map(card).join('')}</div></div></section>`;
}
const SLIDES = 4;
P.anasayfa = () => {
  const all = allProducts();
  const pic = (n, alt) => `<picture><source media="(max-width: 767px)" srcset="img/b/${n}.webp 1x, img/b/${n}@2x.webp 2x"><img src="img/b/${n}-genis.webp" srcset="img/b/${n}-genis.webp 1x, img/b/${n}-genis@2x.webp 2x" alt="${esc(alt)}" width="1176" height="440"></picture>`;
  const p0 = calc().promos[0] || PROMOS[0];
  const byCat = id => all.filter(p => p.cat === id).slice(0, 12);
  const T = !isDealer();
  const stories = S.mode === 'ticari' ? [
    ['t:hizli', 'bolt', 'Hızlı Toplu Sipariş', 'BAYİ', 'story--featured'],
    ['t:cari', 'wallet', 'Cari Hesabım'],
    ['all', 'tags', 'Bayi Fiyatları'],
    ['sale', 'boxes-stacked', 'Koli Kampanyaları'],
    ['t:sip', 'clock-rotate-left', 'Sipariş Geçmişi'],
    ['pts', 'coins', 'Bayi Puanları', '', 'story--pts'],
    ...CATS.map(k => ['cat', k.ico, k.name, '', '', k.id])
  ] : [
    ['sale', 'bolt', 'Bugünün Fırsatı', 'FIRSAT', 'story--featured'],
    ['pts', 'coins', 'Puan Kazan', '', 'story--pts'],
    ...CATS.map(k => ['cat', k.ico, k.name, '', '', k.id]),
    ['kurumsal', 'headset', 'Yardım']
  ];
  const storyLink = ([v, , , , , id]) => v.startsWith('t:') ? `href="#ticari" data-act="tgo" data-v="${v.slice(2)}"` : v === 'kurumsal' ? 'href="#sss"' : `href="#kategori" data-act="list" data-v="${v}" ${id ? `data-id="${id}"` : ''}`;
  return `
  <section class="sec sec--stories"><div class="wrap">
    <div class="story-strip">
      <button class="icon-btn rail-arrows" data-act="rail" data-v="-1" data-rail="storyRail" aria-label="Önceki"><i class="fa-solid fa-chevron-left"></i></button>
      <div class="rail rail--story" id="storyRail">${stories.map(st => { const [, ic, l, badge, cls] = st; return `<a class="story ${cls || ''}" ${storyLink(st)}><span class="story__ring"><i class="fa-solid fa-${ic} story__icon"></i>${badge ? `<span class="story__badge">${badge}</span>` : ''}</span><span class="story__label">${esc(l)}</span></a>`; }).join('')}</div>
      <button class="icon-btn rail-arrows" data-act="rail" data-v="1" data-rail="storyRail" aria-label="Sonraki"><i class="fa-solid fa-chevron-right"></i></button>
    </div>
  </div></section>

  <section class="sec sec--flush"><div class="wrap">
    <div class="hero" id="slider" aria-roledescription="carousel" aria-label="Kampanyalar">
      <div class="hero__frame"><div class="hero__track" id="slides">
        <div class="hero__slide hero__slide--panel hero__slide--gift">
          <div class="hero__content"><span class="eyebrow">Dönemsel kampanya · ${fdate(p0.start)}–${fdate(p0.end)}</span><h2 class="hero__title">${esc(p0.title)}</h2><p class="hero__text">${esc(p0.desc)} Şart sağlanınca hediye sepete 0 TL olarak eklenir.</p><a class="btn btn--white" href="#kategori" data-act="list" data-v="all">Alışverişe başla <i class="fa-solid fa-arrow-right"></i></a></div>
          <span class="hero__art"><i class="fa-solid fa-${p0.gift.icon}"></i></span>
        </div>
        <a class="hero__slide" href="#kategori" data-act="list" data-v="cat" data-id="2">${pic('hero-kurukahveci', 'Kurukahveci Mehmet Efendi Türk kahvesi kampanyası')}</a>
        <a class="hero__slide" href="#kategori" data-act="list" data-v="all">${pic('hero-365-gun', '365 gün uygun fiyat')}</a>
        <div class="hero__slide hero__slide--panel hero__slide--depo">
          <img class="hero__bg" src="img/b/hero-depo.webp" srcset="img/b/hero-depo.webp 1x, img/b/hero-depo@2x.webp 2x" alt="">
          <div class="hero__content"><span class="eyebrow">Ticari müşteriler</span><h2 class="hero__title">Mağazadaki cari hesabınız artık online</h2><p class="hero__text">Azem'in verdiği kullanıcı adıyla girin: cari, vade, bayi fiyatı ve koli bazlı hızlı sipariş.</p><a class="btn btn--white" href="#ticari">Bayi girişi <i class="fa-solid fa-arrow-right"></i></a></div>
        </div>
      </div></div>
      <div class="hero__controls">
        <button class="icon-btn" data-act="slide" data-v="-1" aria-label="Önceki slayt"><i class="fa-solid fa-chevron-left"></i></button>
        <span class="hero__counter" id="heroCount" aria-live="polite">${V.slide + 1}/${SLIDES}</span>
        <button class="icon-btn" data-act="pause" aria-label="Otomatik geçişi durdur" id="heroPause"><i class="fa-solid fa-${V.paused ? 'play' : 'pause'}"></i></button>
        <button class="icon-btn" data-act="slide" data-v="1" aria-label="Sonraki slayt"><i class="fa-solid fa-chevron-right"></i></button>
      </div>
    </div>
  </div></section>

  <div class="announce" role="region" aria-label="Duyurular"><div class="wrap announce__inner">${annMsgs().map((m, i) => `<span class="announce__msg ${i === V.ann ? 'is-active' : ''}" data-ann="${i}">${m}</span>`).join('')}</div></div>

  <section class="sec sec--bg"><div class="wrap">
    <div class="sec-head"><div><h2 class="sec-head__title">Popüler Kategoriler</h2><p class="sec-head__sub">Toptan ürün yelpazemize kategori kategori göz atın</p></div><a class="sec-head__more" href="#kategori" data-act="list" data-v="all">Tüm ürünler</a></div>
    <div class="vcats">${CATS.map(k => { const n = all.filter(x => x.cat === k.id).length; return `<a class="vcat" href="#kategori" data-act="list" data-v="cat" data-id="${k.id}">
      <img src="img/c/cat-${k.id}.webp" srcset="img/c/cat-${k.id}.webp 1x, img/c/cat-${k.id}@2x.webp 2x" alt="${esc(k.name)} kategorisinden ürünler" width="320" height="360" decoding="async">
      <span class="vcat__tx"><span><b>${esc(k.name)}</b><small>${n} ürün</small></span><span class="vcat__go"><i class="fa-solid fa-arrow-right"></i></span></span></a>`; }).join('')}
      <a class="vcat vcat--all" href="#kategori" data-act="list" data-v="all"><span class="vcat__allin"><span class="vcat__ic"><i class="fa-solid fa-boxes-stacked"></i></span><b>Tüm ürünler</b><small>${all.length} ürün · ${CATS.length} kategori</small><span class="btn btn--white btn--sm">Kataloğu aç <i class="fa-solid fa-arrow-right"></i></span></span></a></div>
  </div></section>

  <section class="sec"><div class="wrap">
    <div class="sec-head"><h2 class="sec-head__title">Kampanyalar</h2><div class="sec-head__tools"><label class="simdate">Prototip tarihi <select data-act="simdate">${[['', 'Bugün'], ['2026-11-20', '20.11.2026'], ['2026-12-20', '20.12.2026'], ['2027-01-10', '10.01.2027']].map(([v, l]) => `<option value="${v}" ${S.simDate === (v || null) ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
    <div class="promo-row">
      ${giftCard()}
      <a class="promo-card" href="#kategori" data-act="list" data-v="pts"><span class="promo-card__media promo-card__media--pts"><span class="pts-art"><i class="fa-solid fa-coins"></i><b>1 puan = ${tl(PT_TL)}</b></span></span>
        <span class="promo-card__body"><span class="promo-card__text"><span class="promo-card__kicker">Puan kazandıran ürünler</span><span class="promo-card__cta">Puanı sepette düş</span></span><span class="promo-card__arrow"><i class="fa-solid fa-arrow-right"></i></span></span></a>
      <a class="promo-card" href="#kategori" data-act="list" data-v="cat" data-id="6"><span class="promo-card__media"><img src="img/b/kampanya-domestos@2x.webp" alt="Domestos çamaşır suyu kampanyası" width="640" height="360"></span>
        <span class="promo-card__body"><span class="promo-card__text"><span class="promo-card__kicker">Deterjan, Temizlik</span><span class="promo-card__cta">İncele</span></span><span class="promo-card__arrow"><i class="fa-solid fa-arrow-right"></i></span></span></a>
      <a class="promo-card" href="#ticari"><span class="promo-card__media"><img src="img/b/hero-depo.webp" alt="Azem Toptan deposu" width="1176" height="661"></span>
        <span class="promo-card__body"><span class="promo-card__text"><span class="promo-card__kicker">Ticari müşteriler</span><span class="promo-card__cta">Bayi girişi</span></span><span class="promo-card__arrow"><i class="fa-solid fa-arrow-right"></i></span></span></a>
    </div>
  </div></section>

  ${railSec('rSale', 'Haftanın Fırsatları', all.filter(p => p.old).slice(0, 12), true, 'data-act="list" data-v="sale"')}
  ${railSec('rPts', 'Puan Kazandıran Ürünler', all.filter(p => p.pts).slice(0, 12), false, 'data-act="list" data-v="pts"')}
  <section class="sec sec--assure sec--assure-mid"><div class="wrap">
    <div class="assure">
      ${[['shield-halved', 'Güvenli Alışveriş', '256-bit SSL ve 3D Secure ile korunan ödeme'], ['truck-fast', 'Ücretsiz Kargo', '10.000 TL ve üzeri siparişlerde, 1-3 iş gününde kapınızda'], ['tags', 'Günlük Mega İndirimler', 'Her gün yenilenen fırsatlar ve dönemsel hediyeler'], ['hand-holding-dollar', 'Piyasanın En İyi Fiyatı', 'Toptan fiyat, mağaza güvencesiyle']].map(([ic, t, d], i) => `<div class="assure__item"><span class="assure__no">0${i + 1}</span><span class="assure__ic"><i class="fa-solid fa-${ic}"></i></span><b>${t}</b><span>${d}</span><i class="fa-solid fa-${ic} assure__wm" aria-hidden="true"></i></div>`).join('')}
    </div>
  </div></div></section>
  ${railSec('rDrink', 'İçecekler', byCat(2), true, 'data-act="list" data-v="cat" data-id="2"')}

  <section class="sec"><div class="wrap">
    <div class="biz">
      <div class="biz__copy">
        <span class="biz__kick"><i class="fa-solid fa-store"></i>Ticari müşteriler</span>
        <h2 class="biz__title">İşletmeniz için toptan alışveriş, tek panelde</h2>
        <ul class="biz__list">
          <li><i class="fa-solid fa-tags"></i><span><b>Bayi fiyatları</b>Giriş yaptığınız an tüm katalogda geçerli</span></li>
          <li><i class="fa-solid fa-wallet"></i><span><b>Cari hesap ve vade</b>Mağazadaki hesabınız online, vadeli ödeme</span></li>
          <li><i class="fa-solid fa-bolt"></i><span><b>Hızlı toplu sipariş</b>Ürün kodu ve adetle tek seferde sepete</span></li>
        </ul>
        <div class="biz__cta"><a class="btn btn--white" href="#ticari">Bayi girişi <i class="fa-solid fa-arrow-right"></i></a><a class="btn btn--glass" href="#iletisim" data-act="ctab-go" data-v="bayi">Bayi hesabı talep et</a></div>
      </div>
      <div class="biz__visual">
        <img src="img/b/hero-depo.webp" srcset="img/b/hero-depo.webp 1x, img/b/hero-depo@2x.webp 2x" alt="Azem Toptan deposu" width="1176" height="661">
        <div class="biz__float biz__float--a"><span class="biz__fi"><i class="fa-solid fa-wallet"></i></span><span><small>Cari hesap</small><b>Vade 30 gün</b></span></div>
        <div class="biz__float biz__float--b"><span class="biz__fi biz__fi--ok"><i class="fa-solid fa-truck-fast"></i></span><span><small>Siparişiniz</small><b>Kargoya verildi</b></span></div>
        <div class="biz__float biz__float--c"><b>%6</b><small>bayi iskontosu</small></div>
      </div>
    </div>
  </div></section>

  ${railSec('rFood', 'Temel Gıda', byCat(4), true, 'data-act="list" data-v="cat" data-id="4"')}
  ${railSec('rClean', 'Temizlik Ürünleri', byCat(6), false, 'data-act="list" data-v="cat" data-id="6"')}
  ${railSec('rSnack', 'Atıştırmalık', byCat(3), true, 'data-act="list" data-v="cat" data-id="3"')}

  <section class="sec"><div class="wrap">
    <div class="nl">
      <span class="nl__ring nl__ring--1"></span><span class="nl__ring nl__ring--2"></span>
      <div class="nl__copy">
        <span class="nl__ic"><i class="fa-solid fa-envelope-open-text"></i></span>
        <h2 class="nl__title">İndirimleri ilk siz yakalayın</h2>
        <p class="nl__text">E-bültene ücretsiz abone olun; yeni kampanya ve ürünlerden anında haberdar olun.</p>
        <div class="nl__chips"><span><i class="fa-solid fa-bolt"></i>Haftalık fırsatlar</span><span><i class="fa-solid fa-gift"></i>Dönemsel hediyeler</span><span><i class="fa-solid fa-coins"></i>Puan kampanyaları</span></div>
      </div>
      <form class="nl-box" id="nlForm" novalidate>
        <label class="nl-box__lbl" for="nlMail">E-posta adresiniz</label>
        <div class="nl-box__row"><span class="nl-box__field"><i class="fa-regular fa-envelope"></i><input id="nlMail" type="email" placeholder="ornek@eposta.com" autocomplete="email"></span><button type="submit">Abone ol <i class="fa-solid fa-arrow-right"></i></button></div>
        <label class="nl-box__chk"><input type="checkbox" id="nlKvkk"><span>KVKK kapsamında tarafıma ticari elektronik ileti gönderilmesini kabul ediyorum.</span></label>
        <span class="nl-box__err" id="nlErr" role="alert"></span>
      </form>
    </div>
  </div></section>

`;
};

/* ---------- 7.2 Liste ---------- */
const WB = [['w1', '1 kg altı', g => g < 1000], ['w2', '1–5 kg', g => g >= 1000 && g < 5000], ['w3', '5–10 kg', g => g >= 5000 && g < 10000], ['w4', '10 kg ve üzeri', g => g >= 10000]];
function listItems() {
  const f = V.list, q = norm(f.q);
  let a = allProducts().filter(p => (!f.cat || p.cat === f.cat) && (!q || norm(p.name + ' ' + p.brand + ' ' + p.code + ' ' + p.sub).includes(q)));
  const base = a;
  if (f.subs.length) a = a.filter(p => f.subs.includes(p.sub));
  if (f.brands.length) a = a.filter(p => f.brands.includes(p.brand));
  if (f.w.length) a = a.filter(p => f.w.some(k => WB.find(w => w[0] === k)[2](p.g)));
  if (f.fav) a = a.filter(p => isFav(p.id)); if (f.pts) a = a.filter(p => p.pts); if (f.sale) a = a.filter(p => p.old); if (f.imp) a = a.filter(p => p.imp); if (f.stock) a = a.filter(p => stockOf(p) > 0);
  const s = { asc: (x, y) => unitPrice(x) - unitPrice(y), desc: (x, y) => unitPrice(y) - unitPrice(x), wa: (x, y) => x.g - y.g, pts: (x, y) => y.pts - x.pts, az: (x, y) => x.name.localeCompare(y.name, TR) }[f.sort];
  if (s) a = [...a].sort(s);
  return { a, base };
}
P.kategori = () => {
  const f = V.list, { a, base } = listItems();
  const title = f.q ? `“${f.q}” için sonuçlar` : f.cat ? catById(f.cat).name : f.fav ? 'Favorilerim' : f.pts ? 'Puan Kazandıran Ürünler' : f.sale ? 'Haftanın Fırsatları' : f.imp ? 'Excel ile Eklenen Ürünler' : 'Tüm Ürünler';
  const cnt = (arr, key) => arr.reduce((m, p) => (m[p[key]] = (m[p[key]] || 0) + 1, m), {});
  const subs = cnt(base, 'sub'), brands = cnt(base, 'brand');
  const chk = (grp, v, label, on, n) => `<label class="chk"><input type="checkbox" data-act="flt" data-g="${grp}" value="${esc(v)}" ${on ? 'checked' : ''}>${esc(label)}${n != null ? `<small>${n}</small>` : ''}</label>`;
  return `<div class="pagehead"><div class="wrap"><h1>${esc(title)}</h1><p>${a.length} ürün · Fiyatlar ${isDealer() ? 'bayi fiyatıdır (KDV dahil)' : 'KDV dahildir'}</p></div></div>
  <div class="wrap"><div class="crumb"><a href="#anasayfa">Ana Sayfa</a>›<span>${esc(title)}</span></div>
  <div class="list">
    <aside class="filters" id="filters" aria-label="Filtreler">
      <div style="display:flex;justify-content:space-between;align-items:center"><b style="font-size:16px">Filtreler</b><span><button class="lnk" data-act="fclear">Hepsini temizle</button> <button class="x fbtn" data-act="closeall" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button></span></div>
      <div class="fg"><h4>Kategori</h4>${chk('cat', '', 'Tümü', !f.cat)}${CATS.map(k => chk('cat', k.id, k.name, f.cat === k.id)).join('')}</div>
      <div class="fg"><h4>Alt kategori</h4>${Object.entries(subs).map(([k, n]) => chk('subs', k, k, f.subs.includes(k), n)).join('')}</div>
      <div class="fg"><h4>Kampanya</h4>${chk('pts', 1, 'Puan kazandıranlar', f.pts)}${chk('sale', 1, 'İndirimli ürünler', f.sale)}${S.imported.length ? chk('imp', 1, 'Excel ile eklenenler', f.imp) : ''}</div>
      <div class="fg"><h4>Marka</h4>${Object.entries(brands).sort().map(([k, n]) => chk('brands', k, k, f.brands.includes(k), n)).join('')}</div>
    </aside>
    <div>
      <div class="toolbar">
        <div class="chips">
          <button class="chip fbtn" data-act="filters"><i class="fa-solid fa-sliders"></i>Filtrele</button>
          <button class="chip ${f.pts ? 'on' : ''}" data-act="qchip" data-v="pts"><i class="fa-solid fa-coins"></i>Puanlı</button>
          <button class="chip ${f.sale ? 'on' : ''}" data-act="qchip" data-v="sale"><i class="fa-solid fa-bolt"></i>İndirimli</button>
        </div>
        <label><span class="sr">Sırala</span><select data-act="sort">${[['rec', 'Önerilen'], ['asc', 'Fiyat: artan'], ['desc', 'Fiyat: azalan'], ['pts', 'En çok puan']].map(([v, l]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      ${a.length ? `<div class="grid grid--4">${a.map(card).join('')}</div>` : `<div class="empty card"><i class="fa-solid fa-magnifying-glass"></i><p><b>Bu filtrelerle ürün bulunamadı.</b><br>Filtreleri azaltmayı deneyin.</p><button class="btn btn--ghost" data-act="fclear">Filtreleri temizle</button></div>`}
    </div>
  </div></div>`;
};

/* ---------- 7.3 Ürün detay ---------- */
P.urun = () => {
  const p = prod(V.pid) || allProducts()[0]; V.pid = p.id;
  const k = catById(p.cat), l = inCart(p.id), c = calc();
  const lb = lim(p, 'bireysel'), lt = lim(p, 'ticari'), price = unitPrice(p);
  const tab = V.tab.urun || 'acik';
  const pr = c.promos[0];
  const lrow = (lbl, L, cur) => `<div class="limrow ${cur ? 'cur' : ''}"><span>${lbl}${cur ? ' · geçerli' : ''}</span><b class="nowrap">${wt(L.minQ * p.g, p.liq)} – ${wt(L.maxQ * p.g, p.liq)}</b></div><div class="limrow ${cur ? 'cur' : ''}" style="border-top:0;padding-top:0;font-weight:500"><span class="muted">Paket karşılığı</span><span class="nowrap">${L.minQ} – ${L.maxQ} paket</span></div>`;
  return `<div class="wrap"><div class="crumb"><a href="#anasayfa">Ana Sayfa</a>›<a href="#kategori" data-act="list" data-v="cat" data-id="${k.id}">${esc(k.name)}</a>›<span>${esc(p.sub)}</span></div>
  <div class="pd">
    <div class="pd__img">${img(p)}<span class="pc__tags">${p.old ? `<span class="badge b-sale">%${Math.round((1 - p.price / p.old) * 100)} İndirim</span>` : ''}${p.pts ? `<span class="badge b-pts"><i class="fa-solid fa-coins"></i>${p.pts} Puan</span>` : ''}</span></div>
    <div>
      <span class="pc__brand">${esc(p.brand)}</span>
      <h1>${esc(p.name)}</h1>
      <div class="pd__code">Ürün kodu: ${esc(p.code)} · ${esc(p.sub)}</div>
      <div class="spec">
        <div><small>Marka</small><b>${esc(p.brand)}</b></div>
        <div><small>Kategori</small><b>${esc(p.sub)}</b></div>
      </div>
      ${p.pts ? `<div class="alert" style="background:var(--pts-t);color:var(--pts);margin-top:14px"><i class="fa-solid fa-coins"></i><span>Bu üründen her alışta <b>${p.pts} puan</b> (${tl(p.pts * PT_TL)}) kazanırsınız. Puan sipariş teslim edildiğinde hesabınıza geçer.</span></div>` : ''}
      ${pr ? `<div class="alert alert--ok" style="margin-top:10px"><i class="fa-solid fa-gift"></i><span>${esc(pr.title)} — ${pr.ok ? 'sepetiniz hediyeye hak kazandı.' : `bu ürünle hedefe ${tl(Math.max(0, pr.left - price * lim(p).minQ))} kalır.`}</span></div>` : ''}
    </div>
    <div class="buy">
      <div class="buy__price">${p.old && !isDealer() ? `<s>${tl(p.old)}</s>` : ''}<br>${priceHtml(price)}</div>
      ${isDealer() ? `<span class="pc__dealer">Bayi fiyatı (%${Math.round((1 - DEALER_RATE) * 100)} iskonto) · liste ${tl(p.price)}</span>` : S.mode === 'ticari' ? '<a class="pc__dealer" href="#ticari">Bayi fiyatı için giriş yap</a>' : ''}
      <div data-buy="${esc(p.id)}" data-full="1">${l ? stepper(p, l.q) : buyBtn(p)}</div>
      <div class="buy__row"><span class="muted">Teslimat</span><b>1-3 iş günü</b></div>
      <div class="buy__row"><span class="muted">Kargo</span><b>${FREE_SHIP.toLocaleString(TR)} TL üzeri ücretsiz</b></div>
      <div class="alert alert--info" style="font-size:12.5px"><i class="fa-solid fa-file-invoice"></i><span>Fatura bilgileri zorunludur: bireyselde Ad Soyad + T.C. Kimlik No, ticaride Ünvan + Vergi Dairesi + Vergi No ve açık adres.</span></div>
    </div>
  </div>
  <div class="tabs" role="tablist">${[['acik', 'Ürün Açıklaması'], ['gon', 'Gönderim'], ['iade', 'İptal ve İade']].map(([v, t]) => `<button role="tab" class="${tab === v ? 'on' : ''}" data-act="ptab" data-v="${v}">${t}</button>`).join('')}</div>
  <div class="prose">${tab === 'acik' ? `<p><b>${esc(p.name)}</b> — ${esc(p.brand)} markalı ürün, ${esc(catById(p.cat).name)} kategorisinde.</p><p class="muted">İnternet sitesi ve mağaza satış fiyatları farklılık gösterebilir.</p>` : tab === 'gon' ? TXT.gonderim : TXT.iade}</div>
  <section class="sec"><div class="sh"><h2>Benzer ürünler</h2></div><div class="rail">${allProducts().filter(x => x.cat === p.cat && x.id !== p.id).slice(0, 10).map(card).join('')}</div></section>
  </div>`;
};

/* ---------- 7.4 Bireysel giriş & kayıt ---------- */
P.bireysel = () => {
  if (S.user?.type === 'bireysel') return P.hesabim();
  const t = V.tab.auth || 'giris';
  return `<div class="pagehead"><div class="wrap"><h1>Bireysel Müşteri</h1><p>Kendi bilgilerinizle üye olun, şifrenizi siz belirleyin.</p></div></div>
  <div class="wrap auth">
    <div class="card">
      <div class="authtabs" role="tablist"><button class="${t === 'giris' ? 'on' : ''}" data-act="atab" data-v="giris">Giriş Yap</button><button class="${t === 'kayit' ? 'on' : ''}" data-act="atab" data-v="kayit">Üye Ol</button></div>
      ${t === 'giris' ? `<form id="bLogin" novalidate class="form" style="grid-template-columns:1fr">
        ${field('email', 'E-posta', '<input data-k="email" type="email" autocomplete="email" placeholder="ornek@eposta.com">')}
        ${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="current-password" placeholder="Şifreniz">')}
        <button class="btn btn--block" type="submit">Giriş Yap</button>
        <p class="muted" style="font-size:13px;margin:0">Hesabınız yok mu? <button type="button" class="lnk" data-act="atab" data-v="kayit">Üye olun</button></p>
      </form>` : `<form id="bReg" novalidate>
        <fieldset class="fieldset"><legend><i class="fa-solid fa-user"></i>Hesap bilgileri</legend><div class="form">
          ${field('name', 'Ad Soyad', '<input data-k="name" autocomplete="name">')}
          ${field('email', 'E-posta', '<input data-k="email" type="email" autocomplete="email">')}
          ${field('phone', 'Cep Telefonu', '<input data-k="phone" inputmode="tel" placeholder="05xx xxx xx xx">')}
          <div></div>
          ${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="new-password" data-pw>', { hint: '<span class="pwrules" id="pwr"><span data-r="len">8+ karakter</span><span data-r="let">Harf</span><span data-r="dig">Rakam</span></span>' })}
          ${field('pass2', 'Şifre tekrar', '<input data-k="pass2" type="password" autocomplete="new-password">')}
        </div></fieldset>
        <fieldset class="fieldset" style="margin-top:22px"><legend><i class="fa-solid fa-file-invoice"></i>Fatura bilgileri <span class="badge b-sale">Zorunlu</span></legend>
          <p class="muted" style="font-size:13px;margin:-6px 0 12px">Fatura kesiminde eksik bilgi kalmaması için tüm alanlar zorunludur.</p>
          <div id="regFat">${faturaForm('bireysel')}</div>
        </fieldset>
        <label class="chk" style="margin-top:16px"><input type="checkbox" data-k="kvkk"><span>KVKK Aydınlatma Metni'ni okudum, üyelik sözleşmesini kabul ediyorum. <span class="req" style="color:var(--danger)">*</span></span></label>
        <div class="f" style="display:block"><input type="hidden" data-k="kvkkchk"><span class="em" id="kvkkErr" role="alert"></span></div>
        <button class="btn btn--block" type="submit" style="margin-top:12px">Üye Ol ve Giriş Yap</button>
      </form>`}
    </div>
    <div class="auth__side">
      <h2>Toptan fiyatlarla, ev ve işletme miktarında alışveriş</h2>
      <p>Bireysel hesabınızla siparişlerinizi, puanlarınızı ve fatura bilgilerinizi tek yerden yönetin.</p>
      <ul><li><i class="fa-solid fa-coins"></i><span>Seçili ürünlerde puan kazanın, sepette TL olarak düşün.</span></li>
        <li><i class="fa-solid fa-gift"></i><span>Dönemsel kampanyalarda şartı sağlayan sepete hediye.</span></li>
        <li><i class="fa-solid fa-file-invoice"></i><span>Kayıtlı fatura bilgisiyle tek adımda sipariş.</span></li></ul>
      <div class="demo">Prototip hesabı: <code>demo@azem.com</code> · <code>Azem1234</code></div>
    </div>
  </div>`;
};
/* ---------- 7.5 Ticari giriş & panel ---------- */
P.ticari = () => {
  if (S.user?.type !== 'ticari') return `<div class="pagehead"><div class="wrap"><h1>Ticari / Bayi Girişi</h1><p>Kullanıcı adı ve şifreniz Azem Toptan tarafından tanımlanır.</p></div></div>
  <div class="wrap auth">
    <div class="card">
      <form id="tLogin" novalidate class="form" style="grid-template-columns:1fr">
        <div class="alert alert--info"><i class="fa-solid fa-circle-info"></i><span>Bu alanda üyelik oluşturulmaz. Mağazamızdaki cari hesabınıza tanımlı kullanıcı adı ve şifreyle giriş yapın.</span></div>
        ${field('code', 'Kullanıcı adı veya bayi kodu', '<input data-k="code" placeholder="yildizgida · AZM-0000" autocomplete="username">')}
        ${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="current-password">')}
        <button class="btn btn--block" type="submit"><i class="fa-solid fa-right-to-bracket"></i>Bayi Girişi</button>
        <p class="muted" style="font-size:13px;margin:0">Hesabınız yok mu? <a class="lnk" href="#kurumsal">Bayi hesabı talep edin</a></p>
      </form>
    </div>
    <div class="auth__side auth__side--t">
      <h2>Mağazadaki işleyişiniz, online kullanıcı alanında</h2>
      <ul><li><i class="fa-solid fa-wallet"></i><span>Cari bakiye, kredi limiti ve vade takibi</span></li>
        <li><i class="fa-solid fa-boxes-stacked"></i><span>Koli bazlı bayi fiyatı ve ticari gramaj sınırları</span></li>
        <li><i class="fa-solid fa-bolt"></i><span>Ürün kodu ile hızlı toplu sipariş</span></li>
        <li><i class="fa-solid fa-clock-rotate-left"></i><span>Sipariş geçmişi ve kargo durumu</span></li></ul>
      <div class="demo">Prototip hesapları: <code>AZM-1042</code> · <code>azem2026</code> (eksiksiz)<br>veya <code>AZM-2210</code> · <code>bayi2210</code> (fatura bilgisi eksik)</div>
    </div>
  </div>`;
  const u = userObj(), tab = V.tab.t || 'ozet', fe = faturaErrors('ticari', u.fatura), my = S.orders.filter(o => o.userKey === 't:' + u.code);
  const nav = [['ozet', 'gauge', 'Özet'], ['hizli', 'bolt', 'Hızlı Toplu Sipariş'], ['sip', 'clock-rotate-left', 'Sipariş Geçmişi'], ['cari', 'wallet', 'Cari Hareketler'], ['fatura', 'file-invoice', 'Fatura Bilgileri']];
  let body = '';
  if (tab === 'ozet') body = `<div class="kpis">
      <div class="kpi kpi--warn"><small><i class="fa-solid fa-wallet"></i>Cari bakiye (borç)</small><b>${tl(u.bakiye)}</b><span>Vade ${u.vade} gün</span></div>
      <div class="kpi"><small><i class="fa-solid fa-credit-card"></i>Kullanılabilir limit</small><b>${tl(u.limit - u.bakiye)}</b><span>Toplam ${tl(u.limit)}</span></div>
      <div class="kpi kpi--pts"><small><i class="fa-solid fa-coins"></i>Puan bakiyesi</small><b>${num(u.points)} puan</b><span>${tl(u.points * PT_TL)} · bekleyen ${num(u.pending)}</span></div>
      <div class="kpi"><small><i class="fa-solid fa-box"></i>Açık sipariş</small><b>${my.filter(o => o.status < 4).length}</b><span>Toplam ${my.length} sipariş</span></div>
    </div>
    ${Object.keys(fe).length ? `<div class="alert alert--err" style="margin-top:16px"><i class="fa-solid fa-file-circle-exclamation"></i><span>Fatura bilgileriniz eksik (${Object.keys(fe).map(k => FIELDS.ticari.find(f => f[0] === k)[1]).join(', ')}). Eksikler tamamlanmadan sipariş oluşturulamaz. <button class="lnk" data-act="ttab" data-v="fatura">Şimdi tamamla</button></span></div>` : ''}
    <div class="card" style="margin-top:16px"><div class="sh"><h2 style="font-size:18px">Son siparişler</h2><button class="lnk" data-act="ttab" data-v="sip">Tümü</button></div>${orderTable(my.slice(0, 4))}</div>
    <div class="card" style="margin-top:16px"><div class="sh"><h2 style="font-size:18px">Çok sipariş ettikleriniz</h2></div><div class="rail">${BASE.filter((p, i) => [0, 16, 40, 35, 50, 70].includes(i)).map(card).join('')}</div></div>`;
  if (tab === 'hizli') { const q = norm(V.tab.hq || ''); const list = allProducts().filter(p => !q || norm(p.name + p.code + p.brand).includes(q)).slice(0, 40);
    body = `<div class="card"><h2 style="font-size:18px;margin-bottom:6px">Ürün koduyla hızlı sipariş</h2><p class="muted" style="margin:0 0 12px;font-size:14px">Her satıra <b>ürün kodu; adet</b> yazın. Sipariş adedi uygun olmayan satırlar uyarıyla ayarlanır.</p>
      <textarea id="bulk" class="f" style="width:100%;min-height:110px;border:1.5px solid var(--line2);border-radius:8px;padding:12px;font-family:ui-monospace,monospace;font-size:14px" placeholder="${esc(BASE[0].code)}; 5\n${esc(BASE[16].code)}; 3"></textarea>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" data-act="bulk"><i class="fa-solid fa-basket-shopping"></i>Satırları sepete ekle</button><button class="btn btn--ghost" data-act="bulkdemo">Örnek satırları doldur</button></div><div id="bulkRes" style="margin-top:10px"></div></div>
      <div class="card" style="margin-top:16px"><div class="sh"><h2 style="font-size:18px">Ürün listesinden seç</h2><input data-act="hq" value="${esc(V.tab.hq || '')}" placeholder="Ürün adı, kod veya marka" style="height:42px;border:1.5px solid var(--line2);border-radius:8px;padding:0 12px;max-width:280px;width:100%"></div>
      <div class="scroll"><table class="stack"><thead><tr><th>Kod</th><th>Ürün</th><th class="n">Bayi fiyatı</th><th>Adet</th></tr></thead><tbody>
      ${list.map(p => { const L = lim(p, 'ticari'); const l = inCart(p.id); return `<tr><td>${esc(p.code)}</td><td>${esc(p.name)}</td><td class="n">${tl(unitPrice(p))}</td><td style="min-width:150px" data-buy="${esc(p.id)}">${l ? stepper(p, l.q, true) : `<button class="btn btn--sm" data-act="add" data-id="${esc(p.id)}">Ekle</button>`}</td></tr>`; }).join('')}
      </tbody></table></div></div>`; }
  if (tab === 'sip') body = `<div class="card"><h2 style="font-size:18px;margin-bottom:12px">Sipariş geçmişi</h2>${orderTable(my)}</div>`;
  if (tab === 'cari') { let bal = 0; const rows = u.hareket.map(h => { bal += h.b - h.c; return { ...h, bal }; });
    body = `<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi kpi--warn"><small>Güncel bakiye</small><b>${tl(u.bakiye)}</b></div><div class="kpi"><small>Vade</small><b>${u.vade} gün</b></div><div class="kpi"><small>Limit</small><b>${tl(u.limit)}</b></div></div>
    <div class="card" style="margin-top:16px"><div class="scroll"><table class="stack"><thead><tr><th>Tarih</th><th>Açıklama</th><th class="n">Borç</th><th class="n">Alacak</th></tr></thead><tbody>
    ${u.hareket.length ? u.hareket.map(h => `<tr><td>${fdate(h.d)}</td><td>${esc(h.a)}</td><td class="n">${h.b ? tl(h.b) : ''}</td><td class="n">${h.c ? tl(h.c) : ''}</td></tr>`).join('') : '<tr><td colspan="4" class="muted">Henüz cari hareket yok.</td></tr>'}
    </tbody></table></div><p class="muted" style="font-size:12px;margin:10px 0 0">Cari hareketler mağaza muhasebe kayıtlarından gelir (örnek veri).</p></div>`; }
  if (tab === 'fatura') body = `<div class="card"><form id="tFat" novalidate><h2 style="font-size:18px;margin-bottom:4px">Ticari fatura bilgileri <span class="badge b-sale">Zorunlu</span></h2><p class="muted" style="font-size:13px;margin:0 0 16px">e-Fatura kesimi için tüm alanlar eksiksiz olmalıdır.</p>${faturaForm('ticari', u.fatura)}<button class="btn" type="submit" style="margin-top:16px">Kaydet</button></form></div>`;
  return `<div class="pagehead"><div class="wrap"><h1>${esc(u.firm)}</h1><p>Bayi kodu ${esc(u.code)} · Ticari kullanıcı alanı</p></div></div>
  <div class="wrap panel"><nav class="pnav"><div class="pnav__u"><b>${esc(u.firm)}</b><small>${esc(u.code)}</small></div>${nav.map(([v, i, l]) => `<button class="${tab === v ? 'on' : ''}" data-act="ttab" data-v="${v}"><i class="fa-solid fa-${i}"></i>${l}${v === 'fatura' && Object.keys(fe).length ? ' <span class="badge b-sale">Eksik</span>' : ''}</button>`).join('')}<button data-act="logout"><i class="fa-solid fa-right-from-bracket"></i>Çıkış</button></nav><div>${body}</div></div>`;
};
function orderTable(list) {
  if (!list.length) return '<p class="muted">Henüz sipariş yok.</p>';
  return `<div class="scroll"><table class="stack"><thead><tr><th>Sipariş No</th><th>Tarih</th><th class="n">Adet</th><th class="n">Tutar</th><th>Durum</th><th>Takip</th></tr></thead><tbody>
  ${list.map(o => `<tr><td><b>${esc(o.no)}</b></td><td>${fdate(o.date)}</td><td class="n">${o.packages}</td><td class="n">${tl(o.total)}</td><td><span class="st st-${o.status}">${ST[o.status]}</span></td><td>${esc(o.track || '—')}</td></tr>`).join('')}</tbody></table></div>`;
}
/* ---------- 7.6 Bireysel hesabım ---------- */
P.hesabim = () => {
  if (!S.user) return P.bireysel();
  if (S.user.type === 'ticari') return P.ticari();
  const u = userObj(), tab = V.tab.h || 'sip', my = S.orders.filter(o => o.userKey === 'b:' + u.email);
  const nav = [['sip', 'box', 'Siparişlerim'], ['puan', 'coins', 'Puanlarım'], ['fatura', 'file-invoice', 'Fatura Bilgileri']];
  const body = tab === 'sip' ? `<div class="card"><h2 style="font-size:18px;margin-bottom:12px">Siparişlerim</h2>${orderTable(my)}</div>`
    : tab === 'puan' ? `<div class="kpis" style="grid-template-columns:repeat(3,minmax(0,1fr))"><div class="kpi kpi--pts"><small>Kullanılabilir</small><b>${num(u.points)} puan</b><span>${tl(u.points * PT_TL)}</span></div><div class="kpi"><small>Bekleyen</small><b>${num(u.pending)} puan</b><span>Teslimatta hesaba geçer</span></div><div class="kpi"><small>Değer</small><b>1 puan = ${tl(PT_TL)}</b></div></div>
      <div class="card" style="margin-top:16px"><div class="sh"><h2 style="font-size:18px">Puan kazandıran ürünler</h2></div><div class="rail">${allProducts().filter(p => p.pts).slice(0, 10).map(card).join('')}</div></div>`
    : `<div class="card"><form id="hFat" novalidate><h2 style="font-size:18px;margin-bottom:4px">Bireysel fatura bilgileri <span class="badge b-sale">Zorunlu</span></h2><p class="muted" style="font-size:13px;margin:0 0 16px">Siparişte bu bilgiler faturaya aktarılır.</p>${faturaForm('bireysel', u.fatura)}<button class="btn" type="submit" style="margin-top:16px">Kaydet</button></form></div>`;
  return `<div class="pagehead"><div class="wrap"><h1>Hesabım</h1><p>${esc(u.name)} · ${esc(u.email)}</p></div></div>
  <div class="wrap panel"><nav class="pnav"><div class="pnav__u"><b>${esc(u.name)}</b><small>Bireysel müşteri</small></div>${nav.map(([v, i, l]) => `<button class="${tab === v ? 'on' : ''}" data-act="htab" data-v="${v}"><i class="fa-solid fa-${i}"></i>${l}</button>`).join('')}<button data-act="logout"><i class="fa-solid fa-right-from-bracket"></i>Çıkış</button></nav><div>${body}</div></div>`;
};

/* ---------- 7.7 Sepet, puan, promosyon, sipariş ---------- */
P.sepet = () => {
  const c = calc(), u = userObj(), type = S.user?.type;
  if (!c.lines.length) return `<div class="wrap" style="padding:40px 0"><div class="card empty"><i class="fa-solid fa-basket-shopping"></i><h2 style="color:var(--ink);font-size:20px;margin-bottom:6px">Sepetiniz boş</h2><p>Kampanyalı ve puan kazandıran ürünlere göz atın.</p><a class="btn" href="#anasayfa">Alışverişe başla</a></div>${giftBar(c, true) ? `<div style="margin-top:16px">${giftBar(c, true)}</div>` : ''}</div>`;
  const draft = V.payTab || {};
  const fat = draft.fatura || u?.fatura || {};
  const errs = [];
  if (c.bad.length) errs.push(`${c.bad.length} üründe sipariş adedini düzeltin`);
  if (!S.user) errs.push('Siparişi tamamlamak için Bireysel veya Ticari giriş yapın');
  else if (Object.keys(faturaErrors(type, fat)).length) errs.push('Fatura bilgileri eksik veya hatalı');
  if (S.user && S.user.type !== (S.mode === 'ticari' ? 'ticari' : 'bireysel')) errs.push('Seçili alışveriş türü hesabınızla uyuşmuyor');
  return `<div class="pagehead"><div class="wrap"><h1>Sepetim</h1><p>${c.lines.length} ürün · ${c.pk} adet · ${S.mode === 'ticari' ? 'Ticari' : 'Bireysel'} alışveriş</p></div></div>
  <div class="wrap">
    <div class="steps"><span class="on"><i class="fa-solid fa-basket-shopping"></i>Sepet</span><span class="${S.user ? 'on' : ''}"><i class="fa-solid fa-file-invoice"></i>Fatura &amp; Teslimat</span><span><i class="fa-solid fa-check"></i>Onay</span></div>
    <div class="cartlay">
    <div style="display:flex;flex-direction:column;gap:16px">
      ${giftBar(c, true)}
      <div class="card"><div class="sh"><h2 style="font-size:18px">Ürünler</h2><button class="lnk" data-act="clearcart">Sepeti boşalt</button></div>
        ${c.lines.map(l => { const L = lim(l.p); return `<div class="ci">
          <a href="#urun" data-act="pd" data-id="${esc(l.p.id)}">${img(l.p)}</a>
          <div><div class="ci__n">${esc(l.p.name)}</div><div class="ci__m"><span>${esc(l.p.brand)}</span>${l.p.pts ? `<span class="badge b-pts">+${l.pts} puan</span>` : ''}</div></div>
          <div class="ci__qty">${stepper(l.p, l.q)}</div>
          <div class="ci__p">${tl(l.total)}<small>${tl(l.price)} / adet</small></div>
          <button class="del" data-act="rm" data-id="${esc(l.p.id)}" aria-label="Sil"><i class="fa-solid fa-trash-can"></i></button></div>`; }).join('')}
        ${c.promos.filter(p => p.ok).map(p => `<div class="ci ci--gift"><span class="gi"><i class="fa-solid fa-${p.gift.icon}"></i></span><div><div class="ci__n">${esc(p.gift.name)}</div><div class="ci__m"><span class="badge b-gift"><i class="fa-solid fa-gift"></i>Hediye</span><span>${esc(p.title)}</span></div></div><div class="ci__qty">${p.on ? `<button class="lnk" data-act="giftoff" data-id="${p.id}">Hediyeyi istemiyorum</button>` : `<button class="lnk" data-act="gifton" data-id="${p.id}">Hediyeyi geri ekle</button>`}</div><div class="ci__p">${p.on ? `0,00 ₺<small><s>${tl(p.gift.value)}</s> Hediye</small>` : '<small>Eklenmedi</small>'}</div></div>`).join('')}
      </div>
      ${!S.user ? `<div class="card"><h2 style="font-size:18px;margin-bottom:8px">Fatura &amp; teslimat için giriş yapın</h2><p class="muted" style="margin:0 0 14px;font-size:14px">Bireysel müşteriler kendi hesabıyla, ticari müşteriler Azem Toptan'ın verdiği bayi hesabıyla devam eder.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><a class="btn" href="#bireysel"><i class="fa-solid fa-user"></i>Bireysel giriş / üye ol</a><a class="btn btn--2" href="#ticari"><i class="fa-solid fa-user-tie"></i>Ticari / bayi girişi</a></div></div>` : `
      <div class="card" id="coFat"><h2 style="font-size:18px;margin-bottom:4px">${type === 'ticari' ? 'Ticari' : 'Bireysel'} fatura bilgileri <span class="badge b-sale">Zorunlu</span></h2><p class="muted" style="font-size:13px;margin:0 0 16px">Eksik bilgiyle sipariş oluşturulamaz.</p>${faturaForm(type, fat)}
        <label class="chk" style="margin-top:14px"><input type="checkbox" data-co="savefat" ${draft.savefat === false ? '' : 'checked'}>Bu bilgileri hesabıma kaydet</label></div>
      <div class="card" id="coShip"><h2 style="font-size:18px;margin-bottom:12px">Teslimat</h2>
        <label class="chk"><input type="checkbox" data-co="same" ${draft.same === false ? '' : 'checked'}>Teslimat adresi fatura adresiyle aynı</label>
        <div id="shipForm" style="margin-top:12px" ${draft.same === false ? '' : 'hidden'}><div class="form">
          ${field('alici', 'Teslim alacak kişi', `<input data-k="alici" value="${esc(draft.ship?.alici || '')}">`, { id: 's-alici' })}
          ${field('tel', 'Telefon', `<input data-k="tel" value="${esc(draft.ship?.tel || '')}" inputmode="tel">`, { id: 's-tel' })}
          ${field('il', 'İl', ilSelect('il', draft.ship?.il), { id: 's-il' })}${field('ilce', 'İlçe', ilceSelect('ilce', draft.ship?.il, draft.ship?.ilce), { id: 's-ilce' })}
          ${field('adres', 'Teslimat adresi', `<textarea data-k="adres">${esc(draft.ship?.adres || '')}</textarea>`, { full: true, id: 's-adres' })}
        </div></div>
        <h3 style="font-size:15px;margin:18px 0 10px">Ödeme yöntemi</h3>
        <div class="pay">${[['kart', 'credit-card', 'Kredi / Banka Kartı (3D Secure ile)'], ['havale', 'building-columns', 'Havale / EFT'], ['kapida', 'hand-holding-dollar', 'Kapıda ödeme'], ...(type === 'ticari' ? [['cari', 'wallet', `Cari hesaba (vade ${u.vade} gün · limit ${tl(u.limit - u.bakiye)})`]] : [])].map(([v, i, l], n) => `<label><input type="radio" name="pay" value="${v}" data-co="pay" ${(draft.pay || (type === 'ticari' ? 'cari' : 'kart')) === v ? 'checked' : ''}><i class="fa-solid fa-${i}" style="color:var(--brand2)"></i>${l}</label>`).join('')}</div>
      </div>`}
    </div>
    <aside class="card sum">
      <h2 style="font-size:18px">Sipariş özeti</h2>
      <div class="sum__r"><span>Ara toplam (${c.pk} adet)</span><b>${tl(c.sub)}</b></div>
      ${c.gifts.map(p => `<div class="sum__r minus"><span><i class="fa-solid fa-gift"></i> ${esc(p.gift.name)}</span><b>Hediye</b></div>`).join('')}
      ${S.user ? `<div class="ptsbox"><div class="ptsbox__h"><span><i class="fa-solid fa-coins"></i> Puan kullan</span><span>${num(c.bal)} puan = ${tl(c.bal * PT_TL)}</span></div>
        ${c.maxPts > 0 ? `<input type="range" min="0" max="${c.maxPts}" step="1" value="${c.usePts}" data-act="ptsr" aria-label="Kullanılacak puan">
        <div class="row"><input type="number" min="0" max="${c.maxPts}" value="${c.usePts}" data-act="ptsi" aria-label="Kullanılacak puan"><button data-act="ptsall">Tümünü kullan</button></div>
        <span style="font-size:12px;color:var(--pts)">En fazla ${num(c.maxPts)} puan (${tl(c.maxPts * PT_TL)}) sepetten düşülebilir.</span>` : '<span style="font-size:13px;color:var(--pts)">Kullanılabilir puanınız yok.</span>'}</div>` : `<div class="ptsbox"><span style="font-size:13px;color:var(--pts);font-weight:600"><i class="fa-solid fa-coins"></i> Giriş yapın: bu sepetten ${num(c.lines.reduce((a, l) => a + l.pts, 0))} puan kazanın, mevcut puanınızı sepetten düşün.</span></div>`}
      ${c.usePts ? `<div class="sum__r minus"><span>Puan indirimi (${num(c.usePts)} puan)</span><b>−${tl(c.usePts * PT_TL)}</b></div>` : ''}
      <div class="sum__r"><span>Kargo</span><b>${c.shipFee ? tl(c.shipFee) : 'Ücretsiz'}</b></div>
      ${c.shipFee ? `<span class="muted" style="font-size:12px">Ücretsiz kargo için ${tl(FREE_SHIP - c.sub)} daha ekleyin.</span>` : ''}
      <div class="sum__t"><span>Toplam</span><span class="nowrap">${tl(c.total)}</span></div>
      ${c.earn ? `<div class="alert" style="background:var(--pts-t);color:var(--pts);font-size:13px"><i class="fa-solid fa-coins"></i><span>Bu siparişten <b>${num(c.earn)} puan</b> kazanacaksınız (teslimatta hesaba geçer).</span></div>` : ''}
      ${errs.length ? `<div class="alert alert--err" style="font-size:13px"><i class="fa-solid fa-circle-exclamation"></i><span>${errs.map(esc).join('<br>')}</span></div>` : ''}
      <button class="btn btn--block" data-act="order" ${!S.user || c.bad.length ? 'disabled' : ''}><i class="fa-solid fa-lock"></i>Siparişi Oluştur</button>
      <span class="muted" style="font-size:12px">Prototip: ödeme alınmaz, sipariş bu tarayıcıda kaydedilir.</span>
    </aside>
  </div></div>`;
};
function placeOrder() {
  const c = calc(), u = userObj(), type = S.user.type;
  const fatRoot = $('#coFat'), fat = readForm(fatRoot), fe = faturaErrors(type, fat);
  const draft = V.payTab = { ...(V.payTab || {}), fatura: fat };
  let ok = showErrs(fatRoot, fe);
  let ship = { adres: fat.adres, il: fat.il, ilce: fat.ilce, alici: fat.ad || fat.yetkili, tel: fat.tel };
  if (draft.same === false) {
    const sr = $('#shipForm'), sd = readForm(sr); draft.ship = sd;
    const se = {}; if (sd.alici.trim().split(/\s+/).length < 2) se.alici = 'Ad ve soyad girin'; if (!telOk(sd.tel)) se.tel = 'Geçerli telefon girin'; if (!sd.il) se.il = 'İl seçin'; if (!sd.ilce) se.ilce = 'İlçe seçin'; if (sd.adres.trim().length < 10) se.adres = 'Açık adres girin';
    if (ok) ok = showErrs(sr, se); else showErrs(sr, se), 0; ship = sd;
  }
  if (c.bad.length) { toast('Sepette adedi uygun olmayan ürünleri düzeltin.', 'err'); return; }
  if (S.user.type !== (S.mode === 'ticari' ? 'ticari' : 'bireysel')) { toast('Alışveriş türünü hesabınıza göre seçin.', 'err'); return; }
  if (!ok) { toast('Fatura ve teslimat bilgilerindeki zorunlu alanları tamamlayın.', 'err'); return; }
  const pay = draft.pay || (type === 'ticari' ? 'cari' : 'kart');
  if (pay === 'cari' && c.total > u.limit - u.bakiye) { toast('Cari limitiniz bu sipariş için yetersiz.', 'err'); return; }
  const d = new Date(), no = 'AZ' + d.toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000));
  const o = { no, date: d.toISOString(), type, userKey: (type === 'ticari' ? 't:' + u.code : 'b:' + u.email), name: type === 'ticari' ? fat.unvan : fat.ad, phone: fat.tel,
    items: c.lines.map(l => ({ id: l.p.id, name: l.p.name, q: l.q, price: l.price, g: l.g, liq: l.p.liq })), gift: c.gifts.map(p => p.gift.name).join(', ') || null,
    fatura: fat, ship, sub: c.sub, usePts: c.usePts, shipFee: c.shipFee, total: c.total, weight: c.weight, packages: c.pk, pay, status: 0, track: '', note: '', log: [{ s: 0, t: d.toISOString() }], earn: c.earn };
  S.orders.unshift(o);
  u.points -= c.usePts; u.pending += c.earn;
  if (draft.savefat !== false) u.fatura = fat;
  if (pay === 'cari') { u.bakiye = r2(u.bakiye + c.total); u.hareket.push({ d: d.toISOString().slice(0, 10), a: 'Online sipariş ' + no, b: c.total, c: 0 }); }
  S.cart = []; S.usePts = 0; S.giftOff = {}; V.payTab = null; save(); renderChrome(); render();
  modal(`<div style="text-align:center"><span class="gift__ic" style="margin:0 auto 12px;width:64px;height:64px;font-size:28px"><i class="fa-solid fa-circle-check"></i></span>
    <h3 style="font-size:22px">Siparişiniz oluşturuldu</h3><p class="muted">Sipariş no <b style="color:var(--ink)">${esc(no)}</b> · ${tl(o.total)} · ${o.packages} adet</p>
    ${o.gift ? `<p class="alert alert--ok" style="justify-content:center"><i class="fa-solid fa-gift"></i>${esc(o.gift)} hediye olarak eklendi</p>` : ''}
    ${o.earn ? `<p style="color:var(--pts);font-weight:700;font-size:14px">${num(o.earn)} puan teslimatta hesabınıza geçecek.</p>` : ''}
    <p class="muted" style="font-size:13px">Sipariş depoda hazırlanıyor. Kargo firmasının kullanıcı ekranına buradan aktarabilirsiniz.</p>
    <div style="display:grid;gap:8px;margin-top:16px"><button class="btn btn--2" data-act="transfer" data-id="${esc(no)}"><i class="fa-solid fa-right-left"></i>Kargo ekranına aktar</button><a class="btn btn--ghost" href="${type === 'ticari' ? '#ticari' : '#hesabim'}" data-act="closemodal">Siparişlerime git</a></div></div>`);
}

/* ---------- 7.8 Kargo kullanıcı ekranı ---------- */
P.kargo = () => {
  if (!S.kargoUser) return `${phead('Kargo kullanıcısı girişi', 'Azem Toptan’ın anlaşmalı kargo firması kullanıcıları içindir', [['Kargo operasyon']], '', 'truck-fast')}
  <div class="wrap pagebody"><div class="auth2"><div class="auth2__card"><form id="kLogin" novalidate class="form form--1">
    ${field('code', 'Kargo kullanıcı adı', '<input data-k="code" placeholder="KRG-00" autocomplete="username" style="text-transform:uppercase">')}${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="current-password">')}
    <button class="btn btn--block" type="submit"><i class="fa-solid fa-truck-fast"></i>Kargo ekranına gir</button><p class="auth2__alt">Müşteri misiniz? <a class="lnk" href="#kargo-takip">Kargo takip</a></p></form></div>
    <div class="auth2__side auth2__side--t"><span class="auth2__kick"><i class="fa-solid fa-truck-fast"></i>Kargo operasyonu</span><h2>Aktarılan siparişler tek ekranda</h2><ul><li><i class="fa-solid fa-right-left"></i>Azem deposundan aktarılan siparişler otomatik düşer</li><li><i class="fa-solid fa-route"></i>Bölge ve araç bazlı sevkiyat planı</li><li><i class="fa-solid fa-weight-hanging"></i>Koli, adet ve ağırlık bilgisi</li></ul><div class="demo">Prototip hesabı: <code>KRG-01</code> · <code>kargo2026</code></div></div></div></div>`;
  const q = norm(V.kq), f = V.kFilter;
  const list = S.orders.filter(o => (f === 'all' || String(o.status) === f) && (!q || norm(o.no + o.name + o.ship.ilce + o.track).includes(q)));
  const counts = ST.map((_, i) => S.orders.filter(o => o.status === i).length);
  const sel = S.orders.find(o => o.no === V.kSel) || list[0];
  if (sel) V.kSel = sel.no;
  const next = { 0: [1], 1: [2, 5], 2: [3, 5], 3: [4, 5], 4: [], 5: [3] };
  return `${phead('Kargo operasyon · teslimat listesi', `${esc(S.kargoUser)} · Anlaşmalı kargo · Şişli şube`, [['Kargo operasyon']], `<button class="btn btn--sm btn--white" data-act="transferall" ${counts[0] ? '' : 'disabled'}><i class="fa-solid fa-right-left"></i>Bekleyenleri aktar (${counts[0]})</button><button class="btn btn--ghost btn--sm" data-act="klogout">Çıkış</button>`, 'truck-fast')}
  <div class="wrap pagebody">${kargoTabs('kargo')}
    <div class="kpis" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr));margin-bottom:16px">${ST.map((s, i) => `<button class="kpi" style="text-align:left;${f === String(i) ? 'outline:2px solid var(--brand2)' : ''}" data-act="kf" data-v="${i}"><small><i class="fa-solid fa-${ST_IC[i]}"></i>${s}</small><b>${counts[i]}</b></button>`).join('')}</div>
    <div class="kgrid">
      <div class="kcard">
        <div class="toolbar"><div class="chips"><button class="chip ${f === 'all' ? 'on' : ''}" data-act="kf" data-v="all">Tümü (${S.orders.length})</button>${ST.map((s, i) => `<button class="chip ${f === String(i) ? 'on' : ''}" data-act="kf" data-v="${i}">${s}</button>`).join('')}</div>
        <input data-act="kq" value="${esc(V.kq)}" placeholder="Sipariş no, alıcı, ilçe, takip no" style="height:42px;border:1.5px solid var(--line2);border-radius:8px;padding:0 12px;flex:1;min-width:200px"></div>
        ${list.length ? list.slice(((V.tab.kop || 1) - 1) * 8, (V.tab.kop || 1) * 8).map(o => `<div class="kitem ${sel && o.no === sel.no ? 'on' : ''}" data-act="ksel" data-id="${esc(o.no)}" tabindex="0">
          <div><b>${esc(o.no)}</b> <span class="badge ${o.type === 'ticari' ? 'b-new' : 'b-w'}">${o.type === 'ticari' ? 'Ticari' : 'Bireysel'}</span><br><small>${esc(o.ship.alici || o.name)} · ${esc(o.ship.ilce)}/${esc(o.ship.il)} · ${fdt(o.date)}</small></div>
          <span class="st st-${o.status}">${ST[o.status]}</span>
          <small>${o.packages} paket · ${wt(o.weight)} · ${o.pay === 'kapida' ? `Kapıda tahsilat ${tl(o.total)}` : o.pay === 'cari' ? 'Cari hesap' : 'Ön ödemeli'}</small><small style="text-align:right">${esc(o.track || 'Takip no yok')}</small></div>`).join('') + (list.length > 8 ? simplePager(list.length, V.tab.kop || 1, 8, 'kop') : '') : emptyBox('inbox', 'Bu filtrede sipariş yok', 'Farklı bir durum seçin.')}
      </div>
      <div class="kdet">${sel ? `<div class="kcard">
        <div style="display:flex;justify-content:space-between;align-items:start;gap:8px"><div><b style="font-size:17px">${esc(sel.no)}</b><br><small class="muted">${fdt(sel.date)}</small></div><span class="st st-${sel.status}">${ST[sel.status]}</span></div>
        <dl class="kv" style="margin:14px 0">
          <dt>Alıcı</dt><dd>${esc(sel.ship.alici || sel.name)}</dd><dt>Telefon</dt><dd>${esc(sel.ship.tel || sel.phone)}</dd>
          <dt>Teslimat</dt><dd>${esc(sel.ship.adres)}, ${esc(sel.ship.ilce)}/${esc(sel.ship.il)}</dd>
          <dt>Fatura</dt><dd>${sel.type === 'ticari' ? `${esc(sel.fatura.unvan)} · VD ${esc(sel.fatura.vd)} · VKN ${esc(String(sel.fatura.vn).replace(/^(\d{3})\d+(\d{2})$/, '$1*****$2'))}` : `${esc(sel.fatura.ad)} · TCKN ${esc(String(sel.fatura.tc).replace(/^(\d{2})\d+(\d{2})$/, '$1*******$2'))}`}</dd>
          <dt>Koli / paket</dt><dd>${sel.items.length} kalem · ${sel.packages} paket${sel.gift ? ' + hediye' : ''}</dd><dt>Gramaj</dt><dd>${wt(sel.weight)}</dd>
          <dt>Tahsilat</dt><dd>${sel.pay === 'kapida' ? `<b style="color:var(--warn)">Kapıda ${tl(sel.total)}</b>` : 'Yok (ön ödemeli / cari)'}</dd>
        </dl>
        <details><summary style="cursor:pointer;font-weight:700;font-size:14px">İçerik (${sel.items.length} kalem)</summary><ul style="padding-left:18px;font-size:13px">${sel.items.map(i => `<li>${esc(i.name)} — ${i.q} paket (${wt(i.g, i.liq)})</li>`).join('')}${sel.gift ? `<li>${esc(sel.gift)} — hediye</li>` : ''}</ul></details>
        ${sel.status === 0 ? `<div class="alert alert--warn" style="margin-top:14px"><i class="fa-solid fa-box"></i><span>Sipariş Azem deposunda. Kargocuya aktarıldığında bu ekranda işlem yapılabilir.</span></div><button class="btn btn--2 btn--block" style="margin-top:10px" data-act="transfer" data-id="${esc(sel.no)}"><i class="fa-solid fa-right-left"></i>Kargocuya aktar</button>` : `
        <div class="form" style="grid-template-columns:1fr;margin-top:14px" id="kForm">
          <div class="f"><label for="ktr">Takip / barkod no</label><div style="display:flex;gap:6px"><input id="ktr" data-k="track" value="${esc(sel.track)}" placeholder="AZK…"><button class="btn btn--ghost btn--sm" style="height:48px" data-act="kgen" aria-label="Takip no üret"><i class="fa-solid fa-barcode"></i></button></div></div>
          <div class="f"><label for="knote">Teslimat notu</label><textarea id="knote" data-k="note" placeholder="Örn. Alıcı yerinde değildi, komşuya bırakıldı">${esc(sel.note)}</textarea></div>
          <button class="btn btn--ghost btn--sm" data-act="ksave">Bilgileri kaydet</button>
        </div>
        <div style="display:grid;gap:8px;margin-top:12px">${next[sel.status].map(s => `<button class="btn ${s === 5 ? 'btn--danger' : s === 4 ? 'btn--ok' : ''}" data-act="kstat" data-v="${s}"><i class="fa-solid fa-${ST_IC[s]}"></i>${ST[s]} olarak işaretle</button>`).join('')}</div>`}
        <h4 style="font-size:14px;margin:18px 0 10px">Hareketler</h4>
        <ul class="timeline">${[0, 1, 2, 3, 4].map(s => { const e = sel.log.find(x => x.s === s); return `<li class="${e ? 'done' : ''}"><i class="fa-solid fa-check"></i><span><b>${ST[s]}</b><br><small class="muted">${e ? fdt(e.t) : '—'}</small></span></li>`; }).join('')}${sel.status === 5 ? `<li class="done"><i class="fa-solid fa-triangle-exclamation" style="background:var(--danger)"></i><span><b>Sorunlu / İade</b><br><small class="muted">${esc(sel.note || 'Not girilmedi')}</small></span></li>` : ''}</ul>
      </div>` : ''}</div>
    </div></div>`;
};
function setStatus(o, s) {
  if (s >= 1 && !o.track) o.track = 'AZK' + String(Date.now()).slice(-7);
  o.status = s; o.log = o.log.filter(x => x.s < s || (s === 5 && x.s !== 5)); o.log.push({ s, t: new Date().toISOString() });
  if (s === 4 && o.earn && !o.credited) { const u = findByKey(o.userKey); if (u) { u.pending = Math.max(0, u.pending - o.earn); u.points += o.earn; o.credited = true; } }
}

/* ---------- 7.9 Excel ürün içe aktarım ---------- */
const XCOLS = ['Ürün Kodu', 'Ürün Adı', 'Kategori', 'Marka', 'Birim Gramaj (g/ml)', 'Koli İçi Adet', 'Min Sipariş (kg)', 'Maks Sipariş (kg)', 'Fiyat (TL)', 'Puan', 'Stok'];
const XREQ = [0, 1, 2, 4, 5, 6, 7, 8];
const TPL = [XCOLS.join(';'), '196100009001;Örnek Ayçiçek Yağı 5 lt 4 Adet;Temel Gıda;Örnek Marka;5000;4;20;800;1249,90;35;120', '196100009002;Örnek Bisküvi 80 gr 24 Adet;Atıştırmalık;Örnek Marka;80;24;2;150;289,50;0;400'].join('\n');
P.excel = () => {
  const X = V.xl, rows = X.rows, cnt = k => rows.filter(r => r.state === k).length;
  const shown = rows.filter(r => X.filter === 'all' || r.state === X.filter);
  const st = n => X.step > n ? 'done' : X.step === n ? 'on' : '';
  return `<div class="pagehead"><div class="wrap"><h1>Excel'den Ürün İçe Aktarım</h1><p>Yönetim · .xlsx veya .csv dosyasındaki ürünleri doğrulayıp kataloğa aktarın.</p></div></div>
  <div class="wrap" style="padding:20px var(--g) 48px">
    <div class="stepsx"><div class="${st(1)}"><b>1</b>Şablonu hazırla</div><div class="${st(2)}"><b>2</b>Dosyayı yükle</div><div class="${st(3)}"><b>3</b>Önizle &amp; doğrula</div><div class="${st(4)}"><b>4</b>Kataloğa aktar</div></div>
    ${X.done ? `<div class="alert alert--ok" style="margin-bottom:16px"><i class="fa-solid fa-circle-check"></i><span>${X.done.add} yeni ürün eklendi, ${X.done.upd} ürün güncellendi, ${X.done.skip} hatalı satır atlandı. <a class="lnk" href="#kategori" data-act="list" data-v="imp">İçe aktarılan ürünleri gör</a></span></div>` : ''}
    <div class="cartlay lay-x">
      <div>
        <label class="drop" id="drop" for="xfile">
          <i class="fa-solid fa-file-excel big"></i><h3>Excel dosyasını sürükleyip bırakın</h3><p class="muted" style="margin:0 0 14px">veya bilgisayarınızdan seçin · .xlsx, .csv (ilk sayfa okunur)</p>
          <span class="btn"><i class="fa-solid fa-folder-open"></i>Dosya seç</span>
          <input type="file" id="xfile" accept=".xlsx,.csv,.txt" class="sr">
        </label>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn btn--ghost btn--sm" data-act="xdemo"><i class="fa-solid fa-flask"></i>Örnek dosyayla dene (hatalı satırlar dahil)</button>${rows.length ? '<button class="btn btn--ghost btn--sm" data-act="xreset">Temizle</button>' : ''}</div>
        ${rows.length ? `<div class="card" style="margin-top:16px">
          <div class="sh"><div><h2 style="font-size:18px">Önizleme · ${esc(X.file || '')}</h2><p>${rows.length} satır okundu</p></div></div>
          <div class="chips" style="margin-bottom:12px">${[['all', 'Tümü', rows.length], ['ok', 'Yeni', cnt('ok')], ['up', 'Güncelleme', cnt('up')], ['err', 'Hatalı', cnt('err')]].map(([v, l, n]) => `<button class="chip ${X.filter === v ? 'on' : ''}" data-act="xf" data-v="${v}">${l} (${n})</button>`).join('')}</div>
          <div class="scroll"><table class="stack"><thead><tr><th>#</th><th>Kod</th><th>Ürün adı</th><th>Kategori</th><th class="n">Gramaj</th><th class="n">Sınır</th><th class="n">Fiyat</th><th class="n">Puan</th><th class="n">Stok</th><th>Durum</th></tr></thead><tbody>
          ${shown.map(r => `<tr class="row-${r.state}"><td>${r.n}</td><td>${esc(r.v[0])}</td><td>${esc(r.v[1])}</td><td>${esc(r.v[2])}</td><td class="n">${r.g ? wt(r.g) : esc(r.v[4])}</td><td class="n">${esc(r.v[6])}–${esc(r.v[7])} kg</td><td class="n">${r.price ? tl(r.price) : esc(r.v[8])}</td><td class="n">${esc(r.v[9] || 0)}</td><td class="n">${esc(r.v[10] || '')}</td>
          <td>${r.state === 'err' ? `<span class="errtxt">${r.errs.map(esc).join('<br>')}</span>` : r.state === 'up' ? '<span class="st st-2">Güncellenecek</span>' : '<span class="st st-4">Yeni ürün</span>'}</td></tr>`).join('')}
          </tbody></table></div>
          <div style="display:flex;gap:10px;align-items:center;margin-top:14px;flex-wrap:wrap"><button class="btn btn--ok" data-act="ximport" ${cnt('ok') + cnt('up') ? '' : 'disabled'}><i class="fa-solid fa-cloud-arrow-up"></i>${cnt('ok') + cnt('up')} ürünü kataloğa aktar</button>${cnt('err') ? `<span class="errtxt">${cnt('err')} hatalı satır aktarılmaz; dosyada düzeltip yeniden yükleyin.</span>` : ''}</div>
        </div>` : ''}
      </div>
      <aside class="card" style="display:flex;flex-direction:column;gap:12px">
        <h2 style="font-size:17px">Şablon sütunları</h2>
        <p class="muted" style="font-size:13px;margin:0">İlk satır başlık olmalı. <b>*</b> zorunlu. Ondalıkta virgül kullanılabilir. Kategori: ${CATS.map(k => esc(k.name)).join(', ')}.</p>
        <ul style="margin:0;padding-left:18px;font-size:13px">${XCOLS.map((c, i) => `<li>${esc(c)}${XREQ.includes(i) ? ' <b style="color:var(--danger)">*</b>' : ''}</li>`).join('')}</ul>
        <pre class="tpl">${esc(TPL)}</pre>
        <button class="btn btn--ghost btn--sm" data-act="xcopy"><i class="fa-solid fa-copy"></i>Şablonu kopyala (Excel'e yapıştırın)</button>
        <div class="alert alert--info" style="font-size:12.5px"><i class="fa-solid fa-scale-balanced"></i><span>Min/Maks sipariş (kg) ürünün <b>ticari</b> gramaj sınırı olur; bireysel üst sınır kategori sınırını aşmaz.</span></div>
      </aside>
    </div></div>`;
};
function validateRows(matrix, file) {
  const head = matrix[0].map(h => norm(h));
  const idx = XCOLS.map(c => head.findIndex(h => h === norm(c) || h.startsWith(norm(c).split(' (')[0])));
  const missing = XCOLS.filter((c, i) => XREQ.includes(i) && idx[i] < 0);
  if (missing.length) { toast('Başlık satırında eksik sütun: ' + missing.join(', '), 'err'); return; }
  const pn = v => { if (typeof v === 'number') return v; let s = String(v ?? '').replace(/\s|₺|tl/gi, ''); if (!s) return NaN; if (s.includes(',') && s.includes('.')) s = s.replace(/\./g, '').replace(',', '.'); else s = s.replace(',', '.'); return Number(s); };
  const seen = {}, codes = new Set(allProducts().map(p => p.code));
  const rows = matrix.slice(1).filter(r => r.some(c => String(c ?? '').trim())).map((r, i) => {
    const v = idx.map(j => j < 0 ? '' : String(r[j] ?? '').trim());
    const errs = [];
    XREQ.forEach(k => { if (!v[k]) errs.push(XCOLS[k] + ' boş'); });
    const cat = CATS.find(c => norm(c.name) === norm(v[2]));
    if (v[2] && !cat) errs.push('Kategori tanımsız: ' + v[2]);
    const unit = pn(v[4]), cntN = pn(v[5]), mn = pn(v[6]), mx = pn(v[7]), price = pn(v[8]), pts = v[9] ? pn(v[9]) : 0, stock = v[10] ? pn(v[10]) : 0;
    if (v[4] && !(unit > 0)) errs.push('Gramaj sayı olmalı'); if (v[5] && !(Number.isInteger(cntN) && cntN > 0)) errs.push('Koli adedi tam sayı olmalı');
    if (v[8] && !(price > 0)) errs.push('Fiyat geçersiz'); if (!(pts >= 0)) errs.push('Puan geçersiz'); if (!(stock >= 0)) errs.push('Stok geçersiz');
    if (v[6] && v[7] && !(mn >= 0 && mx > 0 && mn < mx)) errs.push('Min sipariş, maks siparişten küçük olmalı');
    const g = unit * cntN;
    if (g > 0 && mx > 0 && mx * 1000 < g) errs.push('Maks sınır 1 paketin gramajından az');
    if (v[0] && !/^\d{6,14}$/.test(v[0])) errs.push('Ürün kodu 6–14 haneli olmalı');
    if (v[0] && seen[v[0]]) errs.push('Dosyada tekrar eden kod (satır ' + seen[v[0]] + ')'); seen[v[0]] = i + 2;
    return { n: i + 2, v, errs, cat: cat?.id, g: g > 0 ? g : 0, unit, cnt: cntN, mn, mx, price: price > 0 ? price : 0, pts: Math.round(pts) || 0, stock, state: errs.length ? 'err' : codes.has(v[0]) ? 'up' : 'ok' };
  });
  if (!rows.length) { toast('Dosyada veri satırı bulunamadı.', 'err'); return; }
  V.xl = { step: 3, rows, filter: rows.some(r => r.state === 'err') ? 'err' : 'all', file, done: null }; render(true);
  toast(`${rows.length} satır okundu · ${rows.filter(r => r.state === 'err').length} hatalı`, rows.some(r => r.state === 'err') ? 'warn' : 'ok');
}
function doImport() {
  const X = V.xl; let add = 0, upd = 0;
  X.rows.filter(r => r.state !== 'err').forEach(r => {
    const base = BASE.find(p => p.code === r.v[0]);
    if (base) { Object.assign(base, { price: r.price, pts: r.pts, lim: [r.mn * 1000, r.mx * 1000] }); upd++; const rec = { code: base.code, price: base.price, pts: base.pts, lim: base.lim, upd: true }; const ex = S.imported.findIndex(p => p.upd && p.code === r.v[0]); if (ex < 0) S.imported.push(rec); else S.imported[ex] = rec; return; }
    const ex = S.imported.findIndex(p => !p.upd && p.code === r.v[0]);
    const np = { id: 'x-' + r.v[0], code: r.v[0], raw: r.v[1].toLocaleUpperCase(TR), name: r.v[1], price: r.price, opt: r.cnt > 1 ? `Koli Fiyatı (${r.cnt} Adet)` : 'Adet Fiyatı', img: null, brand: (r.v[3] || 'Azem').toLocaleUpperCase(TR), cat: r.cat, sub: 'Yeni eklenenler', g: r.g, unitG: r.unit, cnt: r.cnt, est: false, liq: false, pts: r.pts, old: null, lim: [r.mn * 1000, r.mx * 1000], imp: true, stock: r.stock };
    if (ex >= 0) { S.imported[ex] = np; upd++; } else { S.imported.push(np); add++; }
  });
  V.xl = { ...X, step: 4, done: { add, upd, skip: X.rows.filter(r => r.state === 'err').length }, rows: [] };
  save(); render(true); toast(`${add} ürün eklendi, ${upd} güncellendi.`, 'ok');
}
/* Excel ile güncellenen mevcut ürünlerin fiyat/puan/sınırını açılışta yeniden uygula */
S.imported.filter(p => p.upd).forEach(u => { const b = BASE.find(p => p.code === u.code); if (b) Object.assign(b, { price: u.price, pts: u.pts, lim: u.lim }); });
const importedListable = () => S.imported.filter(p => p.imp);

/* ---------- 7.10 Kurumsal ---------- */
P.kurumsal = () => `<div class="pagehead"><div class="wrap"><h1>Kurumsal &amp; İletişim</h1><p>Azem Toptan Gıda · 2016'dan beri Avrupa yakasında toptan gıda</p></div></div>
  <div class="wrap" style="padding:24px var(--g) 48px;display:grid;gap:24px">
    <div class="cartlay lay-k">
      <div class="card prose" style="border-radius:var(--r-lg)">${TXT.hakkimizda.map(b => b.t === 'h2' ? `<h2>${esc(b.text)}</h2>` : b.t === 'ul' ? `<ul>${(b.items || []).map(i => `<li>${typeof i === 'string' ? i : esc(i.text || '')}</li>`).join('')}</ul>` : `<p>${b.html || esc(b.text)}</p>`).join('')}</div>
      <div class="card"><form id="cForm" novalidate>
        <h2 style="font-size:18px;margin-bottom:4px">Talep formu</h2><p class="muted" style="font-size:13px;margin:0 0 14px">Bayi hesabı, sipariş veya iade talepleriniz için.</p>
        <div class="form">
          ${field('ad', 'Ad Soyad', '<input data-k="ad" autocomplete="name">', { id: 'c-ad' })}${field('firma', 'Firma', '<input data-k="firma">', { opt: true, id: 'c-firma' })}
          ${field('tel', 'Telefon', '<input data-k="tel" inputmode="tel">', { id: 'c-tel' })}${field('mail', 'E-posta', '<input data-k="mail" type="email">', { id: 'c-mail' })}
          ${field('konu', 'Konu', `<select data-k="konu"><option value="">Seçin</option><option>Bayi hesabı talebi</option><option>Sipariş</option><option>İade / değişim</option><option>Diğer</option></select>`, { full: true, id: 'c-konu' })}
          ${field('msg', 'Mesaj', '<textarea data-k="msg"></textarea>', { full: true, id: 'c-msg' })}
          <div class="f f--full"><label class="chk"><input type="checkbox" data-k="kvkk"><span>KVKK kapsamında bilgilerimin işlenmesine onay veriyorum <b style="color:var(--danger)">*</b></span></label><span class="em"></span></div>
        </div>
        <button class="btn btn--block" type="submit" style="margin-top:14px">Talebi gönder</button><div id="cRes" style="margin-top:10px"></div>
      </form></div>
    </div>
    <div><div class="sh"><h2>Bize ulaşın</h2></div><div class="cgrid">${TXT.contact.map(c => `<div class="cbox"><i class="${esc(c.icon)}"></i><div><small>${esc(c.label)}</small><b>${esc(c.value)}</b></div></div>`).join('')}</div></div>
    <div class="card prose" style="border-radius:var(--r-lg)"><details><summary style="cursor:pointer;font-weight:700">Kargo ile gönderim</summary>${TXT.gonderim}</details><details style="margin-top:10px"><summary style="cursor:pointer;font-weight:700">İptal ve iade politikası</summary>${TXT.iade}</details></div>
  </div>`;


/* ================= 7B. TÜM SAYFALAR — yeni arayüz dili (02.12.2026) =================
   Ortak: phead (sayfa başı), pager (sayfalandırma), listPage (kategori/arama/puanlı/kampanya),
   ürün detay, sepet → ödeme → sipariş başarılı, giriş/kayıt/şifre, hesabım, bayi paneli,
   kargo takip, kurumsal/iletişim, yasal, 404/500/bakım */
const KUR = window.AZEM_KURUMSAL || { docs: [], contact: [] }, LEGAL = window.AZEM_LEGAL || { docs: [] };
const LEGAL_ROUTES = { 'kvkk': 'kvkk', 'mesafeli-satis-sozlesmesi': 'mesafeli-satis-sozlesmesi', 'gizlilik-politikasi': 'gizlilik-politikasi', 'cerez-politikasi': 'cerez-politikasi', 'iptal-iade-kosullari': 'iptal-ve-iade', 'uyelik-sozlesmesi': 'uyelik-sozlesmesi' };
const kdvRate = p => (catById(p.cat).kdv ?? 20) / 100;   /* KDV oranı kategoriden (data.js AZ_CATS.kdv; panelle aynı) */
const stockOf = p => { if (p.stock != null) return +p.stock; const n = parseInt(String(p.code).slice(-4), 10) || 0; return n % 97 < 4 ? 0 : (n % 140) + 2; };
const stockTag = p => { const s = stockOf(p); return s === 0 ? '<span class="stk stk--out"><i class="fa-solid fa-circle-xmark"></i>Tükendi</span>' : s < 20 ? `<span class="stk stk--low"><i class="fa-solid fa-triangle-exclamation"></i>Son ${s} adet</span>` : '<span class="stk stk--ok"><i class="fa-solid fa-circle-check"></i>Stokta</span>'; };
const crumbs = list => `<nav class="crumb" aria-label="Sayfa yolu"><a href="#anasayfa">Ana Sayfa</a>${list.map(([l, h]) => `<i class="fa-solid fa-chevron-right"></i>${h ? `<a href="${h}">${esc(l)}</a>` : `<span>${esc(l)}</span>`}`).join('')}</nav>`;
/* Sayfa başlık bandı: lacivert, sağda büyük silik ikon deseni; yol üstte; alt bilgi etiketler halinde */
function phead(title, sub, cr, aside = '', icon = '') {
  const tags = sub ? String(sub).split(' · ').map(t => `<span class="phead__tag">${t}</span>`).join('') : '';
  return `<section class="phead"><div class="phead__bg" aria-hidden="true">${icon ? `<i class="fa-solid fa-${icon}"></i>` : ''}</div><div class="wrap">${crumbs(cr)}<div class="phead__row"><div class="phead__t">${icon ? `<span class="phead__ic"><i class="fa-solid fa-${icon}"></i></span>` : ''}<div><h1>${esc(title)}</h1>${tags ? `<div class="phead__tags">${tags}</div>` : ''}</div></div>${aside ? `<div class="phead__aside">${aside}</div>` : ''}</div></div></section>`;
}
/* Sayfalandırma: sayfa numaraları (…), önceki/sonraki, sayfa başı adet; filtre/sıralama V.list'te korunur */
function pager(total, page, per, act = 'pg') {
  const pages = Math.max(1, Math.ceil(total / per)); page = Math.min(Math.max(1, page), pages);
  const from = total ? (page - 1) * per + 1 : 0, to = Math.min(total, page * per);
  const nums = []; for (let i = 1; i <= pages; i++) if (i === 1 || i === pages || Math.abs(i - page) <= 1) nums.push(i); else if (nums.at(-1) !== '…') nums.push('…');
  return `<div class="pager">
    <span class="pager__info">${total ? `${from}–${to} / ${total} kayıt` : '0 kayıt'}</span>
    ${pages > 1 ? `<nav class="pager__nav" aria-label="Sayfalar">
      <button class="pager__btn" data-act="${act}" data-v="${page - 1}" ${page <= 1 ? 'disabled' : ''} aria-label="Önceki sayfa"><i class="fa-solid fa-chevron-left"></i><span>Önceki</span></button>
      ${nums.map(n => n === '…' ? '<span class="pager__gap">…</span>' : `<button class="pager__n ${n === page ? 'on' : ''} ${Math.abs(n - page) > 1 ? 'is-far' : ''}" data-act="${act}" data-v="${n}" ${n === page ? 'aria-current="page"' : ''} aria-label="Sayfa ${n}">${n}</button>`).join('')}
      <span class="pager__mini" aria-hidden="true">${page} / ${pages}</span>
      <button class="pager__btn" data-act="${act}" data-v="${page + 1}" ${page >= pages ? 'disabled' : ''} aria-label="Sonraki sayfa"><span>Sonraki</span><i class="fa-solid fa-chevron-right"></i></button>
    </nav>` : ''}
    ${total > 12 ? `<label class="pager__per">Sayfa başına <select data-act="per">${[12, 24, 48].map(n => `<option ${n === per ? 'selected' : ''}>${n}</option>`).join('')}</select></label>` : ''}
  </div>`;
}
const emptyBox = (icon, title, text, actions = '') => `<div class="empty2"><span class="empty2__ic"><i class="fa-solid fa-${icon}"></i></span><b>${title}</b><p>${text}</p>${actions}</div>`;

/* ---------- Liste (kategori · arama · puanlı · kampanya) ---------- */
function listPage(mode) {
  const f = V.list; f.page = f.page || 1; f.per = f.per || 12;
  if (mode === 'arama') { f.cat = null; }
  if (mode === 'puanli') { f.pts = true; }
  const { a, base } = listItems();
  const pages = Math.max(1, Math.ceil(a.length / f.per)); if (f.page > pages) f.page = pages;
  const slice = a.slice((f.page - 1) * f.per, f.page * f.per);
  const cat = f.cat ? catById(f.cat) : null;
  const title = mode === 'arama' ? (f.q ? `“${f.q}” için arama sonuçları` : 'Arama') : mode === 'puanli' ? 'Puan Kazandıran Ürünler' : cat ? cat.name : f.fav ? 'Favorilerim' : f.sale ? 'Haftanın Fırsatları' : f.imp ? 'Excel ile Eklenen Ürünler' : 'Tüm Ürünler';
  const sub = `${a.length} ürün · Fiyatlar ${isDealer() ? 'bayi fiyatıdır' : 'KDV dahildir'}`;
  const cr = mode === 'arama' ? [['Arama']] : cat ? [['Ürünler', '#kategori'], [cat.name]] : [[title]];
  const cnt = (arr, key) => arr.reduce((m, p) => (m[p[key]] = (m[p[key]] || 0) + 1, m), {});
  const subs = cnt(base, 'sub'), brands = cnt(base, 'brand');
  const chk = (grp, v, label, on, n) => `<label class="chk"><input type="checkbox" data-act="flt" data-g="${grp}" value="${esc(v)}" ${on ? 'checked' : ''}><span>${esc(label)}</span>${n != null ? `<small>${n}</small>` : ''}</label>`;
  const active = [...(f.q && mode !== 'arama' ? [['q', 1, `Arama: “${f.q}”`]] : []), ...f.subs.map(x => ['subs', x, x]), ...f.brands.map(x => ['brands', x, x]), ...(f.pts && mode !== 'puanli' ? [['pts', 1, 'Puanlı']] : []), ...(f.sale ? [['sale', 1, 'İndirimli']] : []), ...(f.stock ? [['stock', 1, 'Stokta olanlar']] : [])];
  let head = '';
  if (mode === 'puanli') { const u = userObj(); head = `<div class="ptsx">
      <div class="ptsx__steps">${[['basket-shopping', 'Puanlı ürünü sepete ekleyin', 'Kartta “+puan” etiketi olan her üründe puan kazanırsınız.'], ['truck-fast', 'Teslimatta hesabınıza geçer', 'Sipariş teslim edildiğinde puan bekleyenden kullanılabilire geçer.'], ['coins', 'Sepette TL olarak düşün', `1 puan = ${tl(PT_TL)}. Sepette istediğiniz kadarını kullanın.`]].map(([ic, t, d], i) => `<div class="ptsx__step"><span class="ptsx__no">${i + 1}</span><i class="fa-solid fa-${ic}"></i><b>${t}</b><span>${d}</span></div>`).join('')}</div>
      <div class="ptsx__bal">${u ? `<small>Puan bakiyeniz</small><b>${num(u.points)} puan</b><span>${tl(u.points * PT_TL)} · bekleyen ${num(u.pending)}</span><a class="btn btn--white btn--sm" href="#sepet">Sepette kullan</a>` : `<small>Puanlarınızı görmek için</small><b>Giriş yapın</b><span>Bireysel veya bayi hesabınızla</span><a class="btn btn--white btn--sm" href="#giris">Giriş yap</a>`}</div></div>`; }
  const results = a.length ? `<div class="grid grid--4">${slice.map(card).join('')}</div>${pager(a.length, f.page, f.per)}`
    : mode === 'arama' ? emptyBox('magnifying-glass', `“${esc(f.q)}” için sonuç bulunamadı`, 'Yazımı kontrol edin, daha genel bir kelime deneyin ya da ürün kodu / barkod ile arayın.', `<div class="empty2__chips">${CATS.map(k => `<a class="chip" href="#kategori" data-act="list" data-v="cat" data-id="${k.id}"><i class="fa-solid fa-${k.ico}"></i>${esc(k.name)}</a>`).join('')}</div>`) + `<section class="sec sec--flat"><div class="sec-head"><h2 class="sec-head__title">Çok satanlar</h2></div><div class="rail">${allProducts().slice(0, 10).map(card).join('')}</div></section>`
    : emptyBox('filter-circle-xmark', 'Bu filtrelerle ürün bulunamadı', 'Seçili filtrelerden birkaçını kaldırmayı deneyin.', '<button class="btn btn--ghost" data-act="fclear">Filtreleri temizle</button>');
  return `${phead(title, sub, cr, mode === 'arama' ? `<form class="psearch" data-psearch><i class="fa-solid fa-magnifying-glass"></i><input name="q" value="${esc(f.q)}" placeholder="Ürün adı, marka, ürün kodu veya barkod" aria-label="Arama"><button class="btn btn--sm">Ara</button></form>` : '', mode === 'puanli' ? 'coins' : cat ? cat.ico : mode === 'arama' ? 'magnifying-glass' : 'boxes-stacked')}
  <div class="wrap listwrap">${head}
  ${mode !== 'arama' || a.length ? `<div class="list">
    <div class="scrim" id="fscrim" data-act="closeall"></div><aside class="filters" id="filters" aria-label="Filtreler">
      <div class="filters__h"><span><i class="fa-solid fa-sliders"></i><b>Filtreler</b>${active.length ? `<em>${active.length}</em>` : ''}</span><span><button class="lnk" data-act="fclear">Temizle</button><button class="x fbtn" data-act="closeall" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button></span></div>
      ${mode !== 'arama' ? `<details class="fgrp" open><summary>Kategori<i class="fa-solid fa-chevron-down"></i></summary><div class="fcats">
        <button class="fcat ${!f.cat ? 'on' : ''}" data-act="fcat" data-v=""><span class="fcat__ic"><i class="fa-solid fa-table-cells-large"></i></span>Tüm ürünler<small>${allProducts().length}</small></button>
        ${CATS.map(k => `<button class="fcat ${f.cat === k.id ? 'on' : ''}" data-act="fcat" data-v="${k.id}"><span class="fcat__ic"><i class="fa-solid fa-${k.ico}"></i></span>${esc(k.name)}<small>${allProducts().filter(p => p.cat === k.id).length}</small></button>`).join('')}</div></details>` : ''}
      <details class="fgrp" open><summary>Alt kategori${f.subs.length ? `<em>${f.subs.length}</em>` : ''}<i class="fa-solid fa-chevron-down"></i></summary><div class="fg__scroll">${Object.entries(subs).map(([k, n]) => chk('subs', k, k, f.subs.includes(k), n)).join('')}</div></details>
      <details class="fgrp" open><summary>Durum<i class="fa-solid fa-chevron-down"></i></summary><div class="ftgl">
        ${[['stock', 'Stokta olanlar', f.stock], ...(mode !== 'puanli' ? [['pts', 'Puan kazandıranlar', f.pts]] : []), ['sale', 'İndirimli ürünler', f.sale], ...(S.imported.some(p => p.imp) ? [['imp', 'Excel ile eklenenler', f.imp]] : [])].map(([g, l, on]) => `<label class="tgl"><span>${l}</span><input type="checkbox" role="switch" data-act="flt" data-g="${g}" value="1" ${on ? 'checked' : ''}><i aria-hidden="true"></i></label>`).join('')}</div></details>
      <details class="fgrp" ${f.brands.length || Object.keys(brands).length < 12 ? 'open' : ''}><summary>Marka${f.brands.length ? `<em>${f.brands.length}</em>` : ''}<i class="fa-solid fa-chevron-down"></i></summary>
        <label class="fsearch"><i class="fa-solid fa-magnifying-glass"></i><input data-bq placeholder="Marka ara" aria-label="Marka ara"></label>
        <div class="fg__scroll" data-brands>${Object.entries(brands).sort().map(([k, n]) => chk('brands', k, k, f.brands.includes(k), n)).join('')}</div></details>
    </aside>
    <div class="list__main">
      <div class="ltool">
        <div class="ltool__l"><button class="btn btn--ghost btn--sm fbtn" data-act="filters"><i class="fa-solid fa-sliders"></i>Filtrele${active.length ? ` (${active.length})` : ''}</button><span class="ltool__n"><b>${a.length}</b> ürün listeleniyor</span></div>
        <label class="sortsel"><span>Sırala</span><select data-act="sort">${[['rec', 'Önerilen'], ['asc', 'Fiyat: artan'], ['desc', 'Fiyat: azalan'], ['pts', 'En çok puan'], ['az', 'A–Z']].map(([v, l]) => `<option value="${v}" ${f.sort === v ? 'selected' : ''}>${l}</option>`).join('')}</select></label>
      </div>
      ${active.length ? `<div class="achips"><span>Seçili filtreler:</span>${active.map(([g, v, l]) => `<button class="chip on" data-act="unflt" data-g="${g}" data-v="${esc(v)}">${esc(l)}<i class="fa-solid fa-xmark"></i></button>`).join('')}<button class="lnk" data-act="fclear">Tümünü kaldır</button></div>` : ''}
      ${results}
    </div>
  </div>` : results}
  </div>`;
}
P.kategori = () => listPage('kategori');
P.arama = () => listPage('arama');
P['puanli-urunler'] = () => listPage('puanli');

/* ---------- Kampanyalar ---------- */
P.kampanyalar = () => {
  const c = calc(), d = today();
  const promoCard = p => { const st = promoState(p, d), live = c.promos.find(x => x.id === p.id); return `<article class="camp camp--${st}">
    <div class="camp__art"><i class="fa-solid fa-${p.gift.icon}"></i><span class="camp__badge">${st === 'active' ? 'Aktif' : st === 'soon' ? 'Yakında' : 'Sona erdi'}</span></div>
    <div class="camp__body"><span class="camp__date"><i class="fa-regular fa-calendar"></i>${fdate(p.start)} – ${fdate(p.end)} · ${p.modes.length > 1 ? 'Bireysel + Ticari' : 'Yalnız Ticari'}</span>
      <h3>${esc(p.title)}</h3><p>${esc(p.desc)}</p>
      <dl class="camp__rules"><div><dt>Şart</dt><dd>Ara toplam ≥ ${tl(p.min)}</dd></div><div><dt>Hediye</dt><dd>${esc(p.gift.name)} (${tl(p.gift.value)} değerinde)</dd></div><div><dt>Uygulama</dt><dd>Şart sağlanınca sepete 0 TL olarak otomatik eklenir</dd></div></dl>
      ${live ? `<div class="camp__prog"><div class="bar"><i style="width:${live.pct}%"></i></div><span>${live.ok ? 'Sepetiniz hediyeye hak kazandı' : `Hediyeye ${tl(live.left)} kaldı`}</span></div><a class="btn btn--sm" href="#sepet">Sepete git</a>` : st === 'active' ? `<span class="muted" style="font-size:13px">Bu kampanya ${S.mode === 'ticari' ? 'bireysel' : 'yalnız bayi'} alışverişinde geçerli.</span>` : ''}
    </div></article>`; };
  return `${phead('Kampanyalar', 'Dönemsel hediye kampanyaları, puan fırsatları ve haftanın indirimleri', [['Kampanyalar']], `<label class="simdate">Prototip tarihi <select data-act="simdate">${[['', 'Bugün'], ['2026-11-20', '20.11.2026'], ['2026-12-20', '20.12.2026'], ['2027-01-10', '10.01.2027']].map(([v, l]) => `<option value="${v}" ${S.simDate === (v || null) ? 'selected' : ''}>${l}</option>`).join('')}</select></label>`, 'gift')}
  <div class="zebra">
    ${zsec('Dönemsel', 'Hediye kampanyaları', 'Belirli tarih aralığında, sepet tutarı şartını sağlayan siparişe hediye', `<div class="camps">${PROMOS.map(promoCard).join('')}</div>`)}
    <section class="zb"><div class="wrap"><a class="ptsband" href="#puanli-urunler"><span class="ptsband__ic"><i class="fa-solid fa-coins"></i></span><span><b>Puan kazandıran ürünler</b><small>Seçili ürünlerde her alışta puan kazanın, sepette TL olarak düşün · 1 puan = ${tl(PT_TL)}</small></span><span class="btn btn--white btn--sm">Ürünleri gör <i class="fa-solid fa-arrow-right"></i></span></a></div></section>
    ${zsec('İndirim', 'Haftanın fırsatları', 'İndirimli fiyatlar bireysel alışverişte geçerlidir', `<div class="grid grid--4">${allProducts().filter(p => p.old).slice(0, 8).map(card).join('')}</div><div style="text-align:center;margin-top:20px"><a class="btn btn--ghost" href="#kategori" data-act="list" data-v="sale">Tüm fırsatları gör</a></div>`)}
  </div>`;
};


P.urun = () => {
  const p = prod(V.pid) || allProducts()[0]; V.pid = p.id;
  const k = catById(p.cat), c = calc(), s = stockOf(p);
  const units = ['adet', 'paket', 'koli'].map(u => unitOf(p, u));
  let u = V.unit && unitOf(p, V.unit).price != null ? V.unit : p.def; V.unit = u;
  const L = lim(p, S.mode, u), x = unitOf(p, u), price = unitPrice(p, u);
  let q = Math.min(Math.max(V.pq || L.minQ, L.minQ), L.maxQ); V.pq = q;
  const inC = inCart(p.id, u), each = units[0].price != null ? dealerize(units[0].price) : null;
  const gal = [p.img ? { src: `img/p/${p.img}`, alt: p.name, kind: 'p' } : null, { src: `img/c/cat-${p.cat}`, alt: `${k.name} kategorisi`, kind: 'c' }].filter(Boolean);
  const gi = Math.min(V.gal || 0, gal.length - 1), g = gal.at(gi);
  const tab = V.tab.urun || 'acik', pr = c.promos[0];
  const sim = allProducts().filter(y => y.cat === p.cat && y.id !== p.id).slice(0, 10), comp = allProducts().filter(y => y.cat !== p.cat && y.pts).slice(0, 10);
  const off = p.old && !isDealer() ? Math.round((1 - p.price / p.old) * 100) : 0;
  const unitCard = y => { const dis = y.price == null, on = y.k === u, best = !dis && y.k === 'koli' && isDealer();
    return `<label class="ucard ${on ? 'on' : ''} ${dis ? 'is-off' : ''}"><input type="radio" name="unit" value="${y.k}" data-act="unit" ${on ? 'checked' : ''} ${dis ? 'disabled' : ''}>
      <span class="ucard__top"><b>${y.label}</b>${y.n > 1 ? `<small>${y.n} adet</small>` : y.k === 'adet' ? '<small>Tek ürün</small>' : '<small>Tanımlı değil</small>'}${y.k === p.def && !dis ? '<em>Azem satış birimi</em>' : best ? '<em>Bayilere önerilen</em>' : ''}</span>
      <span class="ucard__p">${dis ? '<span class="ucard__na">Fiyat bilgisi yok</span>' : `<b>${tl(dealerize(y.price))}</b>${y.n > 1 ? `<small>Adet: ${tl(dealerize(y.price) / y.n)}</small>` : ''}`}</span></label>`; };
  const buyRow = (cls = '') => s === 0 ? '<button class="btn btn--block" disabled>Stokta yok</button>'
    : `<div class="buyrow ${cls}"><div class="step"><button data-act="pqd" aria-label="Azalt" ${q <= L.minQ ? 'disabled' : ''}><i class="fa-solid fa-minus"></i></button><input type="number" inputmode="numeric" value="${q}" data-pq aria-label="${uWord(u)} sayısı"><button data-act="pqi" aria-label="Artır" ${q >= L.maxQ ? 'disabled' : ''}><i class="fa-solid fa-plus"></i></button></div><button class="btn" data-act="padd"><i class="fa-solid fa-basket-shopping"></i>Sepete Ekle</button></div>`;
  return `<div class="wrap">${crumbs([[k.name, '#kategori'], [p.sub]]).replace('href="#kategori"', `href="#kategori" data-act="list" data-v="cat" data-id="${k.id}"`)}
  <div class="pd2">
    <div class="pd2__gal">
      <div class="pd2__main">${g ? `<img src="${g.src}.webp" srcset="${g.src}.webp 1x, ${g.src}@2x.webp 2x" alt="${esc(g.alt)}" class="${g.kind === 'c' ? 'is-cover' : ''}">` : `<i class="fa-solid fa-${k.ico}"></i>`}
        <span class="p-card__tags">${off ? `<span class="tag tag--sale">%${off}</span>` : ''}${p.pts ? `<span class="tag tag--pts"><i class="fa-solid fa-coins"></i>+${p.pts} puan</span>` : ''}</span>
        <button class="p-card__fav ${isFav(p.id) ? 'on' : ''}" data-act="fav" data-id="${esc(p.id)}" aria-label="Favorilere ekle" aria-pressed="${isFav(p.id)}"><i class="fa-${isFav(p.id) ? 'solid' : 'regular'} fa-heart"></i></button></div>
      <div class="pd2__thumbs">${gal.map((y, i) => `<button class="${i === gi ? 'on' : ''}" data-act="gal" data-v="${i}" aria-label="Görsel ${i + 1}"><img src="${y.src}.webp" alt=""></button>`).join('')}</div>
    </div>
    <div class="pd2__info">
      <div class="pd2__head"><a class="pd2__brand" href="#arama" data-act="brandsearch" data-v="${esc(p.brand)}">${esc(p.brand)}</a>
      <h1>${esc(p.name)}</h1>
      <div class="pd2__meta"><span>Ürün kodu: <b>${esc(p.code)}</b></span>${stockTag(p)}${p.pts ? `<span class="pd2__pts"><i class="fa-solid fa-coins"></i>${p.pts} puan / ${uWord(p.def)}</span>` : ''}</div></div>
      <div class="pbox">
        <div class="pbox__price">${off && u === p.def ? `<s>${tl(p.old)}</s><span class="tag tag--sale">%${off} indirim</span>` : ''}${priceHtml(price)}<span class="pbox__unit">/ ${esc(unitName(p, u))}</span></div>
        ${isDealer() ? `<span class="pd2__dealer"><i class="fa-solid fa-circle-check"></i>Bayi fiyatı uygulandı · liste ${tl(x.price)}</span>` : S.mode === 'ticari' ? '<a class="pd2__dealer" href="#giris" data-act="gtab-go" data-v="ticari">Bayi fiyatı için giriş yapın</a>' : ''}
        <div class="ucards" role="radiogroup" aria-label="Satış birimi">${units.map(unitCard).join('')}</div>
        <div data-pdbuy>${buyRow()}</div>
        ${s ? `<div class="pbox__sum" data-pdsum>${pdSum(p, u, q)}</div>` : ''}
        ${inC ? `<div class="pbox__in"><i class="fa-solid fa-basket-shopping"></i>Sepetinizde ${inC.q} ${uWord(u)} var · <a class="lnk" href="#sepet">Sepete git</a></div>` : ''}
      </div>
      <ul class="pd2__perks">
        ${p.pts ? `<li class="is-pts"><i class="fa-solid fa-coins"></i><span>Her ${uWord(p.def)} alımında <b>${p.pts} puan</b> (${tl(p.pts * PT_TL)}) kazanırsınız; puan teslimatta hesabınıza geçer.</span></li>` : ''}
        ${pr ? `<li class="is-gift"><i class="fa-solid fa-gift"></i><span>${esc(pr.title)} — ${pr.ok ? 'sepetiniz hediyeye hak kazandı.' : `hediyeye ${tl(pr.left)} kaldı.`}</span></li>` : ''}
        <li><i class="fa-solid fa-truck-fast"></i><span>1–3 iş gününde kargoda · ${tl(FREE_SHIP)} üzeri ücretsiz kargo</span></li>
        <li><i class="fa-solid fa-file-invoice"></i><span>Fatura bilgileri zorunludur: bireyselde T.C. Kimlik No, ticaride vergi bilgileri</span></li>
      </ul>
      <div class="pd2__pay"><small>Güvenli ödeme</small><div class="pay-logos pay-logos--ink"><svg viewBox="0 0 108.473 50.022" role="img" aria-label="troy"><use href="img/odeme.svg#troy"></use></svg><svg viewBox="0 0 24 7.751" role="img" aria-label="Visa"><use href="img/odeme.svg#visa"></use></svg><svg viewBox="0 0 24 14.831" role="img" aria-label="Mastercard"><use href="img/odeme.svg#mastercard"></use></svg><svg viewBox="0 0 134 22.911" role="img" aria-label="PayTR"><use href="img/odeme.svg#paytr"></use></svg></div></div>
    </div>
  </div>
  <div class="pd2__tabs"><div class="tabs" role="tablist">${[['acik', 'Ürün açıklaması'], ['ozellik', 'Özellikler'], ['gon', 'Gönderim'], ['iade', 'İptal ve iade']].map(([v, t]) => `<button role="tab" class="${tab === v ? 'on' : ''}" data-act="ptab" data-v="${v}">${t}</button>`).join('')}</div>
  <div class="prose">${tab === 'acik' ? `<p><b>${esc(p.name)}</b> — ${esc(p.brand)} markalı, ${esc(k.name)} kategorisinde toptan satılan ürün. ${esc(unitName(p, p.def))} olarak satılır; adet ve diğer birimlerle de sipariş verebilirsiniz.</p><p class="muted">İnternet sitesi ve mağaza satış fiyatları farklılık gösterebilir.</p>`
    : tab === 'ozellik' ? `<table class="spec2"><tbody>${[['Marka', p.brand], ['Kategori', k.name], ['Alt kategori', p.sub], ['Ürün kodu', p.code], ['Satış birimleri', units.filter(y => y.price != null).map(y => y.n > 1 ? `${y.label} (${y.n} adet)` : y.label).join(' · ')], ['Stok durumu', s === 0 ? 'Tükendi' : s < 20 ? `Son ${s} adet` : 'Stokta'], ['Puan', p.pts ? `${p.pts} puan / ${uWord(p.def)}` : 'Puan kazandırmaz']].map(([a, b]) => `<tr><th>${a}</th><td>${esc(b)}</td></tr>`).join('')}</tbody></table>`
    : tab === 'gon' ? TXT.gonderim : TXT.iade}</div></div>
  <section class="sec sec--flat"><div class="sec-head"><h2 class="sec-head__title">Benzer ürünler</h2></div><div class="rail">${sim.map(card).join('')}</div></section>
  <section class="sec sec--flat"><div class="sec-head"><h2 class="sec-head__title">Bunlarla birlikte alınanlar</h2></div><div class="rail">${comp.map(card).join('')}</div></section>
  </div>
  ${s ? `<div class="buybar" id="buybar" aria-hidden="true"><div class="wrap buybar__in"><div class="buybar__item">${p.img ? `<img src="img/p/${esc(p.img)}.webp" alt="">` : ''}<div><b>${esc(p.name)}</b><span>Seçili fiyat: <strong>${tl(price)}</strong> | Birim: <strong>${esc(unitName(p, u))}</strong></span></div></div>${buyRow('buyrow--bar')}<button class="icon-btn buybar__fav ${isFav(p.id) ? 'on' : ''}" data-act="fav" data-id="${esc(p.id)}" aria-label="Favorilere ekle"><i class="fa-${isFav(p.id) ? 'solid' : 'regular'} fa-heart"></i></button></div></div>` : ''}`;
};
function pdSum(p, u, q) { const x = unitOf(p, u), err = qtyErr(p, q, u); return `<span>Toplam: <b>${q} ${uWord(u)}</b>${x.n > 1 ? ` = ${num(q * x.n)} adet` : ''}</span><b class="pbox__tot">${tl(unitPrice(p, u) * q)}</b>${err ? `<span class="errtxt pbox__err"><i class="fa-solid fa-circle-exclamation"></i> ${esc(err)}</span>` : ''}`; }
function pdQty(q) { const p = prod(V.pid), u = V.unit, L = lim(p, S.mode, u); q = Math.floor(+q || 0);
  if (q > L.maxQ) { toast(`Bu üründe en fazla ${L.maxQ} ${uWord(u)} sipariş verilebilir.`, 'warn'); q = L.maxQ; }
  if (q < L.minQ) { if (q > 0) toast(`Bu üründe en az ${L.minQ} ${uWord(u)} sipariş verilebilir.`, 'warn'); q = L.minQ; }
  V.pq = q; $$('[data-pq]').forEach(i => i.value = q); $$('[data-act="pqd"]').forEach(b => b.disabled = q <= L.minQ); $$('[data-act="pqi"]').forEach(b => b.disabled = q >= L.maxQ);
  const sm = $('[data-pdsum]'); if (sm) sm.innerHTML = pdSum(p, u, q); }
/* ---------- Sepet ---------- */
const kdvOf = lines => r2(lines.reduce((a, l) => a + (l.total - l.total / (1 + kdvRate(l.p))), 0));
const stepsBar = n => `<ol class="csteps">${['Sepet', 'Teslimat ve fatura', 'Ödeme ve onay', 'Sipariş alındı'].map((t, i) => `<li class="${i < n ? 'done' : i === n ? 'on' : ''}"><span>${i < n ? '<i class="fa-solid fa-check"></i>' : i + 1}</span>${t}</li>`).join('')}</ol>`;
function summaryBox(c, cta) {
  return `<aside class="sum2">
    <h2>Sipariş özeti</h2>
    <div class="sum__r"><span>Ürünler (${c.pk} adet)</span><b>${tl(c.sub)}</b></div>
    ${c.gifts.map(p => `<div class="sum__r minus"><span><i class="fa-solid fa-gift"></i> ${esc(p.gift.name)}</span><b>Hediye</b></div>`).join('')}
    ${c.kInd ? `<div class="sum__r minus"><span><i class="fa-solid fa-ticket"></i> Kupon (${esc(c.kp.kod)})</span><b>−${tl(c.kInd)}</b></div>` : ''}
    ${c.usePts ? `<div class="sum__r minus"><span>Puan indirimi (${num(c.usePts)} puan)</span><b>−${tl(c.usePts * PT_TL)}</b></div>` : ''}
    <div class="sum__r"><span>Kargo</span><b>${c.shipFee ? tl(c.shipFee) : 'Ücretsiz'}</b></div>
    <div class="sum__t"><span>Toplam</span><span class="nowrap">${tl(c.total)}</span></div>
    <div class="sum__r sum__kdv"><span>İçerdiği KDV</span><span>${tl(kdvOf(c.lines))}</span></div>
    ${c.earn ? `<div class="sum__earn"><i class="fa-solid fa-coins"></i>Bu siparişten <b>${num(c.earn)} puan</b> kazanacaksınız</div>` : ''}
    ${cta}
  </aside>`;
}
/* ---------- Sepette fırsatlar · panel › Sepet Fırsatları (yazılımda GET /sepet/firsatlar) ----------
   kaynak: 'karma' = elle seçilenler önce, sonra otomatik fırsat ürünleri · 'otomatik' · 'elle'
   otomatik = indirimli (eski fiyatı olan) ürünler, indirim oranına göre; sepettekiler ve stokta olmayanlar çıkarılır */
const SF_VARS = { aktif: true, baslik: 'Sepetinize fırsat ürünleri', alt: 'Bu hafta indirimde · tek dokunuşla sepete ekleyin', kaynak: 'karma', urunler: ['karton-bardak-7-oz-50-adet', 'jacobs-3u-1-arada-kahve-yumusak-icim-18-gr-40-adet'], adet: 8, kargoEsik: true, stoksuzGizle: true };
const sfAyar = () => ({ ...SF_VARS, ...((S.sepetFirsat || {}).bireysel || {}) });
function sepetFirsatlari(c) {
  const A = sfAyar(); if (!A.aktif || isDealer()) return { A, list: [], kalan: 0 };
  const sepette = new Set(c.lines.map(l => l.p.id)), uygun = p => p && !sepette.has(p.id) && (!A.stoksuzGizle || stockOf(p) > 0);
  const elle = A.kaynak === 'otomatik' ? [] : (A.urunler || []).map(prod).filter(uygun);
  const oto = A.kaynak === 'elle' ? [] : allProducts().filter(p => p.old && p.old > p.price && uygun(p) && !elle.includes(p)).sort((a, b) => (1 - b.price / b.old) - (1 - a.price / a.old));
  let list = [...elle, ...oto];
  const kalan = A.kargoEsik && c.sub < FREE_SHIP ? r2(FREE_SHIP - c.sub) : 0;
  if (kalan) { const kapat = list.filter(p => unitPrice(p) >= kalan).sort((a, b) => unitPrice(a) - unitPrice(b)); list = [...kapat.slice(0, 2), ...list.filter(p => !kapat.slice(0, 2).includes(p))]; }
  return { A, list: list.slice(0, Math.max(1, A.adet)), kalan };
}
function sepetFirsatHtml(c) {
  const { A, list, kalan } = sepetFirsatlari(c); if (!list.length) return '';
  return `<section class="box sfirsat" aria-label="${esc(A.baslik)}"><div class="box__h"><h2><i class="fa-solid fa-bolt" style="color:var(--warn)"></i> ${esc(A.baslik)}</h2><span class="sec-head__tools"><button class="icon-btn rail-arrows" data-act="rail" data-v="-1" data-rail="rSepetF" aria-label="Önceki"><i class="fa-solid fa-chevron-left"></i></button><button class="icon-btn rail-arrows" data-act="rail" data-v="1" data-rail="rSepetF" aria-label="Sonraki"><i class="fa-solid fa-chevron-right"></i></button></span></div>
    <p class="sfirsat__alt">${esc(A.alt)}${kalan ? ` · <b><i class="fa-solid fa-truck-fast"></i> Kargonun bedava olması için ${tl(kalan)} kaldı</b>` : ''}</p>
    <div class="rail sfirsat__rail" id="rSepetF">${list.map(card).join('')}</div></section>`;
}
P.sepet = () => {
  const c = calc(), u = userObj();
  if (!c.lines.length) return `${phead('Sepetim', '', [['Sepetim']], '', 'basket-shopping')}<div class="wrap pagebody">${emptyBox('basket-shopping', 'Sepetiniz boş', 'Kampanyalı ve puan kazandıran ürünlere göz atın.', '<a class="btn" href="#anasayfa">Alışverişe başla</a> <a class="btn btn--ghost" href="#kampanyalar">Kampanyalar</a>')}<div style="margin-top:16px">${giftBar(c, true)}</div></div>`;
  const blocked = c.bad.length;
  return `${phead('Sepetim', `${c.lines.length} ürün · ${c.pk} adet · ${S.mode === 'ticari' ? 'Ticari' : 'Bireysel'} alışveriş`, [['Sepetim']], '', 'basket-shopping')}
  <div class="wrap pagebody">${stepsBar(0)}
  <div class="cartlay">
    <div class="cartcol">
      ${giftBar(c, true)}
      <div class="box"><div class="box__h"><h2>Ürünler</h2><button class="lnk" data-act="clearcart">Sepeti boşalt</button></div>
        ${c.lines.map(l => `<div class="ci">
          <a href="#urun" data-act="pd" data-id="${esc(l.p.id)}" class="ci__img">${img(l.p)}</a>
          <div><span class="ci__b">${esc(l.p.brand)}</span><div class="ci__n">${esc(l.p.name)}</div><div class="ci__m"><span class="unitchip">${esc(unitName(l.p, l.u))}</span>${l.p.pts ? `<span class="tag tag--pts"><i class="fa-solid fa-coins"></i>+${l.pts} puan</span>` : ''}${l.err ? `<span class="errtxt">${esc(l.err)}</span>` : ''}</div></div>
          <div class="ci__qty">${stepper(l.p, l.q, true, l.u)}${l.n > 1 ? `<small class="ci__pcs">${num(l.q * l.n)} adet</small>` : ''}</div>
          <div class="ci__p">${tl(l.total)}<small>${tl(l.price)} / ${uWord(l.u)}</small></div>
          <button class="del" data-act="rm" data-id="${esc(l.p.id)}" data-u="${l.u}" aria-label="Sil"><i class="fa-solid fa-trash-can"></i></button></div>`).join('')}
        ${c.promos.filter(p => p.ok).map(p => `<div class="ci ci--gift"><span class="gi"><i class="fa-solid fa-${p.gift.icon}"></i></span><div><span class="ci__b">Hediye</span><div class="ci__n">${esc(p.gift.name)}</div><div class="ci__m"><span>${esc(p.title)}</span></div></div><div class="ci__qty">${p.on ? `<button class="lnk" data-act="giftoff" data-id="${p.id}">Hediyeyi istemiyorum</button>` : `<button class="lnk" data-act="gifton" data-id="${p.id}">Hediyeyi geri ekle</button>`}</div><div class="ci__p">${p.on ? `0,00 ₺<small><s>${tl(p.gift.value)}</s></small>` : '<small>Eklenmedi</small>'}</div><span></span></div>`).join('')}
      </div>
      ${sepetFirsatHtml(c)}
      <div class="box kupon"><div class="box__h"><h2><i class="fa-solid fa-ticket"></i> İndirim kuponu</h2></div>
        ${c.kp && c.kp.ok ? `<div class="alert alert--ok" style="font-size:13px"><i class="fa-solid fa-circle-check"></i><span>${esc(c.kp.mesaj)}</span><button class="lnk" data-act="kuponsil" style="margin-left:auto">Kaldır</button></div>`
          : `<div class="row kupon__row"><input id="kuponIn" placeholder="Kupon kodu" value="${esc(S.kupon || '')}" aria-label="Kupon kodu" autocomplete="off"><button class="btn btn--ghost" data-act="kupon">Uygula</button></div>${c.kp ? `<span class="kupon__err">${esc(c.kp.mesaj)}</span>` : ''}`}</div>
      <div class="box"><div class="box__h"><h2><i class="fa-solid fa-coins" style="color:var(--pts)"></i> Puan kullan</h2>${u ? `<span class="muted">${num(c.bal)} puan = ${tl(c.bal * PT_TL)}</span>` : ''}</div>
        ${u ? (c.maxPts > 0 ? `<div class="ptsuse"><input type="range" min="0" max="${c.maxPts}" step="1" value="${c.usePts}" data-act="ptsr" aria-label="Kullanılacak puan"><div class="row"><input type="number" min="0" max="${c.maxPts}" value="${c.usePts}" data-act="ptsi" aria-label="Kullanılacak puan"><button class="btn btn--sm" data-act="ptsall">Tümünü kullan</button></div><small>En fazla ${num(c.maxPts)} puan (${tl(c.maxPts * PT_TL)}) sepetten düşülebilir.</small></div>` : '<p class="muted">Kullanılabilir puanınız yok. Puanlı ürünlerde kazandığınız puanlar teslimatta hesabınıza geçer.</p>')
          : `<p class="muted">Puanınızı sepette düşmek için <a class="lnk" href="#giris">giriş yapın</a>. Bu sepetten ${num(c.lines.reduce((a, l) => a + l.pts, 0))} puan kazanabilirsiniz.</p>`}
      </div>
    </div>
    ${summaryBox(c, `${blocked ? `<div class="alert alert--err"><i class="fa-solid fa-circle-exclamation"></i><span>${blocked} üründe sipariş adedini düzeltin.</span></div>` : ''}<button class="btn btn--block" data-act="checkout" ${blocked ? 'disabled' : ''}>Ödemeye geç <i class="fa-solid fa-arrow-right"></i></button><a class="lnk" href="#anasayfa" style="text-align:center">Alışverişe devam et</a>`)}
  </div></div>`;
};

/* ---------- Ödeme, teslimat ve zorunlu fatura ---------- */
const DELIV = { kargo: ['truck-fast', 'Standart kargo', '1–3 iş günü'], magaza: ['store', 'Mağazadan teslim al', 'Kurtuluş Cad. Şişli · ertesi iş günü · ücretsiz'], arac: ['truck', 'Azem aracıyla teslim', 'Bayilere özel · İstanbul Avrupa yakası'] };
const delivFee = (m, sub) => m === 'magaza' ? 0 : m === 'arac' ? (sub >= 5000 ? 0 : 249.90) : (sub >= FREE_SHIP ? 0 : SHIP);
P.odeme = () => {
  if (!S.user) return P.giris();
  const c0 = calc(); if (!c0.lines.length) { return P.sepet(); }
  const u = userObj(), type = S.user.type, d = V.payTab = V.payTab || {};
  d.deliv = d.deliv || 'kargo'; d.pay = d.pay || (type === 'ticari' ? 'cari' : 'kart');
  if (type !== 'ticari' && d.deliv === 'arac') d.deliv = 'kargo';
  const c = { ...c0 }; c.shipFee = delivFee(d.deliv, c.sub); c.total = r2(Math.max(0, c.sub - c.usePts * PT_TL) + c.shipFee);
  const fat = d.fatura || u.fatura || {};
  const addrs = type === 'bireysel' ? (u.addresses || []) : [];
  if (d.addr == null) d.addr = addrs.find(a => a.def)?.id || 'fatura';
  const modeMismatch = S.user.type !== (S.mode === 'ticari' ? 'ticari' : 'bireysel');
  return `${phead('Ödeme', 'Teslimat, zorunlu fatura bilgileri ve ödeme', [['Sepetim', '#sepet'], ['Ödeme']], '', 'lock')}
  <div class="wrap pagebody">${stepsBar(1)}
  ${modeMismatch ? `<div class="alert alert--warn" style="margin-bottom:16px"><i class="fa-solid fa-triangle-exclamation"></i><span>Seçili alışveriş türü hesabınızla uyuşmuyor. Üstteki anahtardan ${type === 'ticari' ? 'Ticari' : 'Bireysel'} seçin.</span></div>` : ''}
  <div class="cartlay">
    <div class="cartcol">
      <div class="box" id="coFat"><div class="box__h"><h2><span class="box__no">1</span>${type === 'ticari' ? 'Ticari' : 'Bireysel'} fatura bilgileri <span class="badge b-sale">Zorunlu</span></h2></div>
        <p class="muted box__lead">Fatura kesiminde eksik bilgi kalmaması için tüm alanlar zorunludur.</p>${faturaForm(type, fat)}
        <label class="chk" style="margin-top:14px"><input type="checkbox" data-co="savefat" ${d.savefat === false ? '' : 'checked'}><span>Bu bilgileri hesabıma kaydet</span></label></div>
      <div class="box" id="coShip"><div class="box__h"><h2><span class="box__no">2</span>Teslimat adresi</h2>${type === 'bireysel' ? '<a class="lnk" href="#hesabim" data-act="htab-go" data-v="adres">Adres defteri</a>' : ''}</div>
        <div class="addrpick">
          <label class="addrc"><input type="radio" name="addr" value="fatura" data-co="addr" ${d.addr === 'fatura' ? 'checked' : ''}><span><b>Fatura adresiyle aynı</b><small>${esc(fat.adres || 'Fatura adresini yukarıda girin')}${fat.ilce ? `, ${esc(fat.ilce)}/${esc(fat.il)}` : ''}</small></span></label>
          ${addrs.map(a => `<label class="addrc"><input type="radio" name="addr" value="${a.id}" data-co="addr" ${d.addr === a.id ? 'checked' : ''}><span><b>${esc(a.title)}${a.def ? ' <em>Varsayılan</em>' : ''}</b><small>${esc(a.alici)} · ${esc(a.adres)}, ${esc(a.ilce)}/${esc(a.il)}</small></span></label>`).join('')}
          <label class="addrc"><input type="radio" name="addr" value="yeni" data-co="addr" ${d.addr === 'yeni' ? 'checked' : ''}><span><b>Yeni adres</b><small>Bu sipariş için farklı bir teslimat adresi</small></span></label>
        </div>
        <div id="shipForm" ${d.addr === 'yeni' ? '' : 'hidden'} style="margin-top:14px"><div class="form">
          ${field('alici', 'Teslim alacak kişi', `<input data-k="alici" value="${esc(d.ship?.alici || '')}">`, { id: 's-alici' })}
          ${field('tel', 'Telefon', `<input data-k="tel" value="${esc(d.ship?.tel || '')}" inputmode="tel">`, { id: 's-tel' })}
          ${field('il', 'İl', ilSelect('il', d.ship?.il), { id: 's-il' })}${field('ilce', 'İlçe', ilceSelect('ilce', d.ship?.il, d.ship?.ilce), { id: 's-ilce' })}
          ${field('adres', 'Teslimat adresi', `<textarea data-k="adres">${esc(d.ship?.adres || '')}</textarea>`, { full: true, id: 's-adres' })}
        </div></div></div>
      <div class="box"><div class="box__h"><h2><span class="box__no">3</span>Teslimat yöntemi</h2></div>
        <div class="optgrid">${Object.entries(DELIV).filter(([k]) => k !== 'arac' || type === 'ticari').map(([k, [ic, t, s]]) => `<label class="optc"><input type="radio" name="deliv" value="${k}" data-co="deliv" ${d.deliv === k ? 'checked' : ''}><i class="fa-solid fa-${ic}"></i><span><b>${t}</b><small>${s}</small></span><em>${delivFee(k, c.sub) ? tl(delivFee(k, c.sub)) : 'Ücretsiz'}</em></label>`).join('')}</div></div>
      <div class="box"><div class="box__h"><h2><span class="box__no">4</span>Ödeme yöntemi</h2></div>
        <div class="optgrid">${[['kart', 'credit-card', 'Kredi / banka kartı', '3D Secure ile banka sayfasında'], ['havale', 'building-columns', 'Havale / EFT', 'Sipariş sonrası IBAN bilgisi iletilir'], ['kapida', 'hand-holding-dollar', 'Kapıda ödeme', 'Nakit veya kart, teslimatta'], ...(type === 'ticari' ? [['cari', 'wallet', 'Cari hesaba (vadeli)', `Vade ${u.vade} gün · kullanılabilir ${tl(u.limit - u.bakiye)}`]] : [])].map(([v, ic, t, s]) => `<label class="optc"><input type="radio" name="pay" value="${v}" data-co="pay" ${d.pay === v ? 'checked' : ''}><i class="fa-solid fa-${ic}"></i><span><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
        <div class="f f--full" style="margin-top:14px"><label for="f-not">Sipariş notu (isteğe bağlı)</label><textarea id="f-not" data-co-note placeholder="Örn. teslimat saati tercihi">${esc(d.note || '')}</textarea></div></div>
    </div>
    ${summaryBox(c, `<label class="chk agree" id="agreeBox"><input type="checkbox" data-co="agree" ${d.agree ? 'checked' : ''}><span><a class="lnk" href="#mesafeli-satis-sozlesmesi">Mesafeli Satış Sözleşmesi</a>'ni ve <a class="lnk" href="#iptal-iade-kosullari">İptal ve İade Koşulları</a>'nı okudum, onaylıyorum.</span></label><span class="em2" id="agreeErr"></span><button class="btn btn--block" data-act="order" ${modeMismatch ? 'disabled' : ''}><i class="fa-solid fa-lock"></i>Siparişi onayla</button><span class="muted" style="font-size:12px;text-align:center">Prototip: ödeme alınmaz, sipariş bu tarayıcıda kaydedilir.</span>`)}
  </div></div>`;
};
function placeOrder2() {
  const c = calc(), u = userObj(), type = S.user.type, d = V.payTab || {};
  const fatRoot = $('#coFat'), fat = readForm(fatRoot); d.fatura = fat;
  let ok = showErrs(fatRoot, faturaErrors(type, fat));
  let ship = { adres: fat.adres, il: fat.il, ilce: fat.ilce, alici: fat.ad || fat.yetkili, tel: fat.tel };
  if (d.addr === 'yeni') { const sr = $('#shipForm'), sd = readForm(sr); d.ship = sd; const se = {}; if ((sd.alici || '').trim().split(/\s+/).length < 2) se.alici = 'Ad ve soyad girin'; if (!telOk(sd.tel)) se.tel = 'Geçerli telefon girin'; if (!sd.il) se.il = 'İl seçin'; if (!sd.ilce) se.ilce = 'İlçe seçin'; if ((sd.adres || '').trim().length < 10) se.adres = 'Açık adres girin'; const k2 = showErrs(sr, se); ok = ok && k2; ship = sd; }
  else if (d.addr && d.addr !== 'fatura') { const a = (u.addresses || []).find(x => x.id === d.addr); if (a) ship = { adres: a.adres, il: a.il, ilce: a.ilce, alici: a.alici, tel: a.tel }; }
  if (!d.agree) { $('#agreeErr').textContent = 'Devam etmek için sözleşmeleri onaylayın.'; $('#agreeBox').classList.add('is-err'); if (ok) $('#agreeBox').scrollIntoView({ block: 'center', behavior: 'smooth' }); ok = false; }
  if (c.bad.length) { toast('Sepette adedi uygun olmayan ürünler var.', 'err'); return; }
  if (!ok) { toast('Zorunlu alanları tamamlayın.', 'err'); return; }
  const shipFee = delivFee(d.deliv, c.sub), total = r2(Math.max(0, c.sub - c.kInd - c.usePts * PT_TL) + shipFee);
  if (d.pay === 'cari' && total > u.limit - u.bakiye) { toast('Cari limitiniz bu sipariş için yetersiz.', 'err'); return; }
  const dt = new Date(), no = 'AZ' + dt.toISOString().slice(2, 10).replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000));
  const o = { no, date: dt.toISOString(), type, userKey: type === 'ticari' ? 't:' + u.code : 'b:' + u.email, name: type === 'ticari' ? fat.unvan : fat.ad, phone: fat.tel,
    items: c.lines.map(l => ({ id: l.p.id, name: l.p.name, u: l.u, unit: unitName(l.p, l.u), q: l.q, price: l.price, g: l.g, liq: l.p.liq })), gift: c.gifts.map(p => p.gift.name).join(', ') || null,
    fatura: fat, ship, deliv: d.deliv, note: '', cnote: (d.note || '').trim(), sub: c.sub, kupon: c.kInd ? { kod: c.kp.kod, tutar: c.kInd } : null, usePts: c.usePts, shipFee, total, kdv: kdvOf(c.lines), weight: c.weight, packages: c.pk, pay: d.pay, status: 0, track: '', log: [{ s: 0, t: dt.toISOString() }], earn: c.earn };
  S.orders.unshift(o); u.points -= c.usePts; u.pending += c.earn;
  if (d.savefat !== false) u.fatura = fat;
  if (d.pay === 'cari') { u.bakiye = r2(u.bakiye + total); u.hareket.push({ d: dt.toISOString().slice(0, 10), a: 'Online sipariş ' + no, b: total, c: 0 }); }
  S.cart = []; S.usePts = 0; S.kupon = null; S.giftOff = {}; V.payTab = null; V.lastOrder = no; save(); go('siparis-basarili');
}
P['siparis-basarili'] = () => {
  const o = S.orders.find(x => x.no === V.lastOrder) || S.orders.find(x => S.user && x.userKey === (S.user.type === 'ticari' ? 't:' : 'b:') + S.user.key);
  if (!o) return P['404']();
  const payT = { kart: 'Kredi / banka kartı', havale: 'Havale / EFT', kapida: 'Kapıda ödeme', cari: 'Cari hesap (vadeli)' }[o.pay];
  return `${phead('Siparişiniz alındı', `Sipariş no <b>${esc(o.no)}</b> · ${fdt(o.date)}`, [['Sipariş alındı']], '', 'circle-check')}
  <div class="wrap pagebody">${stepsBar(3)}
  <div class="okhero"><span class="okhero__ic"><i class="fa-solid fa-check"></i></span><div><h2>Teşekkürler, siparişiniz oluşturuldu</h2><p>Sipariş özetiniz e-posta adresinize gönderilir. Sipariş depoda hazırlanıyor; kargoya verildiğinde takip numaranız burada ve hesabınızda görünür.</p>
    <div class="okhero__acts"><a class="btn" href="#kargo-takip" data-act="trackgo" data-v="${esc(o.no)}"><i class="fa-solid fa-location-crosshairs"></i>Kargo takip</a><a class="btn btn--ghost" href="${o.type === 'ticari' ? '#ticari' : '#hesabim'}">Siparişlerim</a><a class="btn btn--ghost" href="#anasayfa">Alışverişe devam</a></div></div></div>
  <div class="cartlay">
    <div class="cartcol">
      <div class="box"><div class="box__h"><h2>Ürünler</h2><span class="muted">${o.items.length} kalem · ${o.packages} adet</span></div>
        <table class="otable"><tbody>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td class="n">${qtxt(i)}</td><td class="n">${tl(i.price * i.q)}</td></tr>`).join('')}${o.gift ? `<tr class="is-gift"><td><i class="fa-solid fa-gift"></i> ${esc(o.gift)}</td><td class="n">1 adet</td><td class="n">Hediye</td></tr>` : ''}</tbody></table></div>
      <div class="infogrid">
        <div class="box"><h3><i class="fa-solid fa-location-dot"></i>Teslimat</h3><p><b>${esc(o.ship.alici || o.name)}</b><br>${esc(o.ship.adres)}, ${esc(o.ship.ilce)}/${esc(o.ship.il)}<br>${esc(o.ship.tel || '')}</p><p class="muted">${esc((DELIV[o.deliv] || DELIV.kargo)[1])}</p></div>
        <div class="box"><h3><i class="fa-solid fa-file-invoice"></i>Fatura</h3><p>${o.type === 'ticari' ? `<b>${esc(o.fatura.unvan)}</b><br>VD ${esc(o.fatura.vd)} · VKN ${esc(o.fatura.vn)}` : `<b>${esc(o.fatura.ad)}</b><br>TCKN ${esc(String(o.fatura.tc).replace(/^(\d{2})\d+(\d{2})$/, '$1*******$2'))}`}<br>${esc(o.fatura.adres || '')}</p></div>
        <div class="box"><h3><i class="fa-solid fa-wallet"></i>Ödeme</h3><p><b>${payT}</b></p>${o.pay === 'havale' ? '<p class="muted">IBAN bilgisi e-posta ile iletilir; ödeme açıklamasına sipariş numarasını yazın.</p>' : ''}</div>
      </div>
    </div>
    <aside class="sum2"><h2>Tutar özeti</h2>
      <div class="sum__r"><span>Ürünler</span><b>${tl(o.sub)}</b></div>
      ${o.gift ? `<div class="sum__r minus"><span><i class="fa-solid fa-gift"></i> ${esc(o.gift)}</span><b>Hediye</b></div>` : ''}
      ${o.usePts ? `<div class="sum__r minus"><span>Puan indirimi (${num(o.usePts)} puan)</span><b>−${tl(o.usePts * PT_TL)}</b></div>` : ''}
      <div class="sum__r"><span>Kargo</span><b>${o.shipFee ? tl(o.shipFee) : 'Ücretsiz'}</b></div>
      <div class="sum__t"><span>Toplam</span><span>${tl(o.total)}</span></div>
      ${o.kdv ? `<div class="sum__r sum__kdv"><span>İçerdiği KDV</span><span>${tl(o.kdv)}</span></div>` : ''}
      ${o.earn ? `<div class="sum__earn"><i class="fa-solid fa-coins"></i><b>${num(o.earn)} puan</b> teslimatta hesabınıza geçecek</div>` : ''}
      ${o.status === 0 ? `<button class="btn btn--ghost btn--block" data-act="transfer" data-id="${esc(o.no)}"><i class="fa-solid fa-right-left"></i>Kargo ekranına aktar (operasyon demosu)</button>` : ''}
    </aside>
  </div></div>`;
};

/* ---------- Giriş · Kayıt · Şifremi unuttum ---------- */
const authSide = t => t === 'ticari'
  ? `<div class="auth2__side auth2__side--t"><span class="auth2__kick"><i class="fa-solid fa-store"></i>Ticari müşteriler</span><h2>Mağazadaki cari hesabınız, online kullanıcı alanında</h2><ul><li><i class="fa-solid fa-tags"></i>Bayi fiyatları ve ticari koşullar</li><li><i class="fa-solid fa-wallet"></i>Cari bakiye, limit ve vade takibi</li><li><i class="fa-solid fa-bolt"></i>Ürün koduyla hızlı ve tekrar sipariş</li></ul><div class="demo">Prototip: <code>AZM-1042</code> · <code>azem2026</code><br>Fatura bilgisi eksik hesap: <code>AZM-2210</code> · <code>bayi2210</code></div></div>`
  : `<div class="auth2__side"><span class="auth2__kick"><i class="fa-solid fa-user"></i>Bireysel müşteriler</span><h2>Toptan fiyatlarla, ev ve küçük işletme miktarında</h2><ul><li><i class="fa-solid fa-coins"></i>Puan kazanın, sepette TL olarak düşün</li><li><i class="fa-solid fa-gift"></i>Dönemsel kampanyalarda hediye</li><li><i class="fa-solid fa-location-dot"></i>Adres defteri ve hızlı ödeme</li></ul><div class="demo">Prototip: <code>demo@azem.com</code> · <code>Azem1234</code></div></div>`;
P.giris = () => {
  if (S.user) return S.user.type === 'ticari' ? P.ticari() : P.hesabim();
  const t = V.tab.giris || (S.mode === 'ticari' ? 'ticari' : 'bireysel');
  return `${phead('Giriş yap', 'Bireysel hesabınızla ya da Azem Toptan’ın verdiği bayi hesabıyla', [['Giriş yap']], '', 'right-to-bracket')}
  <div class="wrap pagebody"><div class="auth2">
    <div class="auth2__card">
      <div class="seg2" role="tablist"><button class="${t === 'bireysel' ? 'on' : ''}" data-act="gtab" data-v="bireysel"><i class="fa-solid fa-user"></i>Bireysel</button><button class="${t === 'ticari' ? 'on' : ''}" data-act="gtab" data-v="ticari"><i class="fa-solid fa-store"></i>Ticari / Bayi</button></div>
      ${t === 'bireysel' ? `<form id="bLogin" novalidate class="form form--1">
        ${field('email', 'E-posta', '<input data-k="email" type="email" autocomplete="email" placeholder="ornek@eposta.com">')}
        ${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="current-password" placeholder="Şifreniz">')}
        <div class="auth2__row"><label class="chk"><input type="checkbox" checked><span>Beni hatırla</span></label><a class="lnk" href="#sifremi-unuttum">Şifremi unuttum</a></div>
        <button class="btn btn--block" type="submit">Giriş yap</button>
        <p class="auth2__alt">Hesabınız yok mu? <a class="lnk" href="#kayit">Üye olun</a></p>
      </form>` : `<form id="tLogin" novalidate class="form form--1">
        <div class="alert alert--info"><i class="fa-solid fa-circle-info"></i><span>Bu alanda üyelik oluşturulmaz. Kullanıcı adı ve şifre, mağazadaki cari hesabınıza Azem Toptan tarafından tanımlanır.</span></div>
        ${field('code', 'Bayi kullanıcı adı', '<input data-k="code" placeholder="AZM-0000" autocomplete="username" style="text-transform:uppercase">')}
        ${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="current-password">')}
        <div class="auth2__row"><span></span><a class="lnk" href="#sifremi-unuttum" data-act="ftab-go" data-v="ticari">Şifremi unuttum</a></div>
        <button class="btn btn--block" type="submit"><i class="fa-solid fa-right-to-bracket"></i>Bayi platformuna giriş</button>
        <p class="auth2__alt">Ticari alışveriş ayrı <a class="lnk" href="bayi-giris.html">Azem Bayi Platformu</a>'nda yapılır.</p>
        <p class="auth2__alt">Bayi hesabınız yok mu? <a class="lnk" href="#iletisim" data-act="ctab-go" data-v="bayi">Bayilik talebi gönderin</a></p>
      </form>`}
    </div>${authSide(t)}
  </div></div>`;
};
P.bireysel = () => { V.tab.giris = 'bireysel'; return S.user?.type === 'bireysel' ? P.hesabim() : P.giris(); };
P.kayit = () => {
  if (S.user) return P.hesabim();
  return `${phead('Üye ol', 'Bireysel hesabınızı oluşturun; şifrenizi siz belirleyin', [['Giriş yap', '#giris'], ['Üye ol']], '', 'user-plus')}
  <div class="wrap pagebody"><div class="auth2 auth2--wide">
    <div class="auth2__card"><form id="bReg" novalidate>
      <fieldset class="fieldset"><legend><span class="box__no">1</span>Hesap bilgileri</legend><div class="form">
        ${field('name', 'Ad Soyad', '<input data-k="name" autocomplete="name">')}
        ${field('email', 'E-posta', '<input data-k="email" type="email" autocomplete="email">')}
        ${field('phone', 'Cep telefonu', '<input data-k="phone" inputmode="tel" placeholder="05xx xxx xx xx">')}<div></div>
        ${field('pass', 'Şifre', '<input data-k="pass" type="password" autocomplete="new-password" data-pw>', { hint: '<span class="pwrules" id="pwr"><span data-r="len">8+ karakter</span><span data-r="let">Harf</span><span data-r="dig">Rakam</span></span>' })}
        ${field('pass2', 'Şifre tekrar', '<input data-k="pass2" type="password" autocomplete="new-password">')}
      </div></fieldset>
      <fieldset class="fieldset" style="margin-top:24px"><legend><span class="box__no">2</span>Fatura bilgileri <span class="badge b-sale">Zorunlu</span></legend>
        <p class="muted" style="font-size:13px;margin:-4px 0 12px">Fatura kesiminde eksik bilgi kalmaması için tüm alanlar zorunludur.</p><div id="regFat">${faturaForm('bireysel')}</div></fieldset>
      <label class="chk" style="margin-top:16px"><input type="checkbox" data-k="kvkk"><span><a class="lnk" href="#uyelik-sozlesmesi">Üyelik Sözleşmesi</a>'ni ve <a class="lnk" href="#kvkk">KVKK Aydınlatma Metni</a>'ni okudum, kabul ediyorum. <b style="color:var(--danger)">*</b></span></label>
      <div class="f" style="display:block"><input type="hidden" data-k="kvkkchk"><span class="em" id="kvkkErr" role="alert"></span></div>
      <button class="btn btn--block" type="submit" style="margin-top:12px">Üye ol ve giriş yap</button>
      <p class="auth2__alt">Zaten üye misiniz? <a class="lnk" href="#giris">Giriş yapın</a></p>
    </form></div>${authSide('bireysel')}
  </div></div>`;
};
P['sifremi-unuttum'] = () => {
  const t = V.tab.fp || 'bireysel', st = V.fp || { step: 1 };
  let body;
  if (t === 'ticari') body = st.tsent ? emptyBox('circle-check', 'Talebiniz alındı', 'Bayi temsilciniz kayıtlı telefonunuzdan sizi arayıp yeni şifrenizi iletecek. (Prototip: talep gönderilmez.)', '<a class="btn" href="#giris" data-act="gtab-go" data-v="ticari">Bayi girişine dön</a>')
    : `<form id="fpT" novalidate class="form form--1"><div class="alert alert--info"><i class="fa-solid fa-circle-info"></i><span>Bayi şifreleri Azem Toptan tarafından verilir. Bayi kodunuzu ve kayıtlı telefonunuzu bırakın, temsilciniz sizi arasın.</span></div>
      ${field('code', 'Bayi kullanıcı adı', '<input data-k="code" placeholder="AZM-0000" style="text-transform:uppercase">', { id: 'fp-code' })}${field('tel', 'Kayıtlı telefon', '<input data-k="tel" inputmode="tel" placeholder="05xx xxx xx xx">', { id: 'fp-tel' })}
      <button class="btn btn--block" type="submit">Şifre talebi gönder</button><p class="auth2__alt">Acil durumda: 0212 706 2936</p></form>`;
  else if (st.step === 1) body = `<form id="fp1" novalidate class="form form--1"><p class="muted">Hesabınıza kayıtlı e-posta adresini yazın; 6 haneli doğrulama kodu gönderelim.</p>${field('email', 'E-posta', '<input data-k="email" type="email" autocomplete="email">', { id: 'fp-email' })}<button class="btn btn--block" type="submit">Kod gönder</button></form>`;
  else if (st.step === 2) body = `<form id="fp2" novalidate class="form form--1"><p class="muted"><b>${esc(st.email)}</b> adresine 6 haneli kod gönderildi. <span class="demo-inline">Prototip kodu: <code>246810</code></span></p>${field('code', 'Doğrulama kodu', '<input data-k="code" inputmode="numeric" maxlength="6" placeholder="••••••" class="otp">', { id: 'fp-code2' })}<button class="btn btn--block" type="submit">Doğrula</button><button type="button" class="lnk" data-act="fpback">E-postayı değiştir</button></form>`;
  else if (st.step === 3) body = `<form id="fp3" novalidate class="form form--1">${field('pass', 'Yeni şifre', '<input data-k="pass" type="password" autocomplete="new-password" data-pw>', { id: 'fp-pass', hint: '<span class="pwrules" id="pwr"><span data-r="len">8+ karakter</span><span data-r="let">Harf</span><span data-r="dig">Rakam</span></span>' })}${field('pass2', 'Yeni şifre tekrar', '<input data-k="pass2" type="password" autocomplete="new-password">', { id: 'fp-pass2' })}<button class="btn btn--block" type="submit">Şifreyi güncelle</button></form>`;
  else body = emptyBox('circle-check', 'Şifreniz güncellendi', 'Yeni şifrenizle giriş yapabilirsiniz.', '<a class="btn" href="#giris" data-act="gtab-go" data-v="bireysel">Giriş yap</a>');
  return `${phead('Şifremi unuttum', 'Hesabınıza yeniden erişin', [['Giriş yap', '#giris'], ['Şifremi unuttum']], '', 'key')}
  <div class="wrap pagebody"><div class="auth2"><div class="auth2__card">
    <div class="seg2"><button class="${t === 'bireysel' ? 'on' : ''}" data-act="ftab" data-v="bireysel"><i class="fa-solid fa-user"></i>Bireysel</button><button class="${t === 'ticari' ? 'on' : ''}" data-act="ftab" data-v="ticari"><i class="fa-solid fa-store"></i>Ticari / Bayi</button></div>
    ${t === 'bireysel' && st.step < 4 ? `<ol class="fpsteps">${['E-posta', 'Kod', 'Yeni şifre'].map((x, i) => `<li class="${i + 1 < st.step ? 'done' : i + 1 === st.step ? 'on' : ''}">${x}</li>`).join('')}</ol>` : ''}
    ${body}</div>${authSide(t)}</div></div>`;
};

/* ---------- Hesabım (bireysel) ---------- */
function orderRows(list, ticari) {
  if (!list.length) return emptyBox('box-open', 'Henüz sipariş yok', 'İlk siparişinizi verdiğinizde burada görünür.', '<a class="btn" href="#anasayfa">Alışverişe başla</a>');
  return `<div class="olist">${list.map(o => `<details class="oitem" data-acc="ord"><summary><span class="oitem__no"><b>${esc(o.no)}</b><small>${fdate(o.date)}</small></span><span class="st st-${o.status}">${ST[o.status]}</span><span class="oitem__sum"><b>${tl(o.total)}</b><small>${o.items.length} kalem</small></span><i class="fa-solid fa-chevron-down"></i></summary>
    <div class="oitem__body"><ul>${o.items.map(i => `<li><span>${esc(i.name)}</span><span>${qtxt(i)} · ${tl(i.price * i.q)}</span></li>`).join('')}${o.gift ? `<li><span><i class="fa-solid fa-gift"></i> ${esc(o.gift)}</span><span>Hediye</span></li>` : ''}</ul>
    <div class="oitem__acts"><a class="btn btn--sm" href="#kargo-takip" data-act="trackgo" data-v="${esc(o.no)}"><i class="fa-solid fa-location-crosshairs"></i>Kargo takip${o.track ? ` · ${esc(o.track)}` : ''}</a><a class="btn btn--sm btn--ghost" href="#siparis-detay" data-act="odetail" data-id="${esc(o.no)}"><i class="fa-solid fa-receipt"></i>Sipariş detayı</a><button class="btn btn--sm btn--ghost" data-act="reorder" data-id="${esc(o.no)}"><i class="fa-solid fa-rotate-right"></i>Tekrar sipariş ver</button></div></div></details>`).join('')}</div>`;
}
function pointsHistory(key) {
  const rows = S.orders.filter(o => o.userKey === key).flatMap(o => [...(o.earn ? [{ d: o.date, t: `${o.no} · kazanım`, v: o.earn, st: o.credited ? 'Hesaba geçti' : 'Bekliyor' }] : []), ...(o.usePts ? [{ d: o.date, t: `${o.no} · sepette kullanım`, v: -o.usePts, st: 'Kullanıldı' }] : [])]);
  return rows.length ? `<table class="otable"><thead><tr><th>Tarih</th><th>Hareket</th><th class="n">Puan</th><th>Durum</th></tr></thead><tbody>${rows.map(r => `<tr><td>${fdate(r.d)}</td><td>${esc(r.t)}</td><td class="n ${r.v < 0 ? 'neg' : 'pos'}">${r.v > 0 ? '+' : ''}${num(r.v)}</td><td>${r.st}</td></tr>`).join('')}</tbody></table>` : '<p class="muted">Henüz puan hareketi yok.</p>';
}
const addrForm = a => `<form id="addrForm" novalidate data-id="${esc(a?.id || '')}"><div class="form">
  ${field('title', 'Adres başlığı', `<input data-k="title" value="${esc(a?.title || '')}" placeholder="Ev, İş…">`, { id: 'a-title' })}${field('alici', 'Teslim alacak kişi', `<input data-k="alici" value="${esc(a?.alici || '')}">`, { id: 'a-alici' })}
  ${field('tel', 'Telefon', `<input data-k="tel" value="${esc(a?.tel || '')}" inputmode="tel">`, { id: 'a-tel' })}<div></div>
  ${field('il', 'İl', ilSelect('il', a?.il), { id: 'a-il' })}${field('ilce', 'İlçe', ilceSelect('ilce', a?.il, a?.ilce), { id: 'a-ilce' })}
  ${field('adres', 'Açık adres', `<textarea data-k="adres">${esc(a?.adres || '')}</textarea>`, { full: true, id: 'a-adres' })}</div>
  <label class="chk" style="margin-top:12px"><input type="checkbox" data-k="def" ${a?.def ? 'checked' : ''}><span>Varsayılan teslimat adresi yap</span></label>
  <div style="display:flex;gap:8px;margin-top:16px"><button class="btn" type="submit">Kaydet</button><button class="btn btn--ghost" type="button" data-act="closemodal">Vazgeç</button></div></form>`;
function acctShell(title, who, nav, tab, actTab, body) {
  return `${phead(title, who, [[title]], '', 'user')}
  <div class="wrap panel"><nav class="pnav">${nav.map(([v, i, l, b]) => `<button class="${tab === v ? 'on' : ''}" data-act="${actTab}" data-v="${v}"><i class="fa-solid fa-${i}"></i>${l}${b || ''}</button>`).join('')}<button data-act="logout"><i class="fa-solid fa-right-from-bracket"></i>Çıkış</button></nav><div class="panel__main">${body}</div></div>`;
}
P.hesabim = () => {
  if (!S.user) return P.giris();
  if (S.user.type === 'ticari') return P.ticari();
  const u = userObj(), key = 'b:' + u.email, tab = V.tab.h || 'sip', my = S.orders.filter(o => o.userKey === key);
  u.addresses = u.addresses || [];
  const favs = allProducts().filter(p => isFav(p.id)), fp = V.tab.hfp || 1;
  const body = tab === 'sip' ? `<div class="box"><div class="box__h"><h2>Siparişlerim</h2><span class="muted">${my.length} sipariş</span></div>${orderRows(my.slice((V.tab.hop || 1) * 5 - 5, (V.tab.hop || 1) * 5))}${my.length > 5 ? pager(my.length, V.tab.hop || 1, 5, 'hop').replace(/<label class="pager__per">[\s\S]*?<\/label>/, '') : ''}</div>`
    : tab === 'puan' ? `<div class="kpis kpis--3"><div class="kpi kpi--pts"><small><i class="fa-solid fa-coins"></i>Kullanılabilir</small><b>${num(u.points)} puan</b><span>${tl(u.points * PT_TL)}</span></div><div class="kpi"><small><i class="fa-regular fa-clock"></i>Bekleyen</small><b>${num(u.pending)} puan</b><span>Teslimatta hesaba geçer</span></div><div class="kpi"><small><i class="fa-solid fa-scale-balanced"></i>Değer</small><b>1 puan = ${tl(PT_TL)}</b><span>Sepette düşülür</span></div></div><div class="box"><div class="box__h"><h2>Puan geçmişi</h2><a class="lnk" href="#puanli-urunler">Puanlı ürünler</a></div><div class="scroll">${pointsHistory(key)}</div></div>`
    : tab === 'fav' ? `<div class="box"><div class="box__h"><h2>Favorilerim</h2><span class="muted">${favs.length} ürün</span></div>${favs.length ? `<div class="grid grid--4">${favs.slice((fp - 1) * 8, fp * 8).map(card).join('')}</div>${favs.length > 8 ? pager(favs.length, fp, 8, 'hfp').replace(/<label class="pager__per">[\s\S]*?<\/label>/, '') : ''}` : emptyBox('heart', 'Favori ürününüz yok', 'Ürün kartlarındaki kalbe dokunarak favorilere ekleyin.')}</div>`
    : tab === 'adres' ? `<div class="box"><div class="box__h"><h2>Adres defteri</h2><button class="btn btn--sm" data-act="addr-new"><i class="fa-solid fa-plus"></i>Yeni adres</button></div>${u.addresses.length ? `<div class="addrgrid">${u.addresses.map(a => `<div class="addrcard ${a.def ? 'is-def' : ''}"><b>${esc(a.title)}${a.def ? '<em>Varsayılan</em>' : ''}</b><span>${esc(a.alici)} · ${esc(a.tel)}</span><span>${esc(a.adres)}, ${esc(a.ilce)}/${esc(a.il)}</span><div class="addrcard__acts"><button class="lnk" data-act="addr-edit" data-id="${a.id}">Düzenle</button>${a.def ? '' : `<button class="lnk" data-act="addr-def" data-id="${a.id}">Varsayılan yap</button>`}<button class="lnk lnk--danger" data-act="addr-del" data-id="${a.id}">Sil</button></div></div>`).join('')}</div>` : emptyBox('location-dot', 'Kayıtlı adres yok', 'Teslimat adreslerinizi kaydedin, ödemede tek tıkla seçin.')}</div>`
    : `<div class="box"><form id="hFat" novalidate><div class="box__h"><h2>Fatura bilgileri <span class="badge b-sale">Zorunlu</span></h2></div><p class="muted box__lead">Siparişte bu bilgiler faturaya aktarılır.</p>${faturaForm('bireysel', u.fatura)}<button class="btn" type="submit" style="margin-top:16px">Kaydet</button></form></div>
       <div class="box"><form id="pwForm" novalidate><div class="box__h"><h2>Şifre değiştir</h2></div><div class="form">${field('old', 'Mevcut şifre', '<input data-k="old" type="password" autocomplete="current-password">', { id: 'pw-old' })}<div></div>${field('pass', 'Yeni şifre', '<input data-k="pass" type="password" autocomplete="new-password">', { id: 'pw-new' })}${field('pass2', 'Yeni şifre tekrar', '<input data-k="pass2" type="password" autocomplete="new-password">', { id: 'pw-new2' })}</div><button class="btn btn--ghost" type="submit" style="margin-top:16px">Şifreyi güncelle</button></form></div>`;
  return acctShell('Hesabım', `${esc(u.name)} · ${esc(u.email)}`, [['sip', 'box', 'Siparişlerim'], ['puan', 'coins', 'Puan cüzdanı'], ['fav', 'heart', 'Favorilerim'], ['adres', 'location-dot', 'Adres defteri'], ['profil', 'id-card', 'Profil ve fatura']], tab, 'htab', body);
};

/* ---------- Bayi paneli ---------- */
P.ticari = () => {
  if (S.user?.type !== 'ticari') { V.tab.giris = 'ticari'; return P.giris(); }
  const u = userObj(), tab = V.tab.t || 'ozet', fe = faturaErrors('ticari', u.fatura), key = 't:' + u.code, my = S.orders.filter(o => o.userKey === key);
  let body = '';
  if (tab === 'ozet') body = `<div class="kpis"><div class="kpi kpi--warn"><small><i class="fa-solid fa-wallet"></i>Cari bakiye (borç)</small><b>${tl(u.bakiye)}</b><span>Vade ${u.vade} gün</span></div><div class="kpi"><small><i class="fa-solid fa-credit-card"></i>Kullanılabilir limit</small><b>${tl(u.limit - u.bakiye)}</b><span>Toplam ${tl(u.limit)}</span></div><div class="kpi kpi--pts"><small><i class="fa-solid fa-coins"></i>Puan</small><b>${num(u.points)}</b><span>bekleyen ${num(u.pending)}</span></div><div class="kpi"><small><i class="fa-solid fa-box"></i>Açık sipariş</small><b>${my.filter(o => o.status < 4).length}</b><span>toplam ${my.length}</span></div></div>
    ${Object.keys(fe).length ? `<div class="alert alert--err"><i class="fa-solid fa-file-circle-exclamation"></i><span>Fatura bilgileriniz eksik (${Object.keys(fe).map(k => FIELDS.ticari.find(f => f[0] === k)[1]).join(', ')}). Eksikler tamamlanmadan sipariş oluşturulamaz. <button class="lnk" data-act="ttab" data-v="fatura">Şimdi tamamla</button></span></div>` : ''}
    <div class="box"><div class="box__h"><h2>Son siparişler</h2><button class="lnk" data-act="ttab" data-v="sip">Tümü</button></div>${orderRows(my.slice(0, 3), true)}</div>
    <div class="box"><div class="box__h"><h2>Sık sipariş ettikleriniz</h2></div><div class="rail">${BASE.filter((p, i) => [0, 16, 40, 35, 50, 70].includes(i)).map(card).join('')}</div></div>`;
  if (tab === 'hizli') { const q = norm(V.tab.hq || ''); const all = allProducts().filter(p => !q || norm(p.name + p.code + p.brand).includes(q)); const hp = V.tab.hqp || 1, list = all.slice((hp - 1) * 12, hp * 12);
    body = `<div class="box"><div class="box__h"><h2>Ürün koduyla hızlı sipariş</h2></div><p class="muted box__lead">Her satıra <b>ürün kodu; adet</b> yazın. Adedi uygun olmayan satırlar uyarıyla ayarlanır.</p>
      <textarea id="bulk" class="bulkta" placeholder="${esc(BASE[0].code)}; 5&#10;${esc(BASE[16].code)}; 3"></textarea>
      <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" data-act="bulk"><i class="fa-solid fa-basket-shopping"></i>Satırları sepete ekle</button><button class="btn btn--ghost" data-act="bulkdemo">Örnek satırları doldur</button></div><div id="bulkRes" style="margin-top:10px"></div></div>
      <div class="box"><div class="box__h"><h2>Ürün listesinden seç</h2><input data-act="hq" value="${esc(V.tab.hq || '')}" placeholder="Ürün adı, kod veya marka" class="minisearch"></div>
      <div class="scroll"><table class="otable stack"><thead><tr><th>Kod</th><th>Ürün</th><th>Stok</th><th class="n">Bayi fiyatı</th><th>Adet</th></tr></thead><tbody>
      ${list.map(p => { const l = inCart(p.id); return `<tr><td>${esc(p.code)}</td><td>${esc(p.name)}</td><td>${stockTag(p)}</td><td class="n">${tl(unitPrice(p))}</td><td style="min-width:150px" data-buy="${esc(p.id)}">${l ? stepper(p, l.q, true) : `<button class="btn btn--sm" data-act="add" data-id="${esc(p.id)}" ${stockOf(p) ? '' : 'disabled'}>Ekle</button>`}</td></tr>`; }).join('')}
      </tbody></table></div>${pager(all.length, hp, 12, 'hqp').replace(/<label class="pager__per">[\s\S]*?<\/label>/, '')}</div>`; }
  if (tab === 'sip') { const tp = V.tab.top || 1; body = `<div class="box"><div class="box__h"><h2>Sipariş geçmişi</h2><span class="muted">${my.length} sipariş</span></div>${orderRows(my.slice((tp - 1) * 5, tp * 5), true)}${my.length > 5 ? simplePager(my.length, tp, 5, 'top') : ''}</div>`; }
  if (tab === 'cari') body = `<div class="kpis kpis--3"><div class="kpi kpi--warn"><small>Güncel bakiye</small><b>${tl(u.bakiye)}</b></div><div class="kpi"><small>Vade</small><b>${u.vade} gün</b></div><div class="kpi"><small>Limit</small><b>${tl(u.limit)}</b></div></div>
    <div class="box"><div class="box__h"><h2>Cari hareketler</h2><span class="muted">Mağaza muhasebe kayıtlarından (örnek veri)</span></div><div class="scroll"><table class="otable stack"><thead><tr><th>Tarih</th><th>Açıklama</th><th class="n">Borç</th><th class="n">Alacak</th></tr></thead><tbody>${u.hareket.length ? u.hareket.slice().reverse().map(h => `<tr><td>${fdate(h.d)}</td><td>${esc(h.a)}</td><td class="n">${h.b ? tl(h.b) : ''}</td><td class="n">${h.c ? tl(h.c) : ''}</td></tr>`).join('') : '<tr><td colspan="4" class="muted">Henüz cari hareket yok.</td></tr>'}</tbody></table></div></div>`;
  if (tab === 'kosul') body = `<div class="box"><div class="box__h"><h2>Ticari koşullarınız</h2></div><table class="spec2"><tbody>${[['Bayi iskontosu', `Liste fiyatından %${Math.round((1 - DEALER_RATE) * 100)}`], ['Ödeme vadesi', `${u.vade} gün`], ['Kredi limiti', tl(u.limit)], ['Ödeme yöntemleri', 'Cari hesap (vadeli), kart, havale/EFT, kapıda ödeme'], ['Teslimat', 'Standart kargo veya Azem aracıyla teslim (5.000 TL üzeri ücretsiz)'], ['Sipariş adedi', 'Ürün bazında ticari minimum/maksimum uygulanır; sınır dışındaki miktarda uyarı verilir'], ['Puan', 'Puanlı ürünlerde kazanım, teslimatta hesaba geçer']].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table><p class="muted" style="font-size:12.5px;margin-top:12px">Koşullar Azem Toptan ile yapılan bayi anlaşmasından gelir (prototipte örnek değerler).</p></div>`;
  if (tab === 'fatura') body = `<div class="box"><form id="tFat" novalidate><div class="box__h"><h2>Ticari fatura bilgileri <span class="badge b-sale">Zorunlu</span></h2></div><p class="muted box__lead">e-Fatura kesimi için tüm alanlar eksiksiz olmalıdır.</p>${faturaForm('ticari', u.fatura)}<button class="btn" type="submit" style="margin-top:16px">Kaydet</button></form></div>`;
  return acctShell(u.firm, `Bayi kodu ${esc(u.code)} · Ticari kullanıcı alanı`, [['ozet', 'gauge', 'Özet'], ['hizli', 'bolt', 'Hızlı sipariş'], ['sip', 'clock-rotate-left', 'Siparişler'], ['cari', 'wallet', 'Cari hareketler'], ['kosul', 'handshake', 'Ticari koşullar'], ['fatura', 'file-invoice', 'Fatura bilgileri', Object.keys(fe).length ? ' <span class="badge b-sale">Eksik</span>' : '']], tab, 'ttab', body);
};

/* ---------- Kargo takip (herkese açık) ---------- */
P['kargo-takip'] = () => {
  const q = (V.trackQ || '').trim().toUpperCase(), o = q ? S.orders.find(x => x.no.toUpperCase() === q || (x.track || '').toUpperCase() === q) : null;
  const steps = [0, 1, 2, 3, 4];
  const res = !q ? '' : !o ? emptyBox('magnifying-glass-location', 'Kayıt bulunamadı', 'Sipariş numarasını (AZ…) veya kargo takip numarasını (AZK…) kontrol edin.') : `
    <div class="track">
      <div class="track__head"><div><small>Sipariş</small><b>${esc(o.no)}</b></div><div><small>Takip no</small><b>${esc(o.track || 'Henüz atanmadı')}</b></div><div><small>Kargo</small><b>${o.deliv === 'magaza' ? 'Mağazadan teslim' : o.deliv === 'arac' ? 'Azem aracı' : 'Anlaşmalı kargo'}</b></div><span class="st st-${o.status}">${ST[o.status]}</span></div>
      <ol class="tsteps">${steps.map(s => { const e = o.log.find(x => x.s === s); const cur = o.status === s; return `<li class="${e ? 'done' : ''} ${cur ? 'cur' : ''}"><span><i class="fa-solid fa-${ST_IC[s]}"></i></span><b>${['Sipariş alındı', 'Kargoya verildi', 'Kargo teslim aldı', 'Dağıtımda', 'Teslim edildi'][s]}</b><small>${e ? fdt(e.t) : '—'}</small></li>`; }).join('')}</ol>
      ${o.status === 5 ? `<div class="alert alert--err"><i class="fa-solid fa-triangle-exclamation"></i><span>Gönderide sorun var: ${esc(o.note || 'Kargo firması bilgilendirme yapacak.')}</span></div>` : ''}
      <div class="infogrid">
        <div class="box"><h3><i class="fa-solid fa-location-dot"></i>Teslimat adresi</h3><p><b>${esc((o.ship.alici || o.name).replace(/(\S)\S*/g, (m, a) => a + '*'.repeat(Math.max(1, m.length - 1))))}</b><br>${esc(o.ship.ilce)}/${esc(o.ship.il)}</p><p class="muted">Açık adres güvenlik için gizlenir.</p></div>
        <div class="box"><h3><i class="fa-solid fa-box"></i>Gönderi</h3><p>${o.items.length} kalem · ${o.packages} adet${o.gift ? ' + hediye' : ''}</p>${o.status < 4 ? '<p class="muted">Tahmini teslimat: kargoya verilişten sonra 1–3 iş günü</p>' : ''}</div>
        <div class="box"><h3><i class="fa-regular fa-clock"></i>Son hareket</h3><p><b>${ST[o.status]}</b><br>${fdt(o.log.at(-1).t)}</p>${o.note && o.status !== 5 ? `<p class="muted">Not: ${esc(o.note)}</p>` : ''}</div>
      </div></div>`;
  return `${phead('Kargo takip', 'Sipariş numarası veya kargo takip numarasıyla gönderinizi sorgulayın', [['Kargo takip']], '', 'location-crosshairs')}
  <div class="wrap pagebody">
    <form class="tsearch" id="trackForm" novalidate><i class="fa-solid fa-barcode"></i><label class="sr" for="trackIn">Sipariş veya takip numarası</label><input id="trackIn" value="${esc(V.trackQ || '')}" placeholder="Örn. AZ261129-9033 veya AZK7731902" autocomplete="off"><button class="btn" type="submit">Sorgula</button></form>
    <div class="tdemo">Örnek: ${S.orders.slice(0, 4).map(o => `<button class="chip" data-act="trackgo" data-v="${esc(o.no)}">${esc(o.no)}</button>`).join('')}</div>
    ${res}
  </div>`;
};
P['kargo-operasyon'] = () => P.kargo();

/* ---------- Kurumsal · İletişim ---------- */
/* ---------- Kurumsal sayfa yapı taşları: zebra bölümler ---------- */
const zsec = (kick, title, sub, body, cls = '') => `<section class="zb ${cls}"><div class="wrap">${title ? `<header class="zh"><span class="zh__k">${kick}</span><h2>${title}</h2>${sub ? `<p>${sub}</p>` : ''}</header>` : ''}${body}</div></section>`;
P.hakkimizda = () => {
  const hk = TXT.hakkimizda.filter(b => b.t === 'p');
  return `${phead('Hakkımızda', 'Azem Toptan Gıda · 2016’dan beri Avrupa yakasında', [['Kurumsal'], ['Hakkımızda']], '', 'building')}
  <div class="zebra">
    <section class="zb zb--hero"><div class="wrap"><div class="ahero">
      <div class="ahero__img"><img src="img/b/hero-depo.webp" srcset="img/b/hero-depo.webp 1x, img/b/hero-depo@2x.webp 2x" alt="Azem Toptan deposu" width="1176" height="661"><span class="ahero__badge"><b>2016</b><small>yılından beri</small></span></div>
      <div class="ahero__txt"><span class="zh__k">Kurumsal</span><h2>Toptan alışverişin Avrupa yakasındaki adresi</h2><p class="lead">${hk[0].html}</p>
        <div class="astats">${[['2016', 'Kuruluş yılı'], ['7', 'Ana kategori'], ['2', 'Hizmet modeli'], ['1–3', 'İş gününde kargo']].map(([b, l]) => `<div><b>${b}</b><span>${l}</span></div>`).join('')}</div></div>
    </div></div></section>
    ${zsec('Hikâyemiz', 'Kaliteli ürünü ekonomik fiyatla ulaştırmak', '', `<div class="astory"><div class="prose">${hk.slice(1).map(b => `<p>${b.html}</p>`).join('')}</div>
      <ol class="atl">${[['2016', 'Faaliyete başladı', 'Avrupa yakasında tek şubeyle toptan gıda satışı.'], ['Depo', 'Şişli depo ve tedarik ağı', 'Gıda, içecek, temizlik ve kırtasiyede geniş ürün yelpazesi.'], ['Online', 'Bireysel ve bayi kanalı', 'Puan, dönemsel kampanya, cari hesap ve kargo takibi tek sitede.']].map(([y, t, d]) => `<li><span>${y}</span><b>${t}</b><p>${d}</p></li>`).join('')}</ol></div>`)}
    ${zsec('Hizmet modelleri', 'İki hizmet modeli, tek altyapı', 'Aynı katalog ve depo; müşteri tipine göre fiyat ve kurallar', `<div class="models">
      <div class="model"><span class="model__ic"><i class="fa-solid fa-user"></i></span><h3>Bireysel</h3><p>Ev ve küçük işletmeler kendi hesabını açar, şifresini belirler; toptan fiyatlarla kargo veya mağazadan teslim.</p><ul><li>Puan kazanımı ve sepette kullanım</li><li>Dönemsel hediye kampanyaları</li><li>Adres defteri, sipariş ve kargo takibi</li></ul><a class="btn btn--sm" href="#kayit">Üye ol</a></div>
      <div class="model model--t"><span class="model__ic"><i class="fa-solid fa-store"></i></span><h3>Ticari / Bayi</h3><p>Mağazadaki cari müşteriler, Azem’in tanımladığı kullanıcı adıyla online kullanıcı alanına geçer.</p><ul><li>Bayi fiyatı, cari hesap ve vade</li><li>Ürün koduyla hızlı ve tekrar sipariş</li><li>Azem aracıyla teslimat</li></ul><a class="btn btn--sm btn--white" href="#iletisim" data-act="ctab-go" data-v="bayi">Bayilik talebi</a></div></div>`)}
    ${zsec('Altyapı', 'Siparişten teslimata', '', `<div class="infra">${[['warehouse', 'Şişli depo', 'Siparişler depoda hazırlanır, 1–3 iş gününde kargoya verilir.'], ['truck-fast', 'Kargo operasyonu', 'Siparişler anlaşmalı kargonun ekranına aktarılır; takip numarası müşteriye düşer.'], ['file-excel', 'Excel ile katalog', 'Ürün, fiyat, puan ve sipariş kuralları Excel’den toplu güncellenir.'], ['shield-halved', 'Güvenli ödeme', '3D Secure kart, havale/EFT, kapıda ödeme ve bayiye cari hesap.']].map(([ic, t, d]) => `<div class="infra__it"><i class="fa-solid fa-${ic}"></i><b>${t}</b><span>${d}</span></div>`).join('')}</div>`)}
    <section class="zb zb--cta"><div class="wrap"><div class="ctaband"><div><b>Toptan alışverişe bugün başlayın</b><span>Bireysel hesabınızı açın ya da bayi olmak için bize yazın.</span></div><div class="ctaband__acts"><a class="btn btn--white" href="#iletisim" data-act="ctab-go" data-v="bayi"><i class="fa-solid fa-store"></i>Bayi olun</a><a class="btn btn--line" href="#iletisim"><i class="fa-regular fa-envelope"></i>İletişime geçin</a></div></div></div></section>
  </div>`;
};
P.kurumsal = () => P.hakkimizda();
P.iletisim = () => {
  const tab = V.tab.c || 'iletisim', sss = KUR.docs.find(d => d.slug === 'sss');
  const form = tab === 'iletisim' ? `<form id="cForm" novalidate><div class="form">
      ${field('ad', 'Ad Soyad', '<input data-k="ad" autocomplete="name">', { id: 'c-ad' })}${field('tel', 'Telefon', '<input data-k="tel" inputmode="tel">', { id: 'c-tel' })}
      ${field('mail', 'E-posta', '<input data-k="mail" type="email">', { id: 'c-mail' })}${field('konu', 'Konu', '<select data-k="konu"><option value="">Seçin</option><option>Sipariş</option><option>İade / değişim</option><option>Öneri / şikâyet</option><option>Diğer</option></select>', { id: 'c-konu' })}
      ${field('msg', 'Mesaj', '<textarea data-k="msg"></textarea>', { full: true, id: 'c-msg' })}
      <div class="f f--full"><label class="chk"><input type="checkbox" data-k="kvkk"><span><a class="lnk" href="#kvkk">KVKK</a> kapsamında bilgilerimin işlenmesine onay veriyorum <b style="color:var(--danger)">*</b></span></label><span class="em"></span></div></div>
      <button class="btn btn--block" type="submit" style="margin-top:14px">Gönder</button><div id="cRes" style="margin-top:10px"></div></form>`
    : `<form id="bForm" novalidate><div class="form">
      ${field('firma', 'Firma ünvanı', '<input data-k="firma">', { id: 'b-firma', full: true })}
      ${field('yetkili', 'Yetkili ad soyad', '<input data-k="yetkili">', { id: 'b-yetkili' })}${field('tel', 'Telefon', '<input data-k="tel" inputmode="tel">', { id: 'b-tel' })}
      ${field('vn', 'Vergi numarası', '<input data-k="vn" inputmode="numeric" maxlength="11">', { id: 'b-vn' })}${field('il', 'İl', ilSelect('il', 'İstanbul'), { id: 'b-il' })}
      ${field('hacim', 'Tahmini aylık alım', '<select data-k="hacim"><option value="">Seçin</option><option>50.000 TL altı</option><option>50.000–250.000 TL</option><option>250.000 TL üzeri</option></select>', { id: 'b-hacim' })}${field('tip', 'İşletme tipi', '<select data-k="tip"><option value="">Seçin</option><option>Market / bakkal</option><option>Kafe / restoran</option><option>Ofis / kurum</option><option>Diğer</option></select>', { id: 'b-tip' })}
      ${field('msg', 'İlgilendiğiniz ürün grupları', '<textarea data-k="msg" placeholder="Örn. içecek, temizlik, kağıt ürünleri"></textarea>', { full: true, id: 'b-msg', opt: true })}
      <div class="f f--full"><label class="chk"><input type="checkbox" data-k="kvkk"><span><a class="lnk" href="#kvkk">KVKK</a> kapsamında bilgilerimin işlenmesine onay veriyorum <b style="color:var(--danger)">*</b></span></label><span class="em"></span></div></div>
      <button class="btn btn--block" type="submit" style="margin-top:14px">Bayilik talebi gönder</button><div id="bRes" style="margin-top:10px"></div></form>`;
  return `${phead('İletişim ve destek', 'Sorularınız, siparişleriniz ve bayilik talepleriniz için', [['İletişim']], '', 'headset')}
  <div class="zebra">
    ${zsec('Kanallar', 'Bize ulaşın', 'Hafta içi 09:00–18:00 arası yanıtlıyoruz', `<div class="cgrid2">${(KUR.contact || []).map(c => `<a class="ccard2" ${c.href && /^https?:/.test(c.href) ? `href="${esc(c.href)}" target="_blank" rel="noopener"` : 'href="#iletisim"'}><span class="ccard2__ic"><i class="${esc(c.icon)}"></i></span><span><small>${esc(c.label)}</small><b>${esc(c.value)}</b></span><i class="fa-solid fa-arrow-right ccard2__go"></i></a>`).join('')}</div>`)}
    ${zsec('Form', 'Mesaj gönderin', '', `<div class="cform2">
      <div class="box"><div class="seg2"><button class="${tab === 'iletisim' ? 'on' : ''}" data-act="ctab" data-v="iletisim"><i class="fa-regular fa-envelope"></i>İletişim formu</button><button class="${tab === 'bayi' ? 'on' : ''}" data-act="ctab" data-v="bayi"><i class="fa-solid fa-store"></i>Bayilik talebi</button></div>${form}</div>
      <div class="box mapbox"><div class="mapbox__art"><i class="fa-solid fa-location-dot"></i></div><b>Azem Toptan Gıda</b><span>Kurtuluş Cad. Şişli / İstanbul</span><a class="btn btn--ghost btn--sm" href="https://www.google.com/maps/search/?api=1&query=Azem+Toptan+G%C4%B1da+Kurtulu%C5%9F+Cad.+%C5%9Ei%C5%9Fli" target="_blank" rel="noopener"><i class="fa-solid fa-map"></i>Haritada aç</a>
        <div class="opsbox"><small>Personel ve operasyon</small><a href="#kargo"><i class="fa-solid fa-truck-fast"></i>Kargo kullanıcı ekranı</a><a href="#excel"><i class="fa-solid fa-file-excel"></i>Excel ürün içe aktarım</a></div></div></div>`)}
    ${zsec('Çalışma saatleri', 'Mağaza ve destek saatleri', 'Örnek saatler; Azem onayıyla güncellenecek', `<div class="hours">${[['Hafta içi', '09:00 – 18:00', 'Mağaza, telefon, WhatsApp'], ['Cumartesi', '09:00 – 14:00', 'Mağaza ve WhatsApp'], ['Pazar', 'Kapalı', 'Online sipariş açık'], ['Online sipariş', '7/24', 'Ertesi iş günü hazırlanır']].map(([d, h, n]) => `<div class="hours__it"><span>${d}</span><b>${h}</b><small>${n}</small></div>`).join('')}</div>`)}
    ${sss ? zsec('SSS', 'Sıkça sorulan sorular', esc(sss.lead || ''), `<div class="faq">${sss.items.slice(0, 6).map((it, n) => `<details class="faq__it" data-acc="cfaq" ${n === 0 ? 'open' : ''}><summary>${esc(it.q)}<i class="fa-solid fa-plus"></i></summary><p>${esc(it.a)}</p></details>`).join('')}</div><div style="text-align:center;margin-top:20px"><a class="btn btn--ghost" href="#sss">Tüm soruları gör</a></div>`) : ''}
  </div>`;
};

/* ---------- Yasal sayfalar ---------- */
function legalPage(route) {
  const slug = LEGAL_ROUTES[route], doc = LEGAL.docs.find(d => d.slug === slug) || { title: 'Yasal metin', blocks: [], empty: true };
  let hn = 0; const hid = () => 'lh' + (++hn);
  const blk = b => b.t === 'title' ? `<p class="legal__ttl">${esc(b.text)}</p>` : b.t === 'h2' ? `<h2 id="${b.id || hid()}">${esc(b.text)}</h2>` : b.t === 'h3' ? `<h3>${esc(b.text)}</h3>` : b.t === 'p' ? `<p>${b.html || esc(b.text || '')}</p>`
    : b.t === 'ul' ? `<ul>${(b.items || []).map(i => `<li>${typeof i === 'string' ? i : esc(i.text || '')}</li>`).join('')}</ul>`
    : b.t === 'dl' ? `<dl class="legal__dl">${(b.rows || []).map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v) || '—'}</dd>`).join('')}</dl>`
    : b.t === 'table' ? `<div class="scroll"><table class="otable otable--zebra">${(b.rows || b.cells || []).map((r, i) => `<tr>${r.map(c => i === 0 && b.head !== false ? `<th>${esc(c)}</th>` : `<td>${esc(c)}</td>`).join('')}</tr>`).join('')}</table></div>` : '';
  const body = doc.empty || !doc.blocks.length ? '' : doc.blocks.map(blk).join('');
  hn = 0; const toc = doc.blocks.filter(b => b.t === 'h2').map(b => `<a href="#${b.id || hid()}" data-toc>${esc(b.text)}</a>`).join('');
  const nav = Object.entries(LEGAL_ROUTES).map(([r, sl]) => { const d = LEGAL.docs.find(x => x.slug === sl); return `<a href="#${r}" class="${r === route ? 'on' : ''}"><i class="fa-regular fa-file-lines"></i>${esc(d?.title || r)}</a>`; }).join('');
  return `${phead(doc.title.replace('Metnini', 'Metni'), 'Yasal metinler · Azem Toptan Gıda Ürünleri Pazarlama Satış Dağıtım ve Tic. Ltd. Şti.', [['Yasal'], [doc.title]], '', 'scale-balanced')}
  <div class="zebra"><section class="zb"><div class="wrap"><div class="legal ${toc ? 'legal--toc' : ''}"><nav class="legal__nav" aria-label="Yasal metinler"><small>Yasal metinler</small>${nav}</nav>
    <article class="legal__doc">${body ? `<div class="legal__meta"><span><i class="fa-regular fa-calendar"></i>Kaynak: azemtoptan.com · 26.10.2026</span><span><i class="fa-regular fa-clock"></i>${Math.max(1, Math.round(body.replace(/<[^>]+>/g, '').split(/\s+/).length / 200))} dk okuma</span></div><div class="prose">${body}</div>` : emptyBox('file-pen', 'Metin hazırlanıyor', 'Bu sayfanın metni Azem Toptan tarafından iletilecek. Şablon hazır; metin geldiğinde buraya yerleşir.')}</article>
    ${toc ? `<aside class="legal__toc"><small>Bu sayfada</small>${toc}</aside>` : ''}</div></div></section></div>`;
}
Object.keys(LEGAL_ROUTES).forEach(r => { P[r] = () => legalPage(r); });

/* ---------- 404 · 500 · Bakım ---------- */
P['404'] = () => `<div class="wrap pagebody syspage">
  <div class="sys"><div class="sys__art"><span class="sys__code">404</span><span class="sys__box"><i class="fa-solid fa-box-open"></i></span></div>
    <div class="sys__txt"><h1>Aradığınız sayfa rafta yok</h1><p>Sayfa taşınmış, adı değişmiş ya da hiç var olmamış olabilir. Aramayı deneyin veya kategorilerden devam edin.</p>
      <form class="psearch" data-psearch><i class="fa-solid fa-magnifying-glass"></i><input name="q" placeholder="Ürün, marka veya ürün kodu ara" aria-label="Arama"><button class="btn btn--sm">Ara</button></form>
      <div class="sys__chips">${CATS.map(k => `<a class="chip" href="#kategori" data-act="list" data-v="cat" data-id="${k.id}"><i class="fa-solid fa-${k.ico}"></i>${esc(k.name)}</a>`).join('')}</div>
      <div class="sys__acts"><a class="btn" href="#anasayfa"><i class="fa-solid fa-house"></i>Ana sayfa</a><a class="btn btn--ghost" href="#iletisim">İletişim</a></div></div></div></div>`;
P['500'] = () => { const ref = 'ERR-' + (Date.now() % 1e6).toString(36).toUpperCase(); return `<div class="wrap pagebody syspage">
  <div class="sys sys--err"><div class="sys__art"><span class="sys__code">500</span><span class="sys__box"><i class="fa-solid fa-plug-circle-exclamation"></i></span></div>
    <div class="sys__txt"><h1>Beklenmeyen bir sorun oluştu</h1><p>Sunucumuz şu an isteğinizi tamamlayamadı. Sepetiniz ve hesabınız güvende; birkaç saniye sonra yeniden deneyin.</p>
      <div class="sys__ref">Hata referansı: <code>${ref}</code> · destek ekibine iletirken bu kodu paylaşın</div>
      <div class="sys__acts"><button class="btn" data-act="retry"><i class="fa-solid fa-rotate-right"></i>Yeniden dene</button><a class="btn btn--ghost" href="#anasayfa">Ana sayfa</a></div>
      <div class="sys__help"><a href="#iletisim"><i class="fa-solid fa-phone"></i>0212 706 2936</a><a href="#iletisim"><i class="fa-brands fa-whatsapp"></i>WhatsApp destek</a><a href="#iletisim"><i class="fa-regular fa-envelope"></i>iletisim@azemtoptan.com</a></div></div></div></div>`; };
P.bakim = () => `<div class="maint"><div class="maint__card">
  <img src="img/azem-logo.svg" alt="Azem Toptan" width="139" height="54">
  <span class="maint__ic"><i class="fa-solid fa-screwdriver-wrench"></i></span>
  <h1>Kısa bir bakım çalışması yapıyoruz</h1><p>Sitemiz daha hızlı ve güvenli olması için güncelleniyor. Planlanan süre içinde yeniden hizmetteyiz.</p>
  <div class="maint__win"><div><small>Başlangıç</small><b>02:00</b></div><i class="fa-solid fa-arrow-right"></i><div><small>Tahmini bitiş</small><b>04:00</b></div></div>
  <p class="muted" style="font-size:13px">Acil siparişleriniz için: <b>0212 706 2936</b> · WhatsApp Sipariş Hattı</p>
  <div class="maint__acts"><a class="btn" href="#anasayfa">Ana sayfayı dene</a></div>
  <small class="muted">Prototip: bakım ekranı önizlemesi</small></div></div>`;

/* ================= 7C. EK SAYFALAR (34 dosyalık set) =================
   puan-gecmisim, hizli-siparis, siparis-detay, iade-talep, adres-fatura-defteri, favoriler-listelerim,
   kargo-sevkiyat-merkezi, kargo-teslimat-detay, kargo-iade-sorunlu, kargo-bolge-ucretleri, sss, odeme-guvenligi, yasal-metinler */
const REGION = { 'Şişli': 'Avrupa 1', 'Beşiktaş': 'Avrupa 1', 'Beyoğlu': 'Avrupa 1', 'Kağıthane': 'Avrupa 1', 'Sarıyer': 'Avrupa 1', 'Bağcılar': 'Avrupa 2', 'Esenler': 'Avrupa 2', 'Güngören': 'Avrupa 2', 'Bahçelievler': 'Avrupa 2', 'Fatih': 'Avrupa 2', 'Kadıköy': 'Anadolu', 'Üsküdar': 'Anadolu', 'Ataşehir': 'Anadolu', 'Ümraniye': 'Anadolu' };
const VEHICLE = { 'Avrupa 1': '34 AZM 101', 'Avrupa 2': '34 AZM 102', 'Anadolu': '34 AZM 103', 'Diğer': 'Anlaşmalı kargo' };
const regionOf = o => o.ship.il !== 'İstanbul' ? 'Diğer' : (REGION[o.ship.ilce] || 'Avrupa 2');
const PROBLEMS = ['Adreste bulunamadı', 'Alıcı teslim almadı', 'Hasarlı / ezik koli', 'Eksik ürün', 'Adres hatalı', 'İade talebi'];
const RET_REASONS = ['Hasarlı ürün geldi', 'Yanlış ürün gönderildi', 'Son kullanma tarihi yakın / geçmiş', 'Eksik ürün', 'Vazgeçtim (ambalajı açılmamış)'];
const RET_ST = ['Talep alındı', 'Onaylandı', 'Ürün teslim alındı', 'İade tamamlandı', 'Reddedildi'];
const myKey = () => S.user ? (S.user.type === 'ticari' ? 't:' : 'b:') + S.user.key : null;
const needLogin = (title, icon) => `${phead(title, 'Bu sayfayı görmek için giriş yapın', [[title]], '', icon)}<div class="wrap pagebody">${emptyBox('lock', 'Giriş gerekli', 'Bireysel hesabınızla ya da bayi hesabınızla giriş yapın.', '<a class="btn" href="#giris">Giriş yap</a> <a class="btn btn--ghost" href="#kayit">Üye ol</a>')}</div>`;
const kargoGate = title => `${phead(title, 'Anlaşmalı kargo kullanıcıları içindir', [['Kargo operasyon', '#kargo'], [title]], '', 'truck-fast')}<div class="wrap pagebody">${emptyBox('id-badge', 'Kargo kullanıcısı girişi gerekli', 'Bu ekran kargo kullanıcısına özeldir.', '<a class="btn" href="#kargo">Kargo girişi</a>')}</div>`;
const kargoTabs = cur => `<nav class="ktabs">${[['kargo', 'inbox', 'Teslimat listesi'], ['kargo-sevkiyat-merkezi', 'route', 'Sevkiyat ve rota'], ['kargo-teslimat-detay', 'clipboard-check', 'Teslimat detayı'], ['kargo-iade-sorunlu', 'triangle-exclamation', 'Sorunlu ve iade']].map(([r, i, l]) => `<a href="#${r}" class="${cur === r ? 'on' : ''}"><i class="fa-solid fa-${i}"></i>${l}</a>`).join('')}</nav>`;
const curList = () => (S.lists || []).find(l => l.id === V.tab.list) || (S.lists || [])[0];
const simplePager = (total, page, per, act) => pager(total, page, per, act).replace(/<label class="pager__per">[\s\S]*?<\/label>/, '');

/* ---------- Puan geçmişi ve cüzdan ---------- */
function ledger(key) {
  const fromOrders = S.orders.filter(o => o.userKey === key).flatMap(o => [...(o.earn ? [{ d: o.date, kind: 'kazanim', t: `${o.no} siparişinden kazanım`, v: o.earn, st: o.credited ? 'Hesaba geçti' : 'Bekliyor' }] : []), ...(o.usePts ? [{ d: o.date, kind: 'kullanim', t: `${o.no} siparişinde sepette kullanım`, v: -o.usePts, st: 'Kullanıldı' }] : [])]);
  return [...fromOrders, ...(S.ptsLog || []).filter(r => r.key === key)].sort((a, b) => b.d.localeCompare(a.d));
}
P['puan-gecmisim'] = () => {
  if (!S.user) return needLogin('Puan geçmişim', 'coins');
  const u = userObj(), key = myKey(), f = V.tab.pf || 'all', all = ledger(key), rows = all.filter(r => f === 'all' || r.kind === f);
  const pg = V.tab.pp || 1, per = V.tab.pper || 10, slice = rows.slice((pg - 1) * per, pg * per);
  const sum = k => all.filter(r => r.kind === k).reduce((a, r) => a + r.v, 0);
  return `${phead('Puan geçmişim', 'Kazanılan, sepette kullanılan ve süresi dolan puanlar', [[S.user.type === 'ticari' ? 'Bayi paneli' : 'Hesabım', S.user.type === 'ticari' ? '#ticari' : '#hesabim'], ['Puan geçmişim']], '<a class="btn btn--sm" href="#puanli-urunler"><i class="fa-solid fa-coins"></i>Puanlı ürünler</a>', 'coins')}
  <div class="wrap pagebody">
    <div class="kpis"><div class="kpi kpi--pts"><small><i class="fa-solid fa-coins"></i>Kullanılabilir</small><b>${num(u.points)} puan</b><span>${tl(u.points * PT_TL)}</span></div><div class="kpi"><small><i class="fa-regular fa-clock"></i>Bekleyen</small><b>${num(u.pending)} puan</b><span>teslimatta geçer</span></div><div class="kpi"><small><i class="fa-solid fa-arrow-trend-up"></i>Toplam kazanım</small><b>${num(sum('kazanim') + sum('bonus'))}</b><span>puan</span></div><div class="kpi kpi--warn"><small><i class="fa-solid fa-hourglass-end"></i>Süresi dolan</small><b>${num(-sum('sure'))}</b><span>puan</span></div></div>
    <div class="ptswal"><div><b>Puanınızı sepette düşün</b><span>Sepette “Puan kullan” alanından istediğiniz kadarını TL olarak düşebilirsiniz. Kazanılan puanlar 12 ay geçerlidir (örnek kural).</span></div><div class="ptswal__sim"><label>Puan hesaplayıcı <input type="number" min="0" value="${V.tab.psim ?? u.points}" data-act="psim" aria-label="Puan"></label><b id="psimOut">= ${tl((V.tab.psim ?? u.points) * PT_TL)}</b></div></div>
    <div class="box"><div class="box__h"><h2>Puan hareketleri</h2><div class="chips">${[['all', 'Tümü'], ['kazanim', 'Kazanım'], ['bonus', 'Kampanya'], ['kullanim', 'Kullanım'], ['sure', 'Süresi dolan']].map(([v, l]) => `<button class="chip ${f === v ? 'on' : ''}" data-act="pf" data-v="${v}">${l}</button>`).join('')}</div></div>
      ${rows.length ? `<div class="scroll"><table class="otable stack"><thead><tr><th>Tarih</th><th>Hareket</th><th>Durum</th><th class="n">Puan</th></tr></thead><tbody>${slice.map(r => `<tr><td>${fdate(r.d)}</td><td>${esc(r.t)}</td><td>${esc(r.st)}</td><td class="n ${r.v < 0 ? 'neg' : 'pos'}">${r.v > 0 ? '+' : ''}${num(r.v)}</td></tr>`).join('')}</tbody></table></div>${pager(rows.length, pg, per, 'pp').replace('data-act="per"', 'data-act="pper"')}` : emptyBox('coins', 'Bu filtrede hareket yok', 'Farklı bir filtre seçin.')}
    </div>
  </div>`;
};

/* ---------- Hızlı / toplu sipariş ---------- */
P['hizli-siparis'] = () => {
  const q = norm(V.tab.hq || ''), all = allProducts().filter(p => !q || norm(p.name + ' ' + p.code + ' ' + p.brand + ' ' + p.sub).includes(q));
  const pg = V.tab.hqp || 1, per = V.tab.hqper || 12, list = all.slice((pg - 1) * per, pg * per);
  const c = calc();
  return `${phead('Hızlı sipariş', `Ürün kodu, barkod veya adla hızlı adet girişi · ${isDealer() ? 'bayi fiyatları' : 'liste fiyatları'}`, [['Hızlı sipariş']], `<a class="btn btn--sm" href="#sepet"><i class="fa-solid fa-basket-shopping"></i>Sepet · ${tl(c.total)}</a>`, 'bolt')}
  <div class="wrap pagebody"><div class="cartlay">
    <div class="cartcol">
      <div class="box"><div class="box__h"><h2>Liste yapıştır</h2><button class="lnk" data-act="bulkdemo">Örnek satırları doldur</button></div><p class="muted box__lead">Her satıra <b>ürün kodu; adet</b> yazın (Excel’den iki sütun kopyalayabilirsiniz). Sipariş adedi ürün kuralı dışındaysa satır otomatik ayarlanır ve uyarı verilir.</p>
        <textarea id="bulk" class="bulkta" placeholder="${esc(BASE[0].code)}; 5&#10;${esc(BASE[16].code)}; 3"></textarea>
        <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap"><button class="btn" data-act="bulk"><i class="fa-solid fa-basket-shopping"></i>Tek adımda sepete aktar</button></div><div id="bulkRes" style="margin-top:10px"></div></div>
      <div class="box"><div class="box__h"><h2>Katalogdan seç</h2><input data-act="hq" value="${esc(V.tab.hq || '')}" placeholder="Ad, kod, marka veya alt kategori" class="minisearch"></div>
        <div class="scroll"><table class="otable stack"><thead><tr><th>Kod</th><th>Ürün</th><th>Stok</th><th class="n">Fiyat</th><th>Adet</th></tr></thead><tbody>
        ${list.map(p => { const l = inCart(p.id); return `<tr><td>${esc(p.code)}</td><td><a class="lnk" href="#urun" data-act="pd" data-id="${esc(p.id)}">${esc(p.name)}</a></td><td>${stockTag(p)}</td><td class="n">${tl(unitPrice(p))}</td><td style="min-width:150px" data-buy="${esc(p.id)}">${l ? stepper(p, l.q, true) : `<button class="btn btn--sm" data-act="add" data-id="${esc(p.id)}" ${stockOf(p) ? '' : 'disabled'}>Ekle</button>`}</td></tr>`; }).join('')}
        </tbody></table></div>${pager(all.length, pg, per, 'hqp').replace('data-act="per"', 'data-act="hqper"')}</div>
    </div>
    ${summaryBox(c, `<a class="btn btn--block" href="#sepet">Sepete git <i class="fa-solid fa-arrow-right"></i></a>`)}
  </div></div>`;
};

/* ---------- Sipariş detay ---------- */
P['siparis-detay'] = () => {
  const o = S.orders.find(x => x.no === V.orderNo) || (S.user && S.orders.find(x => x.userKey === myKey()));
  if (!S.user) return needLogin('Sipariş detayı', 'receipt');
  if (!o) return P['404']();
  const payT = { kart: 'Kredi / banka kartı', havale: 'Havale / EFT', kapida: 'Kapıda ödeme', cari: 'Cari hesap (vadeli)' }[o.pay];
  const fno = 'AZF-' + o.no.slice(-4) + o.no.slice(2, 6), ino = 'IRS-' + o.no.slice(-4);
  return `${phead(`Sipariş ${o.no}`, `${fdt(o.date)} · ${o.items.length} kalem · ${tl(o.total)}`, [[S.user.type === 'ticari' ? 'Bayi paneli' : 'Hesabım', S.user.type === 'ticari' ? '#ticari' : '#hesabim'], ['Sipariş detayı']], `<span class="st st-${o.status}">${ST[o.status]}</span>`, 'receipt')}
  <div class="wrap pagebody"><div class="cartlay">
    <div class="cartcol">
      <div class="box"><div class="box__h"><h2>Kargo hareketleri</h2><a class="lnk" href="#kargo-takip" data-act="trackgo" data-v="${esc(o.no)}">Kargo takip sayfası</a></div>
        <ol class="tsteps tsteps--sm">${[0, 1, 2, 3, 4].map(s => { const e = o.log.find(x => x.s === s); return `<li class="${e ? 'done' : ''} ${o.status === s ? 'cur' : ''}"><span><i class="fa-solid fa-${ST_IC[s]}"></i></span><b>${['Sipariş alındı', 'Kargoya verildi', 'Kargo teslim aldı', 'Dağıtımda', 'Teslim edildi'][s]}</b><small>${e ? fdt(e.t) : '—'}</small></li>`; }).join('')}</ol>
        ${o.track ? `<p class="muted">Takip no: <b>${esc(o.track)}</b></p>` : ''}</div>
      <div class="box"><div class="box__h"><h2>Ürünler</h2></div><table class="otable"><thead><tr><th>Ürün</th><th class="n">Adet</th><th class="n">Birim</th><th class="n">Tutar</th></tr></thead><tbody>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td class="n">${qtxt(i)}</td><td class="n">${tl(i.price)}</td><td class="n">${tl(i.price * i.q)}</td></tr>`).join('')}${o.gift ? `<tr class="is-gift"><td><i class="fa-solid fa-gift"></i> ${esc(o.gift)}</td><td class="n">1</td><td class="n">—</td><td class="n">Hediye</td></tr>` : ''}</tbody></table></div>
      <div class="infogrid">
        <div class="box"><h3><i class="fa-solid fa-location-dot"></i>Teslimat</h3><p><b>${esc(o.ship.alici || o.name)}</b><br>${esc(o.ship.adres)}, ${esc(o.ship.ilce)}/${esc(o.ship.il)}<br>${esc(o.ship.tel || '')}</p></div>
        <div class="box"><h3><i class="fa-solid fa-file-invoice"></i>Fatura</h3><p>${o.type === 'ticari' ? `<b>${esc(o.fatura.unvan)}</b><br>VD ${esc(o.fatura.vd)} · VKN ${esc(o.fatura.vn)}` : `<b>${esc(o.fatura.ad)}</b><br>TCKN ${esc(String(o.fatura.tc).replace(/^(\d{2})\d+(\d{2})$/, '$1*******$2'))}`}</p><p class="muted">e-Fatura no: ${fno}<br>İrsaliye no: ${ino}</p></div>
        <div class="box"><h3><i class="fa-solid fa-wallet"></i>Ödeme</h3><p><b>${payT}</b></p>${o.cnote ? `<p class="muted">Not: ${esc(o.cnote)}</p>` : ''}</div>
      </div>
    </div>
    <aside class="sum2"><h2>Tutar kırılımı</h2>
      <div class="sum__r"><span>Ürünler</span><b>${tl(o.sub)}</b></div>
      ${o.gift ? `<div class="sum__r minus"><span><i class="fa-solid fa-gift"></i> Dönemsel hediye</span><b>${esc(o.gift)}</b></div>` : ''}
      ${o.usePts ? `<div class="sum__r minus"><span>Puan indirimi (${num(o.usePts)} puan)</span><b>−${tl(o.usePts * PT_TL)}</b></div>` : ''}
      <div class="sum__r"><span>Kargo</span><b>${o.shipFee ? tl(o.shipFee) : 'Ücretsiz'}</b></div>
      <div class="sum__t"><span>Toplam</span><span>${tl(o.total)}</span></div>
      ${o.earn ? `<div class="sum__earn"><i class="fa-solid fa-coins"></i><b>${num(o.earn)} puan</b> · ${o.credited ? 'hesaba geçti' : 'teslimatta geçecek'}</div>` : ''}
      <button class="btn btn--ghost btn--block" data-act="reorder" data-id="${esc(o.no)}"><i class="fa-solid fa-rotate-right"></i>Tekrar sipariş ver</button>
      ${o.status === 4 ? `<a class="btn btn--ghost btn--block" href="#iade-talep" data-act="retgo" data-v="${esc(o.no)}"><i class="fa-solid fa-rotate-left"></i>İade / değişim talebi</a>` : ''}
    </aside>
  </div></div>`;
};

/* ---------- İade ve değişim talebi ---------- */
P['iade-talep'] = () => {
  if (!S.user) return needLogin('İade ve değişim', 'rotate-left');
  const key = myKey(), delivered = S.orders.filter(o => o.userKey === key && o.status === 4), mine = (S.returns || []).filter(r => r.key === key);
  const sel = delivered.find(o => o.no === V.retNo) || delivered[0], pg = V.tab.rp || 1;
  return `${phead('İade ve değişim talebi', 'Teslim alınan siparişler için 14 gün içinde talep oluşturun', [[S.user.type === 'ticari' ? 'Bayi paneli' : 'Hesabım', S.user.type === 'ticari' ? '#ticari' : '#hesabim'], ['İade ve değişim']], '<a class="btn btn--ghost btn--sm" href="#iptal-iade-kosullari">İade koşulları</a>', 'rotate-left')}
  <div class="wrap pagebody"><div class="cartlay">
    <div class="cartcol"><div class="box"><div class="box__h"><h2>Yeni talep</h2></div>
      ${sel ? `<form id="retForm" novalidate><div class="form">
        ${field('order', 'Sipariş', `<select data-k="order" data-act="retsel">${delivered.map(o => `<option value="${esc(o.no)}" ${o === sel ? 'selected' : ''}>${esc(o.no)} · ${fdate(o.date)} · ${tl(o.total)}</option>`).join('')}</select>`, { full: true, id: 'r-order' })}
        <div class="f f--full"><label>İade edilecek ürünler <span class="req">*</span></label><div class="retitems">${sel.items.map((i, n) => `<label class="retit"><input type="checkbox" data-ri="${n}"><span><b>${esc(i.name)}</b><small>Teslim alınan: ${qtxt(i)}</small></span><input type="number" min="1" max="${i.q}" value="1" data-rq="${n}" aria-label="İade adedi"></label>`).join('')}</div><span class="em" id="retItemsErr"></span></div>
        ${field('tip', 'Talep tipi', '<select data-k="tip"><option value="">Seçin</option><option>İade (para iadesi)</option><option>Değişim</option></select>', { id: 'r-tip' })}
        ${field('neden', 'Neden', `<select data-k="neden"><option value="">Seçin</option>${RET_REASONS.map(r => `<option>${r}</option>`).join('')}</select>`, { id: 'r-neden' })}
        ${field('yontem', 'Gönderim', '<select data-k="yontem"><option value="">Seçin</option><option>Anlaşmalı kargo ile (kod verilir)</option><option>Mağazaya getireceğim</option></select>', { id: 'r-yontem' })}<div></div>
        ${field('not', 'Açıklama', '<textarea data-k="not" placeholder="Hasarı veya sorunu kısaca anlatın"></textarea>', { full: true, id: 'r-not' })}
      </div><button class="btn btn--block" type="submit" style="margin-top:14px">Talebi gönder</button></form>` : emptyBox('box-open', 'İade edilebilir sipariş yok', 'Yalnız teslim edilmiş siparişler için talep oluşturulabilir.')}
    </div></div>
    <aside class="sum2"><h2>Taleplerim</h2>${mine.length ? `<ul class="retlist">${mine.slice((pg - 1) * 5, pg * 5).map(r => `<li><div><b>${esc(r.id)}</b><small>${fdate(r.d)} · ${esc(r.order)}</small></div><span class="st st-${[1, 2, 3, 4, 5][r.st]}">${RET_ST[r.st]}</span><p>${esc(r.tip)} · ${esc(r.neden)}</p></li>`).join('')}</ul>${mine.length > 5 ? simplePager(mine.length, pg, 5, 'rp') : ''}` : '<p class="muted">Henüz talebiniz yok.</p>'}
      <div class="alert alert--info" style="font-size:12.5px"><i class="fa-solid fa-circle-info"></i><span>Kullanılmamış ve ambalajı açılmamış ürünler 14 gün içinde iade edilebilir. Bizden kaynaklı hatalarda kargo ücretsizdir.</span></div></aside>
  </div></div>`;
};

/* ---------- Adres ve zorunlu fatura defteri ---------- */
P['adres-fatura-defteri'] = () => {
  if (!S.user) return needLogin('Adres ve fatura defteri', 'address-book');
  const u = userObj(); u.addresses = u.addresses || []; u.fatProfiles = u.fatProfiles || [{ id: 'f-main', type: S.user.type, def: true, ...u.fatura }];
  return `${phead('Adres ve fatura defteri', 'Zorunlu fatura profilleri ve teslimat adresleri', [[S.user.type === 'ticari' ? 'Bayi paneli' : 'Hesabım', S.user.type === 'ticari' ? '#ticari' : '#hesabim'], ['Adres ve fatura defteri']], '', 'address-book')}
  <div class="wrap pagebody">
    <div class="box"><div class="box__h"><h2>Fatura profilleri <span class="badge b-sale">Zorunlu alanlar</span></h2><div style="display:flex;gap:6px;flex-wrap:wrap"><button class="btn btn--sm" data-act="fp-new" data-v="bireysel"><i class="fa-solid fa-plus"></i>Bireysel profil</button><button class="btn btn--sm btn--ghost" data-act="fp-new" data-v="ticari"><i class="fa-solid fa-plus"></i>Kurumsal profil</button></div></div>
      <p class="muted box__lead">Siparişte varsayılan profil faturaya aktarılır. Eksik alanı olan profil “Eksik” olarak işaretlenir ve siparişte kullanılamaz.</p>
      <div class="addrgrid">${u.fatProfiles.map(f => { const er = faturaErrors(f.type, f); return `<div class="addrcard ${f.def ? 'is-def' : ''}"><b>${f.type === 'ticari' ? esc(f.unvan || 'Kurumsal profil') : esc(f.ad || 'Bireysel profil')}${f.def ? '<em>Varsayılan</em>' : ''}${Object.keys(er).length ? '<em class="em-bad">Eksik</em>' : ''}</b><span>${f.type === 'ticari' ? `VD ${esc(f.vd || '—')} · VKN ${esc(f.vn || '—')}` : `TCKN ${esc(String(f.tc || '—').replace(/^(\d{2})\d+(\d{2})$/, '$1*******$2'))}`}</span><span>${esc(f.adres || '—')}${f.ilce ? `, ${esc(f.ilce)}/${esc(f.il)}` : ''}</span><div class="addrcard__acts"><button class="lnk" data-act="fp-edit" data-id="${f.id}">Düzenle</button>${f.def ? '' : `<button class="lnk" data-act="fp-def" data-id="${f.id}">Varsayılan yap</button><button class="lnk lnk--danger" data-act="fp-del" data-id="${f.id}">Sil</button>`}</div></div>`; }).join('')}</div></div>
    <div class="box"><div class="box__h"><h2>Teslimat adresleri</h2><button class="btn btn--sm" data-act="addr-new"><i class="fa-solid fa-plus"></i>Yeni adres</button></div>
      ${u.addresses.length ? `<div class="addrgrid">${u.addresses.map(a => `<div class="addrcard ${a.def ? 'is-def' : ''}"><b>${esc(a.title)}${a.def ? '<em>Varsayılan</em>' : ''}</b><span>${esc(a.alici)} · ${esc(a.tel)}</span><span>${esc(a.adres)}, ${esc(a.ilce)}/${esc(a.il)}</span><div class="addrcard__acts"><button class="lnk" data-act="addr-edit" data-id="${a.id}">Düzenle</button>${a.def ? '' : `<button class="lnk" data-act="addr-def" data-id="${a.id}">Varsayılan yap</button>`}<button class="lnk lnk--danger" data-act="addr-del" data-id="${a.id}">Sil</button></div></div>`).join('')}</div>` : emptyBox('location-dot', 'Kayıtlı adres yok', 'Teslimat adresi ekleyin; ödemede tek tıkla seçin.')}</div>
  </div>`;
};

/* ---------- Favoriler ve alışveriş listeleri ---------- */
P['favoriler-listelerim'] = () => {
  const favs = allProducts().filter(p => isFav(p.id)), lists = S.lists || [], cur = lists.find(l => l.id === V.tab.list) || lists[0], fp = V.tab.ffp || 1;
  return `${phead('Favoriler ve listelerim', 'Kayıtlı ürünleriniz ve tekrar eden alışveriş listeleriniz', [['Favoriler ve listelerim']], '', 'heart')}
  <div class="wrap pagebody">
    <div class="box"><div class="box__h"><h2>Favorilerim</h2><div style="display:flex;gap:8px;flex-wrap:wrap"><span class="muted">${favs.length} ürün</span>${favs.length ? '<button class="btn btn--sm" data-act="favall"><i class="fa-solid fa-basket-shopping"></i>Tümünü sepete ekle</button>' : ''}</div></div>
      ${favs.length ? `<div class="grid grid--4">${favs.slice((fp - 1) * 8, fp * 8).map(card).join('')}</div>${favs.length > 8 ? simplePager(favs.length, fp, 8, 'ffp') : ''}` : emptyBox('heart', 'Favori ürününüz yok', 'Ürün kartlarındaki kalbe dokunarak favorilere ekleyin.', '<a class="btn" href="#kategori">Ürünlere göz at</a>')}</div>
    <div class="box"><div class="box__h"><h2>Alışveriş listelerim</h2><form id="listNew" class="inline-form" novalidate><input data-k="name" placeholder="Yeni liste adı" aria-label="Yeni liste adı"><button class="btn btn--sm" type="submit"><i class="fa-solid fa-plus"></i>Liste oluştur</button></form></div>
      ${lists.length ? `<div class="chips" style="margin-bottom:14px">${lists.map(l => `<button class="chip ${l === cur ? 'on' : ''}" data-act="listsel" data-v="${l.id}">${esc(l.name)} <small>${l.items.length}</small></button>`).join('')}</div>
      ${cur ? `<div class="lst">${cur.items.length ? cur.items.map(it => { const p = prod(it.id); if (!p) return ''; const err = qtyErr(p, it.q); return `<div class="lst__row"><span class="lst__img">${img(p)}</span><div><b>${esc(p.name)}</b><small>${esc(p.brand)} · ${tl(unitPrice(p))} / adet</small>${err ? `<small class="errtxt">${esc(err)}</small>` : ''}</div><input type="number" min="1" value="${it.q}" data-lq="${esc(p.id)}" aria-label="Adet"><button class="del" data-act="listrm" data-id="${esc(p.id)}" aria-label="Listeden çıkar"><i class="fa-solid fa-xmark"></i></button></div>`; }).join('') : '<p class="muted">Liste boş. Ürün detayından veya aşağıdan favorilerinizi ekleyin.</p>'}</div>
        <div class="lst__acts"><button class="btn" data-act="listcart" ${cur.items.length ? '' : 'disabled'}><i class="fa-solid fa-basket-shopping"></i>Listeyi sepete ekle</button>${favs.length ? `<select data-act="listaddfav" aria-label="Favoriden ekle"><option value="">Favorilerden ekle…</option>${favs.map(p => `<option value="${esc(p.id)}">${esc(p.name)}</option>`).join('')}</select>` : ''}<button class="lnk lnk--danger" data-act="listdel">Listeyi sil</button></div>` : ''}` : emptyBox('list-check', 'Henüz listeniz yok', 'Aylık market veya ofis ihtiyaçları için liste oluşturun.')}
    </div>
  </div>`;
};

/* ---------- Kargo: sevkiyat ve rota merkezi ---------- */
P['kargo-sevkiyat-merkezi'] = () => {
  if (!S.kargoUser) return kargoGate('Sevkiyat ve rota merkezi');
  const act = S.orders.filter(o => o.status >= 1 && o.status <= 3), groups = {};
  act.forEach(o => { const r = regionOf(o); (groups[r] = groups[r] || []).push(o); });
  const disp = S.dispatches || [], pg = V.tab.dp || 1;
  return `${phead('Sevkiyat ve rota merkezi', `${esc(S.kargoUser)} · Araç ve bölge bazlı teslimat planı`, [['Kargo operasyon', '#kargo'], ['Sevkiyat ve rota']], '', 'route')}
  <div class="wrap pagebody">${kargoTabs('kargo-sevkiyat-merkezi')}
    <div class="kpis"><div class="kpi"><small>Aktif gönderi</small><b>${act.length}</b></div><div class="kpi"><small>Toplam adet</small><b>${num(act.reduce((a, o) => a + o.packages, 0))}</b></div><div class="kpi"><small>Toplam ağırlık</small><b>${wt(act.reduce((a, o) => a + o.weight, 0))}</b></div><div class="kpi"><small>Çıkış bekleyen</small><b>${act.filter(o => o.status < 3).length}</b></div></div>
    <div class="routes">${Object.entries(groups).sort().map(([r, os]) => { const ready = os.filter(o => o.status < 3); return `<div class="route"><div class="route__h"><span class="route__ic"><i class="fa-solid fa-truck"></i></span><div><b>${r}</b><small>${VEHICLE[r]}</small></div><span class="route__cnt">${os.length} gönderi</span></div>
      <div class="route__tot"><span>${num(os.reduce((a, o) => a + o.packages, 0))} adet</span><span>${wt(os.reduce((a, o) => a + o.weight, 0))}</span><span>${ready.length} çıkış bekliyor</span></div>
      <ul class="route__list">${os.map(o => `<li><a href="#kargo-teslimat-detay" data-act="kdetail" data-id="${esc(o.no)}"><b>${esc(o.no)}</b><small>${esc(o.ship.ilce)} · ${esc(o.ship.alici || o.name)}</small></a><span class="st st-${o.status}">${ST[o.status]}</span></li>`).join('')}</ul>
      <button class="btn btn--block btn--sm" data-act="dispatch" data-v="${r}" ${ready.length ? '' : 'disabled'}><i class="fa-solid fa-circle-check"></i>Çıkış onayı · ${ready.length} gönderi dağıtıma</button></div>`; }).join('') || emptyBox('truck', 'Aktif gönderi yok', 'Depodan aktarılan siparişler burada bölgelere ayrılır.')}</div>
    <div class="box"><div class="box__h"><h2>Sevkiyat kayıtları</h2><span class="muted">${disp.length} çıkış</span></div>${disp.length ? `<div class="scroll"><table class="otable stack"><thead><tr><th>Tarih</th><th>Bölge</th><th>Araç</th><th class="n">Gönderi</th><th class="n">Adet</th><th>Onaylayan</th></tr></thead><tbody>${disp.slice((pg - 1) * 8, pg * 8).map(d => `<tr><td>${fdt(d.t)}</td><td>${esc(d.r)}</td><td>${esc(d.v)}</td><td class="n">${d.n}</td><td class="n">${num(d.pk)}</td><td>${esc(d.by)}</td></tr>`).join('')}</tbody></table></div>${simplePager(disp.length, pg, 8, 'dp')}` : '<p class="muted">Henüz çıkış onayı verilmedi.</p>'}</div>
  </div>`;
};

/* ---------- Kargo: teslimat detayı ---------- */
P['kargo-teslimat-detay'] = () => {
  if (!S.kargoUser) return kargoGate('Teslimat detayı');
  const o = S.orders.find(x => x.no === V.kSel) || S.orders.find(x => x.status >= 1);
  if (!o) return P['404']();
  V.kSel = o.no;
  const next = { 0: [1], 1: [2, 5], 2: [3, 5], 3: [4, 5], 4: [], 5: [3] };
  return `${phead(`Teslimat ${o.no}`, `${esc(o.ship.alici || o.name)} · ${esc(o.ship.ilce)}/${esc(o.ship.il)} · ${regionOf(o)}`, [['Kargo operasyon', '#kargo'], ['Teslimat detayı']], `<span class="st st-${o.status}">${ST[o.status]}</span>`, 'clipboard-check')}
  <div class="wrap pagebody">${kargoTabs('kargo-teslimat-detay')}
  <div class="cartlay">
    <div class="cartcol">
      <div class="infogrid">
        <div class="box"><h3><i class="fa-solid fa-user"></i>Alıcı</h3><p><b>${esc(o.ship.alici || o.name)}</b><br>${esc(o.ship.tel || o.phone)}</p></div>
        <div class="box"><h3><i class="fa-solid fa-location-dot"></i>Adres ve harita notu</h3><p>${esc(o.ship.adres)}<br>${esc(o.ship.ilce)}/${esc(o.ship.il)}</p><a class="lnk" href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(o.ship.adres + ' ' + o.ship.ilce + ' ' + o.ship.il)}" target="_blank" rel="noopener"><i class="fa-solid fa-map"></i> Haritada aç</a></div>
        <div class="box"><h3><i class="fa-solid fa-file-invoice"></i>Fatura özeti</h3><p>${o.type === 'ticari' ? `${esc(o.fatura.unvan)}<br>VD ${esc(o.fatura.vd)} · VKN ${esc(String(o.fatura.vn).replace(/^(\d{3})\d+(\d{2})$/, '$1*****$2'))}` : `${esc(o.fatura.ad)}<br>TCKN ${esc(String(o.fatura.tc).replace(/^(\d{2})\d+(\d{2})$/, '$1*******$2'))}`}</p><p class="muted">${o.pay === 'kapida' ? `Kapıda tahsilat: <b>${tl(o.total)}</b>` : 'Tahsilat yok'}</p></div>
      </div>
      <div class="box"><div class="box__h"><h2>Gönderi içeriği</h2><span class="muted">${o.packages} adet · ${wt(o.weight)}</span></div><table class="otable"><tbody>${o.items.map(i => `<tr><td>${esc(i.name)}</td><td class="n">${qtxt(i)}</td><td class="n">${wt(i.g, i.liq)}</td></tr>`).join('')}${o.gift ? `<tr class="is-gift"><td>${esc(o.gift)} (hediye)</td><td class="n">1</td><td class="n">—</td></tr>` : ''}</tbody></table></div>
      <div class="box"><div class="box__h"><h2>Zaman çizelgesi</h2></div><ol class="tsteps tsteps--sm">${[0, 1, 2, 3, 4].map(s => { const e = o.log.find(x => x.s === s); return `<li class="${e ? 'done' : ''} ${o.status === s ? 'cur' : ''}"><span><i class="fa-solid fa-${ST_IC[s]}"></i></span><b>${ST[s]}</b><small>${e ? fdt(e.t) : '—'}</small></li>`; }).join('')}</ol>${o.status === 5 ? `<div class="alert alert--err"><i class="fa-solid fa-triangle-exclamation"></i><span>${esc(o.problem || 'Sorunlu')} · ${esc(o.note || '')}</span></div>` : ''}</div>
    </div>
    <aside class="sum2"><h2>Durum güncelle</h2>
      ${o.status === 0 ? `<p class="muted">Sipariş Azem deposunda.</p><button class="btn btn--block" data-act="transfer" data-id="${esc(o.no)}">Kargocuya aktar</button>` : `<div class="form form--1" id="kForm">
        <div class="f"><label for="ktr">Barkod / takip no</label><div style="display:flex;gap:6px"><input id="ktr" data-k="track" value="${esc(o.track)}"><button class="btn btn--ghost btn--sm" style="height:48px" data-act="kgen" aria-label="Takip no üret"><i class="fa-solid fa-barcode"></i></button></div></div>
        <div class="f"><label for="kreceiver">Teslim alan kişi</label><input id="kreceiver" data-k="receiver" value="${esc(o.receiver || '')}" placeholder="Teslimde doldurun"></div>
        <div class="f"><label for="kprob">Sorun nedeni</label><select id="kprob" data-k="problem"><option value="">—</option>${PROBLEMS.map(p => `<option ${o.problem === p ? 'selected' : ''}>${p}</option>`).join('')}</select></div>
        <div class="f"><label for="knote">Teslimat notu</label><textarea id="knote" data-k="note">${esc(o.note)}</textarea></div>
        <button class="btn btn--ghost btn--sm" data-act="ksave">Bilgileri kaydet</button></div>
        <div style="display:grid;gap:8px">${next[o.status].map(s => `<button class="btn ${s === 5 ? 'btn--danger' : s === 4 ? 'btn--ok' : ''}" data-act="kstat" data-v="${s}"><i class="fa-solid fa-${ST_IC[s]}"></i>${ST[s]}</button>`).join('')}</div>`}
      <a class="lnk" href="#kargo-sevkiyat-merkezi">← Sevkiyat merkezine dön</a>
    </aside>
  </div></div>`;
};

/* ---------- Kargo: sorunlu ve iade ---------- */
P['kargo-iade-sorunlu'] = () => {
  if (!S.kargoUser) return kargoGate('Sorunlu ve iade kargolar');
  const f = V.tab.kp || 'all', list = S.orders.filter(o => o.status === 5 && !o.depot && (f === 'all' || o.problem === f)), rets = (S.returns || []).filter(r => r.st === 1 || r.st === 2);
  const pg = V.tab.kip || 1, per = V.tab.kiper || 10;
  return `${phead('Sorunlu ve iade kargolar', 'Teslim edilemeyen, hasarlı/eksik ve iadeye dönen gönderiler', [['Kargo operasyon', '#kargo'], ['Sorunlu ve iade']], '', 'triangle-exclamation')}
  <div class="wrap pagebody">${kargoTabs('kargo-iade-sorunlu')}
    <div class="kpis">${['Adreste bulunamadı', 'Hasarlı / ezik koli', 'Eksik ürün', 'İade talebi'].map(p => `<div class="kpi"><small>${p}</small><b>${S.orders.filter(o => o.status === 5 && o.problem === p).length}</b></div>`).join('')}</div>
    <div class="box"><div class="box__h"><h2>Sorunlu gönderiler</h2><div class="chips"><button class="chip ${f === 'all' ? 'on' : ''}" data-act="kpf" data-v="all">Tümü</button>${PROBLEMS.map(p => `<button class="chip ${f === p ? 'on' : ''}" data-act="kpf" data-v="${p}">${p}</button>`).join('')}</div></div>
      ${list.length ? `<div class="scroll"><table class="otable stack"><thead><tr><th>Gönderi</th><th>Alıcı</th><th>Neden</th><th>Not</th><th>İşlem</th></tr></thead><tbody>${list.slice((pg - 1) * per, pg * per).map(o => `<tr><td><a class="lnk" href="#kargo-teslimat-detay" data-act="kdetail" data-id="${esc(o.no)}">${esc(o.no)}</a><br><small class="muted">${esc(o.track || '')}</small></td><td>${esc(o.ship.alici || o.name)}<br><small class="muted">${esc(o.ship.ilce)}</small></td><td>${esc(o.problem || '—')}</td><td>${esc(o.note || '—')}</td><td><div class="rowacts"><button class="btn btn--sm" data-act="resend" data-id="${esc(o.no)}"><i class="fa-solid fa-truck-fast"></i>Yeniden sevk</button><button class="btn btn--sm btn--ghost" data-act="toreturn" data-id="${esc(o.no)}"><i class="fa-solid fa-warehouse"></i>Depoya iade</button></div></td></tr>`).join('')}</tbody></table></div>${pager(list.length, pg, per, 'kip').replace('data-act="per"', 'data-act="kiper"')}` : emptyBox('circle-check', 'Bu filtrede sorunlu gönderi yok', 'Sorunlu işaretlenen gönderiler burada listelenir.')}</div>
    <div class="box"><div class="box__h"><h2>Müşteri iadeleri · teslim alınacak</h2><span class="muted">${rets.length} talep</span></div>${rets.length ? `<div class="scroll"><table class="otable stack"><thead><tr><th>Talep</th><th>Sipariş</th><th>Neden</th><th>Gönderim</th><th>Durum</th><th>İşlem</th></tr></thead><tbody>${rets.map(r => `<tr><td>${esc(r.id)}</td><td>${esc(r.order)}</td><td>${esc(r.neden)}</td><td>${esc(r.yontem)}</td><td><span class="st st-2">${RET_ST[r.st]}</span></td><td>${r.st === 1 ? `<button class="btn btn--sm" data-act="retpick" data-id="${esc(r.id)}">Teslim alındı</button>` : `<button class="btn btn--sm btn--ok" data-act="retdone" data-id="${esc(r.id)}">Depoya ulaştı</button>`}</td></tr>`).join('')}</tbody></table></div>` : '<p class="muted">Teslim alınacak iade yok.</p>'}</div>
  </div>`;
};

/* ---------- Kargo, teslimat bölgeleri ve koşulları ---------- */
const ZONES = [['İstanbul Avrupa yakası', '1 iş günü', 'Azem aracı veya kargo', 149.90], ['İstanbul Anadolu yakası', '1–2 iş günü', 'Kargo', 149.90], ['Marmara (Kocaeli, Tekirdağ, Bursa…)', '2 iş günü', 'Kargo', 179.90], ['Diğer iller', '2–3 iş günü', 'Kargo', 199.90]];
const WBANDS = [['0–10 kg', 0], ['10–30 kg', 40], ['30–60 kg', 90], ['60 kg üzeri', 160]];
P['kargo-bolge-ucretleri'] = () => {
  const cz = V.tab.cz ?? 0, cw = V.tab.cw ?? 0, cs = V.tab.cs ?? 2500;
  const fee = cs >= FREE_SHIP ? 0 : ZONES.at(cz)[3] + WBANDS.at(cw)[1];
  return `${phead('Kargo ve teslimat', 'Bölgeler · Teslim süreleri · Ücretler ve koşullar', [['Kargo ve teslimat']], '', 'map-location-dot')}
  <div class="zebra">
    <section class="zb"><div class="wrap"><div class="trust3">${[['truck-fast', `${tl(FREE_SHIP)} üzeri ücretsiz`, 'Dönemsel ek fırsatlar Kampanyalar’da'], ['clock', '1–3 iş günü', 'Depodan kargoya teslim süresi'], ['store', 'Mağazadan teslim al', 'Kurtuluş Cad. Şişli · ücretsiz']].map(([ic, t, d]) => `<div><span><i class="fa-solid fa-${ic}"></i></span><b>${t}</b><small>${d}</small></div>`).join('')}</div></div></section>
    ${zsec('Bölgeler', 'Teslimat bölgeleri ve süreler', 'Örnek tarifeler; canlı tarife Azem’den alınacak', `<div class="cartlay">
      <div class="box"><div class="scroll"><table class="otable otable--zebra stack"><thead><tr><th>Bölge</th><th>Teslim süresi</th><th>Yöntem</th><th class="n">Taban ücret</th></tr></thead><tbody>${ZONES.map(z => `<tr><td><b>${z[0]}</b></td><td>${z[1]}</td><td>${z[2]}</td><td class="n">${tl(z[3])}</td></tr>`).join('')}</tbody></table></div></div>
      <aside class="sum2 sum2--calc"><h2><i class="fa-solid fa-calculator"></i> Kargo ücreti hesapla</h2>
        <div class="f"><label for="cz">Bölge</label><select id="cz" data-act="calc" data-k2="cz">${ZONES.map((z, i) => `<option value="${i}" ${i === cz ? 'selected' : ''}>${z[0]}</option>`).join('')}</select></div>
        <div class="f"><label for="cw">Sipariş ağırlığı</label><select id="cw" data-act="calc" data-k2="cw">${WBANDS.map((w, i) => `<option value="${i}" ${i === cw ? 'selected' : ''}>${w[0]}</option>`).join('')}</select></div>
        <div class="f"><label for="cs">Sepet tutarı (TL)</label><input id="cs" type="number" min="0" value="${cs}" data-act="calc" data-k2="cs"></div>
        <div class="sum__t"><span>Kargo ücreti</span><span>${fee ? tl(fee) : 'Ücretsiz'}</span></div>
        ${cs < FREE_SHIP ? `<div class="bar2"><i style="width:${Math.min(100, cs / FREE_SHIP * 100)}%"></i></div><span class="muted" style="font-size:12.5px">Ücretsiz kargo için ${tl(FREE_SHIP - cs)} daha.</span>` : '<span class="okline"><i class="fa-solid fa-circle-check"></i>Ücretsiz kargo sınırı aşıldı</span>'}
      </aside></div>`)}
    ${zsec('Koşullar', 'Ağırlık ve koli kuralları', '', `<div class="box"><div class="scroll"><table class="otable otable--zebra stack"><thead><tr><th>Sipariş ağırlığı</th><th class="n">Ek ücret</th><th>Not</th></tr></thead><tbody>${WBANDS.map((w, i) => `<tr><td>${w[0]}</td><td class="n">${w[1] ? '+' + tl(w[1]) : '—'}</td><td>${['Standart koli', 'Çoklu koli', 'Palet öncesi, iki kişilik teslim', 'Bayiye Azem aracı önerilir'][i]}</td></tr>`).join('')}</tbody></table></div>
      <ul class="bullets"><li>Her üründe sipariş miktarı ürün kuralına göre sınırlandırılır; sınır dışındaki miktar sepette uyarıyla düzeltilir.</li><li>Ağır siparişler birden fazla koliye bölünür; her koliye ayrı barkod verilir.</li><li>Bayiler 5.000 TL üzeri siparişte Azem aracıyla ücretsiz teslimat seçebilir.</li><li>Mağazadan teslim al seçeneği ücretsizdir (Kurtuluş Cad. Şişli).</li></ul></div>`)}
    <section class="zb zb--cta"><div class="wrap"><div class="ctaband"><div><b>Gönderiniz nerede?</b><span>Sipariş veya takip numaranızla sorgulayın.</span></div><div class="ctaband__acts"><a class="btn btn--white" href="#kargo-takip"><i class="fa-solid fa-location-crosshairs"></i>Kargo takip</a></div></div></div></section>
  </div>`;
};

/* ---------- SSS ---------- */
const FAQ_EXTRA = [
  ['siparis', 'Bir üründen en fazla ne kadar sipariş verebilirim?', 'Her ürünün en az ve en çok sipariş miktarı tanımlıdır; bayilerde ticari sınır uygulanır. Sınır dışında bir adet girerseniz sepette ve hızlı siparişte uyarı görür, adet otomatik düzeltilir.'],
  ['fatura', 'Fatura bilgilerini neden zorunlu tutuyorsunuz?', 'e-Arşiv ve e-Fatura kesiminde eksik bilgi olmaması için bireyselde Ad Soyad, T.C. Kimlik No, telefon ve açık adres; ticaride Ünvan, Vergi Dairesi, Vergi No, yetkili ve adres zorunludur.'],
  ['uyelik', 'Bayi hesabını nasıl açarım?', 'Bayi kullanıcı adı ve şifresi Azem Toptan tarafından tanımlanır. İletişim sayfasındaki bayilik talep formunu doldurun; temsilcimiz sizi arar.'],
  ['uyelik', 'Bireysel ve ticari hesap arasındaki fark nedir?', 'Bireysel hesap liste fiyatıyla alışveriş yapar. Ticari hesapta bayi fiyatı, cari hesap ve vade, ticari sipariş sınırları ve Azem aracıyla teslimat vardır.'],
  ['puan', 'Puanlarımı nasıl kullanırım?', 'Sepette “Puan kullan” alanından istediğiniz kadarını seçin; 1 puan 1 TL olarak sepet toplamından düşülür.'],
  ['puan', 'Puan ne zaman hesabıma geçer?', 'Puanlı ürünlerden kazandığınız puan, sipariş teslim edildiğinde bekleyenden kullanılabilir bakiyeye geçer.'],
  ['kampanya', 'Hediye çakmak kampanyası nasıl işliyor?', 'Kampanya tarihleri arasında ara toplamı 5.000 TL’yi geçen sepete 50’li kutu çakmak 0 TL olarak otomatik eklenir. İstemiyorsanız sepetten kaldırabilirsiniz.'],
  ['kargo', 'Kargom nerede?', 'Kargo takip sayfasında sipariş numaranız (AZ…) veya takip numaranızla (AZK…) gönderinizin aşamalarını görebilirsiniz.'],
  ['kargo', 'Teslim edilemeyen kargoya ne olur?', 'Kargo kullanıcısı nedeni kaydeder; sizinle iletişime geçilerek yeniden sevk edilir ya da depoya iade alınır.'],
  ['iade', 'İade talebini nasıl oluştururum?', 'Hesabınızdaki teslim edilmiş siparişte “İade / değişim talebi”ni seçin; ürün, adet ve nedeni girin. Bizden kaynaklı hatalarda kargo ücretsizdir.']
];
P.sss = () => {
  const base = (KUR.docs.find(d => d.slug === 'sss')?.items || []).map(i => [i.cat, i.q, i.a]);
  const cats = [['all', 'Tümü', 'layer-group'], ['siparis', 'Sipariş ve adet', 'basket-shopping'], ['fatura', 'Fatura', 'file-invoice'], ['uyelik', 'Üyelik', 'user'], ['puan', 'Puan', 'coins'], ['kampanya', 'Kampanya', 'gift'], ['kargo', 'Kargo', 'truck-fast'], ['iade', 'İade', 'rotate-left'], ['satis', 'Satış', 'store'], ['fiyat', 'Ödeme', 'credit-card'], ['baslarken', 'Başlarken', 'flag']];
  const all = [...FAQ_EXTRA, ...base], c = V.tab.sss || 'all', q = norm(V.tab.sq || ''), items = all.filter(i => (c === 'all' || i[0] === c) && (!q || norm(i[1] + ' ' + i[2]).includes(q)));
  return `${phead('Sıkça sorulan sorular', `${all.length} soru · Sipariş, fatura, üyelik, puan, kargo ve iade`, [['Yardım', '#iletisim'], ['SSS']], '', 'circle-question')}
  <div class="zebra">
    <section class="zb"><div class="wrap">
      <form class="tsearch" id="sssForm" novalidate><i class="fa-solid fa-magnifying-glass"></i><label class="sr" for="sq">SSS içinde ara</label><input id="sq" value="${esc(V.tab.sq || '')}" placeholder="Soru veya kelime arayın (örn. puan, fatura, iade)" data-act="sq"><button class="btn" type="submit">Ara</button></form>
      <div class="faqlay">
        <nav class="faqnav" aria-label="SSS kategorileri">${cats.map(([v, l, ic]) => { const n = all.filter(i => v === 'all' || i[0] === v).length; return n ? `<button class="${c === v ? 'on' : ''}" data-act="sssf" data-v="${v}"><i class="fa-solid fa-${ic}"></i>${l}<small>${n}</small></button>` : ''; }).join('')}</nav>
        <div>${items.length ? `<div class="faq">${items.map((i, n) => `<details class="faq__it" data-acc="faq" ${n === 0 ? 'open' : ''}><summary>${esc(i[1])}<i class="fa-solid fa-plus"></i></summary><p>${esc(i[2])}</p></details>`).join('')}</div>` : emptyBox('circle-question', 'Sonuç bulunamadı', 'Farklı bir kelime deneyin ya da bize yazın.', '<a class="btn" href="#iletisim">İletişim</a>')}</div>
      </div>
    </div></section>
    <section class="zb zb--cta"><div class="wrap"><div class="ctaband"><div><b>Cevabı bulamadınız mı?</b><span>Destek ekibimiz hafta içi 09:00–18:00 arası yanıtlıyor.</span></div><div class="ctaband__acts"><a class="btn btn--white" href="#iletisim"><i class="fa-regular fa-envelope"></i>Bize yazın</a><a class="btn btn--line" href="https://wa.me/902127062936" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i>WhatsApp</a></div></div></div></section>
  </div>`;
};

/* ---------- Ödeme ve cari güvenliği ---------- */
P['odeme-guvenligi'] = () => `${phead('Ödeme ve cari güvenliği', 'Kart · Havale / EFT · Kapıda ödeme · Bayi cari hesabı', [['Yardım', '#iletisim'], ['Ödeme güvenliği']], '', 'shield-halved')}
  <div class="zebra">
    <section class="zb"><div class="wrap"><div class="trust3">${[['lock', '256-bit SSL', 'Tüm veri şifreli bağlantıyla taşınır'], ['credit-card', '3D Secure', 'Kart bilgisi Azem’de saklanmaz'], ['user-shield', 'Hesap güvenliği', 'Azem sizden şifre veya kart bilgisi istemez']].map(([ic, t, d]) => `<div><span><i class="fa-solid fa-${ic}"></i></span><b>${t}</b><small>${d}</small></div>`).join('')}</div></div></section>
    ${zsec('Ödeme yöntemleri', 'Size uygun yöntemle ödeyin', '', `<div class="secgrid">${[['credit-card', 'Kredi / banka kartı', 'Ödeme bankanızın 3D Secure sayfasında tamamlanır.'], ['building-columns', 'Havale / EFT', 'Ödeme açıklamasına sipariş numarasını yazın; ödeme eşleşince sipariş hazırlanır.'], ['hand-holding-dollar', 'Kapıda ödeme', 'Nakit veya kartla, teslimatta kargo görevlisine ödenir.'], ['wallet', 'Bayi cari hesabı', 'Vade ve kredi limiti bayi anlaşmasından gelir; limit aşılırsa cari hesaba yazılmaz.'], ['receipt', 'e-Fatura / e-Arşiv', 'Zorunlu fatura bilgileri eksiksizse fatura otomatik kesilir.'], ['rotate-left', 'İade ödemesi', 'Onaylanan iadeler aynı ödeme yöntemine geri yapılır.']].map(([ic, t, d]) => `<div class="secc"><span><i class="fa-solid fa-${ic}"></i></span><b>${t}</b><p>${d}</p></div>`).join('')}</div>`)}
    ${zsec('Bayi', 'Cari ve vade kuralları', '', `<div class="box"><table class="spec2 spec2--zebra"><tbody>${[['Vade', 'Bayi anlaşmasında belirlenen gün sayısı (ör. 15 / 30 gün)'], ['Kredi limiti', 'Cari bakiye limiti aşamaz; aşan sipariş için kart/havale seçilir'], ['Cari hareketler', 'Bayi panelindeki Cari hareketler sekmesinde fatura ve tahsilatlar listelenir'], ['Faturalama', 'Zorunlu ticari fatura bilgileri eksiksizse e-Fatura kesilir']].map(([a, b]) => `<tr><th>${a}</th><td>${b}</td></tr>`).join('')}</tbody></table></div>`)}
    <section class="zb"><div class="wrap"><div class="paybox"><span>Kabul edilen ödeme yöntemleri</span><div class="pay-logos pay-logos--ink"><svg viewBox="0 0 108.473 50.022" role="img" aria-label="troy"><use href="img/odeme.svg#troy"></use></svg><svg viewBox="0 0 24 7.751" role="img" aria-label="Visa"><use href="img/odeme.svg#visa"></use></svg><svg viewBox="0 0 24 14.831" role="img" aria-label="Mastercard"><use href="img/odeme.svg#mastercard"></use></svg><svg viewBox="0 0 134 22.911" role="img" aria-label="PayTR"><use href="img/odeme.svg#paytr"></use></svg><svg class="pay-logo--badge" viewBox="0 0 24 24" role="img" aria-label="American Express"><use href="img/odeme.svg#americanexpress"></use></svg></div></div></div></section>
  </div>`;

/* ---------- Yasal metinler (sekmeli) ---------- */
P['yasal-metinler'] = () => { const r = LEGAL_ROUTES[V.sub] ? V.sub : 'kvkk'; return legalPage(r); };

/* ================= 8. EXCEL OKUYUCU (xlsx: zip + XML, csv) ================= */
async function inflate(data) { const ds = new DecompressionStream('deflate-raw'); return new Uint8Array(await new Response(new Blob([data]).stream().pipeThrough(ds)).arrayBuffer()); }
async function unzip(buf) {
  const u8 = new Uint8Array(buf), dv = new DataView(buf), files = {};
  let e = u8.length - 22; while (e >= 0 && dv.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw new Error('Geçerli bir .xlsx dosyası değil');
  let p = dv.getUint32(e + 16, true); const n = dv.getUint16(e + 10, true), td = new TextDecoder();
  for (let i = 0; i < n; i++) {
    if (dv.getUint32(p, true) !== 0x02014b50) break;
    const method = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), lo = dv.getUint32(p + 42, true);
    const name = td.decode(u8.subarray(p + 46, p + 46 + nl));
    const start = lo + 30 + dv.getUint16(lo + 26, true) + dv.getUint16(lo + 28, true);
    files[name] = { method, data: u8.subarray(start, start + cs) };
    p += 46 + nl + el + cl;
  }
  return { async text(name) { const f = files[name]; if (!f) return null; const raw = f.method === 8 ? await inflate(f.data) : f.data; return td.decode(raw); }, names: Object.keys(files) };
}
async function readXlsx(buf) {
  const z = await unzip(buf), dp = new DOMParser();
  const ssx = await z.text('xl/sharedStrings.xml');
  const ss = ssx ? [...dp.parseFromString(ssx, 'application/xml').getElementsByTagNameNS('*', 'si')].map(si => [...si.getElementsByTagNameNS('*', 't')].map(t => t.textContent).join('')) : [];
  const sheet = z.names.find(n => /^xl\/worksheets\/sheet1\.xml$/.test(n)) || z.names.find(n => /^xl\/worksheets\/.*\.xml$/.test(n));
  const doc = dp.parseFromString(await z.text(sheet), 'application/xml');
  const col = r => { let c = 0; for (const ch of r.replace(/\d+/g, '')) c = c * 26 + ch.charCodeAt(0) - 64; return c - 1; };
  return [...doc.getElementsByTagNameNS('*', 'row')].map(row => {
    const out = [];
    [...row.getElementsByTagNameNS('*', 'c')].forEach(c => {
      const t = c.getAttribute('t'), v = c.getElementsByTagNameNS('*', 'v')[0]?.textContent ?? '';
      const val = t === 's' ? ss[+v] : t === 'inlineStr' ? [...c.getElementsByTagNameNS('*', 't')].map(x => x.textContent).join('') : t === 'str' || t === 'b' ? v : (v === '' ? '' : Number(v));
      out[col(c.getAttribute('r'))] = val;
    });
    return [...out].map(x => x ?? '');
  });
}
function readCsv(text) {
  text = text.replace(/^﻿/, ''); const first = text.split(/\r?\n/)[0];
  const d = (first.match(/;/g) || []).length >= (first.match(/,/g) || []).length ? ';' : (first.includes('\t') ? '\t' : ',');
  const rows = []; let row = [], cur = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
    else if (ch === '"') q = true; else if (ch === d) { row.push(cur); cur = ''; } else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); rows.push(row); row = []; cur = ''; } else cur += ch;
  }
  if (cur || row.length) { row.push(cur); rows.push(row); }
  return rows;
}
async function handleFile(file) {
  if (!file) return;
  try {
    const isX = /\.xlsx$/i.test(file.name);
    if (!isX && !/\.(csv|txt)$/i.test(file.name)) { toast('Yalnız .xlsx veya .csv dosyası yükleyin.', 'err'); return; }
    if (isX && typeof DecompressionStream === 'undefined') { toast('Bu tarayıcı .xlsx açamıyor; dosyayı CSV olarak kaydedip yükleyin.', 'err'); return; }
    const m = isX ? await readXlsx(await file.arrayBuffer()) : readCsv(await file.text());
    if (!m.length) { toast('Dosya boş.', 'err'); return; }
    validateRows(m, file.name);
  } catch (e) { toast('Dosya okunamadı: ' + e.message, 'err'); }
}
function demoMatrix() {
  const b = BASE[1];
  return [XCOLS,
    ['196100009001', 'Örnek Ayçiçek Yağı 5 lt 4 Adet', 'Temel Gıda', 'Örnek Marka', '5000', '4', '20', '800', '1.249,90', '35', '120'],
    ['196100009002', 'Örnek Bisküvi 80 gr 24 Adet', 'Atıştırmalık', 'Örnek Marka', '80', '24', '2', '150', '289,50', '0', '400'],
    ['196100009003', 'Örnek Çamaşır Suyu 4 lt 4 Adet', 'Deterjan, Temizlik', 'Örnek Marka', '4000', '4', '16', '320', '389,00', '12', '75'],
    [b.code, b.name, 'İçecekler', b.brand, String(b.unitG), String(b.cnt), '24', '600', '879,00', '25', '300'],
    ['196100009004', 'Örnek Pirinç 2,5 kg 6 Adet', 'Bakliyat', 'Örnek Marka', '2500', '6', '15', '900', '1.120,00', '20', '50'],
    ['196100009005', '', 'Temel Gıda', 'Örnek Marka', '1000', '12', '12', '600', '540', '', '10'],
    ['196100009002', 'Örnek Bisküvi Tekrar', 'Atıştırmalık', 'Örnek Marka', '80', '24', '2', '150', '289,50', '0', '400'],
    ['196100009006', 'Örnek Su 19 lt', 'İçecekler', 'Örnek Marka', '19000', '1', '50', '10', 'abc', '0', '30']
  ];
}

/* ================= 9. YÖNLENDİRME & OLAYLAR ================= */
/* Çok dosyalı yapı: her HTML dosyası <body data-page="…"> taşır. Şablonlardaki #rota bağlantıları gerçek dosyalara çevrilir.
   Sekmeler ve alt sayfalar dosya içinde #alt-hash ile tutulur (giris.html#kayit, yasal-metinler.html#kvkk). */
const PAGE = document.body.dataset.page || 'index';
const FILES = ['index', 'kampanyalar', 'puanli-urunler', 'puan-gecmisim', 'urunler', 'arama', 'urun-detay', 'hizli-siparis', 'sepet', 'odeme', 'siparis-basarili', 'siparis-detay', 'iade-talep', 'giris', 'sifremi-unuttum', 'hesabim', 'ticari-panel', 'adres-fatura-defteri', 'favoriler-listelerim', 'kargo-takip', 'kargo-operasyon', 'kargo-sevkiyat-merkezi', 'kargo-teslimat-detay', 'kargo-iade-sorunlu', 'kargo-bolge-ucretleri', 'excel-ice-aktar', 'hakkimizda', 'iletisim', 'sss', 'odeme-guvenligi', 'yasal-metinler', '404', '500', 'bakim'];
const ROUTE_FILE = { anasayfa: 'index', kategori: 'urunler', urun: 'urun-detay', ticari: 'ticari-panel', kargo: 'kargo-operasyon', excel: 'excel-ice-aktar', kurumsal: 'hakkimizda', giris: 'giris#giris', bireysel: 'giris#bireysel', kayit: 'giris#kayit', 'yasal-metinler': 'yasal-metinler#kvkk' };
Object.keys(LEGAL_ROUTES).forEach(r => ROUTE_FILE[r] = 'yasal-metinler#' + r);
const FILE_VIEW = { index: 'anasayfa', urunler: 'kategori', 'urun-detay': 'urun', 'ticari-panel': 'ticari', 'kargo-operasyon': 'kargo', 'excel-ice-aktar': 'excel' };
const TITLES = { anasayfa: 'Ana Sayfa', kategori: 'Ürünler', arama: 'Arama', urun: 'Ürün Detayı', sepet: 'Sepetim', odeme: 'Ödeme', 'siparis-basarili': 'Sipariş Alındı', 'siparis-detay': 'Sipariş Detayı', 'iade-talep': 'İade ve Değişim', giris: 'Giriş Yap', kayit: 'Üye Ol', 'sifremi-unuttum': 'Şifremi Unuttum', hesabim: 'Hesabım', ticari: 'Bayi Paneli', kargo: 'Kargo Operasyon', excel: 'Excel İçe Aktarım', hakkimizda: 'Hakkımızda', iletisim: 'İletişim', kampanyalar: 'Kampanyalar', 'puanli-urunler': 'Puanlı Ürünler', 'puan-gecmisim': 'Puan Geçmişim', 'hizli-siparis': 'Hızlı Sipariş', 'adres-fatura-defteri': 'Adres ve Fatura Defteri', 'favoriler-listelerim': 'Favoriler ve Listelerim', 'kargo-takip': 'Kargo Takip', 'kargo-sevkiyat-merkezi': 'Sevkiyat Merkezi', 'kargo-teslimat-detay': 'Teslimat Detayı', 'kargo-iade-sorunlu': 'Sorunlu ve İade Kargolar', 'kargo-bolge-ucretleri': 'Kargo ve Teslimat Bölgeleri', sss: 'Sıkça Sorulan Sorular', 'odeme-guvenligi': 'Ödeme Güvenliği', 'yasal-metinler': 'Yasal Metinler', '404': 'Sayfa Bulunamadı', '500': 'Sunucu Hatası', bakim: 'Bakım' };
const fileOf = r => ROUTE_FILE[r] || (FILES.includes(r) ? r : null);
const hrefOf = r => { const f = fileOf(r); if (!f) return null; const [n, h] = f.split('#'); return n + '.html' + (h ? '#' + h : ''); };
/* dosya içindeki alt hash → görünüm ve sekme */
function resolveView() {
  const h = decodeURIComponent(location.hash.slice(1)), base = FILE_VIEW[PAGE] || PAGE;
  if (PAGE === 'giris') { if (h === 'kayit') return 'kayit'; if (h === 'ticari' || h === 'bireysel') V.tab.giris = h; return 'giris'; }
  if (PAGE === 'yasal-metinler') { V.sub = LEGAL_ROUTES[h] ? h : LEGAL_ROUTES[V.sub] ? V.sub : 'kvkk'; return base; }
  if (PAGE === 'iletisim' && ['iletisim', 'bayi'].includes(h)) V.tab.c = h;
  if (PAGE === 'sifremi-unuttum' && ['bireysel', 'ticari'].includes(h)) { if (V.tab.fp !== h) V.fp = { step: 1 }; V.tab.fp = h; }
  if (PAGE === 'hesabim' && ['sip', 'puan', 'fav', 'adres', 'profil'].includes(h)) V.tab.h = h;
  if (PAGE === 'ticari-panel' && ['ozet', 'hizli', 'sip', 'cari', 'kosul', 'fatura'].includes(h)) V.tab.t = h;
  if (PAGE === 'siparis-detay' && /^AZ\d/.test(h)) V.orderNo = h;
  if (PAGE === 'kargo-takip' && /^AZK?\d/i.test(h)) V.trackQ = h;
  return P[base] ? base : '404';
}
function linkify(root = document) {
  $$('a[href^="#"]', root).forEach(a => { const r = a.getAttribute('href').slice(1); const h = r && hrefOf(r); if (h) { a.setAttribute('href', h); a.dataset.route = r; } });
}
let slideTimer;
function render(keepScroll) {
  if (V.view === 'kategori' && V.list.imp && !importedListable().length) V.list.imp = false;
  const y = scrollY;
  let html; try { html = P[V.view](); } catch (err) { console.error(err); html = P['500'](); }
  $('#app').innerHTML = html;
  document.title = 'Azem Toptan · ' + (TITLES[V.view] || 'Toptan Alışverişin Adresi');
  document.body.classList.toggle('is-maint', V.view === 'bakim'); document.body.classList.remove('has-buybar');
  $$('table.stack').forEach(t => { const hs = $$('thead th', t).map(th => th.textContent); $$('tbody tr', t).forEach(tr => [...tr.children].forEach((td, i) => { if (!td.dataset.l) td.dataset.l = hs[i] || ''; })); });
  renderChrome(); linkify(); closeAll(); saveV();
  if (keepScroll) scrollTo(0, y); else scrollTo(0, 0);
  clearInterval(slideTimer);
  if (V.view === 'anasayfa') { slideTo(V.slide); if (!V.paused && !matchMedia('(prefers-reduced-motion: reduce)').matches) slideTimer = setInterval(() => { if (!$('#slider:hover')) slideTo(V.slide + 1); }, 6000); }
}
/* go(rota): aynı dosyadaysa yeniden çiz, değilse durumu saklayıp ilgili HTML dosyasına geç */
function go(route) {
  const f = fileOf(route) || '404', [n, h] = f.split('#');
  if (n === PAGE) {
    if (h != null && decodeURIComponent(location.hash.slice(1)) !== h) { location.hash = h; return; }
    V.view = h != null ? resolveView() : (FILE_VIEW[n] || n) === route || !P[route] ? resolveView() : route; render(); return;
  }
  saveV(); location.href = n + '.html' + (h ? '#' + h : '');
}
function slideTo(i) { const s = $('#slides'); if (!s) return; V.slide = (i + SLIDES) % SLIDES; s.style.transform = `translateX(${-100 * V.slide}%)`; const c = $('#heroCount'); if (c) c.textContent = `${V.slide + 1}/${SLIDES}`; }
function closeAll() { const cp = $('#catPanel'); if (cp) { cp.hidden = true; $('.catm__btn').setAttribute('aria-expanded', false); } $('#scrim').classList.remove('on'); $('#drawer').classList.remove('on'); $('#filters')?.classList.remove('on'); $('#fscrim')?.classList.remove('on'); document.body.classList.remove('fopen'); }
function openDrawer(kind) {
  $('#drawerT').textContent = kind === 'cats' ? 'Kategoriler' : 'Menü';
  $('#drawerB').innerHTML = kind === 'cats'
    ? CATS.map(k => `<a href="#kategori" data-act="list" data-v="cat" data-id="${k.id}"><i class="fa-solid fa-${k.ico}"></i>${esc(k.name)}</a>`).join('') + `<a href="#kategori" data-act="list" data-v="sale"><i class="fa-solid fa-bolt"></i>Haftanın Fırsatları</a><a href="#kategori" data-act="list" data-v="pts"><i class="fa-solid fa-coins"></i>Puan Kazandıranlar</a>`
    : `<div class="seg" style="width:100%;margin:12px 0">${['bireysel', 'ticari'].map(m => `<button style="flex:1" class="${S.mode === m ? 'on' : ''}" data-act="mode" data-v="${m}">${m === 'ticari' ? 'Ticari' : 'Bireysel'}</button>`).join('')}</div>` +
      [['Alışveriş', [['anasayfa', 'house', 'Ana Sayfa'], ['kategori', 'table-cells-large', 'Tüm Ürünler'], ['kampanyalar', 'gift', 'Kampanyalar'], ['puanli-urunler', 'coins', 'Puanlı Ürünler'], ['hizli-siparis', 'bolt', 'Hızlı Sipariş'], ['sepet', 'basket-shopping', 'Sepetim']]],
       ['Hesap', [[S.user ? (S.user.type === 'ticari' ? 'ticari' : 'hesabim') : 'giris', 'user', S.user ? (S.user.type === 'ticari' ? 'Bayi Paneli' : 'Hesabım') : 'Giriş Yap / Üye Ol'], ['favoriler-listelerim', 'heart', 'Favoriler ve Listeler'], ['puan-gecmisim', 'clock-rotate-left', 'Puan Geçmişim'], ['adres-fatura-defteri', 'address-book', 'Adres ve Fatura Defteri'], ['iade-talep', 'rotate-left', 'İade ve Değişim']]],
       ['Yardım', [['kargo-takip', 'location-crosshairs', 'Kargo Takip'], ['kargo-bolge-ucretleri', 'map-location-dot', 'Kargo ve Teslimat'], ['sss', 'circle-question', 'Sıkça Sorulan Sorular'], ['iletisim', 'headset', 'İletişim'], ['hakkimizda', 'building', 'Hakkımızda']]],
       ['Personel', [['kargo', 'truck-fast', 'Kargo Operasyon'], ['excel', 'file-excel', 'Excel Ürün İçe Aktarım']]]].map(([h, ls]) => `<small class="drawer__grp">${h}</small>` + ls.map(([v, i, l]) => `<a href="#${v}" ${v === 'kategori' ? 'data-act="list" data-v="all"' : ''}><i class="fa-solid fa-${i}"></i>${l}</a>`).join('')).join('') + (S.user ? '<button class="dl" data-act="logout"><i class="fa-solid fa-right-from-bracket"></i>Çıkış yap</button>' : '');
  linkify($('#drawerB')); $('#drawer').classList.add('on'); $('#scrim').classList.add('on');
}
function setMode(m) {
  /* Ticari müşteri alanı ayrı platformdur (bayi.html); herkese açık site bireysel alışveriştir */
  if (m === 'ticari') { S.mode = 'bireysel'; save(); location.href = S.user?.type === 'ticari' ? 'bayi.html' : 'bayi-giris.html'; return; }
  if (m === S.mode) return;
  if (S.user && S.user.type !== m) {
    modal(`<h3 style="font-size:20px;margin-bottom:8px">${m === 'ticari' ? 'Ticari' : 'Bireysel'} alışverişe geç</h3><p class="muted">${m === 'ticari' ? 'Ticari alışveriş bayi hesabıyla yapılır.' : 'Bireysel alışveriş bireysel hesapla yapılır.'} Mevcut oturumunuz kapatılacak; sepetiniz korunur ve yeni kurallara göre yeniden kontrol edilir.</p><div style="display:flex;gap:8px;margin-top:16px;flex-wrap:wrap"><button class="btn" data-act="modeswitch" data-v="${m}">Çıkış yap ve devam et</button><button class="btn btn--ghost" data-act="closemodal">Vazgeç</button></div>`);
    return;
  }
  S.mode = m; S.usePts = 0; save();
  const bad = calc().bad.length;
  toast(`${m === 'ticari' ? 'Ticari' : 'Bireysel'} alışveriş seçildi${bad ? ` · ${bad} üründe yeni gramaj sınırına uymayan miktar var` : ''}`, bad ? 'warn' : '');
  render(true);
}
function afterLogin(def) { const r = V.afterLogin || (S.cart.length ? 'sepet' : def); V.afterLogin = null; go(r); }
function login(type, key) { S.user = { type, key }; S.mode = type; S.usePts = 0; save(); }
function search(v) {
  const q = norm(v), r = $('#qres');
  if (q.length < 2) { r.classList.remove('on'); return; }
  const a = allProducts().filter(p => norm(p.name + ' ' + p.brand + ' ' + p.code).includes(q)).slice(0, 7);
  r.innerHTML = a.length ? a.map(p => `<button data-act="pd" data-id="${esc(p.id)}">${p.img ? `<img src="img/p/${esc(p.img)}.webp" alt="">` : `<span class="pc__ph" style="width:44px;font-size:18px"><i class="fa-solid fa-${catById(p.cat).ico}"></i></span>`}<span><b style="font-size:13.5px">${esc(p.name)}</b><small>${esc(p.brand)} · ${esc(p.code)} · ${tl(unitPrice(p))}</small></span></button>`).join('') + `<button data-act="searchall"><i class="fa-solid fa-magnifying-glass" style="width:44px;text-align:center"></i><b>“${esc(v)}” için tüm sonuçlar</b></button>` : '<p class="muted" style="padding:8px;margin:0">Sonuç bulunamadı.</p>';
  r.classList.add('on');
}

const BAYI = document.body.dataset.shell === 'bayi';
/* Bayi platformu (bayi.html, bayi-giris.html) aynı veriyi ve kuralları kullanır, kendi kabuğunu çizer */
window.AZ = { get S() { return S; }, save, kuponHesap, cerezBandi, BASE, allProducts, prod, CATS, catById, RAFLAR: window.AZ_RAFLAR || [], LIMITS, lim, unitOf, unitName, uWord, stockOf, kdvRate,
  PROMOS, promoState, ST, ST_IC, DELIV, delivFee, FREE_SHIP, SHIP, PT_TL, DEALER_RATE, esc, tl, r2, num, fdate, fdt, norm, wt, today, faturaErrors, readXlsx, readCsv, bayiAuth, login, img, pname, TR };
if (!BAYI && S.mode === 'ticari') { S.mode = 'bireysel'; save(); }
if (!BAYI && !['kargo-operasyon', 'kargo-teslimat-detay', 'kargo-sevkiyat-merkezi', 'kargo-iade-sorunlu', 'bakim', '500'].includes(PAGE)) cerezBandi();
if (PAGE === 'ticari-panel' && !BAYI) location.replace(S.user?.type === 'ticari' ? 'bayi.html' : 'bayi-giris.html');
if (!BAYI) {
document.addEventListener('click', e => {
  const toc = e.target.closest('[data-toc]'); if (toc) { e.preventDefault(); document.getElementById(toc.getAttribute('href').slice(1))?.scrollIntoView({ behavior: 'smooth', block: 'start' }); return; }
  if (!e.target.closest('.catm')) { const cp = $('#catPanel'); if (cp && !cp.hidden) { cp.hidden = true; $('.catm__btn').setAttribute('aria-expanded', false); } }
  const a = e.target.closest('[data-act]'); if (!a) { if (!e.target.closest('.hsearch')) $('#qres').classList.remove('on'); return; }
  const act = a.dataset.act, v = a.dataset.v, id = a.dataset.id;
  if (['simdate', 'sort', 'flt', 'ptsr', 'ptsi', 'hq', 'kq', 'per', 'pper', 'hqper', 'kiper', 'psim', 'calc', 'sq', 'retsel', 'listaddfav'].includes(act)) return;
  /* sayfalandırma düğmeleri: data-act sayfa anahtarıdır (pg → ürün listesi, diğerleri V.tab[anahtar]) */
  if (a.classList.contains('pager__btn') || a.classList.contains('pager__n')) { if (act === 'pg') V.list.page = +v; else V.tab[act] = +v; render(true); const t = $('.pager')?.closest('.box, .list__main, .wrap'); if (t && t.getBoundingClientRect().top < 0) t.scrollIntoView({ block: 'start' }); return; }
  const L = V.list;
  switch (act) {
    case 'go': e.preventDefault(); go(v); break;
    case 'checkout': if (!S.user) { V.tab.giris = S.mode === 'ticari' ? 'ticari' : 'bireysel'; V.afterLogin = 'odeme'; toast('Ödemeye geçmek için giriş yapın.'); go('giris'); } else go('odeme'); break;
    case 'unflt': { const g = a.dataset.g; if (Array.isArray(L[g])) L[g] = L[g].filter(x => x !== v); else L[g] = g === 'q' ? '' : false; L.page = 1; render(true); break; }
    case 'brandsearch': e.preventDefault(); V.list = { cat: null, q: v, subs: [], brands: [], w: [], pts: false, sale: false, imp: false, sort: 'rec', page: 1, per: L.per || 12 }; go('arama'); break;
    case 'gal': V.gal = +v; render(true); break;
    case 'fcat': L.cat = v ? +v : null; L.subs = []; L.brands = []; L.page = 1; render(true); break;
    case 'pqi': pdQty(V.pq + 1); break;
    case 'pqd': pdQty(V.pq - 1); break;
    case 'padd': { const p = prod(V.pid), u = V.unit, L = lim(p, S.mode, u), l = inCart(p.id, u), cur = l ? l.q : 0; let q = cur + V.pq;
      if (q > L.maxQ) { toast(`Sepetteki miktarla birlikte en fazla ${L.maxQ} ${uWord(u)} olabilir; ${L.maxQ} olarak ayarlandı.`, 'warn'); q = L.maxQ; }
      if (l) l.q = q; else S.cart.push({ id: p.id, q, u }); toast(`Sepete eklendi: ${p.name} · ${V.pq} ${uWord(u)}`, 'ok'); commit(); break; }
    case 'gtab': V.tab.giris = v; render(true); break;
    case 'gtab-go': e.preventDefault(); V.tab.giris = v; go(v === 'ticari' ? 'ticari' : 'bireysel'); break;
    case 'ftab': V.tab.fp = v; V.fp = { step: 1 }; render(true); break;
    case 'ftab-go': e.preventDefault(); V.tab.fp = v; V.fp = { step: 1 }; go('sifremi-unuttum'); break;
    case 'ctab': V.tab.c = v; render(true); break;
    case 'ctab-go': e.preventDefault(); V.tab.c = v; go('iletisim'); break;
    case 'htab-go': e.preventDefault(); V.tab.h = v; go('hesabim'); break;
    case 'fpback': V.fp = { step: 1 }; render(true); break;
    case 'trackgo': e.preventDefault(); V.trackQ = v; go('kargo-takip'); break;
    case 'odetail': e.preventDefault(); V.orderNo = id; go('siparis-detay'); break;
    case 'retgo': e.preventDefault(); V.retNo = v; go('iade-talep'); break;
    case 'reorder': { const o = S.orders.find(x => x.no === id); let adj = 0, miss = 0;
      o.items.forEach(i => { const p = prod(i.id); if (!p || !stockOf(p)) { miss++; return; } const u = i.u || p.def, Lm = lim(p, S.mode, u), l = inCart(p.id, u); const q = Math.min(Math.max((l ? l.q : 0) + i.q, Lm.minQ), Lm.maxQ); if (q !== (l ? l.q : 0) + i.q) adj++; if (l) l.q = q; else S.cart.push({ id: p.id, q, u }); });
      save(); toast(`${o.no} ürünleri sepete eklendi${adj ? ` · ${adj} üründe adet kurala göre ayarlandı` : ''}${miss ? ` · ${miss} ürün stokta yok` : ''}`, adj || miss ? 'warn' : 'ok'); go('sepet'); break; }
    case 'retry': toast('Yeniden deneniyor…'); setTimeout(() => go('anasayfa'), 600); break;
    case 'sssf': V.tab.sss = v; render(true); break;
    case 'pf': V.tab.pf = v; V.tab.pp = 1; render(true); break;
    case 'kpf': V.tab.kp = v; V.tab.kip = 1; render(true); break;
    case 'listsel': V.tab.list = v; render(true); break;
    case 'kdetail': e.preventDefault(); V.kSel = id; go('kargo-teslimat-detay'); break;
    case 'favall': { let n = 0; allProducts().filter(p => isFav(p.id) && stockOf(p)).forEach(p => { if (!inCart(p.id)) { S.cart.push({ id: p.id, q: lim(p).minQ }); n++; } }); commit(); toast(n ? `${n} favori ürün sepete eklendi.` : 'Favorilerin tamamı zaten sepette.', n ? 'ok' : ''); break; }
    case 'listrm': { const l = curList(); l.items = l.items.filter(x => x.id !== id); save(); render(true); break; }
    case 'listdel': { const l = curList(); S.lists = S.lists.filter(x => x !== l); V.tab.list = S.lists[0]?.id; save(); toast(`“${l.name}” listesi silindi.`); render(true); break; }
    case 'listcart': { const l = curList(); let adj = 0; l.items.forEach(it => { const p = prod(it.id); if (!p) return; const Lm = lim(p), c0 = inCart(p.id), q = Math.min(Math.max((c0 ? c0.q : 0) + it.q, Lm.minQ), Lm.maxQ); if (q !== (c0 ? c0.q : 0) + it.q) adj++; if (c0) c0.q = q; else S.cart.push({ id: p.id, q }); }); commit(); toast(`“${l.name}” sepete eklendi${adj ? ` · ${adj} üründe adet kurala göre ayarlandı` : ''}.`, adj ? 'warn' : 'ok'); break; }
    case 'dispatch': { const os = S.orders.filter(o => o.status >= 1 && o.status < 3 && regionOf(o) === v); os.forEach(o => setStatus(o, 3)); S.dispatches = S.dispatches || []; S.dispatches.unshift({ t: new Date().toISOString(), r: v, v: VEHICLE[v], n: os.length, pk: os.reduce((x, o) => x + o.packages, 0), by: S.kargoUser }); save(); toast(`${v}: ${os.length} gönderi dağıtıma çıktı.`, 'ok'); render(true); break; }
    case 'resend': { const o = S.orders.find(x => x.no === id); setStatus(o, 3); o.note = 'Yeniden sevk edildi'; o.problem = ''; save(); toast(`${o.no} yeniden dağıtıma çıkarıldı.`, 'ok'); render(true); break; }
    case 'toreturn': { const o = S.orders.find(x => x.no === id); o.depot = true; o.note = 'Depoya iade alındı'; save(); toast(`${o.no} depoya iade olarak kaydedildi.`, 'ok'); render(true); break; }
    case 'retpick': case 'retdone': { const r = S.returns.find(x => x.id === id); r.st = act === 'retpick' ? 2 : 3; save(); toast(`${r.id}: ${RET_ST[r.st]}`, 'ok'); render(true); break; }
    case 'addr-new': case 'addr-edit': { const u = userObj(); u.addresses = u.addresses || []; modal(`<h3 class="modal__t">${act === 'addr-new' ? 'Yeni teslimat adresi' : 'Adresi düzenle'}</h3>${addrForm(u.addresses.find(x => x.id === id))}`); break; }
    case 'addr-def': { const u = userObj(); u.addresses.forEach(x => x.def = x.id === id); save(); toast('Varsayılan adres güncellendi.', 'ok'); render(true); break; }
    case 'addr-del': { const u = userObj(); u.addresses = u.addresses.filter(x => x.id !== id); if (u.addresses.length && !u.addresses.some(x => x.def)) u.addresses[0].def = true; save(); toast('Adres silindi.'); render(true); break; }
    case 'fp-new': case 'fp-edit': { const u = userObj(), f = (u.fatProfiles || []).find(x => x.id === id), type = f ? f.type : v; modal(`<h3 class="modal__t">${f ? 'Fatura profilini düzenle' : type === 'ticari' ? 'Yeni kurumsal fatura profili' : 'Yeni bireysel fatura profili'}</h3><form id="fpForm" novalidate data-id="${esc(f?.id || '')}" data-type="${type}">${faturaForm(type, f || {})}<div style="display:flex;gap:8px;margin-top:16px"><button class="btn" type="submit">Kaydet</button><button class="btn btn--ghost" type="button" data-act="closemodal">Vazgeç</button></div></form>`); break; }
    case 'fp-def': { const u = userObj(), f = u.fatProfiles.find(x => x.id === id), er = faturaErrors(f.type, f); if (Object.keys(er).length) { toast('Eksik alanı olan profil varsayılan yapılamaz.', 'err'); break; } u.fatProfiles.forEach(x => x.def = x.id === id); if (f.type === S.user.type) { const { id: _i, type: _t, def: _d, ...rest } = f; u.fatura = rest; } save(); toast('Varsayılan fatura profili güncellendi.', 'ok'); render(true); break; }
    case 'fp-del': { const u = userObj(); u.fatProfiles = u.fatProfiles.filter(x => x.id !== id); save(); toast('Fatura profili silindi.'); render(true); break; }
    case 'menu': openDrawer('menu'); break;
    case 'cats': openDrawer('cats'); break;
    case 'closeall': closeAll(); break;
    case 'closemodal': closeModal(); break;
    case 'mode': setMode(v); closeAll(); break;
    case 'modeswitch': S.user = null; closeModal(); S.mode = v; save(); go(v === 'ticari' ? 'ticari' : 'bireysel'); break;
    case 'account': go(S.user ? (S.user.type === 'ticari' ? 'ticari' : 'hesabim') : (S.mode === 'ticari' ? 'ticari' : 'bireysel')); closeAll(); break;
    case 'logout': S.user = null; S.usePts = 0; save(); toast('Oturum kapatıldı.'); go('anasayfa'); break;
    case 'list': e.preventDefault();
      V.list = { cat: null, q: '', subs: [], brands: [], w: [], pts: v === 'pts', sale: v === 'sale', imp: v === 'imp', stock: false, sort: v === 'pts' ? 'pts' : 'rec', page: 1, per: L.per || 12 };
      if (v === 'cat') V.list.cat = +id; if (v === 'sub') { V.list.cat = +id; V.list.subs = [a.dataset.sub]; }
      go(v === 'fav' ? 'favoriler-listelerim' : v === 'pts' ? 'puanli-urunler' : 'kategori'); break;
    case 'pd': e.preventDefault(); V.pid = id; V.gal = 0; V.unit = null; V.pq = 0; V.tab.urun = 'acik'; $('#qres').classList.remove('on'); $('#q').value = ''; go('urun'); break;
    case 'searchall': if (!$('#q').value.trim()) { $('#q').focus(); break; } V.list = { cat: null, q: $('#q').value.trim(), subs: [], brands: [], w: [], pts: false, sale: false, imp: false, sort: 'rec', page: 1, per: L.per || 12 }; $('#qres').classList.remove('on'); go('arama'); break;
    case 'add': { const p = prod(id), u = a.dataset.u || p.def; setQty(id, lim(p, S.mode, u).minQ, 'add', u); break; }
    case 'inc': { const u = a.dataset.u, l = inCart(id, u); setQty(id, (l ? l.q : 0) + 1, 'inc', u); break; }
    case 'dec': { const u = a.dataset.u, l = inCart(id, u); if (l) setQty(id, l.q - 1, 'dec', u); break; }
    case 'rm': { const u = a.dataset.u; S.cart = S.cart.filter(l => !(l.id === id && (!u || lineU(l) === u))); commit(); break; }
    case 'clearcart': S.cart = []; S.usePts = 0; commit(); break;
    case 'giftoff': S.giftOff[id] = true; commit(); toast('Hediye sepetten çıkarıldı.'); break;
    case 'gifton': delete S.giftOff[id]; commit(); break;
    case 'ptsall': S.usePts = calc().maxPts; commit(); break;
    case 'kupon': { const v = ($('#kuponIn') || {}).value || ''; if (!v.trim()) { toast('Kupon kodunu yazın.', 'err'); break; } S.kupon = v.trim().toUpperCase().replace(/İ/g, 'I'); const k = calc().kp; save(); renderChrome(); render(); toast(k.mesaj, k.ok ? 'ok' : 'err'); break; }
    case 'kuponsil': S.kupon = null; save(); renderChrome(); render(); break;
    case 'order': placeOrder2(); break;
    case 'transfer': { const o = S.orders.find(x => x.no === id); if (o && o.status === 0) { setStatus(o, 1); save(); toast(`${o.no} kargo kullanıcı ekranına aktarıldı · takip ${o.track}`, 'ok'); } closeModal(); V.kSel = id; V.kFilter = 'all'; go('kargo'); break; }
    case 'transferall': { const w = S.orders.filter(o => o.status === 0); w.forEach(o => setStatus(o, 1)); save(); toast(`${w.length} sipariş kargocuya aktarıldı.`, 'ok'); render(true); break; }
    case 'slide': slideTo(V.slide + +v); break;
    case 'fav': { S.fav = S.fav || []; const on = !S.fav.includes(id); S.fav = on ? [...S.fav, id] : S.fav.filter(x => x !== id); save(); $$(`.p-card__fav[data-id="${CSS.escape(id)}"]`).forEach(b => { b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); b.innerHTML = `<i class="fa-${on ? 'solid' : 'regular'} fa-heart"></i>`; }); toast(on ? 'Favorilere eklendi.' : 'Favorilerden çıkarıldı.', on ? 'ok' : ''); renderChrome(); break; }
    case 'catmenu': { const pnl = $('#catPanel'), open = pnl.hidden; pnl.hidden = !open; a.setAttribute('aria-expanded', open); break; }
    case 'tgo': e.preventDefault(); V.tab.t = v; go('ticari'); break;
    case 'totop': scrollTo({ top: 0, behavior: 'smooth' }); break;
    case 'pause': V.paused = !V.paused; render(true); break;
    case 'rail': { const r = $('#' + a.dataset.rail); r.scrollBy({ left: +v * r.clientWidth * 0.9, behavior: 'smooth' }); break; }
    case 'filters': $('#filters').classList.add('on'); $('#fscrim')?.classList.add('on'); document.body.classList.add('fopen'); break;
    case 'fclear': V.list = { ...L, q: V.view === 'arama' ? L.q : '', subs: [], brands: [], w: [], pts: V.view === 'puanli-urunler', sale: false, imp: false, stock: false, page: 1 }; render(true); break;
    case 'qchip': if (v === 'pts' || v === 'sale') L[v] = !L[v]; else L.w = L.w.includes(v) ? L.w.filter(x => x !== v) : [...L.w, v]; render(true); break;
    case 'ptab': V.tab.urun = v; render(true); break;
    case 'atab': V.tab.auth = v; render(true); break;
    case 'ttab': V.tab.t = v; render(true); break;
    case 'htab': V.tab.h = v; render(true); break;
    case 'bulkdemo': $('#bulk').value = `${BASE[0].code}; 30\n${BASE[16].code}; 4\n${BASE[40].code}; 1\n999999; 2`; break;
    case 'bulk': {
      const lines = $('#bulk').value.split(/\n/).map(s => s.trim()).filter(Boolean), res = [];
      lines.forEach(ln => { const [code, qs] = ln.split(/[;,\t ]+/); const p = allProducts().find(x => x.code === code); const q = parseInt(qs, 10);
        if (!p) return res.push(`<span class="errtxt">${esc(code)}: ürün kodu bulunamadı</span>`);
        if (!(q > 0)) return res.push(`<span class="errtxt">${esc(code)}: adet geçersiz</span>`);
        const Lm = lim(p); let qq = Math.min(Math.max(q, Lm.minQ), Lm.maxQ);
        const l = inCart(p.id); if (l) l.q = Math.min(l.q + qq, Lm.maxQ); else S.cart.push({ id: p.id, q: qq });
        res.push(qq !== q ? `<span style="color:var(--warn);font-weight:700">${esc(p.name)}: ${q} → ${qq} ${uWord(p.def)} olarak ayarlandı</span>` : `<span style="color:var(--ok);font-weight:700">${esc(p.name)}: ${q} ${uWord(p.def)} eklendi</span>`); });
      save(); renderChrome(); refreshDyn(); $('#bulkRes').innerHTML = res.join('<br>'); break; }
    case 'kf': V.kFilter = v; V.tab.kop = 1; render(true); break;
    case 'ksel': V.kSel = id; render(true); if (innerWidth < 1025) $('.kdet')?.scrollIntoView({ behavior: 'smooth' }); break;
    case 'kgen': $('#ktr').value = 'AZK' + String(Date.now()).slice(-7); break;
    case 'ksave': { const o = S.orders.find(x => x.no === V.kSel); const f = readForm($('#kForm')); o.track = f.track.trim(); o.note = f.note.trim(); if (f.receiver != null) { o.receiver = f.receiver.trim(); o.problem = f.problem; } save(); toast('Kargo bilgileri kaydedildi.', 'ok'); render(true); break; }
    case 'kstat': { const o = S.orders.find(x => x.no === V.kSel); const f = $('#kForm') ? readForm($('#kForm')) : {}; if (f.track != null) { o.track = f.track.trim(); o.note = f.note.trim(); } if (f.receiver != null) { o.receiver = f.receiver.trim(); o.problem = f.problem; }
      if (+v === 5 && f.problem === '') { toast('Sorunlu / iade için sorun nedenini seçin.', 'err'); $('#kprob')?.focus(); return; }
      if (+v === 5 && !o.note) { toast('Sorunlu / iade için teslimat notu yazın.', 'err'); $('#knote')?.focus(); return; }
      if (+v === 4 && f.receiver === '') { toast('Teslim alan kişinin adını yazın.', 'err'); $('#kreceiver')?.focus(); return; }
      if (+v !== 5 && f.receiver != null) o.problem = '';
      setStatus(o, +v); save(); toast(`${o.no}: ${ST[+v]}${+v === 4 && o.earn ? ` · ${o.earn} puan müşterinin hesabına geçti` : ''}`, 'ok'); render(true); break; }
    case 'klogout': S.kargoUser = null; save(); render(); break;
    case 'xdemo': validateRows(demoMatrix(), 'ornek-urunler.xlsx'); break;
    case 'xreset': V.xl = { step: 1, rows: [], filter: 'all', done: null }; render(true); break;
    case 'xf': V.xl.filter = v; render(true); break;
    case 'ximport': doImport(); break;
    case 'xcopy': (navigator.clipboard?.writeText(TPL) || Promise.reject()).then(() => toast('Şablon kopyalandı. Excel\'de A1 hücresine yapıştırıp "Metni Sütunlara Dönüştür" (ayraç ;) kullanın.', 'ok'), () => toast('Kopyalanamadı; şablonu kutudan seçip kopyalayın.', 'warn')); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target, act = t.dataset.act;
  if (act === 'simdate') { S.simDate = t.value || null; save(); render(true); return; }
  if (act === 'unit') { V.unit = t.value; V.pq = 0; render(true); return; }
  if (act === 'sort') { V.list.sort = t.value; V.list.page = 1; render(true); return; }
  if (act === 'per') { V.list.per = +t.value; V.list.page = 1; render(true); return; }
  if (['pper', 'hqper', 'kiper'].includes(act)) { V.tab[act] = +t.value; V.tab[act.replace('per', 'p')] = 1; render(true); return; }
  if (act === 'calc') { V.tab[t.dataset.k2] = Math.max(0, +t.value || 0); render(true); return; }
  if (act === 'retsel') { V.retNo = t.value; render(true); return; }
  if (act === 'listaddfav') { if (!t.value) return; const l = curList(), p = prod(t.value); if (!l.items.some(x => x.id === p.id)) l.items.push({ id: p.id, q: lim(p).minQ }); save(); toast(`${p.name} listeye eklendi.`, 'ok'); render(true); return; }
  if (t.dataset.lq) { const l = curList(), it = l.items.find(x => x.id === t.dataset.lq), p = prod(it.id), Lm = lim(p); let q = Math.floor(+t.value || 0); if (q < Lm.minQ || q > Lm.maxQ) { q = Math.min(Math.max(q, Lm.minQ), Lm.maxQ); toast(`${p.name}: adet ${q} olarak ayarlandı (ürün sipariş kuralı).`, 'warn'); } it.q = q; save(); render(true); return; }
  if (t.dataset.rq) { const max = +t.max; if (+t.value > max) t.value = max; if (+t.value < 1) t.value = 1; return; }
  if (act === 'flt') { const g = t.dataset.g, L = V.list;
    if (g === 'cat') { L.cat = t.value ? +t.value : null; L.subs = []; L.brands = []; }
    else if (g === 'pts' || g === 'sale' || g === 'imp' || g === 'stock') L[g] = t.checked;
    else L[g] = t.checked ? [...L[g], t.value] : L[g].filter(x => x !== t.value);
    L.page = 1; render(true); return; }
  if (t.matches('[data-pq]')) { pdQty(t.value); return; }
  if (t.dataset.qty) { setQty(t.dataset.qty, t.value, 'type', t.dataset.u); return; }
  if (t.matches('[data-il]')) { const f = t.closest('.form'); const ilce = $('[data-ilce]', f); ilce.outerHTML = ilceSelect(ilce.dataset.k, t.value, ''); $('[data-ilce]', f).id = 'f-' + (t.id.startsWith('f-s-') ? 's-' : '') + 'ilce'; }
  if (t.dataset.co) { const d = V.payTab = V.payTab || {}, co = t.dataset.co;
    if (t.type === 'radio') d[co] = t.value; else d[co] = t.checked;
    if (co === 'addr') $('#shipForm').hidden = t.value !== 'yeni';
    if (co === 'agree' && t.checked) { $('#agreeErr').textContent = ''; $('#agreeBox').classList.remove('is-err'); }
    if (co === 'deliv' || co === 'pay') { d.fatura = readForm($('#coFat')); if (d.addr === 'yeni') d.ship = readForm($('#shipForm')); render(true); } }
  if (t.id === 'xfile') handleFile(t.files[0]);
});
document.addEventListener('input', e => {
  const t = e.target, act = t.dataset.act;
  if (t.id === 'q') return search(t.value);
  if (t.matches('[data-bq]')) { const q = norm(t.value); $$('[data-brands] .chk').forEach(l => l.hidden = q && !norm(l.textContent).includes(q)); return; }
  if (act === 'ptsr' || act === 'ptsi') { S.usePts = Math.max(0, Math.min(+t.value || 0, calc().maxPts)); save(); clearTimeout(t._d); t._d = setTimeout(() => { render(true); const el = $(`[data-act="${act}"]`); if (el && act === 'ptsi') { el.focus(); el.setSelectionRange?.(99, 99); } }, act === 'ptsr' ? 120 : 500); return; }
  if (act === 'hq') { V.tab.hq = t.value; V.tab.hqp = 1; clearTimeout(t._d); t._d = setTimeout(() => { render(true); const el = $('[data-act="hq"]'); el.focus(); el.setSelectionRange(99, 99); }, 300); return; }
  if (act === 'kq') { V.kq = t.value; V.tab.kop = 1; clearTimeout(t._d); t._d = setTimeout(() => { render(true); const el = $('[data-act="kq"]'); el.focus(); el.setSelectionRange(99, 99); }, 300); return; }
  if (t.matches('[data-pw]')) { const v = t.value, r = { len: v.length >= 8, let: /[a-zA-ZçğıöşüÇĞİÖŞÜ]/.test(v), dig: /\d/.test(v) }; $$('#pwr span').forEach(s => s.classList.toggle('ok', r[s.dataset.r])); }
  if (V.view === 'odeme' && t.closest('#coFat')) { V.payTab = V.payTab || {}; V.payTab.fatura = readForm($('#coFat')); }
  if (V.view === 'odeme' && t.closest('#shipForm')) { V.payTab = V.payTab || {}; V.payTab.ship = readForm($('#shipForm')); }
  if (t.matches('[data-co-note]')) { V.payTab = V.payTab || {}; V.payTab.note = t.value; }
  if (act === 'psim') { V.tab.psim = Math.max(0, +t.value || 0); $('#psimOut').textContent = '= ' + tl(V.tab.psim * PT_TL); return; }
  if (act === 'sq') { V.tab.sq = t.value; clearTimeout(t._d); t._d = setTimeout(() => { render(true); const el = $('#sq'); el.focus(); el.setSelectionRange(99, 99); }, 350); return; }
  const f = t.closest('.f.err'); if (f) f.classList.remove('err');
});
document.addEventListener('focusout', e => {
  const t = e.target; if (!t.dataset?.k) return;
  const fat = t.closest('#coFat,#regFat,#tFat,#hFat,#fpForm'); if (!fat || !t.value) return;
  const type = fat.id === 'fpForm' ? fat.dataset.type : fat.id === 'tFat' || (fat.id === 'coFat' && S.user?.type === 'ticari') ? 'ticari' : 'bireysel';
  const def = FIELDS[type].find(f => f[0] === t.dataset.k); if (!def) return;
  const r = def[2](t.value), box = t.closest('.f'); box.classList.toggle('err', r !== true); $('.em', box).textContent = r === true ? '' : r;
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { closeAll(); closeModal(); $('#qres').classList.remove('on'); }
  if (e.key === 'Enter' && e.target.id === 'q') { e.preventDefault(); V.list = { cat: null, q: e.target.value.trim(), subs: [], brands: [], w: [], pts: false, sale: false, imp: false, sort: 'rec', page: 1, per: V.list.per || 12 }; $('#qres').classList.remove('on'); go('arama'); }
  if (e.key === 'Enter' && e.target.classList?.contains('kitem')) e.target.click();
  if (V.view === 'anasayfa' && (e.key === 'ArrowLeft' || e.key === 'ArrowRight') && e.target.closest?.('#slider')) slideTo(V.slide + (e.key === 'ArrowRight' ? 1 : -1));
});
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, d = readForm(f);
  if (f.id === 'bLogin') {
    const er = {}; if (!mailOk(d.email)) er.email = 'Geçerli e-posta girin'; if (!d.pass) er.pass = 'Şifrenizi girin';
    if (!showErrs(f, er)) return;
    const u = S.users.find(x => x.email === d.email.trim().toLowerCase() && x.pass === d.pass);
    if (!u) return showErrs(f, { pass: 'E-posta veya şifre hatalı' });
    login('bireysel', u.email); toast(`Hoş geldin ${u.name.split(' ')[0]}!`, 'ok'); afterLogin('hesabim');
  }
  if (f.id === 'bReg') {
    const er = faturaErrors('bireysel', d);
    if (d.name.trim().split(/\s+/).length < 2) er.name = 'Ad ve soyad girin';
    if (!mailOk(d.email)) er.email = 'Geçerli e-posta girin'; else if (S.users.some(u => u.email === d.email.trim().toLowerCase())) er.email = 'Bu e-posta ile kayıtlı hesap var';
    if (!telOk(d.phone)) er.phone = 'Geçerli cep telefonu girin';
    if (!(d.pass.length >= 8 && /\d/.test(d.pass) && /[^\d\s]/.test(d.pass))) er.pass = 'En az 8 karakter, harf ve rakam içermeli';
    if (d.pass2 !== d.pass) er.pass2 = 'Şifreler eşleşmiyor';
    $('#kvkkErr').textContent = d.kvkk ? '' : 'Devam etmek için onay gerekli'; $('#kvkkErr').style.display = d.kvkk ? 'none' : 'block';
    if (!showErrs(f, er) || !d.kvkk) { toast('Eksik veya hatalı alanları düzeltin.', 'err'); return; }
    const u = { email: d.email.trim().toLowerCase(), pass: d.pass, name: d.name.trim(), phone: d.phone, points: 0, pending: 0, fatura: { ad: d.ad, tc: d.tc, tel: d.tel, il: d.il, ilce: d.ilce, adres: d.adres } };
    u.fatProfiles = [{ id: 'f-main', type: 'bireysel', def: true, ...u.fatura }]; u.addresses = []; S.users.push(u); login('bireysel', u.email); toast('Üyeliğiniz oluşturuldu, giriş yapıldı.', 'ok'); afterLogin('hesabim');
  }
  if (f.id === 'tLogin') {
    const r = bayiAuth(d.code, d.pass);
    if (r.err) return showErrs(f, { pass: r.err });
    login('ticari', r.t.code); S.mode = 'bireysel'; save(); location.href = 'bayi.html';
  }
  if (f.id === 'tFat' || f.id === 'hFat') {
    const type = f.id === 'tFat' ? 'ticari' : 'bireysel', er = faturaErrors(type, d);
    if (!showErrs(f, er)) { toast('Zorunlu fatura alanlarını tamamlayın.', 'err'); return; }
    userObj().fatura = d; if (type === 'ticari') userObj().firm = d.unvan; save(); toast('Fatura bilgileri kaydedildi.', 'ok'); render(true);
  }
  if (f.id === 'nlForm') { const i = $('#nlMail'), k = $('#nlKvkk'), er = $('#nlErr');
    const msg = !mailOk(i.value) ? 'Geçerli bir e-posta adresi girin.' : !k.checked ? 'Devam etmek için ileti onayını işaretleyin.' : '';
    f.classList.toggle('is-err', !!msg); er.textContent = msg; if (msg) { (mailOk(i.value) ? k : i).focus(); return; }
    f.outerHTML = `<div class="nl-box nl-box--done" role="status"><span class="nl-box__ok"><i class="fa-solid fa-check"></i></span><b>Aboneliğiniz alındı</b><span>${esc(i.value)} adresine kampanyaları ilk siz alacaksınız. <small>(Prototip: e-posta gönderilmez.)</small></span></div>`; return; }
  if (f.matches('[data-psearch]')) { const q = (d.q ?? $('input[name="q"]', f).value).trim(); if (!q) { $('input', f).focus(); return; } V.list = { cat: null, q, subs: [], brands: [], w: [], pts: false, sale: false, imp: false, sort: 'rec', page: 1, per: V.list.per || 12 }; go('arama'); return; }
  if (f.id === 'trackForm') { V.trackQ = $('#trackIn').value.trim(); if (!V.trackQ) { $('#trackIn').focus(); toast('Sipariş veya takip numarası girin.', 'err'); return; } render(true); return; }
  if (f.id === 'sssForm') { V.tab.sq = $('#sq').value; render(true); return; }
  if (f.id === 'fp1') { if (!mailOk(d.email)) return showErrs(f, { email: 'Geçerli e-posta girin' }); if (!S.users.some(u => u.email === d.email.trim().toLowerCase())) return showErrs(f, { email: 'Bu e-posta ile kayıtlı hesap bulunamadı' }); V.fp = { step: 2, email: d.email.trim().toLowerCase() }; toast('Doğrulama kodu gönderildi (prototip: 246810).', 'ok'); render(true); return; }
  if (f.id === 'fp2') { if (d.code.trim() !== '246810') return showErrs(f, { code: 'Kod hatalı. Prototip kodu: 246810' }); V.fp.step = 3; render(true); return; }
  if (f.id === 'fp3') { const er = {}; if (!(d.pass.length >= 8 && /\d/.test(d.pass) && /[^\d\s]/.test(d.pass))) er.pass = 'En az 8 karakter, harf ve rakam içermeli'; if (d.pass2 !== d.pass) er.pass2 = 'Şifreler eşleşmiyor'; if (!showErrs(f, er)) return; S.users.find(u => u.email === V.fp.email).pass = d.pass; save(); V.fp = { step: 4 }; render(true); return; }
  if (f.id === 'fpT') { const er = {}; if (!/^AZM-\d{4}$/i.test(d.code.trim())) er.code = 'Bayi kodu AZM-0000 biçiminde olmalı'; if (!telOk(d.tel)) er.tel = 'Geçerli telefon girin'; if (!showErrs(f, er)) return; V.fp = { step: 1, tsent: true }; render(true); return; }
  if (f.id === 'pwForm') { const u = userObj(), er = {}; if (d.old !== u.pass) er.old = 'Mevcut şifre hatalı'; if (!(d.pass.length >= 8 && /\d/.test(d.pass) && /[^\d\s]/.test(d.pass))) er.pass = 'En az 8 karakter, harf ve rakam içermeli'; if (d.pass2 !== d.pass) er.pass2 = 'Şifreler eşleşmiyor'; if (!showErrs(f, er)) return; u.pass = d.pass; save(); f.reset(); toast('Şifreniz güncellendi.', 'ok'); return; }
  if (f.id === 'addrForm') { const er = {}; if (!d.title.trim()) er.title = 'Başlık girin'; if (d.alici.trim().split(/\s+/).length < 2) er.alici = 'Ad ve soyad girin'; if (!telOk(d.tel)) er.tel = 'Geçerli telefon girin'; if (!d.il) er.il = 'İl seçin'; if (!d.ilce) er.ilce = 'İlçe seçin'; if (d.adres.trim().length < 10) er.adres = 'Açık adresi yazın'; if (!showErrs(f, er)) return;
    const u = userObj(); u.addresses = u.addresses || []; let a = u.addresses.find(x => x.id === f.dataset.id); if (!a) { a = { id: 'a' + Date.now() }; u.addresses.push(a); } Object.assign(a, { title: d.title.trim(), alici: d.alici.trim(), tel: d.tel, il: d.il, ilce: d.ilce, adres: d.adres.trim() });
    if (d.def || u.addresses.length === 1) u.addresses.forEach(x => x.def = x === a); save(); closeModal(); toast('Adres kaydedildi.', 'ok'); render(true); return; }
  if (f.id === 'fpForm') { const type = f.dataset.type, er = faturaErrors(type, d); if (!showErrs(f, er)) { toast('Zorunlu fatura alanlarını tamamlayın.', 'err'); return; }
    const u = userObj(); u.fatProfiles = u.fatProfiles || []; let p = u.fatProfiles.find(x => x.id === f.dataset.id); if (!p) { p = { id: 'f' + Date.now(), type, def: !u.fatProfiles.length }; u.fatProfiles.push(p); } Object.assign(p, d); if (p.def && type === S.user.type) u.fatura = { ...d }; save(); closeModal(); toast('Fatura profili kaydedildi.', 'ok'); render(true); return; }
  if (f.id === 'retForm') { const o = S.orders.find(x => x.no === d.order) || S.orders.find(x => x.no === V.retNo), items = $$('[data-ri]', f).filter(c => c.checked).map(c => ({ name: o.items[+c.dataset.ri].name, q: +$(`[data-rq="${c.dataset.ri}"]`, f).value }));
    const er = {}; if (!d.tip) er.tip = 'Talep tipini seçin'; if (!d.neden) er.neden = 'Neden seçin'; if (!d.yontem) er.yontem = 'Gönderim şeklini seçin'; if (d.neden && d.neden !== 'Vazgeçtim (ambalajı açılmamış)' && d.not.trim().length < 10) er.not = 'Sorunu kısaca açıklayın (en az 10 karakter)';
    $('#retItemsErr').textContent = items.length ? '' : 'En az bir ürün seçin'; $('#retItemsErr').closest('.f').classList.toggle('err', !items.length);
    if (!showErrs(f, er) || !items.length) { toast('Eksik alanları tamamlayın.', 'err'); return; }
    const days = (today() - new Date(o.log.find(x => x.s === 4)?.t || o.date)) / 864e5; if (days > 14 && d.neden === 'Vazgeçtim (ambalajı açılmamış)') { toast('Cayma hakkı süresi (14 gün) dolmuş. Hasar/eksik/yanlış ürün nedenleriyle talep oluşturabilirsiniz.', 'err'); return; }
    S.returns = S.returns || []; const r = { id: 'IT-' + (1000 + S.returns.length + 8), key: myKey(), d: new Date().toISOString(), order: o.no, tip: d.tip, neden: d.neden, yontem: d.yontem, not: d.not.trim(), items, st: 1 };
    S.returns.unshift(r); save(); toast(`${r.id} numaralı talebiniz alındı${d.yontem.startsWith('Anlaşmalı') ? ' · iade kargo kodu: AZR' + String(Date.now()).slice(-6) : ''}.`, 'ok'); render(true); return; }
  if (f.id === 'listNew') { const n = d.name.trim(); if (n.length < 2) { toast('Liste adı girin.', 'err'); $('input', f).focus(); return; } S.lists = S.lists || []; const l = { id: 'l' + Date.now(), name: n, items: [] }; S.lists.push(l); V.tab.list = l.id; save(); toast(`“${n}” listesi oluşturuldu.`, 'ok'); render(true); return; }
  if (f.id === 'bForm') { const er = {}; if (d.firma.trim().length < 3) er.firma = 'Firma ünvanını girin'; if (d.yetkili.trim().split(/\s+/).length < 2) er.yetkili = 'Ad soyad girin'; if (!telOk(d.tel)) er.tel = 'Geçerli telefon girin'; if (!vknOk(d.vn) && !tcOk(d.vn)) er.vn = 'Geçerli vergi no (10 hane) veya TCKN girin'; if (!d.il) er.il = 'İl seçin'; if (!d.hacim) er.hacim = 'Seçin'; if (!d.tip) er.tip = 'Seçin'; if (!d.kvkk) er.kvkk = 'Onay gerekli';
    if (!showErrs(f, er)) return; $('#bRes').innerHTML = '<div class="alert alert--ok"><i class="fa-solid fa-circle-check"></i><span>Bayilik talebiniz alındı. Temsilcimiz 1 iş günü içinde sizi arayacak. (Prototip: talep gönderilmez.)</span></div>'; f.reset(); return; }
  if (f.id === 'kLogin') { if (d.code.trim().toUpperCase() === 'KRG-01' && d.pass === 'kargo2026') { S.kargoUser = 'KRG-01'; save(); render(); } else showErrs(f, { pass: 'Kullanıcı adı veya şifre hatalı' }); }
  if (f.id === 'cForm') {
    const er = {}; if (d.ad.trim().split(/\s+/).length < 2) er.ad = 'Ad soyad girin'; if (!telOk(d.tel)) er.tel = 'Geçerli telefon girin'; if (!mailOk(d.mail)) er.mail = 'Geçerli e-posta girin'; if (!d.konu) er.konu = 'Konu seçin'; if (d.msg.trim().length < 10) er.msg = 'Mesajınızı biraz daha açın'; if (!d.kvkk) er.kvkk = 'Onay gerekli';
    if (!showErrs(f, er)) return;
    $('#cRes').innerHTML = '<div class="alert alert--ok"><i class="fa-solid fa-circle-check"></i><span>Talebiniz alındı. Prototipte form bir sunucuya gönderilmez; canlıda siparis@azemtoptan.com adresine iletilecek.</span></div>'; f.reset();
  }
});
/* sürükle-bırak */
document.addEventListener('dragover', e => { const d = e.target.closest?.('#drop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('dragleave', e => { const d = e.target.closest?.('#drop'); if (d) d.classList.remove('over'); });
document.addEventListener('mouseover', e => { const m = e.target.closest('[data-mega]'); if (!m || +m.dataset.mega === V.megaCat) return; V.megaCat = +m.dataset.mega; const pnl = $('#catPanel'); const sc = pnl.querySelector('.mega__list').scrollTop; pnl.innerHTML = megaHtml(V.megaCat); });
document.addEventListener('focusin', e => { const m = e.target.closest?.('[data-mega]'); if (m && +m.dataset.mega !== V.megaCat) { V.megaCat = +m.dataset.mega; $('#catPanel').innerHTML = megaHtml(V.megaCat); $(`[data-mega="${V.megaCat}"]`)?.focus(); } });
document.addEventListener('drop', e => { const d = e.target.closest?.('#drop'); if (d) { e.preventDefault(); d.classList.remove('over'); handleFile(e.dataTransfer.files[0]); } });
/* duyuru döngüsü */
setInterval(() => { const m = $$('.announce__msg'); if (!m.length) return; V.ann = (V.ann + 1) % m.length; m.forEach((x, i) => x.classList.toggle('is-active', i === V.ann)); }, 4500);
addEventListener('hashchange', () => { V.view = resolveView(); render(); });
addEventListener('pagehide', saveV);
/* akordeon: aynı gruptaki (data-acc) detaylardan yalnız biri açık */
document.addEventListener('toggle', e => { const d = e.target; if (!d.matches?.('details[data-acc]') || !d.open) return; $$(`details[data-acc="${d.dataset.acc}"]`).forEach(x => { if (x !== d && x.open) x.open = false; }); }, true);
/* perde açılışı: footer sabit ve içeriğin altında; alt boşluk footer yüksekliği kadar (ekrandan uzunsa normal akış) */
function curtain() {
  const f = $('.site-footer'), on = innerWidth >= 768 && f.offsetHeight < innerHeight - 80;
  document.body.classList.toggle('curtain', on);
  document.body.style.marginBottom = on ? f.offsetHeight + 'px' : '';
}
addEventListener('resize', curtain); new ResizeObserver(curtain).observe($('.site-footer'));
addEventListener('scroll', () => { const bb = $('#buybar'), ba = $('[data-pdbuy]'); if (bb && ba) { const on = ba.getBoundingClientRect().bottom < 70; bb.classList.toggle('on', on); bb.setAttribute('aria-hidden', !on); document.body.classList.toggle('has-buybar', on); } $('#toTop').classList.toggle('is-visible', scrollY > 700); $('#hdr').classList.toggle('is-scrolled', scrollY > 120); }, { passive: true });
V.view = resolveView(); render(); linkify();
}
}
