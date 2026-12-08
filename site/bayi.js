/* Azem Bayi Platformu — ticari (esnaf / bayi) müşterilere ayrı, şifreli platform.
   Ortak veri ve kurallar app.js'ten (window.AZ) gelir: ürünler, sınırlar, birimler, siparişler, kayıtlı durum.
   Bölümler: 1 yardımcılar · 2 fiyat (özel fiyat, grup iskontosu, insert kampanyası, ÖSF, kazanç) · 3 insertler
             4 kabuk · 5 sayfalar · 6 sepet ve sipariş · 7 insert görseli (indir / paylaş) · 8 olaylar */
{
'use strict';
const A = window.AZ, { esc, tl, r2, num, fdate, fdt, norm, TR } = A;
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const S = () => A.S, save = () => A.save();
const LOGIN = document.body.dataset.page === 'bayi-giris';

/* ================= 1. YARDIMCILAR ================= */
const me = () => { const u = S().user; return u && u.type === 'ticari' ? S().ticari.find(t => t.code === u.key) : null; };
const myKey = () => 't:' + me().code;
/* özel satış koşulu (sigara, tekel, enerji içeceği vb.): panelde ürün formundan tanımlanır; grubu izinli değilse sepete eklenmez */
/* Bayi Platformu ayarları: panelde Site Ayarları › Bayi Platformu (yazılımda GET /ayarlar/bayi) */
const AYAR_VARS = { kdvGosterim: 'Hariç', osfGoster: true, kazancGoster: true, osfTarihGoster: true, osfYeniGun: 7, osfNot: 'Önerilen satış fiyatı tavsiye niteliğindedir; satış fiyatınızı siz belirlersiniz.',
  odeme: { kart: true, saglayici: 'PayTR', mod: 'Test', taksit: false, havale: true, cari: true } };
const AY = () => { const x = S().bayiAyar || {}; return { ...AYAR_VARS, ...x, odeme: { ...AYAR_VARS.odeme, ...(x.odeme || {}) } }; };
const DAH = () => AY().kdvGosterim === 'Dahil';
const ana = pr => DAH() ? pr.incl : pr.excl;
const anaLbl = () => DAH() ? 'KDV dahil' : 'KDV hariç';
const yanMetin = pr => DAH() ? `KDV hariç ${tl(pr.excl)}` : `KDV %${Math.round(pr.kdv * 100)} dahil ${tl(pr.incl)}`;
const ozl = p => (S().ozelSatis || {})[p.id];
const ozlOk = p => { const o = ozl(p); if (!o) return true; const g = o.gruplar || [], m = o.musteriler || []; if (!g.length && !m.length) return true; const t = me(); return !!t && (g.includes(t.group) || m.includes(t.code)); };
const ozlTag = p => ozl(p) ? `<span class="bt-tag is-ozl" title="${esc(ozl(p).not)}"><i class="fa-solid fa-shield-halved"></i>Özel satış koşulu</span>` : '';
const grp = () => S().groups.find(g => g.id === me().group) || S().groups[0];
const P = () => A.allProducts();
const prod = id => A.prod(id);
const today = () => A.today();
const iso = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
const daysAgo = s => Math.floor((today() - new Date(s + 'T12:00:00')) / 864e5);
const kur = v => { const [a, b] = r2(v).toLocaleString(TR, { minimumFractionDigits: 2, maximumFractionDigits: 2 }).split(','); return `${a}<small>,${b} ₺</small>`; };
const pct = v => '%' + (Math.round(v * 10) / 10).toLocaleString(TR);
function toast(msg, kind = '') { const t = document.createElement('div'); t.className = 'bt-toast' + (kind ? ' is-' + kind : ''); t.innerHTML = `<i class="fa-solid fa-${{ ok: 'circle-check', err: 'circle-exclamation', warn: 'triangle-exclamation' }[kind] || 'circle-info'}"></i><span></span>`; t.lastChild.textContent = msg; $('#bToasts').appendChild(t); setTimeout(() => t.remove(), 4200); }
function modal(html, wide) { $('#bModalC').className = 'bm__c' + (wide ? ' is-wide' : ''); $('#bModalC').innerHTML = `<button class="bm__x" data-b="closemodal" aria-label="Kapat"><i class="fa-solid fa-xmark"></i></button>` + html; $('#bModal').classList.add('on'); }
const closeModal = () => $('#bModal').classList.remove('on');
const pimg = (p, cls = '') => p.img ? `<img class="${cls}" src="img/p/${esc(p.img)}.webp" alt="${esc(p.name)}" loading="lazy" width="300" height="300">` : `<span class="${cls} bt-ph"><i class="fa-solid fa-${A.catById(p.cat).ico}"></i></span>`;
const logAct = a => { const t = me(); (t.log = t.log || []).unshift({ t: new Date().toISOString(), a }); };

/* ================= 2. FİYAT, ÖSF, KAZANÇ =================
   Ticari alış fiyatı sırası: müşteriye özel fiyat → grup iskontosu (kategoriye göre farklı olabilir) → listedeki insert kampanya fiyatı daha düşükse o.
   Liste fiyatı (bireysel sitedeki fiyat), müşteri fiyatı ve önerilen satış fiyatı (ÖSF) ayrı alanlardır, birbirine karışmaz. */
const units = p => ['koli', 'paket', 'adet'].map(k => A.unitOf(p, k)).filter(x => x && x.price != null);
const buyUnits = p => { const u = units(p).filter(x => x.k !== 'adet'); return u.length ? u : units(p); };
const defU = p => buyUnits(p).some(x => x.k === p.def) ? p.def : buyUnits(p)[0].k;
const iskOf = p => { const g = grp(); return g.cat && g.cat[p.cat] != null ? g.cat[p.cat] : g.isk; };
function insDeal(p) {
  let best = null; liveInserts().forEach(I => I.items.forEach(it => { if (it.id === p.id && (!best || it.price < best.price) && !(it.limit && soldOf(I, it.id) >= it.limit)) best = { ...it, ins: I }; }));
  return best;
}
function price(p, u = defU(p)) {
  const x = A.unitOf(p, u), dx = A.unitOf(p, p.def), k = A.kdvRate(p), list = x.price;
  const per = v => r2(v / (dx.n || 1) * (x.n || 1));
  const sp = me().special[p.id];
  let incl = sp != null ? per(sp) : r2(list * (1 - iskOf(p) / 100)), src = sp != null ? 'ozel' : 'grup', was = incl;
  const d = insDeal(p); if (d && per(d.price) < incl) { incl = per(d.price); src = 'kampanya'; }
  return { incl, excl: r2(incl / (1 + k)), kdv: k, list, src, was, isk: iskOf(p), deal: src === 'kampanya' ? d : null, n: x.n || 1, u };
}
/* ÖSF: perakende biriminde (tek adet ya da paket) KDV dahil raf fiyatı; seçili alış birimine çevrilir */
function osf(p, u = defU(p)) {
  const rn = p.osfU === 'paket' ? (p.cnt || 1) : 1, n = A.unitOf(p, u).n || 1, k = A.kdvRate(p);
  const unitTotal = r2(p.osf / rn * n), pr = price(p, u);
  const gross = r2(unitTotal / (1 + k) - pr.excl);
  return { per: p.osf, perLabel: p.osfU === 'paket' ? `paket (${p.cnt} adet)` : 'adet', unitTotal, gross, ratio: pr.excl ? gross / pr.excl * 100 : 0, date: p.osfT, fresh: daysAgo(p.osfT) <= AY().osfYeniGun };
}
const stk = p => { const s = A.stockOf(p); return s === 0 ? ['out', 'Temin edilecek', 'clock'] : s < 20 ? ['low', 'Az kaldı', 'triangle-exclamation'] : ['ok', 'Stokta', 'circle-check']; };
const stkTag = p => { const [c, t, i] = stk(p); return `<span class="bt-stk is-${c}"><i class="fa-solid fa-${i}"></i>${t}</span>`; };
const srcTag = pr => pr.src === 'ozel' ? '<span class="bt-tag is-ozel">Size özel fiyat</span>' : pr.src === 'kampanya' ? '<span class="bt-tag is-kamp">Insert fiyatı</span>' : `<span class="bt-tag">${esc(grp().name)} · %${pr.isk}</span>`;

/* ================= 3. INSERTLER (panel: Insert Yönetimi) =================
   WhatsApp'tan gönderilen günlük / haftalık insertler burada da yayınlanır. Tarih aralığı dışında ve hedef grup dışında görünmez;
   ürün bağlantısı ve kampanya fiyatı taşır; kampanya fiyatı alış fiyatından düşükse sepete o fiyatla girer. Tarihler bugüne göre kurulur. */
function weekBounds() { const d = new Date(today()), w = (d.getDay() + 6) % 7; const a = new Date(d); a.setDate(d.getDate() - w); const b = new Date(a); b.setDate(a.getDate() + 6); return [iso(a), iso(b)]; }
const ix = q => { const p = P().find(x => x.raw.includes(q) || x.id === q); return p ? p.id : null; };
function seedInserts() {
  const t = iso(today()), [ws, we] = weekBounds(), it = (q, off, limit) => { const id = ix(q), p = id && prod(id); return p ? { id, price: r2(p.price * (1 - off / 100)), limit: limit || 0 } : null; };
  const mk = (id, tur, bolum, title, sub, color, groups, items, s = t, e = t) => ({ id, tur, bolum, title, sub, color, groups, items: items.filter(Boolean), start: s + 'T06:00', end: e + 'T23:59', autoOff: true });
  const day = t.replace(/-/g, '').slice(4);
  return [
    mk('ins-gunluk-' + day, 'gunluk', 'Bugünün fırsatları', 'Bugünün fırsatları', 'Sadece bugün, stoklarla sınırlı', '#d6304a', [], [it('BALKÜPÜ TOZ', 14), it('BALKÜPÜ KÜP', 12), it('FRUTTI EXTRA LİMON', 15), it('KARTON BARDAK 7', 10), it('DOMESTOS ÇAMAŞIR', 12), it('ETİ BURÇAK BİSKÜVİ SADE', 13)]),
    mk('ins-yeni-' + day, 'gunluk', 'Yeni gelen ürünler', 'Rafa yeni girenler', 'Bu hafta depoya giren ürünler', '#3662a2', [], P().filter(p => p.yeni).slice(0, 8).map(p => ({ id: p.id, price: r2(p.price * 0.92), limit: 0 }))),
    mk('ins-avantaj-' + day, 'gunluk', 'Günlük fiyat avantajları', 'Büfe ve kafe avantajı', 'Kahve, çay ve kullan-at ürünlerde', '#7a4bd1', ['g-bufe', 'g-altin'], [it('JACOBS', 12), it('LİPTON BARDAK YEŞİL', 11), it('KARTON BARDAK 12', 12), it('LİPTON BARDAK ADA', 10)]),
    mk('ins-stok-' + day, 'gunluk', 'Stokla sınırlı kampanyalar', 'Stokla sınırlı', 'Her üründe sınırlı koli', '#a35f00', [], [it('BLACK BURN', 16, 40), it('ULUDAĞ FRUTTI EXTRA ORMAN', 18, 25), it('FLOREX ÇÖP POŞETİ JUMBO ORTA', 15, 30)]),
    mk('ins-hafta-urun', 'haftalik', 'Haftanın ürünleri', 'Haftanın ürünleri', 'Pazartesi–pazar geçerli', '#1a114d', [], [it('BALKÜPÜ TOZ', 9), it('KARTON BARDAK 7', 8), it('BLACK BURN', 9), it('FLOREX ÇÖP POŞETİ PRO', 10), it('LİPTON BARDAK IHLAMUR', 8), it('ETİ BURÇAK BİSKÜVİ SADE', 9)], ws, we),
    mk('ins-hafta-gida', 'haftalik', 'Gıda ve temel tüketim', 'Gıda ve temel tüketim', 'Şeker, makarna, pratik yemek', '#1d7a4f', [], P().filter(p => p.cat === 4).slice(0, 8).map((p, i) => ({ id: p.id, price: r2(p.price * (0.9 - (i % 3) * 0.01)), limit: 0 })), ws, we),
    mk('ins-hafta-temizlik', 'haftalik', 'Temizlik ürünleri', 'Temizlik haftası', 'Deterjan, çamaşır, genel temizlik', '#0e7490', [], P().filter(p => p.cat === 6 && p.sub !== 'Çöp Poşeti').slice(0, 7).map(p => ({ id: p.id, price: r2(p.price * 0.9), limit: 0 })), ws, we),
    mk('ins-hafta-icecek', 'haftalik', 'İçecekler', 'İçecek rafı', 'Çay, kahve, gazlı ve gazsız', '#2563eb', [], P().filter(p => p.cat === 2).slice(0, 8).map(p => ({ id: p.id, price: r2(p.price * 0.91), limit: 0 })), ws, we),
    mk('ins-hafta-ambalaj', 'haftalik', 'Karton bardak ve ambalaj', 'Bardak ve ambalaj', 'Karton bardak, poşet, kullan-at', '#9a3412', [], P().filter(p => ['Kullan At Ürünler', 'Poşet', 'Çöp Poşeti'].includes(p.sub)).slice(0, 8).map(p => ({ id: p.id, price: r2(p.price * 0.9), limit: 0 })), ws, we),
    mk('ins-hafta-seker', 'haftalik', 'Sakız, şekerleme ve çakmak', 'Kasa önü ürünleri', 'Şekerleme, çikolata, bar', '#be185d', [], P().filter(p => ['Şekerleme', 'Çikolata', 'Bar, Kaplamalılar'].includes(p.sub)).slice(0, 8).map(p => ({ id: p.id, price: r2(p.price * 0.91), limit: 0 })), ws, we)
  ];
}
const INSERTS = seedInserts();
/* müşteriye özel kampanya örneği (panel › Insert Yönetimi › Belirli müşteriler) */
(() => { const [ws, we] = weekBounds(), it = (q, off) => { const id = ix(q), p = id && prod(id); return p ? { id, price: r2(p.price * (1 - off / 100)), limit: 0 } : null; };
  INSERTS.push({ id: 'ins-ozel-1042', tur: 'haftalik', bolum: 'Haftanın ürünleri', title: 'Yıldız Gıda\'ya özel', sub: 'Yalnız sizin hesabınıza bu hafta', color: '#0e7490', groups: [], customers: ['AZM-1042'], items: [it('JACOBS', 14), it('ETİ BURÇAK', 15), it('DOMESTOS', 14)].filter(Boolean), start: ws + 'T06:00', end: we + 'T23:59', autoOff: true }); })();
if (!S().ozelSatis) { S().ozelSatis = { 'black-burn-enerji-icecegi-1-lt': { not: 'Enerji içeceği: 18 yaşından küçüklere satılmaz, okul çevresinde satış yapılmaz. Yalnız Altın bayi grubuna açık.', gruplar: ['g-altin'] } }; save(); }
const nowLocal = () => { const d = today(), h = new Date(); d.setHours(h.getHours(), h.getMinutes()); return d; };
const insState = I => { const n = nowLocal(); return n < new Date(I.start) ? 'soon' : n > new Date(I.end) ? 'ended' : 'live'; };
/* insert hedefi: grup ve/veya belirli müşteri (bayi kodu); ikisi de boşsa bütün bayiler */
const forMe = I => { const g = I.groups || [], c = I.customers || []; if (!g.length && !c.length) return true; const t = me(); return !!t && (g.includes(t.group) || c.includes(t.code)); };
const ozelIns = I => (I.groups || []).length || (I.customers || []).length;
const liveInserts = () => INSERTS.filter(I => forMe(I) && insState(I) === 'live');
const soldOf = (I, id) => S().orders.filter(o => o.insert && o.insert.includes(I.id)).reduce((a, o) => a + o.items.filter(x => x.id === id).reduce((b, x) => b + x.q, 0), 0);
const GUNLUK_B = ['Bugünün fırsatları', 'Yeni gelen ürünler', 'Günlük fiyat avantajları', 'Stokla sınırlı kampanyalar'];
const HAFTA_B = ['Haftanın ürünleri', 'Gıda ve temel tüketim', 'Temizlik ürünleri', 'İçecekler', 'Karton bardak ve ambalaj', 'Sakız, şekerleme ve çakmak'];

/* ================= 4. KABUK ================= */
const NAV = [['ana', 'house', 'Ana sayfa'], ['insertler', 'newspaper', 'Insertler'], ['magaza', 'store', 'Dijital mağaza'], ['hizli', 'bolt', 'Hızlı sipariş'], ['sepet', 'cart-shopping', 'Sepetim'], ['siparisler', 'box', 'Siparişlerim'],
  ['favoriler', 'heart', 'Favoriler ve son aldıklarım'], ['kazanc', 'chart-line', 'Kazanç ekranım'], ['faturalar', 'file-invoice', 'Faturalar ve belgeler'], ['cari', 'wallet', 'Cari hesap'], ['bildirimler', 'bell', 'Bildirimler'], ['hesap', 'user-gear', 'Hesap ve güvenlik']];
const unread = () => S().notif.filter(n => n.key === myKey() && !n.read).length;
const cartN = () => S().bcart.reduce((a, l) => a + l.q, 0);
let R = { v: 'ana', a: '' }, UI = { insTab: 'gunluk', raf: null, rafSub: '', q: '', sort: 'rec', favTab: 'fav', kz: 'ay', hTab: 'profil', hz: [], hzx: null, sipF: 'tum', page: 1, unit: {}, qty: {}, co: { deliv: 'arac', pay: 'cari', note: '', agree: false } };
function shell() {
  const t = me(), cn = cartN(), un = unread();
  const nav = NAV.map(([v, i, l]) => `<a href="#${v}" class="bs-nav__a${R.v === v || (v === 'magaza' && R.v === 'urun') || (v === 'insertler' && R.v === 'insert') || (v === 'siparisler' && R.v === 'siparis') ? ' on' : ''}"><i class="fa-solid fa-${i}"></i><span>${l}</span>${v === 'sepet' && cn ? `<b>${cn}</b>` : v === 'bildirimler' && un ? `<b>${un}</b>` : ''}</a>`).join('');
  $('#bSide').innerHTML = `<a class="bs-logo" href="#ana"><img src="img/azem-logo.svg" alt="Azem Toptan" width="104" height="40"><span>Bayi Platformu</span></a><nav class="bs-nav" aria-label="Bayi menüsü">${nav}</nav>
    <div class="bs-me"><span class="bs-me__av">${esc(t.firm.slice(0, 1))}</span><span><b>${esc(t.firm)}</b><small>${esc(t.code)} · ${esc(grp().name)}</small></span><button data-b="logout" aria-label="Çıkış yap" title="Çıkış yap"><i class="fa-solid fa-right-from-bracket"></i></button></div>`;
  $('#bTop').innerHTML = `<button class="bt-burger" data-b="menu" aria-label="Menü"><i class="fa-solid fa-bars"></i></button><a class="bt-mlogo" href="#ana"><img src="img/azem-logo.svg" alt="Azem Toptan" width="84" height="32"></a>
    <div class="bt-search" role="search"><i class="fa-solid fa-magnifying-glass"></i><input id="bQ" type="search" placeholder="Ürün adı, marka, barkod veya stok kodu" autocomplete="off" aria-label="Ürün ara"><div class="bt-qres" id="bQres"></div></div>
    <a class="bt-ib bt-hide-s" href="#hizli" title="Barkod veya kodla hızlı sipariş"><i class="fa-solid fa-barcode"></i><span>Hızlı sipariş</span></a>
    <a class="bt-ib" href="#bildirimler" aria-label="Bildirimler"><i class="fa-solid fa-bell"></i>${un ? `<b>${un}</b>` : ''}</a>
    <a class="bt-ib bt-cart" href="#sepet" aria-label="Sepetim"><i class="fa-solid fa-cart-shopping"></i><span class="bt-hide-s">${tl(cartCalc().sub)}</span>${cn ? `<b>${cn}</b>` : ''}</a>`;
  $('#bTab').innerHTML = [['ana', 'house', 'Ana sayfa'], ['insertler', 'newspaper', 'Insertler'], ['magaza', 'store', 'Mağaza'], ['sepet', 'cart-shopping', 'Sepet'], ['hesapmenu', 'grip', 'Menü']].map(([v, i, l]) => v === 'hesapmenu'
    ? `<button data-b="menu" class="${['hesap', 'cari', 'faturalar', 'kazanc', 'bildirimler', 'favoriler', 'siparisler', 'hizli'].includes(R.v) ? 'on' : ''}"><i class="fa-solid fa-${i}"></i>${l}</button>`
    : `<a href="#${v}" class="${R.v === v || (v === 'magaza' && R.v === 'urun') || (v === 'insertler' && R.v === 'insert') ? 'on' : ''}"><i class="fa-solid fa-${i}"></i>${l}${v === 'sepet' && cn ? `<b>${cn}</b>` : ''}</a>`).join('');
}
const head = (title, sub, acts = '') => `<div class="bp-head"><div><h1>${title}</h1>${sub ? `<p>${sub}</p>` : ''}</div>${acts ? `<div class="bp-head__a">${acts}</div>` : ''}</div>`;

/* ================= 5. SAYFALAR ================= */
const V = {};
/* ürün kartı (raf etiketi): görsel, marka, ad, barkod / stok kodu, birim ve koli içeriği, alış fiyatı (KDV hariç + dahil), ÖSF, brüt kazanç, stok */
function card(p, opt = {}) {
  const u = UI.unit[p.id] || defU(p), pr = price(p, u), o = osf(p, u), q = UI.qty[p.id + u] || A.lim(p, 'ticari', u).minQ, ux = A.unitOf(p, u), out = !A.stockOf(p);
  return `<article class="bc${out ? ' is-out' : ''}">
    <a class="bc__img" href="#urun/${esc(p.id)}">${pimg(p)}${pr.src === 'kampanya' ? `<span class="bc__flag" style="background:${esc(pr.deal.ins.color)}">${esc(pr.deal.ins.bolum)}</span>` : p.yeni && daysAgo(p.yeni) <= 14 ? '<span class="bc__flag is-new">Yeni geldi</span>' : ''}</a>
    <button class="bc__fav${isFav(p.id) ? ' on' : ''}" data-b="fav" data-id="${esc(p.id)}" aria-label="Favorilere ekle"><i class="fa-${isFav(p.id) ? 'solid' : 'regular'} fa-heart"></i></button>
    <div class="bc__b">
      <span class="bc__brand">${esc(p.brand)}</span>
      <a class="bc__name" href="#urun/${esc(p.id)}">${esc(p.name)}</a>
      <span class="bc__codes"><span title="Barkod"><i class="fa-solid fa-barcode"></i>${esc(p.code)}</span><span title="Stok kodu">${esc(p.sku)}</span></span>
      <div class="bc__units" role="radiogroup" aria-label="Birim">${buyUnits(p).map(x => `<button class="${x.k === u ? 'on' : ''}" data-b="unit" data-id="${esc(p.id)}" data-v="${x.k}" role="radio" aria-checked="${x.k === u}">${x.label}${x.n > 1 ? ` <small>${x.n}</small>` : ''}</button>`).join('')}</div>
      <div class="bc__price"><span class="bc__buy">${kur(ana(pr))}</span><span class="bc__vat">${anaLbl()} · ${ux.label.toLocaleLowerCase(TR)}${ux.n > 1 ? ` (${ux.n} adet)` : ''}<br>${yanMetin(pr)}${pr.src === 'kampanya' ? ` <s>${tl(pr.was)}</s>` : ''}</span></div>
      ${AY().osfGoster ? `<div class="bc__osf"><span><small>Önerilen satış</small><b>${tl(o.per)}</b><small>/${o.perLabel}</small></span>${AY().kazancGoster ? `<span class="bc__kz${o.gross > 0 ? '' : ' is-neg'}"><small>Tahmini brüt kazanç</small><b>${tl(o.gross)}</b><small>${pct(o.ratio)} · ${ux.label.toLocaleLowerCase(TR)} başına</small></span>` : ''}</div>` : ''}
      <div class="bc__foot">${stkTag(p)}${ozlTag(p)}${opt.noBuy ? '' : !ozlOk(p) ? '<span class="bt-muted bc__kapali">Hesabınıza satışa kapalı</span>' : out ? `<button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="notify" data-id="${esc(p.id)}"><i class="fa-regular fa-bell"></i>Gelince haber ver</button>` : `<div class="bt-step"><button data-b="qd" data-id="${esc(p.id)}" aria-label="Azalt">−</button><input data-b-q="${esc(p.id)}" value="${q}" inputmode="numeric" aria-label="Miktar"><button data-b="qi" data-id="${esc(p.id)}" aria-label="Artır">+</button></div><button class="bt-btn bt-btn--sm" data-b="add" data-id="${esc(p.id)}"><i class="fa-solid fa-cart-plus"></i>Ekle</button>`}</div>
    </div></article>`;
}
const isFav = id => (me().fav || []).includes(id);
const rail = (title, ico, items, more = '', note = '') => items.length ? `<section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-${ico}"></i>${title}</h2>${note ? `<span class="bp-note">${note}</span>` : ''}${more ? `<a class="bt-lnk" href="${more}">Tümü <i class="fa-solid fa-angle-right"></i></a>` : ''}</div><div class="bc-rail">${items.map(p => card(p)).join('')}</div></section>` : '';
const myOrders = () => S().orders.filter(o => o.userKey === myKey());
const lastBought = () => { const m = {}; myOrders().filter(o => o.status !== 5 || true).forEach(o => o.items.forEach(x => { const e = m[x.id]; if (!e || e.d < o.date) m[x.id] = { id: x.id, d: o.date, q: x.q, u: x.u, no: o.no, n: (e ? e.n : 0) + 1 }; else e.n++; })); return Object.values(m).sort((a, b) => b.d.localeCompare(a.d)); };
/* akıllı öneri: müşterinin sık aldığı alt kategorilerdeki insert, yeni ve ÖSF'si güncellenen ürünler */
function forYou() {
  const w = {}; myOrders().forEach(o => o.items.forEach(x => { const p = prod(x.id); if (p) w[p.sub] = (w[p.sub] || 0) + 1; }));
  const bought = new Set(lastBought().slice(0, 6).map(x => x.id));
  return P().filter(p => w[p.sub] && A.stockOf(p)).map(p => ({ p, s: w[p.sub] * 2 + (insDeal(p) ? 3 : 0) + (p.yeni ? 2 : 0) + (osf(p).fresh ? 1 : 0) - (bought.has(p.id) ? 4 : 0) })).sort((a, b) => b.s - a.s).slice(0, 8).map(x => x.p);
}
function monthStats() {
  const os = myOrders(), d = today(), ym = iso(d).slice(0, 7), mo = os.filter(o => o.date.slice(0, 7) === ym && o.status !== 5);
  return { last: os[0], month: r2(mo.reduce((a, o) => a + o.total, 0)), monthN: mo.length, active: liveInserts().length, yeni: P().filter(p => p.yeni && daysAgo(p.yeni) <= 14).length, open: os.filter(o => o.status < 4).length };
}
V.ana = () => {
  const t = me(), st = monthStats(), li = liveInserts(), deals = [...new Map(li.filter(I => I.tur === 'gunluk').flatMap(I => I.items).map(x => [x.id, prod(x.id)])).values()].filter(Boolean).slice(0, 8);
  const pop = (() => { const c = {}; S().orders.filter(o => o.type === 'ticari').forEach(o => o.items.forEach(x => c[x.id] = (c[x.id] || 0) + x.q)); return Object.entries(c).sort((a, b) => b[1] - a[1]).map(([id]) => prod(id)).filter(Boolean).slice(0, 8); })();
  const fresh = P().filter(p => osf(p).fresh).slice(0, 8), last = myOrders().slice(0, 3), cari = t.limit - t.bakiye;
  /* popüler: yazılımda bütün bayilerin ürün görüntülenme sayısından gelir (GET /bayi/ana › populer); prototipte fırsat + yeni ürün ağırlıklı örnek sıralama */
  const popular = (() => { const base = P().filter(p => A.stockOf(p)).map(p => [p, (insDeal(p) ? 3 : 0) + (p.yeni ? 2 : 0) + ((p.pts || 0) % 7)]); return base.sort((a, b) => b[1] - a[1]).map(x => x[0]).filter(p => !pop.includes(p)).slice(0, 8); })();
  const ozelK = li.filter(ozelIns), ozelF = P().filter(p => price(p).src === 'ozel').slice(0, 8);
  const hr = new Date().getHours(), hi = hr < 12 ? 'Günaydın' : hr < 18 ? 'İyi günler' : 'İyi akşamlar';
  return `<section class="bh-hero"><div><span class="bh-hero__k">${hi}</span><h1>Hoş geldiniz, ${esc(t.firm)}</h1><p>${esc(grp().name)} · bugün ${li.filter(I => I.tur === 'gunluk').length} günlük, bu hafta ${li.filter(I => I.tur === 'haftalik').length} haftalık insert yayında.</p></div>
      <div class="bh-hero__a"><a class="bt-btn bt-btn--light" href="#hizli"><i class="fa-solid fa-barcode"></i>Hızlı sipariş</a><a class="bt-btn bt-btn--line" href="#siparisler"><i class="fa-solid fa-rotate-right"></i>Tekrar sipariş ver</a></div></section>
    <div class="bh-kpi">
      <a href="#siparisler"><i class="fa-solid fa-receipt"></i><span><small>Son sipariş</small><b>${st.last ? tl(st.last.total) : '—'}</b><em>${st.last ? fdate(st.last.date) : 'henüz yok'}</em></span></a>
      <a href="#kazanc"><i class="fa-solid fa-calendar"></i><span><small>Bu ay toplam alışveriş</small><b>${tl(st.month)}</b><em>${st.monthN} sipariş</em></span></a>
      <a href="#insertler"><i class="fa-solid fa-newspaper"></i><span><small>Aktif kampanya / insert</small><b>${st.active}</b><em>size gösterilen</em></span></a>
      <a href="#magaza/yeni"><i class="fa-solid fa-box-open"></i><span><small>Yeni ürün</small><b>${st.yeni}</b><em>son 14 gün</em></span></a>
      <a href="#cari"><i class="fa-solid fa-wallet"></i><span><small>Kullanılabilir cari limit</small><b>${tl(cari)}</b><em>vade ${t.vade} gün</em></span></a>
    </div>
    <section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-newspaper"></i>Günlük insertler</h2><a class="bt-lnk" href="#insertler">Tüm insertler <i class="fa-solid fa-angle-right"></i></a></div>
      <div class="bi-rail">${li.filter(I => I.tur === 'gunluk').map(insCard).join('') || '<p class="bt-muted">Bugün için insert yok.</p>'}</div></section>
    ${rail('Günün fırsatları', 'bolt', deals, '#insertler', 'Insert fiyatı alış fiyatınızdan düşükse sepete o fiyatla girer')}
    ${last.length ? `<section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-clock-rotate-left"></i>Son siparişlerim</h2><a class="bt-lnk" href="#siparisler">Tümü <i class="fa-solid fa-angle-right"></i></a></div><div class="bo-list">${last.map(orderRow).join('')}</div></section>` : ''}
    ${last.length ? `<section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-rotate-right"></i>Tekrar sipariş ver</h2><a class="bt-lnk" href="#favoriler/son">Son aldıklarım <i class="fa-solid fa-angle-right"></i></a></div>
      <div class="bt-card bp-tekrar"><div class="bp-tekrar__son"><span><small>Son siparişiniz</small><b>${esc(last[0].no)}</b><em>${fdate(last[0].date)} · ${last[0].items.length} ürün · ${tl(last[0].total)}</em></span><button class="bt-btn" data-b="reorder" data-v="${esc(last[0].no)}"><i class="fa-solid fa-rotate-right"></i>Aynısını sepete ekle</button></div>
      <ul class="bp-tekrar__l">${lastBought().filter(x => prod(x.id) && A.stockOf(prod(x.id)) && ozlOk(prod(x.id))).slice(0, 4).map(x => { const pr0 = prod(x.id), u = x.u || defU(pr0); return `<li><a class="bt-lnk" href="#urun/${esc(pr0.id)}">${esc(pr0.name)}</a><small>${x.n} kez · son ${x.q} ${A.uWord(u)}</small><button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="addq" data-id="${esc(pr0.id)}" data-v="${x.q}" data-u="${u}"><i class="fa-solid fa-cart-plus"></i>${x.q} ${A.uWord(u)}</button></li>`; }).join('')}</ul></div></section>` : ''}
    ${rail('Sizin için seçtiklerimiz', 'wand-magic-sparkles', forYou(), '', 'Sık aldığınız ürün gruplarındaki yeni fırsatlar')}
    ${rail('Yeni gelen ürünler', 'box-open', P().filter(p => p.yeni).sort((a, b) => b.yeni.localeCompare(a.yeni)).slice(0, 8), '#magaza/yeni')}
    <section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-calendar-week"></i>Haftalık insertler</h2><a class="bt-lnk" href="#insertler/haftalik">Tümü <i class="fa-solid fa-angle-right"></i></a></div><div class="bi-rail">${li.filter(I => I.tur === 'haftalik').map(insCard).join('')}</div></section>
    ${ozelK.length || ozelF.length ? `<section class="bp-sec bp-ozel"><div class="bp-sec__h"><h2><i class="fa-solid fa-gem"></i>Size özel kampanyalar</h2><span class="bp-note">Yalnız sizin hesabınıza ya da grubunuza tanımlı</span></div>${ozelK.length ? `<div class="bi-rail">${ozelK.map(insCard).join('')}</div>` : ''}${ozelF.length ? `<div class="bc-rail">${ozelF.map(p => card(p)).join('')}</div>` : ''}</section>` : ''}
    ${rail('En çok satılanlar', 'fire', pop, '#magaza')}
    ${rail('Popüler ürünler', 'arrow-trend-up', popular, '#magaza', 'Bayilerin bu hafta en çok incelediği ürünler')}
    ${AY().osfGoster ? rail('Önerilen satış fiyatı güncellenenler', 'tags', fresh, '', `Son ${AY().osfYeniGun} günde güncellendi`) : ''}
    ${rail('Favori ürünlerim', 'heart', (t.fav || []).map(prod).filter(Boolean).slice(0, 8), '#favoriler')}
    <section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-store"></i>Dijital raflar</h2><a class="bt-lnk" href="#magaza">Mağazaya git <i class="fa-solid fa-angle-right"></i></a></div>
      <div class="br-grid">${A.RAFLAR.map(r => `<a href="#magaza/${r.id}"><i class="fa-solid fa-${r.ico}"></i><b>${esc(r.name)}</b><small>${rafProducts(r).length} ürün</small></a>`).join('')}</div></section>`;
};
const insCard = I => { const ps = I.items.map(x => prod(x.id)).filter(Boolean); return `<a class="bi-card" href="#insert/${esc(I.id)}" style="--ic:${esc(I.color)}"><span class="bi-card__top"><span>${esc(I.bolum)}</span><small>${I.tur === 'gunluk' ? 'Bugün ' + new Date(I.end).toLocaleTimeString(TR, { hour: '2-digit', minute: '2-digit' }) + "'e kadar" : fdate(I.start) + ' – ' + fdate(I.end)}</small></span><b>${esc(I.title)}</b><span class="bi-card__imgs">${ps.slice(0, 4).map(p => pimg(p)).join('')}</span><span class="bi-card__f">${ps.length} ürün · Aç <i class="fa-solid fa-arrow-right"></i></span></a>`; };
const rafProducts = r => r.id === 'yeni' ? P().filter(p => p.yeni) : P().filter(p => ((r.cats || []).includes(p.cat) && !(r.notSubs || []).includes(p.sub)) || (r.subs || []).includes(p.sub));

V.insertler = () => {
  const tab = R.a === 'haftalik' ? 'haftalik' : 'gunluk', mine = INSERTS.filter(I => forMe(I) && I.tur === tab && insState(I) === 'live');
  const B = tab === 'gunluk' ? GUNLUK_B : HAFTA_B;
  return head('Insertler', 'WhatsApp’tan gönderilen günlük ve haftalık insertler burada da yayında. Ürüne dokunun, doğrudan sipariş ekranına gidin.') +
    `<div class="bt-seg"><a href="#insertler" class="${tab === 'gunluk' ? 'on' : ''}"><i class="fa-solid fa-sun"></i>Günlük insertler</a><a href="#insertler/haftalik" class="${tab === 'haftalik' ? 'on' : ''}"><i class="fa-solid fa-calendar-week"></i>Haftalık insertler</a></div>
    ${B.map(b => { const ls = mine.filter(I => I.bolum === b); return `<section class="bp-sec"><div class="bp-sec__h"><h2>${esc(b)}</h2><span class="bp-note">${ls.length ? ls.length + ' insert' : 'Bu dönem yayında değil'}</span></div>${ls.length ? `<div class="bi-rail">${ls.map(insCard).join('')}</div>` : ''}</section>`; }).join('')}`;
};
/* insert görüntüleyici: afiş görünümü; her ürün tıklanınca ürünün sipariş ekranı */
function insFlyer(I) {
  const ps = I.items.map(x => ({ x, p: prod(x.id) })).filter(o => o.p);
  return `<div class="bf" style="--ic:${esc(I.color)}" id="bFlyer"><div class="bf__h"><img src="img/azem-logo.svg" alt="Azem Toptan" width="90" height="34"><div><small>${esc(I.bolum)}</small><b>${esc(I.title)}</b><span>${esc(I.sub)}</span></div><em>${I.tur === 'gunluk' ? fdate(I.start) : fdate(I.start) + '<br>' + fdate(I.end)}</em></div>
    <div class="bf__g">${ps.map(({ x, p }) => { const u = p.def, pr = price(p, u), ux = A.unitOf(p, u), ip = r2(x.price / (1 + A.kdvRate(p))), eff0 = Math.min(ip, pr.excl), eff = DAH() ? r2(eff0 * (1 + pr.kdv)) : eff0; return `<a class="bf__i" href="#urun/${esc(p.id)}" data-b="insclick" data-id="${esc(I.id)}">${pimg(p)}<span class="bf__n">${esc(p.name)}</span><span class="bf__u">${ux.label}${ux.n > 1 ? ' · ' + ux.n + ' adet' : ''}</span><span class="bf__p">${kur(eff)}<small>${anaLbl()}</small></span>${eff0 < ip ? '<span class="bf__l is-ozel">Size özel fiyatınız daha düşük</span>' : ''}${!A.stockOf(p) ? '<span class="bf__l">Temin edilecek</span>' : x.limit ? `<span class="bf__l">${x.limit} ${ux.label.toLocaleLowerCase(TR)} ile sınırlı</span>` : ''}</a>`; }).join('')}</div>
    <div class="bf__f">Fiyatlar ${grp().name} için insert fiyatıdır · stoklarla sınırlıdır · Azem Toptan 0212 706 2936</div></div>`;
}
V.insert = () => {
  const I = INSERTS.find(x => x.id === R.a);
  if (!I || !forMe(I)) return head('Insert bulunamadı', 'Yayın süresi bitmiş ya da size gösterilmiyor.') + '<a class="bt-btn" href="#insertler">Insertlere dön</a>';
  const st = insState(I); S().insView[I.id] = (S().insView[I.id] || 0) + 1; save();
  return head(esc(I.title), `${esc(I.bolum)} · ${fdt(I.start)} – ${fdt(I.end)}${st !== 'live' ? ' · <b>yayında değil</b>' : ''}`, `<button class="bt-btn bt-btn--ghost" data-b="insdl" data-id="${esc(I.id)}"><i class="fa-solid fa-download"></i>Görseli indir</button><button class="bt-btn bt-btn--wa" data-b="insshare" data-id="${esc(I.id)}"><i class="fa-brands fa-whatsapp"></i>WhatsApp'ta paylaş</button>`) +
    `<div class="bi-view">${I.img ? `<img class="bi-view__img" src="${esc(I.img)}" alt="${esc(I.title)}">` : ''}${insFlyer(I)}</div>
    <section class="bp-sec"><div class="bp-sec__h"><h2><i class="fa-solid fa-cart-plus"></i>Bu insertteki ürünlerden sipariş verin</h2></div><div class="bc-grid">${I.items.map(x => prod(x.id)).filter(Boolean).map(p => card(p)).join('')}</div></section>`;
};
V.magaza = () => {
  const r = A.RAFLAR.find(x => x.id === R.a) || (R.a === 'yeni' ? { id: 'yeni', name: 'Yeni gelen ürünler', ico: 'box-open' } : null);
  let ls = r ? rafProducts(r) : P();
  const subs = [...new Set(ls.map(p => p.sub))];
  if (UI.rafSub && !subs.includes(UI.rafSub)) UI.rafSub = '';
  if (UI.rafSub) ls = ls.filter(p => p.sub === UI.rafSub);
  if (UI.q) { const q = norm(UI.q); ls = ls.filter(p => norm(p.name + ' ' + p.brand + ' ' + p.code + ' ' + p.sku).includes(q)); }
  if (UI.stock) ls = ls.filter(p => A.stockOf(p));
  const srt = { rec: () => 0, kz: (a, b) => osf(b).ratio - osf(a).ratio, ucuz: (a, b) => price(a).excl - price(b).excl, yeni: (a, b) => (b.yeni || '').localeCompare(a.yeni || '') }[UI.sort] || (() => 0);
  ls = [...ls].sort(srt);
  const per = 24, pages = Math.max(1, Math.ceil(ls.length / per)); UI.page = Math.min(UI.page, pages);
  return head(r ? esc(r.name) : 'Dijital mağaza', 'Mağazadaki raf düzeniyle: hangi raftan alıyorsanız burada da aynı rafta.') +
    `<div class="br-tabs" role="tablist"><a href="#magaza" class="${!r ? 'on' : ''}"><i class="fa-solid fa-border-all"></i>Tüm raflar</a>${A.RAFLAR.map(x => `<a href="#magaza/${x.id}" class="${r && r.id === x.id ? 'on' : ''}"><i class="fa-solid fa-${x.ico}"></i>${esc(x.name)}</a>`).join('')}<a href="#magaza/yeni" class="${R.a === 'yeni' ? 'on' : ''}"><i class="fa-solid fa-box-open"></i>Yeni gelenler</a></div>
    <div class="bt-tools">${subs.length > 1 && r ? `<div class="bt-chips">${['', ...subs].map(s => `<button class="${UI.rafSub === s ? 'on' : ''}" data-b="sub" data-v="${esc(s)}">${s ? esc(s) : 'Tümü'}</button>`).join('')}</div>` : ''}
      <div class="bt-tools__r"><label class="bt-chk"><input type="checkbox" data-b-stock ${UI.stock ? 'checked' : ''}>Stokta olanlar</label><label class="bt-sel"><span>Sırala</span><select data-b-sort>${[['rec', 'Önerilen'], ['kz', 'Kazanç oranı yüksek'], ['ucuz', 'Alış fiyatı düşük'], ['yeni', 'Yeni gelenler']].map(([k, l]) => `<option value="${k}" ${UI.sort === k ? 'selected' : ''}>${l}</option>`).join('')}</select></label></div></div>
    <p class="bt-muted bt-cnt">${ls.length} ürün${UI.q ? ` · “${esc(UI.q)}” araması <button class="bt-lnk" data-b="clrq">temizle</button>` : ''}</p>
    ${ls.length ? `<div class="bc-grid">${ls.slice((UI.page - 1) * per, UI.page * per).map(p => card(p)).join('')}</div>` : '<div class="bt-empty"><i class="fa-solid fa-box-open"></i><p>Bu filtrede ürün yok.</p></div>'}
    ${pages > 1 ? `<nav class="bt-pager" aria-label="Sayfalar">${Array.from({ length: pages }, (_, i) => `<button class="${UI.page === i + 1 ? 'on' : ''}" data-b="page" data-v="${i + 1}">${i + 1}</button>`).join('')}</nav>` : ''}
    <p class="bt-disc"><i class="fa-solid fa-circle-info"></i>${DAH() ? 'Alış fiyatları KDV dahil gösterilir; altında KDV hariç tutar yazar.' : 'Alış fiyatları KDV hariç gösterilir; altında KDV dahil tutar yazar.'} Önerilen satış fiyatı (ÖSF) tavsiye niteliğindedir, KDV dahil raf fiyatıdır; satış fiyatınızı siz belirlersiniz. Tahmini brüt kazanç KDV hariç tutarlar üzerinden hesaplanır.</p>`;
};
V.urun = () => {
  const p = prod(R.a); if (!p) return head('Ürün bulunamadı', '') + '<a class="bt-btn" href="#magaza">Mağazaya dön</a>';
  const u = UI.unit[p.id] || defU(p), pr = price(p, u), o = osf(p, u), L = A.lim(p, 'ticari', u), q = UI.qty[p.id + u] || L.minQ, out = !A.stockOf(p), r = A.RAFLAR.find(x => rafProducts(x).includes(p));
  const alt = P().filter(x => x.sub === p.sub && x.id !== p.id && A.stockOf(x)).slice(0, 4);
  const lb = lastBought().find(x => x.id === p.id);
  return `<nav class="bt-crumb"><a href="#magaza">Dijital mağaza</a>${r ? `<i class="fa-solid fa-angle-right"></i><a href="#magaza/${r.id}">${esc(r.name)}</a>` : ''}<i class="fa-solid fa-angle-right"></i><span>${esc(p.sub)}</span></nav>
  <div class="bu">
    <div class="bu__img">${pimg(p)}${pr.src === 'kampanya' ? `<span class="bc__flag" style="background:${esc(pr.deal.ins.color)}">${esc(pr.deal.ins.bolum)}</span>` : ''}</div>
    <div class="bu__main">
      <span class="bc__brand">${esc(p.brand)}</span><h1>${esc(p.name)}</h1>
      <div class="bu__meta">${stkTag(p)}${ozlTag(p)}${srcTag(pr)}${lb ? `<span class="bt-tag">Son alım ${fdate(lb.d)} · ${lb.q} ${A.uWord(lb.u || p.def)}</span>` : ''}</div>
      <dl class="bu__dl"><dt>Barkod</dt><dd>${esc(p.code)}</dd><dt>Stok kodu</dt><dd>${esc(p.sku)}</dd><dt>Satış birimi</dt><dd>${esc(A.unitName(p, p.def))}</dd><dt>Koli içeriği</dt><dd>${A.unitOf(p, 'koli').n ? A.unitOf(p, 'koli').n + ' adet' : A.unitOf(p, p.def).n + ' adet / ' + A.unitOf(p, p.def).label.toLocaleLowerCase(TR)}${p.cnt > 1 ? ` · adet içinde ${p.cnt}'li` : ''}</dd><dt>Gramaj</dt><dd>${A.wt(p.pieceG, p.liq)}${p.est ? ' (tahmini)' : ''}</dd><dt>KDV</dt><dd>%${Math.round(pr.kdv * 100)}</dd></dl>
      <div class="bu__units"><table class="bt-tbl"><thead><tr><th>Birim</th><th>İçerik</th><th class="n">Alış (KDV hariç)</th><th class="n">KDV dahil</th><th class="n">Brüt kazanç</th></tr></thead><tbody>
        ${units(p).map(x => { const pp = price(p, x.k), oo = osf(p, x.k); return `<tr class="${x.k === u ? 'on' : ''}"><td><button class="bt-lnk" data-b="unit" data-id="${esc(p.id)}" data-v="${x.k}">${x.label}</button></td><td>${x.n} adet</td><td class="n">${DAH() ? tl(pp.excl) : `<b>${tl(pp.excl)}</b>`}</td><td class="n">${DAH() ? `<b>${tl(pp.incl)}</b>` : tl(pp.incl)}</td><td class="n">${tl(oo.gross)} <small>${pct(oo.ratio)}</small></td></tr>`; }).join('')}</tbody></table></div>
    </div>
    <aside class="bu__buy">
      <div class="bu__price"><small>Ticari alış fiyatınız · ${A.unitOf(p, u).label.toLocaleLowerCase(TR)}</small><b>${kur(ana(pr))}</b><span>${anaLbl()} · ${yanMetin(pr)}</span>${pr.src === 'kampanya' ? `<span class="bu__was">Normal fiyatınız ${tl(pr.was)} (KDV dahil) · ${esc(pr.deal.ins.title)}</span>` : ''}<span class="bu__list">Liste (perakende) fiyatı ${tl(pr.list)} · ${srcTag(pr)}</span></div>
      ${AY().osfGoster ? `<div class="bu__osf"><div><small>Önerilen satış fiyatı</small><b>${tl(o.per)}</b><span>/${o.perLabel} · KDV dahil</span></div>${AY().kazancGoster ? `<div><small>Tahmini brüt kazanç</small><b class="${o.gross > 0 ? 'is-ok' : 'is-neg'}">${tl(o.gross)}</b><span>${pct(o.ratio)} (maliyete göre) · ${A.unitOf(p, u).label.toLocaleLowerCase(TR)} başına</span></div>` : ''}${AY().osfTarihGoster ? `<p>ÖSF son güncelleme: <b>${fdate(o.date)}</b>${o.fresh ? ' <span class="bt-tag is-kamp">yeni</span>' : ''}</p>` : ''}</div>` : ''}
      <div class="bc__units" role="radiogroup" aria-label="Birim">${buyUnits(p).map(x => `<button class="${x.k === u ? 'on' : ''}" data-b="unit" data-id="${esc(p.id)}" data-v="${x.k}">${x.label}${x.n > 1 ? ` <small>${x.n}</small>` : ''}</button>`).join('')}</div>
      ${ozl(p) ? `<div class="bt-alert ${ozlOk(p) ? '' : 'is-warn'}"><i class="fa-solid fa-shield-halved"></i><span><b>Özel satış koşulu.</b> ${esc(ozl(p).not)}</span></div>` : ''}
      ${!ozlOk(p) ? '' : out ? `<div class="bt-alert is-warn"><i class="fa-solid fa-clock"></i><span>Bu ürün şu an temin ediliyor. Gelince size haber verelim.</span></div><button class="bt-btn bt-btn--block" data-b="notify" data-id="${esc(p.id)}"><i class="fa-regular fa-bell"></i>Gelince haber ver</button>`
        : `<div class="bu__q"><div class="bt-step bt-step--lg"><button data-b="qd" data-id="${esc(p.id)}" aria-label="Azalt">−</button><input data-b-q="${esc(p.id)}" value="${q}" inputmode="numeric" aria-label="Miktar"><button data-b="qi" data-id="${esc(p.id)}" aria-label="Artır">+</button></div><button class="bt-btn bt-btn--block" data-b="add" data-id="${esc(p.id)}"><i class="fa-solid fa-cart-plus"></i>Sepete ekle · ${tl(r2(pr.incl * q))}</button></div>
        <p class="bt-muted bu__lim">Sipariş sınırı: en az ${L.minQ}, en fazla ${L.maxQ} ${A.uWord(u)}</p>`}
      <button class="bt-btn bt-btn--ghost bt-btn--block" data-b="fav" data-id="${esc(p.id)}"><i class="fa-${isFav(p.id) ? 'solid' : 'regular'} fa-heart"></i>${isFav(p.id) ? 'Favorilerde' : 'Favorilere ekle'}</button>
      ${AY().osfGoster ? `<p class="bt-disc"><i class="fa-solid fa-circle-info"></i>${esc(AY().osfNot)}</p>` : ''}
    </aside>
  </div>
  ${out && alt.length ? rail('Stokta olan muadil ürünler', 'right-left', alt) : alt.length ? rail('Aynı raftan', 'layer-group', alt) : ''}`;
};

/* hızlı sipariş: barkod / ürün kodu / stok kodu + miktar; yapıştırılan liste; Excel (.xlsx / .csv) */
const findCode = c => { const k = norm(c); return P().find(p => norm(p.code) === k || norm(p.sku) === k || norm(p.id) === k); };
V.hizli = () => {
  const ls = UI.hz;
  return head('Hızlı sipariş', 'Barkod okutun ya da ürün kodu yazın; listeyi yapıştırın ya da Excel ile yükleyin.') +
  `<div class="bq">
    <section class="bt-card"><h2><i class="fa-solid fa-barcode"></i>Barkod veya kodla ekle</h2>
      <form id="bHz" class="bq__f" autocomplete="off"><label><span>Barkod / ürün kodu / stok kodu</span><input name="code" placeholder="196100001125 · AZ09-0010" inputmode="numeric" autofocus></label><label class="bq__n"><span>Miktar</span><input name="q" value="1" inputmode="numeric"></label><button class="bt-btn" type="submit"><i class="fa-solid fa-plus"></i>Ekle</button></form>
      <p class="bt-muted">Barkod okuyucu klavye gibi çalışır: okutun, Enter ile eklenir. Birim ürünün satış birimidir (koli ya da paket).</p>
      <details class="bq__paste"><summary>Liste yapıştır</summary><textarea id="bPaste" rows="5" placeholder="196100001125;10&#10;AZ04-0002 20&#10;196100001278,5"></textarea><button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="paste">Listeyi ekle</button></details>
    </section>
    <section class="bt-card"><h2><i class="fa-solid fa-file-excel"></i>Excel ile sipariş</h2><p class="bt-muted">Sütunlar: <b>Barkod</b> (ya da Ürün Kodu / Stok Kodu), <b>Miktar</b>, isteğe bağlı <b>Birim</b> (koli, paket, adet).</p>
      <label class="bq__drop" id="bDrop"><input type="file" id="bXl" accept=".xlsx,.csv,.txt" hidden><i class="fa-solid fa-cloud-arrow-up"></i><b>Dosya seçin ya da sürükleyin</b><small>.xlsx veya .csv</small></label>
      <button class="bt-lnk" data-b="xltpl"><i class="fa-solid fa-download"></i>Örnek dosyayı indir (.csv)</button></section>
  </div>
  ${ls.length ? `<section class="bt-card"><div class="bp-sec__h"><h2>Eklenecek ürünler (${ls.length})</h2><button class="bt-lnk" data-b="hzclr">Listeyi temizle</button></div>
    <div class="bt-tblw"><table class="bt-tbl"><thead><tr><th>Kod</th><th>Ürün</th><th>Birim</th><th class="n">Miktar</th><th class="n">Tutar (KDV dahil)</th><th>Durum</th><th></th></tr></thead><tbody>
    ${ls.map((l, i) => { const p = prod(l.id); if (!p) return `<tr class="is-err"><td>${esc(l.code)}</td><td colspan="4">Ürün bulunamadı</td><td><span class="bt-stk is-out">Eşleşmedi</span></td><td><button class="bt-lnk" data-b="hzdel" data-v="${i}" aria-label="Sil"><i class="fa-solid fa-xmark"></i></button></td></tr>`;
      const L = A.lim(p, 'ticari', l.u), err = !A.stockOf(p) ? 'Temin edilecek' : l.q < L.minQ ? `En az ${L.minQ}` : l.q > L.maxQ ? `En fazla ${L.maxQ}` : '';
      return `<tr class="${err ? 'is-warn' : ''}"><td><small>${esc(p.code)}</small></td><td><a class="bt-lnk" href="#urun/${esc(p.id)}">${esc(p.name)}</a></td><td>${A.unitOf(p, l.u).label}</td><td class="n">${l.q}</td><td class="n">${tl(r2(price(p, l.u).incl * l.q))}</td><td>${err ? `<span class="bt-stk is-low">${err}</span>` : '<span class="bt-stk is-ok">Hazır</span>'}</td><td><button class="bt-lnk" data-b="hzdel" data-v="${i}" aria-label="Sil"><i class="fa-solid fa-xmark"></i></button></td></tr>`; }).join('')}
    </tbody></table></div><div class="bq__go"><button class="bt-btn" data-b="hzcart"><i class="fa-solid fa-cart-plus"></i>Uygun olanları sepete ekle</button></div></section>` : ''}
  ${rail('Son aldıklarım', 'clock-rotate-left', lastBought().slice(0, 8).map(x => prod(x.id)).filter(Boolean), '#favoriler/son')}`;
};
function hzAdd(code, q, uName) {
  const p = findCode(code); q = Math.max(1, Math.floor(Number(String(q).replace(',', '.')) || 1));
  if (!p) { UI.hz.push({ code: String(code).trim(), id: null, q }); return false; }
  const uk = { koli: 'koli', paket: 'paket', adet: 'adet' }[norm(uName)] , u = uk && buyUnits(p).concat(units(p)).some(x => x.k === uk) ? uk : defU(p);
  const ex = UI.hz.find(l => l.id === p.id && l.u === u); if (ex) ex.q += q; else UI.hz.push({ code, id: p.id, q, u }); return true;
}

/* ---------- Sepette fırsatlar (bayi) · panel › Sepet Fırsatları › Bayi sepeti (yazılımda GET /bayi/sepet/firsatlar) ----------
   otomatik = bayiye açık, yayındaki insert fırsatları (indirim oranına göre) + müşteriye özel fiyatlı ürünler */
const SFB_VARS = { aktif: true, baslik: 'Sepetinize fırsat ürünleri', alt: 'Size açık insert fırsatları ve size özel fiyatlı ürünler', kaynak: 'karma', urunler: [], adet: 8, stoksuzGizle: true };
const sfbAyar = () => ({ ...SFB_VARS, ...((S().sepetFirsat || {}).bayi || {}) });
function bayiSepetFirsat(c) {
  const F = sfbAyar(); if (!F.aktif) return { F, list: [] };
  const sepette = new Set(c.lines.map(l => l.p.id)), uygun = p => p && !sepette.has(p.id) && ozlOk(p) && (!F.stoksuzGizle || A.stockOf(p) > 0);
  const elle = F.kaynak === 'otomatik' ? [] : (F.urunler || []).map(prod).filter(uygun);
  const indirim = p => { const d = insDeal(p); return d ? 1 - d.price / (A.unitOf(p, p.def).price || d.price) : 0; };
  const oto = F.kaynak === 'elle' ? [] : P().filter(p => uygun(p) && !elle.includes(p) && (insDeal(p) || price(p).src === 'ozel')).sort((a, b) => indirim(b) - indirim(a));
  return { F, list: [...elle, ...oto].slice(0, Math.max(1, F.adet)) };
}
V.sepet = () => {
  const c = cartCalc(), t = me(), fe = A.faturaErrors('ticari', t.fatura), fOk = !Object.keys(fe).length, co = UI.co, fee = A.delivFee(co.deliv, c.sub), total = r2(c.sub - c.kInd + fee), kalan = r2(t.limit - t.bakiye);
  if (!c.lines.length) return head('Sepetim', '') + `<div class="bt-empty"><i class="fa-solid fa-cart-shopping"></i><p>Sepetiniz boş.</p><a class="bt-btn" href="#magaza">Dijital mağazaya git</a> <a class="bt-btn bt-btn--ghost" href="#siparisler">Önceki siparişi tekrarla</a></div>`;
  return head('Sepetim ve sipariş', `${c.lines.length} ürün · ${c.pk} birim · ${A.wt(c.weight)}`) + `<div class="bk">
    <div class="bk__main"><section class="bt-card"><div class="bt-tblw"><table class="bt-tbl bk__t"><thead><tr><th>Ürün</th><th>Birim</th><th class="n">Birim fiyat</th><th class="n">Miktar</th><th class="n">Tutar</th><th class="n">Tahmini kazanç</th><th></th></tr></thead><tbody>
      ${c.lines.map((l, i) => `<tr class="${l.err ? 'is-warn' : ''}"><td><div class="bk__p">${pimg(l.p)}<span><a class="bt-lnk" href="#urun/${esc(l.p.id)}">${esc(l.p.name)}</a><small>${esc(l.p.code)} · ${esc(l.p.sku)}${l.pr.src === 'kampanya' ? ' · <b>insert fiyatı</b>' : l.pr.src === 'ozel' ? ' · <b>size özel</b>' : ''}</small>${l.err ? `<em>${esc(l.err)}</em>` : ''}</span></div></td><td>${A.unitOf(l.p, l.u).label}${A.unitOf(l.p, l.u).n > 1 ? ` <small>${A.unitOf(l.p, l.u).n} ad.</small>` : ''}</td><td class="n">${tl(ana(l.pr))}<small>${DAH() ? 'KDV hariç ' + tl(l.pr.excl) : 'KDV dahil ' + tl(l.pr.incl)}</small></td>
        <td class="n"><div class="bt-step"><button data-b="cq" data-v="${i}" data-d="-1" aria-label="Azalt">−</button><input data-b-cq="${i}" value="${l.q}" inputmode="numeric" aria-label="Miktar"><button data-b="cq" data-v="${i}" data-d="1" aria-label="Artır">+</button></div></td><td class="n"><b>${tl(l.total)}</b></td><td class="n">${tl(r2(l.o.gross * l.q))}</td><td><button class="bt-lnk" data-b="cdel" data-v="${i}" aria-label="Sil"><i class="fa-solid fa-trash"></i></button></td></tr>`).join('')}
    </tbody></table></div></section>
    ${(() => { const { F, list } = bayiSepetFirsat(c); return list.length ? `<section class="bt-card bk__firsat"><div class="bp-sec__h"><h2><i class="fa-solid fa-bolt"></i>${esc(F.baslik)}</h2><span class="bp-note">${esc(F.alt)}</span></div><div class="bc-rail">${list.map(p => card(p)).join('')}</div></section>` : ''; })()}
    ${c.gifts.length ? `<section class="bt-card bk__gift"><i class="fa-solid fa-gift"></i><div>${c.gifts.map(g => `<b>${esc(g.gift.name)}</b> hediye · ${esc(g.title)}`).join('<br>')}</div></section>` : ''}
    <section class="bt-card"><h2><span class="bk__no">1</span>Teslimat tercihi</h2><div class="bk__opts">${Object.entries(A.DELIV).map(([k, [ic, ti, s]]) => `<label class="bk__opt${co.deliv === k ? ' on' : ''}"><input type="radio" name="deliv" value="${k}" ${co.deliv === k ? 'checked' : ''} data-b-co="deliv"><i class="fa-solid fa-${ic}"></i><span><b>${ti}</b><small>${s}</small><em>${tl(A.delivFee(k, c.sub))}</em></span></label>`).join('')}</div>
      <p class="bt-muted">Teslimat adresi: <b>${esc(t.fatura.adres)}, ${esc(t.fatura.ilce)} / ${esc(t.fatura.il)}</b></p></section>
    <section class="bt-card"><h2><span class="bk__no">2</span>Ödeme</h2><div class="bk__opts">${payOpts(t, kalan).map(([k, ic, ti, s]) => `<label class="bk__opt${co.pay === k ? ' on' : ''}"><input type="radio" name="pay" value="${k}" ${co.pay === k ? 'checked' : ''} data-b-co="pay"><i class="fa-solid fa-${ic}"></i><span><b>${ti}</b><small>${s}</small></span></label>`).join('')}</div>
      <label class="bt-fld"><span>Sipariş notu</span><textarea rows="2" data-b-co="note" placeholder="Teslim saati, kapı, depo notu…">${esc(co.note)}</textarea></label></section>
    </div>
    <aside class="bk__sum bt-card"><h2>Sipariş özeti</h2>
      <dl><dt>Ürünler (KDV hariç)</dt><dd>${tl(c.excl)}</dd><dt>KDV</dt><dd>${tl(r2(c.sub - c.excl))}</dd><dt>Ürünler (KDV dahil)</dt><dd>${tl(c.sub)}</dd>${c.kInd ? `<dt>Kupon (${esc(c.kp.kod)})</dt><dd>−${tl(c.kInd)}</dd>` : ''}<dt>Teslimat</dt><dd>${fee ? tl(fee) : 'Ücretsiz'}</dd><dt class="bk__tot">Toplam</dt><dd class="bk__tot">${tl(total)}</dd></dl>
      ${AY().kazancGoster ? '' : '<!--'}<div class="bk__kz"><i class="fa-solid fa-chart-line"></i><span>Önerilen fiyatlarla satarsanız tahmini brüt kazanç <b>${tl(c.gross)}</b> (KDV hariç)</span></div>${AY().kazancGoster ? '' : '-->'}
      <div class="bk__kupon">${c.kp && c.kp.ok ? `<span class="bt-tag is-ozel"><i class="fa-solid fa-ticket"></i>${esc(c.kp.mesaj)}</span><button class="bt-lnk" data-b="kuponsil">Kaldır</button>` : `<input id="bKupon" placeholder="Kupon kodu" value="${esc(S().bkupon || '')}" aria-label="Kupon kodu" autocomplete="off"><button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="kupon">Uygula</button>${c.kp ? `<small class="bk__kerr">${esc(c.kp.mesaj)}</small>` : ''}`}</div>
      ${!fOk ? `<div class="bt-alert is-err"><i class="fa-solid fa-file-circle-exclamation"></i><span>Fatura bilgileriniz eksik (${Object.keys(fe).length} alan). <a class="bt-lnk" href="#hesap/fatura">Tamamlayın</a></span></div>` : ''}
      ${co.pay === 'cari' && total > kalan ? `<div class="bt-alert is-err"><i class="fa-solid fa-wallet"></i><span>Cari limitiniz bu sipariş için yetersiz (kalan ${tl(kalan)}).</span></div>` : ''}
      ${c.bad.length ? `<div class="bt-alert is-warn"><i class="fa-solid fa-triangle-exclamation"></i><span>${c.bad.length} üründe miktar sipariş sınırına uymuyor.</span></div>` : ''}
      <label class="bt-chk bk__agree"><input type="checkbox" data-b-co="agree" ${co.agree ? 'checked' : ''}>Mesafeli satış ve bayi sözleşmesini onaylıyorum</label>
      <button class="bt-btn bt-btn--block bt-btn--lg" data-b="order"><i class="fa-solid fa-lock"></i>Siparişi onayla</button>
      <button class="bt-btn bt-btn--ghost bt-btn--block" data-b="teklif"><i class="fa-solid fa-file-signature"></i>Bu sepet için fiyat teklifi iste</button>
      <p class="bt-muted">Siparişiniz depoda hazırlanır, kargoya verilince bildirim alırsınız.</p></aside></div>`;
};
/* sipariş durumunun müşteriye görünen adı (panel/kargo durumlarının karşılığı) */
const stName = (o, s = o.status) => ['Hazırlanıyor', 'Kargoya verildi', 'Kargo teslim aldı', 'Yolda', o.deliv === 'magaza' ? 'Teslim alındı' : 'Teslim edildi', 'Sorun bildirildi'][s];
const stCls = s => ['wait', 'info', 'info', 'info', 'ok', 'err'][s];
function orderRow(o) { return `<a class="bo-row" href="#siparis/${esc(o.no)}"><span class="bo-row__no"><b>${esc(o.no)}</b><small>${fdt(o.date)}</small></span><span class="bo-row__it">${o.items.length} ürün · ${o.items.slice(0, 2).map(x => esc(x.name)).join(', ')}${o.items.length > 2 ? '…' : ''}</span><span class="bt-badge is-${stCls(o.status)}">${stName(o)}</span><b class="bo-row__t">${tl(o.total)}</b><button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="reorder" data-v="${esc(o.no)}"><i class="fa-solid fa-rotate-right"></i>Tekrar sipariş</button></a>`; }
V.siparisler = () => {
  const F = { tum: () => true, acik: o => o.status < 4, teslim: o => o.status === 4, sorun: o => o.status === 5 }, ls = UI.sipF === 'teklif' ? [] : myOrders().filter(F[UI.sipF] || F.tum);
  const tk = (S().teklifler || []).filter(x => x.key === myKey());
  return head('Siparişlerim', 'Durum takibi, tekrar sipariş ve fatura.') + `<div class="bt-chips">${[['tum', 'Tümü'], ['acik', 'Açık'], ['teslim', 'Teslim edilen'], ['sorun', 'Sorunlu']].map(([k, l]) => `<button class="${UI.sipF === k ? 'on' : ''}" data-b="sipf" data-v="${k}">${l} <small>${myOrders().filter(F[k]).length}</small></button>`).join('')}<button class="${UI.sipF === 'teklif' ? 'on' : ''}" data-b="sipf" data-v="teklif">Teklif taleplerim <small>${tk.length}</small></button></div>
    ${UI.sipF === 'teklif' ? `<div class="bo-list">${tk.map(x => `<div class="bo-row"><span class="bo-row__no"><b>${esc(x.no)}</b><small>${fdt(x.t)}</small></span><span class="bo-row__it">${x.items.length} ürün · ${x.items.slice(0, 2).map(i => esc(i.name)).join(', ')}${x.items.length > 2 ? '…' : ''}${x.note ? ' · “' + esc(x.note) + '”' : ''}</span><span class="bt-badge is-${x.status === 'Yeni' ? 'wait' : 'ok'}">${x.status === 'Yeni' ? 'Teklif bekleniyor' : esc(x.status)}</span></div>`).join('') || '<div class="bt-empty"><p>Teklif talebiniz yok. Sepetten “fiyat teklifi iste” diyebilirsiniz.</p></div>'}</div>` : `<div class="bo-list">${ls.map(orderRow).join('') || '<div class="bt-empty"><p>Bu filtrede sipariş yok.</p></div>'}</div>`}`;
};
V.siparis = () => {
  const o = myOrders().find(x => x.no === R.a); if (!o) return head('Sipariş bulunamadı', '') + '<a class="bt-btn" href="#siparisler">Siparişlerim</a>';
  const steps = [0, 1, 2, 3, 4], done = s => o.log.some(l => l.s === s), when = s => (o.log.find(l => l.s === s) || {}).t;
  return head(`Sipariş ${esc(o.no)}`, `${fdt(o.date)} · ${({ arac: 'Azem aracıyla teslim', magaza: 'Mağazadan teslim', kargo: 'Kargo' })[o.deliv] || 'Kargo'} · ${({ cari: 'Cari hesap', havale: 'Havale / EFT', kart: 'Kredi / banka kartı' })[o.pay] || o.pay}${o.paid ? ` · ödendi (${esc(o.payProvider || '')})` : ''}`, `<button class="bt-btn" data-b="reorder" data-v="${esc(o.no)}"><i class="fa-solid fa-rotate-right"></i>Tekrar sipariş ver</button>${o.status === 4 ? `<button class="bt-btn bt-btn--ghost" data-b="inv" data-v="${esc(o.no)}"><i class="fa-solid fa-file-invoice"></i>Fatura</button>` : ''}`) +
  `<section class="bt-card"><ol class="bs-track">${steps.map(s => `<li class="${done(s) ? 'done' : ''}${o.status === s ? ' cur' : ''}"><i class="fa-solid fa-${['box', 'user-check', 'hand-holding', 'truck-fast', 'circle-check'][s]}"></i><b>${stName(o, s)}</b><small>${when(s) ? fdt(when(s)) : '—'}</small></li>`).join('')}</ol>
    ${o.status === 5 ? `<div class="bt-alert is-err"><i class="fa-solid fa-triangle-exclamation"></i><span>${esc(o.problem || 'Teslimatta sorun bildirildi')}. Müşteri temsilciniz sizi arayacak.</span></div>` : ''}${o.track ? `<p class="bt-muted">Takip no <b>${esc(o.track)}</b></p>` : ''}</section>
  <section class="bt-card"><div class="bt-tblw"><table class="bt-tbl"><thead><tr><th>Ürün</th><th class="n">Miktar</th><th class="n">Birim fiyat (KDV dahil)</th><th class="n">Tutar</th></tr></thead><tbody>${o.items.map(x => `<tr><td><a class="bt-lnk" href="#urun/${esc(x.id)}">${esc(x.name)}</a>${x.unit ? `<small>${esc(x.unit)}</small>` : ''}</td><td class="n">${x.q}</td><td class="n">${tl(x.price)}</td><td class="n">${tl(r2(x.price * x.q))}</td></tr>`).join('')}</tbody><tfoot><tr><td colspan="3">Teslimat</td><td class="n">${tl(o.shipFee || 0)}</td></tr><tr><td colspan="3"><b>Toplam</b></td><td class="n"><b>${tl(o.total)}</b></td></tr></tfoot></table></div>${o.gift ? `<p class="bt-muted"><i class="fa-solid fa-gift"></i> Hediye: ${esc(o.gift)}</p>` : ''}</section>`;
};
V.favoriler = () => {
  const tab = R.a === 'son' ? 'son' : 'fav', fav = (me().fav || []).map(prod).filter(Boolean), son = lastBought();
  return head('Favoriler ve son aldıklarım', 'Sürekli aldığınız ürünler ve geçmiş siparişlerinizden hızlı seçim.') + `<div class="bt-seg"><a href="#favoriler" class="${tab === 'fav' ? 'on' : ''}"><i class="fa-solid fa-heart"></i>Favorilerim (${fav.length})</a><a href="#favoriler/son" class="${tab === 'son' ? 'on' : ''}"><i class="fa-solid fa-clock-rotate-left"></i>Son aldıklarım (${son.length})</a></div>` +
    (tab === 'fav' ? (fav.length ? `<div class="bc-grid">${fav.map(p => card(p)).join('')}</div>` : '<div class="bt-empty"><i class="fa-regular fa-heart"></i><p>Ürün kartındaki kalp ile favori ekleyin.</p></div>')
      : `<div class="bt-tblw bt-card"><table class="bt-tbl"><thead><tr><th>Ürün</th><th>Son alım</th><th class="n">Son miktar</th><th class="n">Alış</th><th>Stok</th><th></th></tr></thead><tbody>${son.map(x => { const p = prod(x.id); if (!p) return ''; const u = x.u || defU(p); return `<tr><td><a class="bt-lnk" href="#urun/${esc(p.id)}">${esc(p.name)}</a><small>${esc(p.code)} · ${x.n} kez alındı</small></td><td>${fdate(x.d)}</td><td class="n">${x.q} ${A.uWord(u)}</td><td class="n">${tl(ana(price(p, u)))}</td><td>${stkTag(p)}</td><td>${A.stockOf(p) ? `<button class="bt-btn bt-btn--sm" data-b="addq" data-id="${esc(p.id)}" data-v="${x.q}" data-u="${u}"><i class="fa-solid fa-cart-plus"></i>${x.q} ${A.uWord(u)} ekle</button>` : `<button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="notify" data-id="${esc(p.id)}">Haber ver</button>`}</td></tr>`; }).join('')}</tbody></table></div>`);
};
/* esnafın kazanç ekranı: aldığı ürünleri ÖSF ile satarsa tahmini brüt kazanç */
V.kazanc = () => {
  const per = UI.kz, d = today(), from = per === 'ay' ? iso(d).slice(0, 7) + '-01' : per === '30' ? iso(new Date(d - 30 * 864e5)) : '0000';
  const os = myOrders().filter(o => o.status !== 5 && o.date.slice(0, 10) >= from), rows = {};
  os.forEach(o => o.items.forEach(x => { const p = prod(x.id); if (!p) return; const u = x.u || p.def, k = A.kdvRate(p), n = A.unitOf(p, u).n || 1, rn = p.osfU === 'paket' ? (p.cnt || 1) : 1;
    const cost = r2(x.price / (1 + k) * x.q), rev = r2(p.osf / rn * n / (1 + k) * x.q), r = rows[p.id] || (rows[p.id] = { p, q: 0, cost: 0, rev: 0 }); r.q += x.q; r.cost = r2(r.cost + cost); r.rev = r2(r.rev + rev); }));
  const ls = Object.values(rows).map(r => ({ ...r, g: r2(r.rev - r.cost) })).sort((a, b) => b.g - a.g), cost = r2(ls.reduce((a, r) => a + r.cost, 0)), rev = r2(ls.reduce((a, r) => a + r.rev, 0)), g = r2(rev - cost);
  const byRaf = A.RAFLAR.map(rf => { const ps = new Set(rafProducts(rf).map(p => p.id)), xs = ls.filter(r => ps.has(r.p.id)); return { rf, g: r2(xs.reduce((a, r) => a + r.g, 0)), c: r2(xs.reduce((a, r) => a + r.cost, 0)) }; }).filter(x => x.c);
  const mx = Math.max(1, ...byRaf.map(x => x.g));
  return head('Kazanç ekranım', 'Aldığınız ürünleri önerilen satış fiyatıyla satarsanız elde edebileceğiniz tahmini brüt kazanç.') +
  `<div class="bt-chips">${[['ay', 'Bu ay'], ['30', 'Son 30 gün'], ['tum', 'Tüm siparişler']].map(([k, l]) => `<button class="${per === k ? 'on' : ''}" data-b="kz" data-v="${k}">${l}</button>`).join('')}</div>
  <div class="bh-kpi bh-kpi--3"><div><i class="fa-solid fa-cart-shopping"></i><span><small>Alış toplamı (KDV hariç)</small><b>${tl(cost)}</b><em>${os.length} sipariş</em></span></div><div><i class="fa-solid fa-tags"></i><span><small>ÖSF ile satış değeri (KDV hariç)</small><b>${tl(rev)}</b><em>önerilen fiyatlarla</em></span></div><div class="is-ok"><i class="fa-solid fa-chart-line"></i><span><small>Tahmini brüt kazanç</small><b>${tl(g)}</b><em>${pct(cost ? g / cost * 100 : 0)} maliyete göre</em></span></div></div>
  ${byRaf.length ? `<section class="bt-card"><h2>Raflara göre kazanç</h2><div class="bz-bars">${byRaf.sort((a, b) => b.g - a.g).map(x => `<div><span>${esc(x.rf.name)}</span><i style="width:${Math.max(3, x.g / mx * 100)}%"></i><b>${tl(x.g)}</b></div>`).join('')}</div></section>` : ''}
  <section class="bt-card"><h2>Ürünlere göre</h2>${ls.length ? `<div class="bt-tblw"><table class="bt-tbl"><thead><tr><th>Ürün</th><th class="n">Alınan</th><th class="n">Alış (KDV hariç)</th><th class="n">ÖSF ile satış</th><th class="n">Brüt kazanç</th><th class="n">Oran</th></tr></thead><tbody>${ls.map(r => `<tr><td><a class="bt-lnk" href="#urun/${esc(r.p.id)}">${esc(r.p.name)}</a></td><td class="n">${r.q}</td><td class="n">${tl(r.cost)}</td><td class="n">${tl(r.rev)}</td><td class="n"><b>${tl(r.g)}</b></td><td class="n">${pct(r.cost ? r.g / r.cost * 100 : 0)}</td></tr>`).join('')}</tbody></table></div>` : '<p class="bt-muted">Bu dönemde sipariş yok.</p>'}</section>
  <p class="bt-disc"><i class="fa-solid fa-circle-info"></i>Tahmini değerdir. Önerilen satış fiyatı tavsiye niteliğindedir ve satış fiyatınızı belirlemenize engel değildir; gerçek kazancınız satış fiyatınıza, fire ve giderlerinize göre değişir. Hesap ürünün bugünkü ÖSF'si ve sipariş anındaki alış fiyatınızla yapılır.</p>`;
};
const invNo = o => 'AZF-' + o.no.replace(/\D/g, '').slice(-6);
V.faturalar = () => {
  const t = me(), ls = myOrders().filter(o => o.status === 4), hs = (t.hareket || []).filter(h => /^Fatura/.test(h.a));
  return head('Faturalar ve belgeler', 'Teslim edilen siparişlerin faturaları ve cari belgeleriniz.') + `<section class="bt-card"><div class="bt-tblw"><table class="bt-tbl"><thead><tr><th>Belge no</th><th>Tarih</th><th>Sipariş</th><th class="n">Tutar</th><th>Tür</th><th></th></tr></thead><tbody>
    ${ls.map(o => `<tr><td><b>${invNo(o)}</b></td><td>${fdate(o.date)}</td><td><a class="bt-lnk" href="#siparis/${esc(o.no)}">${esc(o.no)}</a></td><td class="n">${tl(o.total)}</td><td>e-Fatura</td><td><button class="bt-btn bt-btn--ghost bt-btn--sm" data-b="inv" data-v="${esc(o.no)}"><i class="fa-solid fa-eye"></i>Görüntüle</button></td></tr>`).join('')}
    ${hs.map(h => `<tr><td><b>${esc(h.a.replace('Fatura ', ''))}</b></td><td>${fdate(h.d)}</td><td>Mağaza satışı</td><td class="n">${tl(h.b)}</td><td>e-Fatura</td><td><span class="bt-muted">Muhasebede</span></td></tr>`).join('')}
  </tbody></table></div></section><p class="bt-disc"><i class="fa-solid fa-circle-info"></i>Prototipte fatura örnek görünümdür; gerçek sistemde e-Fatura / e-Arşiv entegratöründen PDF gelir.</p>`;
};
function invoiceHtml(o) {
  const t = me(), lines = o.items.map(x => { const p = prod(x.id), k = p ? A.kdvRate(p) : 0.2, tot = r2(x.price * x.q); return { x, k, tot, ex: r2(tot / (1 + k)) }; }), ex = r2(lines.reduce((a, l) => a + l.ex, 0)), inc = r2(lines.reduce((a, l) => a + l.tot, 0));
  return `<div class="binv" id="bInv"><div class="binv__h"><img src="img/azem-logo.svg" alt="Azem Toptan" width="110" height="42"><div><b>e-FATURA</b><span>${invNo(o)}</span><span>${fdate(o.date)}</span></div></div>
    <div class="binv__p"><div><small>Satıcı</small><b>Azem Toptan Gıda San. Tic. A.Ş.</b><span>Kurtuluş Cad. Şişli / İstanbul</span></div><div><small>Alıcı</small><b>${esc(t.fatura.unvan)}</b><span>VD ${esc(t.fatura.vd)} · VKN ${esc(t.fatura.vn)}</span><span>${esc(t.fatura.adres)} ${esc(t.fatura.ilce)}/${esc(t.fatura.il)}</span></div></div>
    <table class="bt-tbl"><thead><tr><th>Ürün</th><th class="n">Miktar</th><th class="n">KDV</th><th class="n">Tutar (KDV hariç)</th></tr></thead><tbody>${lines.map(l => `<tr><td>${esc(l.x.name)}</td><td class="n">${l.x.q}</td><td class="n">%${Math.round(l.k * 100)}</td><td class="n">${tl(l.ex)}</td></tr>`).join('')}</tbody>
    <tfoot><tr><td colspan="3">Ara toplam</td><td class="n">${tl(ex)}</td></tr><tr><td colspan="3">KDV</td><td class="n">${tl(r2(inc - ex))}</td></tr><tr><td colspan="3">Teslimat</td><td class="n">${tl(o.shipFee || 0)}</td></tr><tr><td colspan="3"><b>Genel toplam</b></td><td class="n"><b>${tl(o.total)}</b></td></tr></tfoot></table>
    <p class="bt-muted">Sipariş ${esc(o.no)} · Ödeme: ${({ cari: 'Cari hesap', havale: 'Havale / EFT', kart: 'Kredi / banka kartı' })[o.pay] || o.pay}${o.paid ? ' · ödendi' : ''}</p></div>`;
}
V.cari = () => {
  const t = me(), kalan = r2(t.limit - t.bakiye), h = (t.hareket || []).slice().sort((a, b) => b.d.localeCompare(a.d));
  return head('Cari hesap', 'Bakiye, limit, vade ve hesap hareketleri.') + `<div class="bh-kpi bh-kpi--4"><div><i class="fa-solid fa-scale-balanced"></i><span><small>Bakiye (borç)</small><b>${tl(t.bakiye)}</b></span></div><div><i class="fa-solid fa-gauge"></i><span><small>Cari limit</small><b>${tl(t.limit)}</b></span></div><div class="is-ok"><i class="fa-solid fa-wallet"></i><span><small>Kullanılabilir</small><b>${tl(kalan)}</b></span></div><div><i class="fa-solid fa-calendar-days"></i><span><small>Vade</small><b>${t.vade} gün</b></span></div></div>
  <section class="bt-card"><h2>Ticari koşullarınız</h2><dl class="bu__dl"><dt>Müşteri grubu</dt><dd>${esc(grp().name)}</dd><dt>Grup iskontosu</dt><dd>%${grp().isk}${Object.keys(grp().cat || {}).length ? ' · ' + Object.entries(grp().cat).map(([c, v]) => `${esc(A.catById(+c).name)} %${v}`).join(', ') : ''}</dd><dt>Size özel fiyatlı ürün</dt><dd>${Object.keys(t.special || {}).length}</dd><dt>Azem aracı</dt><dd>5.000 ₺ üzeri ücretsiz</dd></dl></section>
  <section class="bt-card"><h2>Hesap hareketleri</h2><div class="bt-tblw"><table class="bt-tbl"><thead><tr><th>Tarih</th><th>Açıklama</th><th class="n">Borç</th><th class="n">Alacak</th></tr></thead><tbody>${h.map(x => `<tr><td>${fdate(x.d)}</td><td>${esc(x.a)}</td><td class="n">${x.b ? tl(x.b) : ''}</td><td class="n">${x.c ? tl(x.c) : ''}</td></tr>`).join('') || '<tr><td colspan="4">Hareket yok</td></tr>'}</tbody></table></div>
    <p class="bt-muted">Havale bilgisi: Azem Toptan A.Ş. · TR00 0000 0000 0000 0000 0000 00 · açıklamaya bayi kodunuzu (${esc(t.code)}) yazın.</p></section>`;
};
const NK = { kampanya: ['newspaper', 'Kampanya'], fiyat: ['tags', 'Fiyat değişimi'], stok: ['box', 'Stok'], siparis: ['truck-fast', 'Sipariş'] };
V.bildirimler = () => {
  const ls = S().notif.filter(n => n.key === myKey()).sort((a, b) => b.t.localeCompare(a.t)), pref = me().npref || { kampanya: true, fiyat: true, stok: true, siparis: true };
  return head('Bildirimler', 'Yeni insert, fiyat değişimi, stok ve sipariş durumu.', ls.some(n => !n.read) ? '<button class="bt-btn bt-btn--ghost" data-b="readall"><i class="fa-solid fa-check-double"></i>Tümünü okundu yap</button>' : '') +
  `<div class="bn-list">${ls.map(n => `<a class="bn${n.read ? '' : ' is-new'}" href="#${n.go ? n.go.replace(':', '/') : 'bildirimler'}" data-b="nread" data-id="${esc(n.id)}"><i class="fa-solid fa-${(NK[n.kind] || ['bell'])[0]}"></i><span><b>${esc(n.title)}</b><small>${esc(n.text)}</small></span><em>${fdt(n.t)}</em></a>`).join('') || '<div class="bt-empty"><p>Bildirim yok.</p></div>'}</div>
  <section class="bt-card"><h2>Bildirim tercihleri</h2><div class="bn-pref">${Object.entries(NK).map(([k, [i, l]]) => `<label class="bt-tgl"><input type="checkbox" data-b-pref="${k}" ${pref[k] ? 'checked' : ''}><span></span><i class="fa-solid fa-${i}"></i>${l} bildirimleri</label>`).join('')}</div><p class="bt-muted">Bildirimler uygulamada, SMS'te ve WhatsApp'ta gönderilir (kanal seçimi Azem tarafından yapılır).</p></section>
  ${S().stokTalep.filter(x => x.key === myKey()).length ? `<section class="bt-card"><h2>Stok bildirimi beklediğim ürünler</h2><ul class="bn-st">${S().stokTalep.filter(x => x.key === myKey()).map(x => { const p = prod(x.id); return p ? `<li><a class="bt-lnk" href="#urun/${esc(p.id)}">${esc(p.name)}</a>${stkTag(p)}<button class="bt-lnk" data-b="unnotify" data-id="${esc(p.id)}">Vazgeç</button></li>` : ''; }).join('')}</ul></section>` : ''}`;
};
V.hesap = () => {
  const t = me(), tab = ['profil', 'fatura', 'guvenlik', 'kayit'].includes(R.a) ? R.a : 'profil', f = t.fatura;
  const T = [['profil', 'Profil'], ['fatura', 'Fatura bilgileri'], ['guvenlik', 'Şifre ve oturumlar'], ['kayit', 'İşlem kaydı']];
  let b = '';
  if (tab === 'profil') b = `<dl class="bu__dl"><dt>Firma</dt><dd>${esc(t.firm)}</dd><dt>Bayi kodu</dt><dd>${esc(t.code)}</dd><dt>Kullanıcı adı</dt><dd>${esc(t.user)} <small class="bt-muted">· Azem tarafından tanımlanır</small></dd><dt>Müşteri grubu</dt><dd>${esc(grp().name)}</dd><dt>Yetkili</dt><dd>${esc(f.yetkili || '—')}</dd><dt>Telefon</dt><dd>${esc(f.tel || '—')}</dd><dt>Puan</dt><dd>${num(t.points)} puan</dd></dl>`;
  if (tab === 'fatura') { const fe = A.faturaErrors('ticari', f); b = `<form id="bFat" class="bt-form" novalidate>${[['unvan', 'Ticari unvan'], ['vd', 'Vergi dairesi'], ['vn', 'Vergi numarası (VKN)'], ['yetkili', 'Yetkili ad soyad'], ['tel', 'Telefon'], ['adres', 'Adres'], ['ilce', 'İlçe'], ['il', 'İl']].map(([k, l]) => `<label class="bt-fld${fe[k] ? ' is-err' : ''}"><span>${l}</span><input name="${k}" value="${esc(f[k] || '')}">${fe[k] ? `<em>${esc(fe[k])}</em>` : ''}</label>`).join('')}<button class="bt-btn" type="submit"><i class="fa-solid fa-floppy-disk"></i>Kaydet</button></form>`; }
  if (tab === 'guvenlik') b = `<form id="bPw" class="bt-form bt-form--1" novalidate><h3>Şifre değiştir</h3><label class="bt-fld"><span>Mevcut şifre</span><input name="old" type="password" autocomplete="current-password"></label><label class="bt-fld"><span>Yeni şifre</span><input name="nw" type="password" autocomplete="new-password"><small>En az 8 karakter, harf ve rakam</small></label><label class="bt-fld"><span>Yeni şifre (tekrar)</span><input name="nw2" type="password" autocomplete="new-password"></label><button class="bt-btn" type="submit">Şifreyi değiştir</button></form>
    <h3 class="bh3">Açık oturumlar</h3><ul class="bs-ses">${(t.sessions || []).map((s, i) => `<li><i class="fa-solid fa-${/iPhone|Android/.test(s.dev) ? 'mobile-screen' : 'desktop'}"></i><span><b>${esc(s.dev)}</b><small>${esc(s.loc)} · son işlem ${fdt(s.t)}</small></span>${i === 0 ? '<span class="bt-badge is-ok">Bu oturum</span>' : `<button class="bt-lnk" data-b="sesoff" data-v="${esc(s.id)}">Kapat</button>`}</li>`).join('')}</ul>${(t.sessions || []).length > 1 ? '<button class="bt-btn bt-btn--ghost" data-b="sesall"><i class="fa-solid fa-power-off"></i>Diğer bütün oturumları kapat</button>' : ''}`;
  if (tab === 'kayit') b = `<ul class="bs-log">${(t.log || []).map(l => `<li><small>${fdt(l.t)}</small><span>${esc(l.a)}</span></li>`).join('')}</ul><p class="bt-muted">Hesabınızdaki giriş, sipariş, şifre ve oturum işlemleri kayıt altındadır; Azem Toptan da bu kaydı görür.</p>`;
  return head('Hesap ve güvenlik', '') + `<div class="bt-seg">${T.map(([k, l]) => `<a href="#hesap/${k}" class="${tab === k ? 'on' : ''}">${l}</a>`).join('')}</div><section class="bt-card">${b}</section>`;
};

/* ================= 6. SEPET VE SİPARİŞ ================= */
function cartCalc() {
  const lines = S().bcart.map(l => { const p = prod(l.id); if (!p || !me()) return null; const u = l.u || defU(p), pr = price(p, u), o = osf(p, u), L = A.lim(p, 'ticari', u);
    const err = !A.stockOf(p) ? 'Temin edilecek; siparişten çıkarın' : l.q < L.minQ ? `En az ${L.minQ} ${A.uWord(u)}` : l.q > L.maxQ ? `En fazla ${L.maxQ} ${A.uWord(u)}` : '';
    return { p, u, q: l.q, pr, o, total: r2(pr.incl * l.q), excl: r2(pr.excl * l.q), g: L.ug * l.q, err, pts: Math.round((p.pts || 0) * (A.unitOf(p, u).n || 1) / (A.unitOf(p).n || 1) * l.q) }; }).filter(Boolean);
  const sub = r2(lines.reduce((a, x) => a + x.total, 0)), excl = r2(lines.reduce((a, x) => a + x.excl, 0));
  const gifts = A.PROMOS.filter(p => A.promoState(p) === 'active' && p.modes.includes('ticari') && sub >= p.min);
  const kp = S().bkupon ? A.kuponHesap(S().bkupon, lines, sub, 'ticari', myKey()) : null, kInd = kp && kp.ok ? kp.indirim : 0;
  return { kp, kInd, lines, sub, excl, gross: r2(lines.reduce((a, x) => a + x.o.gross * x.q, 0)), weight: lines.reduce((a, x) => a + x.g, 0), pk: lines.reduce((a, x) => a + x.q, 0), gifts, bad: lines.filter(x => x.err), earn: lines.reduce((a, x) => a + x.pts, 0) };
}
function addCart(id, q, u, quiet) {
  const p = prod(id); if (!p) return; u = u || UI.unit[id] || defU(p);
  if (!ozlOk(p)) { if (!quiet) toast(`${p.name} özel satış koşuluna tabi; hesabınıza açık değil.`, 'warn'); return false; }
  if (!A.stockOf(p)) { if (!quiet) toast(`${p.name} şu an temin ediliyor.`, 'warn'); return false; }
  const L = A.lim(p, 'ticari', u), l = S().bcart.find(x => x.id === id && x.u === u); let n = (l ? l.q : 0) + q;
  if (n < L.minQ) n = L.minQ; if (n > L.maxQ) { n = L.maxQ; if (!quiet) toast(`En fazla ${L.maxQ} ${A.uWord(u)} sipariş verilebilir.`, 'warn'); }
  if (l) l.q = n; else S().bcart.push({ id, q: n, u });
  save(); if (!quiet) toast(`Sepete eklendi: ${p.name} · ${q} ${A.uWord(u)}`, 'ok'); return true;
}
/* ödeme yöntemleri: panel › Site Ayarları › Bayi Platformu › Ödeme (cari yalnız açık hesabı olan bayi) */
function payOpts(t, kalan) {
  const O = AY().odeme, L = [];
  if (O.cari && t.limit > 0) L.push(['cari', 'wallet', 'Cari hesap', `${t.vade} gün vade · kalan limit ${tl(kalan)}`]);
  if (O.havale) L.push(['havale', 'building-columns', 'Havale / EFT', 'Sipariş numarasıyla']);
  if (O.kart) L.push(['kart', 'credit-card', 'Kredi / banka kartı', `${O.saglayici} güvenli ödeme · 3D Secure${O.taksit ? ' · taksit' : ''}${O.mod === 'Test' ? ' · test' : ''}`]);
  if (!L.some(x => x[0] === UI.co.pay) && L.length) UI.co.pay = L[0][0];
  return L;
}
function placeOrder() {
  const c = cartCalc(), t = me(), co = UI.co, fe = A.faturaErrors('ticari', t.fatura);
  if (Object.keys(fe).length) { toast('Önce fatura bilgilerinizi tamamlayın.', 'err'); location.hash = 'hesap/fatura'; return; }
  if (c.bad.length) { toast('Sepette sınıra ya da stoğa uymayan ürünler var.', 'err'); return; }
  if (!co.agree) { toast('Sözleşmeyi onaylayın.', 'err'); return; }
  const fee = A.delivFee(co.deliv, c.sub), total = r2(c.sub - c.kInd + fee);
  if (!payOpts(t, t.limit - t.bakiye).some(x => x[0] === co.pay)) { toast('Bir ödeme yöntemi seçin.', 'err'); return; }
  if (co.pay === 'cari' && total > t.limit - t.bakiye) { toast('Cari limitiniz bu sipariş için yetersiz.', 'err'); return; }
  if (co.pay === 'kart' && !UI.kartOk) { const O = AY().odeme; modal(`<div class="bm-pay"><h2><i class="fa-solid fa-lock"></i> Güvenli ödeme</h2><p>${tl(total)} tutarındaki ödeme <b>${esc(O.saglayici)}</b> güvenli ödeme sayfasında 3D Secure ile alınır. Kart bilgileriniz Azem Toptan'da saklanmaz.</p>${O.mod === 'Test' ? '<p class="bt-muted">Test ortamı: gerçek çekim yapılmaz. Yazılımda bu adım sağlayıcının ödeme sayfasına yönlendirir; sipariş, sağlayıcının onay bildirimiyle kesinleşir.</p>' : ''}<div class="bm-pay__a"><button class="bt-btn bt-btn--ghost" data-b="closemodal">Vazgeç</button><button class="bt-btn" data-b="kartok"><i class="fa-solid fa-credit-card"></i>Ödemeyi tamamla (test)</button></div></div>`); return; }
  UI.kartOk = false;
  const dt = new Date(), no = 'AZ' + iso(dt).slice(2).replace(/-/g, '') + '-' + String(Math.floor(1000 + Math.random() * 9000)), f = t.fatura;
  const ins = [...new Set(c.lines.filter(l => l.pr.src === 'kampanya').map(l => l.pr.deal.ins.id))];
  const o = { no, date: dt.toISOString(), type: 'ticari', userKey: myKey(), name: f.unvan, phone: f.tel, channel: 'bayi',
    items: c.lines.map(l => ({ id: l.p.id, name: l.p.name, u: l.u, unit: A.unitName(l.p, l.u), q: l.q, price: l.pr.incl, src: l.pr.src, g: l.g, liq: l.p.liq })), gift: c.gifts.map(p => p.gift.name).join(', ') || null, insert: ins,
    fatura: f, ship: { adres: f.adres, il: f.il, ilce: f.ilce, alici: f.yetkili || f.unvan, tel: f.tel }, deliv: co.deliv, note: '', cnote: co.note.trim(), sub: c.sub, usePts: 0, shipFee: fee, total,
    kdv: r2(c.sub - c.excl), weight: c.weight, packages: c.pk, kupon: c.kInd ? { kod: c.kp.kod, tutar: c.kInd } : null, pay: co.pay, paid: co.pay === 'kart', payProvider: co.pay === 'kart' ? AY().odeme.saglayici : null, status: 0, track: '', log: [{ s: 0, t: dt.toISOString() }], earn: c.earn };
  S().orders.unshift(o); t.pending = (t.pending || 0) + c.earn;
  if (co.pay === 'cari') { t.bakiye = r2(t.bakiye + total); (t.hareket = t.hareket || []).push({ d: iso(dt), a: 'Bayi platformu siparişi ' + no, b: total, c: 0 }); }
  S().notif.push({ key: myKey(), id: 'n' + Date.now(), t: dt.toISOString(), kind: 'siparis', title: 'Siparişiniz alındı', text: `${no} depoda hazırlanıyor`, go: 'siparis:' + no, read: false });
  logAct('Sipariş verildi · ' + no); S().bcart = []; S().bkupon = null; UI.co = { deliv: co.deliv, pay: co.pay, note: '', agree: false }; save();
  modal(`<div class="bm-ok"><i class="fa-solid fa-circle-check"></i><h2>Siparişiniz alındı</h2><p><b>${no}</b> · ${tl(total)}<br>Depoda hazırlanıyor. Kargoya verildiğinde bildirim alacaksınız.</p><a class="bt-btn" href="#siparis/${no}" data-b="closemodal">Siparişi izle</a></div>`);
  location.hash = 'siparis/' + no;
}
function reorder(no) {
  const o = myOrders().find(x => x.no === no); if (!o) return; let ok = 0, miss = [];
  o.items.forEach(x => { const p = prod(x.id); if (p && addCart(x.id, x.q, x.u || defU(p), true)) ok++; else miss.push(x.name); });
  save(); toast(`${ok} ürün sepete eklendi${miss.length ? ` · ${miss.length} ürün stokta yok` : ''}.`, miss.length ? 'warn' : 'ok'); logAct('Tekrar sipariş sepete alındı · ' + no); location.hash = 'sepet';
}

/* ================= 7. INSERT GÖRSELİ: indir ve paylaş =================
   Panelden görsel yüklenmişse o indirilir; yoksa afiş tuvale çizilir (PNG). Paylaşımda telefonun paylaşım menüsü (WhatsApp) açılır; desteklenmezse WhatsApp bağlantısı. */
async function flyerPng(I, noImg) {
  const ps = I.items.map(x => ({ x, p: prod(x.id) })).filter(o => o.p), cols = 3, rows = Math.ceil(ps.length / cols), W = 1080, H = 300 + rows * 330 + 90;
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H; const g = cv.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, H); g.fillStyle = I.color; g.fillRect(0, 0, W, 230);
  g.fillStyle = '#fff'; g.font = '700 30px "Plus Jakarta Sans", sans-serif'; g.fillText('AZEM TOPTAN · ' + I.bolum.toLocaleUpperCase(TR), 48, 70);
  g.font = '800 64px "Plus Jakarta Sans", sans-serif'; g.fillText(I.title, 48, 150); g.font = '600 28px "Plus Jakarta Sans", sans-serif'; g.fillText(I.sub + ' · ' + fdate(I.start) + (I.tur === 'haftalik' ? ' – ' + fdate(I.end) : ''), 48, 200);
  const load = src => new Promise(r => { const im = new Image(); im.onload = () => r(im); im.onerror = () => r(null); im.src = src; });
  for (let i = 0; i < ps.length; i++) {
    const { x, p } = ps[i], cx = 30 + (i % cols) * 345, cy = 260 + Math.floor(i / cols) * 330;
    g.fillStyle = '#f3f3f7'; g.fillRect(cx, cy, 325, 310);
    const im = p.img && !noImg ? await load(`img/p/${p.img}.webp`) : null; if (im) g.drawImage(im, cx + 92, cy + 12, 140, 140);
    g.fillStyle = '#17133a'; g.font = '600 20px "Plus Jakarta Sans", sans-serif'; const w = p.name.split(' '); let line = '', ly = cy + 182;
    for (const word of w) { if (g.measureText(line + word).width > 300) { g.fillText(line, cx + 12, ly); line = ''; ly += 24; if (ly > cy + 230) break; } line += word + ' '; } if (ly <= cy + 230) g.fillText(line, cx + 12, ly);
    g.fillStyle = I.color; g.font = '800 40px "Plus Jakarta Sans", sans-serif'; g.fillText(tl(DAH() ? x.price : r2(x.price / (1 + A.kdvRate(p)))), cx + 12, cy + 288);
  }
  g.fillStyle = '#6c6987'; g.font = '600 22px "Plus Jakarta Sans", sans-serif'; g.fillText(`Fiyatlar ${anaLbl()} · stoklarla sınırlı · 0212 706 2936 · bayi.azemtoptan.com`, 48, H - 36);
  /* görsel başka kaynaktan geldiyse tuval kilitlenir: bu durumda ürün görselleri olmadan yeniden çizilir */
  try { return await new Promise((r, j) => { try { cv.toBlob(r, 'image/png'); } catch (e) { j(e); } }); } catch (e) { return noImg ? null : flyerPng(I, true); }
}
async function insDownload(id) {
  const I = INSERTS.find(x => x.id === id); const b = await flyerPng(I); if (!b) { toast('Görsel hazırlanamadı.', 'err'); return; }
  const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = `azem-insert-${I.id}.png`; document.body.appendChild(a); a.click(); a.remove(); toast('Insert görseli indirildi.', 'ok');
}
async function insShare(id) {
  const I = INSERTS.find(x => x.id === id), text = `Azem Toptan · ${I.title} (${fdate(I.start)}${I.tur === 'haftalik' ? ' – ' + fdate(I.end) : ''})`, url = location.href.split('#')[0] + '#insert/' + I.id;
  const b = await flyerPng(I); const file = b && new File([b], `azem-${I.id}.png`, { type: 'image/png' });
  if (file && navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], text, title: I.title }); return; } catch (e) { return; } }
  window.open('https://wa.me/?text=' + encodeURIComponent(text + '\n' + url), '_blank', 'noopener');
}

