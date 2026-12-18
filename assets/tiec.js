/* Grand Saigon – Menu Tiệc - Tiệc cưới. JS thuần, không cần build.
   Dữ liệu: workbook Google Sheet riêng "GrandSaigon_Tiec_Data" (5 tab THAM_SO, NHOM, MON, SET, SET_MON).
   Đọc theo thứ tự: link "Publish to web" (sheet) -> bản lưu trên máy khách -> bản chép data/tiec/ trong repo.
   Khi anh publish workbook: dán link CSV của 5 tab vào TIEC.sheet, không cần sửa gì khác.
   Giá ở đây CHỈ LÀ ƯỚC TÍNH THAM KHẢO, không đặt món, không thanh toán, không phải báo giá. */
{
const TIEC = {
  imageBase: '../images/tiec/',   // ảnh tự đồng bộ từ Drive (Goc/Tiec, tên file = mã món / mã set); cột anh ghi tên file thì ưu tiên
  sheet: {
    tham_so: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=0',
    nhom: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=1',
    mon: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=2',
    set: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=3',
    set_mon: 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=4'
  },
  backup: {
    tham_so: '../data/tiec/tham_so.csv', nhom: '../data/tiec/nhom.csv', mon: '../data/tiec/mon.csv',
    set: '../data/tiec/set.csv', set_mon: '../data/tiec/set_mon.csv'
  }
};
const UI = {
  vi: { cur: 'VNĐ', tSet: 'Set menu', tAlc: 'Chọn món', tBuild: 'Thực đơn của bạn', all: 'Tất cả',
        perTable: n => `/ bàn ${n} khách`, perGuest: '/ khách', approx: '≈',
        setLead: 'Thực đơn trọn gói, giá cố định cho 1 bàn. Có thể dùng set làm mẫu rồi đổi món theo giá món lẻ.',
        useSet: 'Dùng set này làm mẫu', search: 'Tìm món…', noFound: 'Không tìm thấy món phù hợp.',
        pkTitle: 'Gói khai vị', pkLead: 'Ngoài chọn món lẻ, có thể chọn gói khai vị:',
        pkRule: (c, n) => `Mỗi món trong gói phục vụ 1/2 phần tiêu chuẩn. Chỉ chọn món Khai vị lạnh, Khai vị nóng có giá món lẻ từ ${c} trở xuống.`,
        pkLine: (l, h) => `${l} lạnh + ${h} nóng`,
        add: 'Thêm vào thực đơn', remove: 'Bỏ khỏi thực đơn', soldout: 'Tạm hết',
        tables: 'Số bàn', minTables: n => `Tối thiểu ${n} bàn.`, belowMin: n => `Chưa đủ số bàn tối thiểu (${n} bàn).`,
        guests: (b, k) => `${b} bàn × ${k} khách = ${b * k} khách`,
        noPk: 'Không dùng gói', pkNeed: (l, h) => `Gói này cần thêm ${[l && l + ' món lạnh', h && h + ' món nóng'].filter(Boolean).join(' và ')} (giá lẻ không quá mức quy định).`,
        pkOk: 'Đã đủ món cho gói khai vị.', pkOver: 'Món khai vị vượt số lượng của gói hoặc vượt mức giá được tính theo giá món lẻ.',
        inPk: 'Trong gói · 1/2 phần', yourMenu: 'Món đã chọn', empty: 'Chưa có món nào. Chọn một set làm mẫu, hoặc thêm món ở tab Chọn món.',
        from: (s, p) => `Bắt đầu từ set ${s} (giá set ${p}/bàn). Giá dưới đây tính theo món lẻ nên có thể khác giá set.`,
        foodTable: 'Tiền món / bàn', food: 'Tiền món', svc: p => `Phí phục vụ (${p})`, vat: p => `VAT (${p})`,
        noSvc: 'Chưa gồm phí phục vụ', noVat: 'Chưa gồm VAT', total: 'Tổng ước tính', perG: 'Ước tính mỗi khách',
        disc: 'Giá ước tính để tham khảo, không phải báo giá cuối cùng. Vui lòng liên hệ bộ phận tiệc để được tư vấn và báo giá chính thức.',
        copy: 'Sao chép thực đơn', copied: 'Đã sao chép', clear: 'Xóa hết', confirmClear: 'Đã xóa thực đơn',
        call: 'Gọi bộ phận tiệc', hot: 'Bộ phận tiệc', dishes: n => `${n} món`, view: 'Xem thực đơn',
        added: 'Đã thêm vào thực đơn', loaded: s => `Đã chép set ${s} vào thực đơn của bạn`,
        note: (k, s, v) => `Giá tính theo VNĐ cho 1 bàn ${k} khách, chưa gồm ${s ? s + ' ' : ''}phí phục vụ và ${v ? v + ' ' : ''}VAT.`,
        offline: 'Đang xem bản lưu gần nhất do mất kết nối.', error: 'Chưa tải được menu. Vui lòng thử lại.',
        textHead: 'Thực đơn tiệc tham khảo – Hotel Grand Saigon', textPk: 'Gói khai vị', textTables: 'Số bàn' },
  en: { cur: 'VND', tSet: 'Set menus', tAlc: 'À la carte', tBuild: 'Your menu', all: 'All',
        perTable: n => `/ table of ${n}`, perGuest: '/ guest', approx: '≈',
        setLead: 'Fixed menus at a set price per table. You can use a set as a starting point and change dishes at à la carte prices.',
        useSet: 'Use this set as a template', search: 'Search dishes…', noFound: 'No matching dishes.',
        pkTitle: 'Appetizer packages', pkLead: 'Besides à la carte, the following appetizer packages are available:',
        pkRule: (c, n) => `Each dish in a package is served at half (1/2) of the standard portion. Eligible: cold and hot appetizers with an à la carte price of ${c} or less.`,
        pkLine: (l, h) => `${l} cold + ${h} hot`,
        add: 'Add to menu', remove: 'Remove from menu', soldout: 'Unavailable',
        tables: 'Tables', minTables: n => `Minimum ${n} tables.`, belowMin: n => `Below the minimum of ${n} tables.`,
        guests: (b, k) => `${b} table${b === 1 ? '' : 's'} × ${k} guests = ${b * k} guests`,
        noPk: 'No package', pkNeed: (l, h) => `This package still needs ${[l && l + ' cold', h && h + ' hot'].filter(Boolean).join(' and ')} appetizer(s) within the price limit.`,
        pkOk: 'Appetizer package complete.', pkOver: 'Appetizers beyond the package or above its price limit are charged à la carte.',
        inPk: 'In package · 1/2 portion', yourMenu: 'Selected dishes', empty: 'No dishes yet. Use a set as a template, or add dishes from the À la carte tab.',
        from: (s, p) => `Started from set ${s} (set price ${p} per table). Prices below are à la carte, so they may differ from the set price.`,
        foodTable: 'Food per table', food: 'Food', svc: p => `Service charge (${p})`, vat: p => `VAT (${p})`,
        noSvc: 'Service charge not included', noVat: 'VAT not included', total: 'Estimated total', perG: 'Estimate per guest',
        disc: 'This is an estimate for reference only, not a final quotation. Please contact our banquet team for advice and an official quotation.',
        copy: 'Copy menu', copied: 'Copied', clear: 'Clear all', confirmClear: 'Menu cleared',
        call: 'Call banquet team', hot: 'Banquet team', dishes: n => `${n} dish${n === 1 ? '' : 'es'}`, view: 'View menu',
        added: 'Added to your menu', loaded: s => `Set ${s} copied to your menu`,
        note: (k, s, v) => `Prices in VND per table of ${k} guests, excluding ${s ? s + ' ' : ''}service charge and ${v ? v + ' ' : ''}VAT.`,
        offline: 'You are viewing the last saved menu (offline).', error: 'The menu could not be loaded. Please try again.',
        textHead: 'Banquet menu estimate – Hotel Grand Saigon', textPk: 'Appetizer package', textTables: 'Tables' }
};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const store = { get(k){ try { return localStorage.getItem(k) } catch { return null } }, set(k,v){ try { localStorage.setItem(k,v) } catch {} } };
const CACHE = 'gs-tiec-data', PICK = 'gs-tiec-pick', LANGKEY = 'gs-menu-lang', THEMEKEY = 'gs-menu-theme';

function parseCSV(text){
  const rows = []; let row = [], f = '', q = false;
  for (let i = 0; i < text.length; i++){
    const c = text[i];
    if (q){ if (c === '"'){ if (text[i+1] === '"'){ f += '"'; i++ } else q = false } else f += c }
    else if (c === '"') q = true;
    else if (c === ','){ row.push(f); f = '' }
    else if (c === '\n' || c === '\r'){ if (c === '\r' && text[i+1] === '\n') i++; row.push(f); rows.push(row); row = []; f = '' }
    else f += c;
  }
  if (f || row.length){ row.push(f); rows.push(row) }
  const keys = (rows.shift() || []).map(k => k.trim().replace(/^\uFEFF/, ''));
  return rows.filter(r => r.some(x => x.trim())).map(r => Object.fromEntries(keys.map((k,i) => [k, (r[i] ?? '').trim()])));
}
const num = v => Number(String(v || '').replace(/\D/g, '')) || 0;           // 1.200.000 / 1,200,000 / 1200000
const pct = v => { const s = String(v || '').trim().replace(',', '.'); if (!s) return null; const n = parseFloat(s); if (isNaN(n)) return null; return s.includes('%') || n > 1 ? n / 100 : n };
const hidden = s => fold(s) === 'an';

const S = { lang: 'vi', tab: 'set', tier: '', cat: '', q: '', data: null, offline: false,
            pick: { ids: [], goi: '', ban: 0, from: '' } };
const saved = store.get(LANGKEY);
S.lang = saved === 'vi' || saved === 'en' ? saved : ((navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en');
try { Object.assign(S.pick, JSON.parse(store.get(PICK) || '{}')) } catch {}
const U = k => UI[S.lang][k];
const T = (r, f) => r[f + '_' + S.lang] || r[f + '_vi'] || '';
const money = n => Math.round(n).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
const savePick = () => store.set(PICK, JSON.stringify(S.pick));

/* ---------- tải dữ liệu ---------- */
async function fetchAll(src){
  const keys = Object.keys(src);
  const texts = await Promise.all(keys.map(k => fetch(src[k], { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text() })));
  const d = Object.fromEntries(keys.map((k,i) => [k, parseCSV(texts[i])]));
  if (!d.mon.length) throw new Error('empty');
  return d;
}
async function load(){
  if (Object.values(TIEC.sheet).every(Boolean)){
    try { const d = await fetchAll(TIEC.sheet); store.set(CACHE, JSON.stringify(d)); return d } catch (e) {
      const c = store.get(CACHE); if (c){ S.offline = true; return JSON.parse(c) }
    }
  }
  return fetchAll(TIEC.backup);
}
function prepare(raw){
  const P = Object.fromEntries(raw.tham_so.map(r => [r.khoa, r.gia_tri]));
  const cats = raw.nhom.filter(c => !hidden(c.trang_thai)).sort((a,b) => a.ma_nhom.localeCompare(b.ma_nhom) || num(a.thu_tu) - num(b.thu_tu));
  const catIdx = Object.fromEntries(cats.map((c,i) => [c.cat_id, i]));
  const items = raw.mon.filter(m => !hidden(m.trang_thai) && m.cat_id in catIdx)
    .map(m => ({ ...m, price: num(m.gia), off: fold(m.trang_thai) === 'het mon' }))
    .sort((a,b) => catIdx[a.cat_id] - catIdx[b.cat_id] || num(a.thu_tu) - num(b.thu_tu));
  const byId = Object.fromEntries(items.map(m => [m.item_id, m]));
  const rows = raw.set.filter(s => !hidden(s.trang_thai)).sort((a,b) => num(a.thu_tu) - num(b.thu_tu));
  const goi = rows.filter(s => fold(s.loai).includes('goi')).map(s => ({ ...s, price: num(s.gia), lanh: num(s.so_lanh), nong: num(s.so_nong), cap: num(s.gia_tran) }));
  const goiById = Object.fromEntries(goi.map(g => [g.set_id, g]));
  const sets = rows.filter(s => !fold(s.loai).includes('goi')).map(s => ({ ...s, price: num(s.gia),
    ids: raw.set_mon.filter(x => x.set_id === s.set_id).sort((a,b) => num(a.thu_tu) - num(b.thu_tu)).map(x => x.item_id).filter(id => byId[id]) }));
  const tiers = [...new Set(sets.map(s => s.hang).filter(Boolean))];
  return { P, cats, catIdx, items, byId, goi, goiById, sets, tiers,
           guests: num(P.so_khach_moi_ban) || 10, svc: pct(P.phi_phuc_vu), vat: pct(P.vat), minBan: num(P.so_ban_toi_thieu),
           cold: P.nhom_khai_vi_lanh || '', hot: P.nhom_khai_vi_nong || '' };
}

/* ---------- tính giá ---------- */
/* Gói khai vị: lấy món lạnh / nóng đã chọn có giá lẻ <= mức trần, ưu tiên món giá cao hơn, tối đa đúng số món của gói.
   Món khai vị còn lại tính theo giá món lẻ. Tiền món / bàn = giá gói + các món tính lẻ. */
function calc(){
  const D = S.data, p = S.pick;
  const list = p.ids.map(id => D.byId[id]).filter(Boolean).sort((a,b) => D.catIdx[a.cat_id] - D.catIdx[b.cat_id] || num(a.thu_tu) - num(b.thu_tu));
  const g = D.goiById[p.goi];
  const inPk = new Set();
  let needL = 0, needH = 0, over = false;
  if (g){
    const take = (cat, n) => { const ok = list.filter(m => m.cat_id === cat && m.price <= g.cap).sort((a,b) => b.price - a.price).slice(0, n); ok.forEach(m => inPk.add(m.item_id)); return n - ok.length };
    needL = take(D.cold, g.lanh); needH = take(D.hot, g.nong);
    over = list.some(m => (m.cat_id === D.cold || m.cat_id === D.hot) && !inPk.has(m.item_id));
  }
  const perTable = (g ? g.price : 0) + list.filter(m => !inPk.has(m.item_id)).reduce((s,m) => s + m.price, 0);
  const ban = Math.max(1, p.ban || D.minBan || 1);
  const food = perTable * ban;
  const svc = D.svc != null ? Math.round(food * D.svc) : 0;
  const vat = D.vat != null ? Math.round((food + svc) * D.vat) : 0;
  const total = food + svc + vat;
  return { list, g, inPk, needL, needH, over, perTable, ban, food, svc, vat, total, perGuest: total / (ban * D.guests) };
}

/* ---------- vẽ trang ---------- */
const ICON = {
  plus: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
  check: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg>',
  x: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
  search: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg>',
  copy: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  phone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 0-2 2A16 16 0 0 1 3 6a2 2 0 0 0 2-2"/></svg>'
};
let ANH = {};
async function loadAnh(){
  try { const r = await fetch('../images/anh.json', { cache: 'no-cache' }); if (r.ok) ANH = (await r.json()).tiec || {} } catch (e) {}
}
const img = (f, cls, ma) => {
  const src = f ? TIEC.imageBase + f : ANH[ma] ? `${TIEC.imageBase}${ma}.webp?v=${ANH[ma]}` : '';
  return src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">` : '';
};
const tel = h => String(h || '').replace(/[^\d+]/g, '');

function renderTop(){
  const D = S.data, L = UI[S.lang];
  document.documentElement.lang = S.lang;
  document.querySelectorAll('.switch a').forEach(a => a.textContent = a.dataset[S.lang]);
  $('#title').textContent = D.P['ten_trang_' + S.lang] || D.P.ten_trang_vi || $('#title').textContent;
  document.title = $('#title').textContent + ' – Hotel Grand Saigon';
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
  const n = S.pick.ids.length;
  $('#t-set').textContent = L.tSet; $('#t-alc').textContent = L.tAlc;
  $('#t-build').innerHTML = esc(L.tBuild) + (n ? ` <span class="badge">${n}</span>` : '');
  document.querySelectorAll('.tabs button').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === S.tab));
  ['set','alc','build'].forEach(t => $('#p-' + t).hidden = t !== S.tab);
  const sv = D.svc != null ? Math.round(D.svc * 100) + '%' : '', va = D.vat != null ? Math.round(D.vat * 100) + '%' : '';
  $('#fnote').textContent = L.note(D.guests, sv, va);
  $('#fextra').textContent = D.P['ghi_chu_' + S.lang] || ''; $('#fextra').hidden = !$('#fextra').textContent;
  const h = D.P.hotline;
  $('#fhot').innerHTML = h ? `${esc(L.hot)}: <a href="tel:${esc(tel(h))}">${esc(h)}</a>` : ''; $('#fhot').hidden = !h;
  $('#notice').hidden = !S.offline; $('#notice').textContent = L.offline;
}

function renderChips(){
  const D = S.data, box = $('#chips');
  if (S.tab === 'set'){
    const price = t => { const s = D.sets.find(x => x.hang === t); return s ? money(s.price) : '' };
    box.innerHTML = D.tiers.map(t => `<button type="button" data-tier="${esc(t)}" class="${t === S.tier ? 'on' : ''}">${esc(t)}<small>${price(t)}</small></button>`).join('');
  } else if (S.tab === 'alc'){
    box.innerHTML = D.cats.map(c => `<button type="button" data-cat="${esc(c.cat_id)}" class="${c.cat_id === S.cat ? 'on' : ''}">${esc(c.ma_nhom)}. ${esc(T(c, 'ten'))}</button>`).join('');
  } else box.innerHTML = '';
}

function courseList(s){
  const D = S.data, g = D.goiById[s.goi], out = []; let pk = null;
  s.ids.forEach(id => {
    const m = D.byId[id];
    if (g && (m.cat_id === D.cold || m.cat_id === D.hot)){
      if (!pk){ pk = []; out.push({ step: T(g, 'ten'), dishes: pk }) }
      pk.push(T(m, 'ten'));
    } else out.push({ dishes: [T(m, 'ten')] });
  });
  return out.map(c => `<li>${c.step ? `<span class="step">${esc(c.step)}</span>` : ''}${c.dishes.map(d => `<span class="dish">${esc(d)}</span>`).join('')}</li>`).join('');
}
function renderSets(){
  const D = S.data, L = UI[S.lang];
  const list = D.sets.filter(s => !S.tier || s.hang === S.tier);
  $('#p-set').innerHTML = `<p class="lead">${esc(L.setLead)}</p><div class="sets">` + list.map(s => `
    <article class="set">
      ${img(s.anh, 'set-img', s.set_id)}
      <div class="set-hd">
        <h3>${esc(T(s, 'ten'))}</h3>
        <p class="price num"><b>${money(s.price)}</b><span>${esc(L.cur)} ${esc(L.perTable(D.guests))}</span></p>
        <p class="price num"><span>${L.approx} ${money(s.price / D.guests)} ${esc(L.perGuest)}</span></p>
      </div>
      <ol class="courses">${courseList(s)}</ol>
      <div class="set-ft"><button type="button" class="btn ghost wide" data-use="${esc(s.set_id)}">${esc(L.useSet)}</button></div>
    </article>`).join('') + '</div>';
}

function renderAlc(){
  const D = S.data, L = UI[S.lang], q = fold(S.q), picked = new Set(S.pick.ids);
  const cap = D.goi.length ? money(Math.max(...D.goi.map(g => g.cap))) : '';
  const pkBox = D.goi.length ? `<div class="pk"><h3>${esc(L.pkTitle)}</h3><p>${esc(L.pkLead)}</p><ul>${D.goi.map(g =>
      `<li><b>${esc(T(g, 'ten'))}</b> · ${money(g.price)} · ${esc(L.pkLine(g.lanh, g.nong))}</li>`).join('')}</ul><p>${esc(L.pkRule(cap))}</p></div>` : '';
  let html = `<div class="search" role="search">${ICON.search}<input id="q" type="search" autocomplete="off" placeholder="${esc(L.search)}" value="${esc(S.q)}" aria-label="${esc(L.search)}"></div>`;
  let any = false;
  D.cats.forEach(c => {
    const its = D.items.filter(m => m.cat_id === c.cat_id && (!q || fold(m.ten_vi + ' ' + m.ten_en).includes(q)));
    if (!its.length) return; any = true;
    if (c.cat_id === D.cold && !q) html += pkBox;
    html += `<section class="cat" id="c-${esc(c.cat_id)}"><h2>${esc(c.ma_nhom)}. ${esc(T(c, 'ten'))}<small>${esc(L.cur)} ${esc(L.perTable(D.guests))}</small></h2><div class="items">` +
      its.map(m => { const on = picked.has(m.item_id); return `
        <div class="item${m.off ? ' off' : ''}">
          ${img(m.anh, 'thumb', m.item_id)}
          <div class="nm"><b>${esc(T(m, 'ten'))}</b>${S.lang === 'vi' && m.ten_en ? `<small>${esc(m.ten_en)}</small>` : ''}${m.off ? `<span class="soldout">${esc(L.soldout)}</span>` : ''}</div>
          <span class="pr num">${money(m.price)}</span>
          <button type="button" class="add" data-pick="${esc(m.item_id)}" aria-pressed="${on}" aria-label="${esc(on ? L.remove : L.add)}: ${esc(T(m, 'ten'))}"${m.off ? ' disabled' : ''}>${on ? ICON.check : ICON.plus}</button>
        </div>` }).join('') + '</div></section>';
  });
  if (!any) html += `<p class="empty">${esc(L.noFound)}</p>`;
  $('#p-alc').innerHTML = html;
}

function renderBuild(){
  const D = S.data, L = UI[S.lang], r = calc(), p = S.pick;
  const from = D.sets.find(s => s.set_id === p.from);
  const groups = D.cats.map(c => ({ c, its: r.list.filter(m => m.cat_id === c.cat_id) })).filter(x => x.its.length);
  const pkStatus = !r.g ? '' : (r.needL || r.needH) ? `<p class="hint warn">${esc(L.pkNeed(r.needL, r.needH))}</p>` : `<p class="hint">${esc(L.pkOk)}</p>`;
  const sv = D.svc != null ? Math.round(D.svc * 100) + '%' : '', va = D.vat != null ? Math.round(D.vat * 100) + '%' : '';
  const sel = r.list.length ? groups.map(x => `<h4>${esc(x.c.ma_nhom)}. ${esc(T(x.c, 'ten'))}</h4>` + x.its.map(m => `
      <div class="it"><div class="nm">${esc(T(m, 'ten'))}${r.inPk.has(m.item_id) ? ` <span class="tag">${esc(L.inPk)}</span>` : ''}</div>
      <span class="pr num">${r.inPk.has(m.item_id) ? '' : money(m.price)}</span>
      <button type="button" class="rm" data-pick="${esc(m.item_id)}" aria-label="${esc(L.remove)}: ${esc(T(m, 'ten'))}">${ICON.x}</button></div>`).join('')).join('')
    : `<p class="empty">${esc(L.empty)}</p>`;
  $('#p-build').innerHTML = `<div class="build">
    <div>
      ${from ? `<p class="from">${esc(L.from(T(from, 'ten'), money(from.price)))}</p>` : ''}
      <div class="box">
        <div class="row"><h3 style="margin:0">${esc(L.tables)}</h3>
          <div class="stepper"><button type="button" data-ban="-1" aria-label="−">−</button><input id="ban" type="number" inputmode="numeric" min="1" value="${r.ban}" aria-label="${esc(L.tables)}"><button type="button" data-ban="1" aria-label="+">+</button></div></div>
        <p class="hint">${esc(L.guests(r.ban, D.guests))}${D.minBan ? ' · ' + esc(L.minTables(D.minBan)) : ''}</p>
        ${D.minBan && r.ban < D.minBan ? `<p class="hint warn">${esc(L.belowMin(D.minBan))}</p>` : ''}
      </div>
      ${D.goi.length ? `<div class="box"><h3>${esc(L.pkTitle)}</h3><div class="opts">
        <button type="button" data-goi="" aria-pressed="${!r.g}">${esc(L.noPk)}</button>
        ${D.goi.map(g => `<button type="button" data-goi="${esc(g.set_id)}" aria-pressed="${r.g === g}">${esc(T(g, 'ten'))}<small class="num">${money(g.price)} · ${esc(L.pkLine(g.lanh, g.nong))}</small></button>`).join('')}
        </div>${pkStatus}${r.g && r.over ? `<p class="hint">${esc(L.pkOver)}</p>` : ''}</div>` : ''}
      <div class="box sel"><h3>${esc(L.yourMenu)} (${r.list.length})</h3>${sel}</div>
    </div>
    <div class="side"><div class="box">
      <table class="sum"><tbody>
        <tr><td>${esc(L.foodTable)}</td><td>${money(r.perTable)}</td></tr>
        <tr><td>${esc(L.food)} (× ${r.ban})</td><td>${money(r.food)}</td></tr>
        <tr><td>${D.svc != null ? esc(L.svc(sv)) : esc(L.noSvc)}</td><td>${D.svc != null ? money(r.svc) : ''}</td></tr>
        <tr><td>${D.vat != null ? esc(L.vat(va)) : esc(L.noVat)}</td><td>${D.vat != null ? money(r.vat) : ''}</td></tr>
        <tr class="total"><td>${esc(L.total)}</td><td>${money(r.total)} ${esc(L.cur)}</td></tr>
        <tr class="pp"><td>${esc(L.perG)}</td><td>${L.approx} ${money(r.perGuest)}</td></tr>
      </tbody></table>
      <p class="disc">${esc(L.disc)}</p>
      <div class="acts">
        <button type="button" class="btn" id="copy"${r.list.length ? '' : ' disabled'}>${ICON.copy}${esc(L.copy)}</button>
        ${D.P.hotline ? `<a class="btn ghost" href="tel:${esc(tel(D.P.hotline))}">${ICON.phone}${esc(L.call)}</a>` : ''}
        <button type="button" class="btn ghost" id="clearAll"${r.list.length ? '' : ' disabled'}>${esc(L.clear)}</button>
      </div>
    </div></div>
  </div>`;
}

function renderBar(){
  const n = S.pick.ids.length, show = n > 0 && S.tab !== 'build';
  $('#bar').hidden = !show; document.body.classList.toggle('has-bar', show);
  if (!show) return;
  const L = UI[S.lang], r = calc();
  $('#barCount').textContent = L.dishes(n);
  $('#barSum').textContent = money(r.perTable) + ' ' + L.perTable(S.data.guests);
  $('#barGo').textContent = L.view;
}

function render(){
  renderTop(); renderChips();
  if (S.tab === 'set') renderSets(); else if (S.tab === 'alc') renderAlc(); else renderBuild();
  renderBar();
}

let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1800) }

