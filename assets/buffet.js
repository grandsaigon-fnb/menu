/* Grand Saigon – Menu Tiệc Buffet. JS thuần, không cần build.
   Dữ liệu: workbook "GrandSaigon_Tiec_Data" (chung với menu tiệc bàn): THAM_SO (các dòng buffet_*, phi_phuc_vu, vat, hotline),
   BUFFET_MENU (8 menu, giá / khách) và BUFFET_MON (món theo nhóm A–O của từng menu).
   Đọc theo thứ tự: link "Publish to web" -> bản lưu trên máy khách -> bản chép data/buffet/ trong repo.
   Menu cố định (đổi món phải tính lại giá, liên hệ bộ phận tiệc). Giá chỉ là ƯỚC TÍNH THAM KHẢO, không phải báo giá. */
{
const PUB = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=';
const BUFFET = {
  imageBase: '../images/tiec/',   // ảnh menu buffet: Drive Goc/Tiec, tên file = mã menu (vd BF700_01.webp)
  sheet: { tham_so: PUB + '0', menu: PUB + '5', mon: PUB + '6' },
  backup: { tham_so: '../data/buffet/tham_so.csv', menu: '../data/buffet/menu.csv', mon: '../data/buffet/mon.csv' }
};
const UI = {
  vi: { cur: 'VNĐ', perGuest: '/ khách',
        lead: 'Thực đơn buffet cố định theo từng mức giá. Muốn đổi món, vui lòng liên hệ bộ phận tiệc.',
        pick: 'Chọn menu này để ước tính', picked: 'Đang chọn để ước tính',
        estTitle: 'Ước tính chi phí', menu: 'Menu',
        adults: 'Người lớn', adultsSub: (a) => `Từ ${a} tuổi trở lên, 100% giá`,
        kids: 'Trẻ em', kidsSub: (f, a, r) => `Từ đủ ${f} đến dưới ${a} tuổi, ${r} giá`,
        free: 'Trẻ nhỏ', freeSub: (f, n) => `Dưới ${f} tuổi, miễn phí (tối đa ${n} bé / 1 người lớn)`,
        min: n => `Tối thiểu ${n} khách người lớn.`,
        belowMin: n => `Dưới ${n} khách người lớn: menu và giá trên không áp dụng tự động. Vui lòng liên hệ bộ phận tiệc để nhận báo giá riêng.`,
        overFree: n => `Số trẻ dưới tuổi miễn phí vượt mức ${n} bé / 1 người lớn. Vui lòng liên hệ bộ phận tiệc để được báo giá.`,
        lineA: (n, p) => `Người lớn: ${n} × ${p}`, lineK: (n, p) => `Trẻ em: ${n} × ${p}`, lineF: n => `Trẻ nhỏ miễn phí: ${n}`,
        food: 'Tiền buffet', svc: p => `Phí phục vụ (${p})`, vat: p => `VAT (${p})`,
        noSvc: 'Chưa gồm phí phục vụ', noVat: 'Chưa gồm VAT', total: 'Tổng ước tính',
        disc: 'Giá ước tính để tham khảo, không phải báo giá cuối cùng. Vui lòng liên hệ bộ phận tiệc để được tư vấn và báo giá chính thức.',
        copy: 'Sao chép', copied: 'Đã sao chép', call: 'Gọi bộ phận tiệc', hot: 'Bộ phận tiệc',
        guests: n => `${n} khách`, view: 'Xem ước tính',
        note: (s, v) => `Giá tính theo VNĐ cho 1 khách, chưa gồm ${s ? s + ' ' : ''}phí phục vụ và ${v ? v + ' ' : ''}VAT.`,
        offline: 'Đang xem bản lưu gần nhất do mất kết nối.', error: 'Chưa tải được menu. Vui lòng thử lại.',
        textHead: 'Ước tính tiệc buffet – Hotel Grand Saigon' },
  en: { cur: 'VND', perGuest: '/ guest',
        lead: 'Fixed buffet menus at each price level. To change dishes, please contact our banquet team.',
        pick: 'Estimate with this menu', picked: 'Selected for the estimate',
        estTitle: 'Cost estimate', menu: 'Menu',
        adults: 'Adults', adultsSub: (a) => `Aged ${a} and over, full price`,
        kids: 'Children', kidsSub: (f, a, r) => `Aged ${f} to under ${a}, ${r} of the price`,
        free: 'Young children', freeSub: (f, n) => `Under ${f}, free of charge (max ${n} per paying adult)`,
        min: n => `Minimum ${n} adult guests.`,
        belowMin: n => `For fewer than ${n} adult guests, these menus and prices do not apply automatically. Please contact our banquet team for a tailored quotation.`,
        overFree: n => `The number of young children exceeds ${n} per paying adult. Please contact our banquet team for a quotation.`,
        lineA: (n, p) => `Adults: ${n} × ${p}`, lineK: (n, p) => `Children: ${n} × ${p}`, lineF: n => `Young children (free): ${n}`,
        food: 'Buffet', svc: p => `Service charge (${p})`, vat: p => `VAT (${p})`,
        noSvc: 'Service charge not included', noVat: 'VAT not included', total: 'Estimated total',
        disc: 'This is an estimate for reference only, not a final quotation. Please contact our banquet team for advice and an official quotation.',
        copy: 'Copy', copied: 'Copied', call: 'Call banquet team', hot: 'Banquet team',
        guests: n => `${n} guest${n === 1 ? '' : 's'}`, view: 'View estimate',
        note: (s, v) => `Prices in VND per guest, excluding ${s ? s + ' ' : ''}service charge and ${v ? v + ' ' : ''}VAT.`,
        offline: 'You are viewing the last saved menu (offline).', error: 'The menu could not be loaded. Please try again.',
        textHead: 'Buffet estimate – Hotel Grand Saigon' }
};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const store = { get(k){ try { return localStorage.getItem(k) } catch { return null } }, set(k,v){ try { localStorage.setItem(k,v) } catch {} } };
const CACHE = 'gs-buffet-data', PICK = 'gs-buffet-pick', LANGKEY = 'gs-menu-lang', THEMEKEY = 'gs-menu-theme';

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
const num = v => Number(String(v || '').replace(/\D/g, '')) || 0;
const pct = v => { const s = String(v || '').trim().replace(',', '.'); if (!s) return null; const n = parseFloat(s); if (isNaN(n)) return null; return s.includes('%') || n > 1 ? n / 100 : n };
const hidden = s => fold(s) === 'an';
const pc = x => Math.round(x * 100) + '%';

const S = { lang: 'vi', tier: '', data: null, offline: false, pick: { menu: '', a: 0, k: 0, f: 0 } };
const saved = store.get(LANGKEY);
S.lang = saved === 'vi' || saved === 'en' ? saved : ((navigator.language || '').toLowerCase().startsWith('vi') ? 'vi' : 'en');
try { Object.assign(S.pick, JSON.parse(store.get(PICK) || '{}')) } catch {}
const T = (r, f) => r[f + '_' + S.lang] || r[f + '_vi'] || '';
const money = n => Math.round(n).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US');
const savePick = () => store.set(PICK, JSON.stringify(S.pick));

async function fetchAll(src){
  const keys = Object.keys(src);
  const texts = await Promise.all(keys.map(k => fetch(src[k], { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text() })));
  const d = Object.fromEntries(keys.map((k,i) => [k, parseCSV(texts[i])]));
  if (!d.menu.length || !d.mon.length) throw new Error('empty');
  return d;
}
async function load(){
  try { const d = await fetchAll(BUFFET.sheet); store.set(CACHE, JSON.stringify(d)); return d } catch (e) {
    const c = store.get(CACHE); if (c){ S.offline = true; return JSON.parse(c) }
  }
  return fetchAll(BUFFET.backup);
}
function prepare(raw){
  const P = Object.fromEntries(raw.tham_so.map(r => [r.khoa, r.gia_tri]));
  const menus = raw.menu.filter(m => !hidden(m.trang_thai)).sort((a,b) => num(a.thu_tu) - num(b.thu_tu)).map(m => ({ ...m, price: num(m.gia),
    dishes: raw.mon.filter(x => x.menu_id === m.menu_id).sort((a,b) => a.ma_nhom.localeCompare(b.ma_nhom) || num(a.thu_tu) - num(b.thu_tu)) }));
  const byId = Object.fromEntries(menus.map(m => [m.menu_id, m]));
  const tiers = [...new Set(menus.map(m => m.muc_gia || String(m.price)))];
  const rate = pct(P.buffet_ty_le_tre_em);
  return { P, menus, byId, tiers,
    min: num(P.buffet_khach_toi_thieu), ageFree: num(P.buffet_tuoi_mien_phi) || 6, ageAdult: num(P.buffet_tuoi_nguoi_lon) || 12,
    rate: rate == null ? 1 : rate, freeMax: P.buffet_mien_phi_moi_nguoi_lon === '' || P.buffet_mien_phi_moi_nguoi_lon == null ? Infinity : num(P.buffet_mien_phi_moi_nguoi_lon),
    svc: pct(P.phi_phuc_vu), vat: pct(P.vat) };
}
const tierOf = m => m.muc_gia || String(m.price);

/* Tiền buffet = người lớn × giá + trẻ em × (giá × tỷ lệ); trẻ nhỏ miễn phí. Phí phục vụ tính trên tiền buffet, VAT tính trên (tiền buffet + phí phục vụ). */
function calc(){
  const D = S.data, p = S.pick, m = D.byId[p.menu] || D.menus[0];
  const a = Math.max(0, p.a), k = Math.max(0, p.k), f = Math.max(0, p.f);
  const kidPrice = Math.round(m.price * D.rate);
  const food = a * m.price + k * kidPrice;
  const svc = D.svc != null ? Math.round(food * D.svc) : 0;
  const vat = D.vat != null ? Math.round((food + svc) * D.vat) : 0;
  const below = D.min && a < D.min, overFree = f > a * D.freeMax;
  return { m, a, k, f, kidPrice, food, svc, vat, total: food + svc + vat, below, overFree, ok: !below && !overFree && a > 0 };
}

const ICON = {
  copy: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  phone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 0-2 2A16 16 0 0 1 3 6a2 2 0 0 0 2-2"/></svg>'
};
let ANH = {};
async function loadAnh(){ try { const r = await fetch('../images/anh.json', { cache: 'no-cache' }); if (r.ok) ANH = (await r.json()).tiec || {} } catch (e) {} }
const img = (f, cls, ma) => {
  const src = f ? BUFFET.imageBase + f : ANH[ma] ? `${BUFFET.imageBase}${ma}.webp?v=${ANH[ma]}` : '';
  return src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">` : '';
};
const tel = h => String(h || '').replace(/[^\d+]/g, '');

function renderTop(){
  const D = S.data, L = UI[S.lang];
  document.documentElement.lang = S.lang;
  document.querySelectorAll('.switch a').forEach(a => a.textContent = a.dataset[S.lang]);
  $('#title').textContent = D.P['buffet_ten_trang_' + S.lang] || D.P.buffet_ten_trang_vi || $('#title').textContent;
  document.title = $('#title').textContent + ' – Hotel Grand Saigon';
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
  $('#fnote').textContent = L.note(D.svc != null ? pc(D.svc) : '', D.vat != null ? pc(D.vat) : '');
  $('#fextra').textContent = D.P['buffet_ghi_chu_' + S.lang] || D.P.buffet_ghi_chu_vi || ''; $('#fextra').hidden = !$('#fextra').textContent;
  const h = D.P.hotline;
  $('#fhot').innerHTML = h ? `${esc(L.hot)}: <a href="tel:${esc(tel(h))}">${esc(h)}</a>` : ''; $('#fhot').hidden = !h;
  $('#notice').hidden = !S.offline; $('#notice').textContent = L.offline;
  $('#chips').innerHTML = D.tiers.map(t => { const m = D.menus.find(x => tierOf(x) === t);
    return `<button type="button" data-tier="${esc(t)}" class="${t === S.tier ? 'on' : ''}">${money(m.price)}<small>${esc(L.cur)} ${esc(L.perGuest)}</small></button>` }).join('');
}

function renderMenus(){
  const D = S.data, L = UI[S.lang], r = calc();
  const list = D.menus.filter(m => tierOf(m) === S.tier);
  $('#menus').innerHTML = `<p class="lead">${esc(L.lead)}</p><div class="bmenus">` + list.map(m => {
    const groups = []; m.dishes.forEach(d => { const g = T(d, 'nhom'); if (!groups.length || groups[groups.length - 1].g !== g) groups.push({ g, ds: [] }); groups[groups.length - 1].ds.push(d) });
    const on = r.m === m;
    return `<article class="set${on ? ' on' : ''}">
      ${img(m.anh, 'set-img', m.menu_id)}
      <div class="set-hd">
        <h3>${esc(T(m, 'ten'))}</h3>
        <p class="price num"><b>${money(m.price)}</b><span>${esc(L.cur)} ${esc(L.perGuest)}</span></p>
      </div>
      <div class="groups">${groups.map(x => `<h4>${esc(x.g)}</h4><ul>${x.ds.map(d => `<li>${esc(T(d, 'ten'))}${S.lang === 'vi' && d.ten_en ? `<small>${esc(d.ten_en)}</small>` : ''}</li>`).join('')}</ul>`).join('')}</div>
      <div class="set-ft"><button type="button" class="btn ${on ? '' : 'ghost '}wide" data-menu="${esc(m.menu_id)}" aria-pressed="${on}">${esc(on ? L.picked : L.pick)}</button></div>
    </article>` }).join('') + '</div>';
}

function stepper(key, val, label){
  return `<div class="stepper"><button type="button" data-step="${key}" data-d="-1" aria-label="${esc(label)} −">−</button><input id="in-${key}" data-key="${key}" type="number" inputmode="numeric" min="0" value="${val}" aria-label="${esc(label)}"><button type="button" data-step="${key}" data-d="1" aria-label="${esc(label)} +">+</button></div>`;
}
function renderEst(){
  const D = S.data, L = UI[S.lang], r = calc();
  const tierName = m => `${money(m.price)} – ${T(m, 'ten')}`;
  $('#est').innerHTML = `<div class="box" id="estBox">
    <h3>${esc(L.estTitle)}</h3>
    <div class="cnt">
      <label><span class="hint" style="margin:0 0 4px;display:block">${esc(L.menu)}</span>
        <select class="msel" id="msel">${D.menus.map(m => `<option value="${esc(m.menu_id)}"${m === r.m ? ' selected' : ''}>${esc(tierName(m))} ${esc(L.perGuest)}</option>`).join('')}</select></label>
      <div class="row"><div><b>${esc(L.adults)}</b><small>${esc(L.adultsSub(D.ageAdult))}</small></div>${stepper('a', r.a, L.adults)}</div>
      <div class="row"><div><b>${esc(L.kids)}</b><small>${esc(L.kidsSub(D.ageFree, D.ageAdult, pc(D.rate)))}</small></div>${stepper('k', r.k, L.kids)}</div>
      <div class="row"><div><b>${esc(L.free)}</b><small>${esc(L.freeSub(D.ageFree, D.freeMax === Infinity ? '∞' : D.freeMax))}</small></div>${stepper('f', r.f, L.free)}</div>
    </div>
    <div id="estOut"></div>
    <div class="acts">
      <button type="button" class="btn" id="copy">${ICON.copy}${esc(L.copy)}</button>
      ${D.P.hotline ? `<a class="btn ghost" href="tel:${esc(tel(D.P.hotline))}">${ICON.phone}${esc(L.call)}</a>` : ''}
    </div>
  </div>`;
  renderOut();
}
/* phần kết quả vẽ riêng, để gõ số khách không làm mất ô nhập */
function renderOut(){
  const D = S.data, L = UI[S.lang], r = calc();
  $('#estOut').innerHTML = `
    ${D.min ? `<p class="hint">${esc(L.min(D.min))}</p>` : ''}
    ${r.below ? `<p class="stop">${esc(L.belowMin(D.min))}</p>` : r.overFree ? `<p class="stop">${esc(L.overFree(D.freeMax))}</p>` : ''}
    ${r.ok ? `<table class="sum" style="margin-top:12px"><tbody>
      <tr><td>${esc(L.lineA(r.a, money(r.m.price)))}</td><td>${money(r.a * r.m.price)}</td></tr>
      ${r.k ? `<tr><td>${esc(L.lineK(r.k, money(r.kidPrice)))}</td><td>${money(r.k * r.kidPrice)}</td></tr>` : ''}
      ${r.f ? `<tr><td>${esc(L.lineF(r.f))}</td><td>0</td></tr>` : ''}
      <tr><td>${esc(L.food)}</td><td>${money(r.food)}</td></tr>
      <tr><td>${D.svc != null ? esc(L.svc(pc(D.svc))) : esc(L.noSvc)}</td><td>${D.svc != null ? money(r.svc) : ''}</td></tr>
      <tr><td>${D.vat != null ? esc(L.vat(pc(D.vat))) : esc(L.noVat)}</td><td>${D.vat != null ? money(r.vat) : ''}</td></tr>
      <tr class="total"><td>${esc(L.total)}</td><td>${money(r.total)} ${esc(L.cur)}</td></tr>
    </tbody></table>` : ''}
    <p class="disc">${esc(L.disc)}</p>
`;
  $('#copy').disabled = !r.ok;
}
function renderBar(){
  const L = UI[S.lang], r = calc(), box = $('#estBox');
  const wide = window.matchMedia('(min-width:1100px)').matches;
  const show = !wide && !!box && box.getBoundingClientRect().top > window.innerHeight;
  $('#bar').hidden = !show; document.body.classList.toggle('has-bar', show);
  if (!show) return;
  $('#barCount').textContent = `${money(r.m.price)} · ${L.guests(r.a + r.k + r.f)}`;
  $('#barSum').textContent = r.ok ? `${L.approx || '≈'} ${money(r.total)} ${L.cur}` : '';
  $('#barGo').textContent = L.view;
}
function render(){ renderTop(); renderMenus(); renderEst(); renderBar() }

let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1800) }
function estText(){
  const D = S.data, L = UI[S.lang], r = calc(), lines = [L.textHead, `${L.menu}: ${money(r.m.price)} ${L.cur} ${L.perGuest} – ${T(r.m, 'ten')}`];
  let g = ''; r.m.dishes.forEach(d => { const n = T(d, 'nhom'); if (n !== g){ lines.push('', n); g = n } lines.push('- ' + T(d, 'ten')) });
  lines.push('', `${L.lineA(r.a, money(r.m.price))}: ${money(r.a * r.m.price)}`);
  if (r.k) lines.push(`${L.lineK(r.k, money(r.kidPrice))}: ${money(r.k * r.kidPrice)}`);
  if (r.f) lines.push(L.lineF(r.f));
  if (D.svc != null) lines.push(`${L.svc(pc(D.svc))}: ${money(r.svc)}`);
  if (D.vat != null) lines.push(`${L.vat(pc(D.vat))}: ${money(r.vat)}`);
  lines.push(`${L.total}: ${money(r.total)} ${L.cur}`, '', L.disc);
  return lines.join('\n');
}
function setCount(key, v){ S.pick[key] = Math.max(0, v | 0); savePick(); const i = $('#in-' + key); if (i && i.value !== String(S.pick[key])) i.value = S.pick[key]; renderOut(); renderBar() }

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b || !S.data) return;
  if (b.dataset.lang){ S.lang = b.dataset.lang; store.set(LANGKEY, S.lang); render(); return }
  if (b.id === 'themeBtn'){ const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; store.set(THEMEKEY, t); document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#141316' : '#fdf8fc'; return }
  if (b.dataset.tier !== undefined){ S.tier = b.dataset.tier; if (tierOf(calc().m) !== S.tier){ S.pick.menu = S.data.menus.find(m => tierOf(m) === S.tier).menu_id; savePick() } render(); window.scrollTo({ top: 0 }); return }
  if (b.dataset.menu){ S.pick.menu = b.dataset.menu; savePick(); renderMenus(); renderEst(); renderBar();
    if (!window.matchMedia('(min-width:1100px)').matches) $('#estBox').scrollIntoView({ behavior: 'smooth' }); return }
  if (b.dataset.step){ setCount(b.dataset.step, S.pick[b.dataset.step] + Number(b.dataset.d)); return }
  if (b.id === 'barGo'){ $('#estBox').scrollIntoView({ behavior: 'smooth' }); return }
  if (b.id === 'copy'){ const t = estText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(UI[S.lang].copied)).catch(() => window.prompt('', t)); return }
});
document.addEventListener('change', e => {
  if (e.target.id === 'msel'){ S.pick.menu = e.target.value; const m = S.data.byId[S.pick.menu]; S.tier = tierOf(m); savePick(); render(); return }
  if (e.target.dataset.key) setCount(e.target.dataset.key, parseInt(e.target.value, 10) || 0);
});
window.addEventListener('scroll', () => { if (S.data) renderBar() }, { passive: true });
window.addEventListener('resize', () => { if (S.data) renderBar() });

Promise.all([load(), loadAnh()]).then(([raw]) => {
  S.data = prepare(raw);
  if (!S.data.byId[S.pick.menu]) S.pick.menu = (S.data.menus[0] || {}).menu_id || '';
  if (!S.pick.a) S.pick.a = S.data.min || 50;
  S.tier = tierOf(S.data.byId[S.pick.menu]);
  $('#loading').hidden = true;
  render();
}).catch(() => { $('#loading').textContent = UI[S.lang].error });
}