/* ================= 8. YÖNLENDİRME VE OLAYLAR ================= */
function route() { const [v, ...a] = decodeURIComponent(location.hash.slice(1) || 'ana').split('/'); R = { v: V[v] ? v : 'ana', a: a.join('/') }; }
function render(keep) {
  if (LOGIN) return;
  if (!me()) { location.replace('bayi-giris.html'); return; }
  if (me().status === 'Engelli') { S().user = null; save(); location.replace('bayi-giris.html#engelli'); return; }
  if (!me().fav) { me().fav = lastBought().slice(0, 6).map(x => x.id); save(); }
  const y = scrollY; let h; try { h = V[R.v](); } catch (e) { console.error(e); h = head('Bir sorun oluştu', 'Sayfa yüklenemedi.'); }
  $('#bMain').innerHTML = h; shell(); document.title = 'Azem Bayi · ' + ((NAV.find(n => n[0] === R.v) || [])[2] || 'Ürün');
  $('#bApp').classList.remove('menu-on'); scrollTo(0, keep ? y : 0);
  if (me().mustChange && !$('#bPw')) zorunluSifre();
}
/* geçici şifreyle ilk girişte şifre değişimi zorunlu (panel › Ticari Müşteri Alanı › Kurallar) */
function zorunluSifre() {
  modal(`<form id="bPw" class="bt-form bt-form--1" novalidate><h2><i class="fa-solid fa-key"></i> Yeni şifrenizi belirleyin</h2><p class="bt-muted">Geçici şifreyle giriş yaptınız. Devam etmek için kendi şifrenizi belirleyin (en az 8 karakter, harf ve rakam).</p><label class="bt-fld"><span>Geçici şifre</span><input name="old" type="password" autocomplete="current-password" required></label><label class="bt-fld"><span>Yeni şifre</span><input name="nw" type="password" autocomplete="new-password" required></label><label class="bt-fld"><span>Yeni şifre (tekrar)</span><input name="nw2" type="password" autocomplete="new-password" required></label><button class="bt-btn bt-btn--block" type="submit">Şifremi kaydet</button></form>`);
  $('#bModalC .bm__x')?.remove();
}
const rr = () => render(true);
function search(v) { const q = norm(v), r = $('#bQres'); if (q.length < 2) { r.classList.remove('on'); return; }
  const a = P().filter(p => norm(p.name + ' ' + p.brand + ' ' + p.code + ' ' + p.sku).includes(q)).slice(0, 7);
  r.innerHTML = (a.map(p => `<a href="#urun/${esc(p.id)}">${pimg(p)}<span><b>${esc(p.name)}</b><small>${esc(p.code)} · ${tl(ana(price(p)))} ${anaLbl()}</small></span></a>`).join('') || '<p>Sonuç yok</p>') + `<button data-b="searchall" data-v="${esc(v)}">“${esc(v)}” için tüm sonuçlar</button>`; r.classList.add('on'); }