function menuText(){
  const D = S.data, L = UI[S.lang], r = calc(), lines = [L.textHead, `${L.textTables}: ${r.ban} (${D.guests} ${S.lang === 'vi' ? 'khách/bàn' : 'guests/table'})`];
  if (r.g) lines.push(`${L.textPk}: ${T(r.g, 'ten')} – ${money(r.g.price)}`);
  r.list.forEach(m => lines.push(`- ${T(m, 'ten')}${r.inPk.has(m.item_id) ? ` (${L.inPk})` : ' – ' + money(m.price)}`));
  lines.push(`${L.foodTable}: ${money(r.perTable)}`);
  if (D.svc != null) lines.push(`${L.svc(Math.round(D.svc * 100) + '%')}: ${money(r.svc)}`);
  if (D.vat != null) lines.push(`${L.vat(Math.round(D.vat * 100) + '%')}: ${money(r.vat)}`);
  lines.push(`${L.total}: ${money(r.total)} ${L.cur}`, '', L.disc);
  return lines.join('\n');
}

/* ---------- thao tác ---------- */
function toggle(id){
  const i = S.pick.ids.indexOf(id);
  if (i >= 0) S.pick.ids.splice(i, 1); else { S.pick.ids.push(id); toast(UI[S.lang].added) }
  savePick();
}
function goTab(t){ S.tab = t; render(); window.scrollTo({ top: 0 }) }

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b || !S.data) return;
  if (b.dataset.lang){ S.lang = b.dataset.lang; store.set(LANGKEY, S.lang); render(); return }
  if (b.id === 'themeBtn'){ const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; store.set(THEMEKEY, t); document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#141316' : '#fdf8fc'; return }
  if (b.dataset.tab){ goTab(b.dataset.tab); return }
  if (b.dataset.tier !== undefined){ S.tier = b.dataset.tier; renderChips(); renderSets(); return }
  if (b.dataset.cat){ S.cat = b.dataset.cat; renderChips(); const el = document.getElementById('c-' + b.dataset.cat); if (el) el.scrollIntoView({ behavior: 'smooth' }); return }
  if (b.dataset.pick){ toggle(b.dataset.pick); if (S.tab === 'alc'){ renderAlc(); renderTop(); renderBar() } else render(); return }
  if (b.dataset.use){ const s = S.data.sets.find(x => x.set_id === b.dataset.use); S.pick.ids = [...s.ids]; S.pick.goi = s.goi || ''; S.pick.from = s.set_id; savePick(); goTab('build'); toast(UI[S.lang].loaded(T(s, 'ten'))); return }
  if (b.dataset.goi !== undefined){ S.pick.goi = b.dataset.goi; savePick(); render(); return }
  if (b.dataset.ban){ S.pick.ban = Math.max(1, calc().ban + Number(b.dataset.ban)); savePick(); render(); return }
  if (b.id === 'barGo'){ goTab('build'); return }
  if (b.id === 'copy'){ const t = menuText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(UI[S.lang].copied)).catch(() => window.prompt('', t)); return }
  if (b.id === 'clearAll'){ S.pick = { ids: [], goi: '', ban: S.pick.ban, from: '' }; savePick(); render(); toast(UI[S.lang].confirmClear); return }
});
document.addEventListener('input', e => {
  if (e.target.id === 'q'){ S.q = e.target.value; const pos = e.target.selectionStart; renderAlc(); const q = $('#q'); q.focus(); q.setSelectionRange(pos, pos) }
});
document.addEventListener('change', e => {
  if (e.target.id === 'ban'){ S.pick.ban = Math.max(1, parseInt(e.target.value, 10) || 1); savePick(); render() }
});

Promise.all([load(), loadAnh()]).then(([raw]) => {
  S.data = prepare(raw);
  S.tier = S.data.tiers[0] || '';
  S.cat = (S.data.cats[0] || {}).cat_id || '';
  S.pick.ids = S.pick.ids.filter(id => S.data.byId[id]);
  if (S.pick.ids.length) S.tab = 'set';
  $('#loading').hidden = true;
  render();
}).catch(() => { $('#loading').textContent = UI[S.lang].error });
}