document.addEventListener('click', e => {
  const a = e.target.closest('[data-b]'); if (!e.target.closest('.bt-search')) $('#bQres')?.classList.remove('on');
  if (!a) { if (e.target.id === 'bModal' && !(me() && me().mustChange)) closeModal(); return; }
  const b = a.dataset.b, id = a.dataset.id, v = a.dataset.v;
  const qOf = id => { const p = prod(id), u = UI.unit[id] || defU(p); return [p, u, UI.qty[id + u] || A.lim(p, 'ticari', u).minQ]; };
  switch (b) {
    case 'menu': $('#bApp').classList.toggle('menu-on'); break;
    case 'closemodal': if (me() && me().mustChange) break; closeModal(); break;
    case 'logout': logAct('Çıkış yapıldı'); S().user = null; save(); location.href = 'bayi-giris.html'; break;
    case 'unit': UI.unit[id] = v; rr(); break;
    case 'qi': case 'qd': { e.preventDefault(); const [p, u, q] = qOf(id), L = A.lim(p, 'ticari', u); UI.qty[id + u] = Math.min(L.maxQ, Math.max(L.minQ, q + (b === 'qi' ? 1 : -1))); rr(); break; }
    case 'add': { e.preventDefault(); const [, u, q] = qOf(id); if (addCart(id, q, u)) rr(); break; }
    case 'addq': if (addCart(id, +v, a.dataset.u)) rr(); break;
    case 'fav': { e.preventDefault(); const t = me(); t.fav = t.fav || []; t.fav = t.fav.includes(id) ? t.fav.filter(x => x !== id) : [...t.fav, id]; save(); rr(); break; }
    case 'notify': { if (!S().stokTalep.some(x => x.key === myKey() && x.id === id)) S().stokTalep.push({ key: myKey(), id, t: new Date().toISOString() }); logAct('Stok bildirimi istendi · ' + prod(id).name); save(); toast('Ürün stoğa girince bildirim alacaksınız.', 'ok'); rr(); break; }
    case 'unnotify': S().stokTalep = S().stokTalep.filter(x => !(x.key === myKey() && x.id === id)); save(); rr(); break;
    case 'sub': UI.rafSub = v; UI.page = 1; rr(); break;
    case 'page': UI.page = +v; render(); break;
    case 'clrq': UI.q = ''; rr(); break;
    case 'searchall': UI.q = v; UI.page = 1; $('#bQres').classList.remove('on'); location.hash = 'magaza'; render(); break;
    case 'insclick': S().insView[id + ':tik'] = (S().insView[id + ':tik'] || 0) + 1; save(); break;
    case 'insdl': insDownload(id); break;
    case 'insshare': insShare(id); break;
    case 'paste': { const t = $('#bPaste').value.split(/\n/).map(x => x.trim()).filter(Boolean); let ok = 0; t.forEach(l => { const [c, q, u] = l.split(/[;,\t ]+/); if (hzAdd(c, q, u)) ok++; }); toast(`${ok} satır eşleşti${t.length - ok ? `, ${t.length - ok} satır bulunamadı` : ''}.`, t.length - ok ? 'warn' : 'ok'); rr(); break; }
    case 'hzdel': UI.hz.splice(+v, 1); rr(); break;
    case 'hzclr': UI.hz = []; rr(); break;
    case 'hzcart': { let ok = 0; UI.hz.forEach(l => { const p = l.id && prod(l.id); if (!p || !A.stockOf(p)) return; const L = A.lim(p, 'ticari', l.u); if (l.q < L.minQ || l.q > L.maxQ) return; if (addCart(l.id, l.q, l.u, true)) ok++; }); UI.hz = UI.hz.filter(l => { const p = l.id && prod(l.id); return !(p && S().bcart.some(c => c.id === p.id)); }); save(); toast(`${ok} ürün sepete eklendi.`, 'ok'); logAct('Hızlı siparişten sepete ' + ok + ' ürün'); location.hash = ok ? 'sepet' : 'hizli'; rr(); break; }
    case 'xltpl': { const csv = '﻿Barkod;Miktar;Birim\n196100001125;10;koli\n196100001278;5;paket\nAZ04-0002;20;koli\n'; const l = document.createElement('a'); l.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' })); l.download = 'azem-siparis-ornek.csv'; l.click(); break; }
    case 'cq': { const l = S().bcart[+v], p = prod(l.id), L = A.lim(p, 'ticari', l.u); l.q = Math.min(L.maxQ, Math.max(L.minQ, l.q + +a.dataset.d)); save(); rr(); break; }
    case 'cdel': S().bcart.splice(+v, 1); save(); rr(); break;
    case 'order': placeOrder(); break;
    case 'kartok': closeModal(); UI.kartOk = true; placeOrder(); break;
    case 'kupon': { const v = ($('#bKupon') || {}).value || ''; if (!v.trim()) { toast('Kupon kodunu yazın.', 'err'); break; } S().bkupon = v.trim().toUpperCase().replace(/İ/g, 'I'); save(); const k = cartCalc().kp; toast(k.mesaj, k.ok ? 'ok' : 'err'); rr(); break; }
    case 'kuponsil': S().bkupon = null; save(); rr(); break;
    case 'teklif': modal(`<form id="bTeklif" class="bt-form bt-form--1" novalidate><h2>Fiyat teklifi iste</h2><p class="bt-muted">Sepetinizdeki ${cartCalc().lines.length} ürün için Azem Toptan satış ekibinden teklif istenir. Teklif gelince bildirim alırsınız; sepetiniz değişmez.</p><label class="bt-fld"><span>Notunuz</span><textarea name="note" rows="3" placeholder="Miktar, teslim tarihi, düzenli alım bilgisi…"></textarea></label><button class="bt-btn bt-btn--block" type="submit"><i class="fa-solid fa-paper-plane"></i>Teklif iste</button></form>`); break;
    case 'reorder': e.preventDefault(); reorder(v); break;
    case 'sipf': UI.sipF = v; rr(); break;
    case 'kz': UI.kz = v; rr(); break;
    case 'inv': { const o = myOrders().find(x => x.no === v); modal(invoiceHtml(o) + '<div class="bm-acts"><button class="bt-btn" data-b="print"><i class="fa-solid fa-print"></i>Yazdır / PDF</button></div>', true); break; }
    case 'print': window.print(); break;
    case 'readall': S().notif.forEach(n => { if (n.key === myKey()) n.read = true; }); save(); rr(); break;
    case 'nread': { const n = S().notif.find(x => x.id === id); if (n) { n.read = true; save(); } break; }
    case 'sesoff': me().sessions = me().sessions.filter(s => s.id !== v); logAct('Oturum kapatıldı'); save(); toast('Oturum kapatıldı.', 'ok'); rr(); break;
    case 'sesall': me().sessions = me().sessions.slice(0, 1); logAct('Diğer bütün oturumlar kapatıldı'); save(); toast('Diğer oturumlar kapatıldı.', 'ok'); rr(); break;
  }
});
document.addEventListener('change', e => {
  const t = e.target;
  if (t.matches('[data-b-q]')) { const id = t.dataset.bQ, p = prod(id), u = UI.unit[id] || defU(p), L = A.lim(p, 'ticari', u); UI.qty[id + u] = Math.min(L.maxQ, Math.max(L.minQ, Math.floor(+t.value || L.minQ))); rr(); }
  if (t.matches('[data-b-cq]')) { const l = S().bcart[+t.dataset.bCq], p = prod(l.id), L = A.lim(p, 'ticari', l.u); const n = Math.floor(+t.value || 0); if (n <= 0) S().bcart.splice(+t.dataset.bCq, 1); else l.q = Math.min(L.maxQ, Math.max(L.minQ, n)); if (n > L.maxQ) toast(`En fazla ${L.maxQ} ${A.uWord(l.u)}.`, 'warn'); save(); rr(); }
  if (t.matches('[data-b-sort]')) { UI.sort = t.value; rr(); }
  if (t.matches('[data-b-stock]')) { UI.stock = t.checked; UI.page = 1; rr(); }
  if (t.matches('[data-b-co]')) { const k = t.dataset.bCo; UI.co[k] = t.type === 'checkbox' ? t.checked : t.value; if (k !== 'note') rr(); }
  if (t.matches('[data-b-pref]')) { const m = me(); m.npref = m.npref || { kampanya: true, fiyat: true, stok: true, siparis: true }; m.npref[t.dataset.bPref] = t.checked; save(); toast('Bildirim tercihi kaydedildi.', 'ok'); }
  if (t.id === 'bXl') readOrderFile(t.files[0]);
});
document.addEventListener('input', e => { if (e.target.id === 'bQ') search(e.target.value); if (e.target.matches('[data-b-co="note"]')) UI.co.note = e.target.value; });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !(me() && me().mustChange)) { closeModal(); $('#bApp')?.classList.remove('menu-on'); } if (e.key === 'Enter' && e.target.id === 'bQ' && e.target.value.trim()) { const p = findCode(e.target.value); if (p) location.hash = 'urun/' + p.id; else { UI.q = e.target.value; UI.page = 1; location.hash = 'magaza'; render(); } } });
document.addEventListener('submit', e => {
  e.preventDefault(); const f = e.target, d = Object.fromEntries(new FormData(f));
  if (f.id === 'bTeklif') { const c = cartCalc(), dt = new Date(), no = 'TK-' + iso(dt).slice(2).replace(/-/g, '') + '-' + String(Math.floor(100 + Math.random() * 900));
    (S().teklifler = S().teklifler || []).unshift({ no, key: myKey(), t: dt.toISOString(), items: c.lines.map(l => ({ id: l.p.id, name: l.p.name, u: l.u, q: l.q, price: l.pr.incl })), note: (d.note || '').trim(), status: 'Yeni' });
    S().notif.push({ key: myKey(), id: 'n' + Date.now(), t: dt.toISOString(), kind: 'siparis', title: 'Teklif talebiniz alındı', text: `${no} · satış ekibi en geç 1 iş günü içinde dönecek`, go: 'siparisler', read: false });
    logAct('Teklif istendi · ' + no); save(); closeModal(); toast(`Teklif talebiniz alındı (${no}).`, 'ok'); UI.sipF = 'teklif'; location.hash = 'siparisler'; return; }
  if (f.id === 'bHz') { const ok = hzAdd(d.code, d.q); toast(ok ? 'Listeye eklendi.' : 'Bu kodla ürün bulunamadı.', ok ? 'ok' : 'err'); rr(); $('#bHz [name=code]')?.focus(); }
  if (f.id === 'bFat') { const er = A.faturaErrors('ticari', d); Object.assign(me().fatura, d); if (Object.keys(er).length) { toast('Zorunlu alanları tamamlayın.', 'err'); rr(); return; } me().firm = d.unvan; logAct('Fatura bilgileri güncellendi'); save(); toast('Fatura bilgileri kaydedildi.', 'ok'); rr(); }
  if (f.id === 'bPw') { const t = me(); if (d.old !== t.pass) return toast('Mevcut şifre hatalı.', 'err'); if (!/^(?=.*[A-Za-zÇĞİÖŞÜçğıöşü])(?=.*\d).{8,}$/.test(d.nw)) return toast('Yeni şifre en az 8 karakter olmalı; harf ve rakam içermeli.', 'err'); if (d.nw !== d.nw2) return toast('Yeni şifreler aynı değil.', 'err'); t.pass = d.nw; t.mustChange = false; t.sessions = (t.sessions || []).slice(0, 1); logAct('Şifre değiştirildi · diğer oturumlar kapatıldı'); save(); toast('Şifreniz değiştirildi. Diğer oturumlar kapatıldı.', 'ok'); closeModal(); rr(); }
  if (f.id === 'bLogin') { const r = A.bayiAuth(d.user, d.pass); if (r.err) { $('#bLoginErr').textContent = r.err; $('#bLoginErr').hidden = false; return; } A.login('ticari', r.t.code); const t = r.t; t.sessions = [{ id: 's' + Date.now(), dev: navigator.userAgent.includes('iPhone') ? 'Safari · iPhone' : 'Tarayıcı · ' + (navigator.platform || 'cihaz'), loc: 'İstanbul', t: new Date().toISOString() }, ...(t.sessions || [])].slice(0, 5); (t.log = t.log || []).unshift({ t: new Date().toISOString(), a: 'Giriş yapıldı' }); S().mode = 'bireysel'; save(); location.href = 'bayi.html'; }
});
async function readOrderFile(file) {
  if (!file) return;
  try { const x = /\.xlsx$/i.test(file.name), rows = x ? await A.readXlsx(await file.arrayBuffer()) : A.readCsv(await file.text());
    const h = rows[0].map(c => norm(c)), ci = k => h.findIndex(c => k.some(w => c.includes(w))), cc = ci(['barkod', 'ürün kodu', 'urun kodu', 'stok kodu', 'kod']), cq = ci(['miktar', 'adet']), cu = ci(['birim']);
    if (cc < 0 || cq < 0) { toast('Dosyada Barkod ve Miktar sütunları bulunamadı.', 'err'); return; }
    let ok = 0, n = 0; rows.slice(1).filter(r => String(r[cc] || '').trim()).forEach(r => { n++; if (hzAdd(String(r[cc]).trim(), r[cq], cu >= 0 ? r[cu] : '')) ok++; });
    toast(`${n} satır okundu · ${ok} ürün eşleşti.`, ok === n ? 'ok' : 'warn'); logAct('Excel siparişi yüklendi · ' + file.name); rr();
  } catch (err) { toast('Dosya okunamadı: ' + err.message, 'err'); }
}
document.addEventListener('dragover', e => { const d = e.target.closest?.('#bDrop'); if (d) { e.preventDefault(); d.classList.add('over'); } });
document.addEventListener('drop', e => { const d = e.target.closest?.('#bDrop'); if (d) { e.preventDefault(); d.classList.remove('over'); readOrderFile(e.dataTransfer.files[0]); } });
addEventListener('hashchange', () => { route(); render(); });
if (LOGIN) {
  if (me() && me().status !== 'Engelli') location.replace('bayi.html');
  if (location.hash === '#engelli') { $('#bLoginErr').textContent = 'Hesabınız Azem Toptan tarafından durduruldu. Müşteri temsilcinizi arayın: 0212 706 2936'; $('#bLoginErr').hidden = false; }
} else { route(); render(); }
A.cerezBandi();
}
