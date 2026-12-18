/* Grand Saigon – Menu Cơm Đoàn (khách đoàn, công ty, sự kiện). JS thuần, không cần build.
   Dữ liệu: workbook "GrandSaigon_Tiec_Data" (chung với tiệc bàn và buffet): THAM_SO (các dòng comdoan_*, hotline),
   COMDOAN_MENU (thực đơn, giá bán nett / bàn) và COMDOAN_MON (9 món theo nhóm A–F của từng thực đơn).
   Đọc theo thứ tự: link "Publish to web" -> bản lưu trên máy khách -> bản chép data/com-doan/ trong repo.
   Hiện giá nett (đã gồm phí phục vụ và VAT) và giá ++ = nett / ((1+phí PV)(1+VAT)), vd 5% và 8% -> chia 1,134. Ước tính chỉ để tham khảo, không phải báo giá. */
{
const PUB = 'https://docs.google.com/spreadsheets/d/e/2PACX-1vSFP_-90hQqtEDAB09f4XkA7pmBKvUHWhe9wcxa4turxXd4VP6TNOubYBNMATXX04zcCGBpo93_wMWY/pub?single=true&output=csv&gid=';
const CD = {
  imageBase: '../images/tiec/',   // ảnh thực đơn: Drive Goc/Tiec, tên file = mã thực đơn (vd CD01.webp)
  sheet: { tham_so: PUB + '0', menu: PUB + '7', mon: PUB + '8' },
  backup: { tham_so: '../data/com-doan/tham_so.csv', menu: '../data/com-doan/menu.csv', mon: '../data/com-doan/mon.csv' }
};
const UI = {
  vi: { cur: 'VNĐ', perTable: '/ bàn', nett: 'nett',
        lead: n => `Thực đơn cố định 9 món cho 1 bàn ${n} khách. Muốn đổi món, vui lòng liên hệ bộ phận tiệc.`,
        pick: 'Chọn thực đơn này để ước tính', picked: 'Đang chọn để ước tính',
        estTitle: 'Ước tính chi phí', menu: 'Thực đơn', tables: 'Số bàn', tablesSub: n => `${n} khách / bàn`,
        min: (b, g) => `Tối thiểu ${b} bàn (${g} khách).`,
        belowMin: b => `Dưới ${b} bàn: vui lòng liên hệ bộ phận tiệc để được tư vấn.`,
        line: (n, p) => `${n} bàn × ${p}`, guests: n => `Khoảng ${n} khách`,
        incl: 'Đã gồm phí phục vụ và VAT', total: 'Tổng ước tính (nett)', pp: '++', sub: 'Tiền ăn (giá ++)',
        svc: p => `Phí phục vụ (${p})`, vat: p => `VAT (${p})`, ppNote: 'Giá ++ chưa gồm phí phục vụ và VAT',
        disc: 'Giá ước tính để tham khảo, không phải báo giá cuối cùng. Vui lòng liên hệ bộ phận tiệc để được tư vấn và báo giá chính thức.',
        copy: 'Sao chép', copied: 'Đã sao chép', call: 'Gọi bộ phận tiệc', hot: 'Bộ phận tiệc',
        bar: n => `${n} bàn`, view: 'Xem ước tính',
        note: (n, s, v) => `Giá tính theo VNĐ cho 1 bàn ${n} khách. Giá nett đã gồm ${s} phí phục vụ và ${v} VAT; giá ++ chưa gồm.`,
        offline: 'Đang xem bản lưu gần nhất do mất kết nối.', error: 'Chưa tải được menu. Vui lòng thử lại.',
        textHead: 'Ước tính cơm đoàn – Hotel Grand Saigon' },
  en: { cur: 'VND', perTable: '/ table', nett: 'nett',
        lead: n => `Fixed 9-course set menus for a table of ${n}. To change dishes, please contact our banquet team.`,
        pick: 'Estimate with this menu', picked: 'Selected for the estimate',
        estTitle: 'Cost estimate', menu: 'Menu', tables: 'Tables', tablesSub: n => `${n} guests per table`,
        min: (b, g) => `Minimum ${b} table${b === 1 ? '' : 's'} (${g} guests).`,
        belowMin: b => `For fewer than ${b} table${b === 1 ? '' : 's'}, please contact our banquet team.`,
        line: (n, p) => `${n} table${n === 1 ? '' : 's'} × ${p}`, guests: n => `About ${n} guests`,
        incl: 'Service charge and VAT included', total: 'Estimated total (nett)', pp: '++', sub: 'Food (++ price)',
        svc: p => `Service charge (${p})`, vat: p => `VAT (${p})`, ppNote: '++ price excludes service charge and VAT',
        disc: 'This is an estimate for reference only, not a final quotation. Please contact our banquet team for advice and an official quotation.',
        copy: 'Copy', copied: 'Copied', call: 'Call banquet team', hot: 'Banquet team',
        bar: n => `${n} table${n === 1 ? '' : 's'}`, view: 'View estimate',
        note: (n, s, v) => `Prices in VND per table of ${n}. Nett prices include ${s} service charge and ${v} VAT; ++ prices exclude them.`,
        offline: 'You are viewing the last saved menu (offline).', error: 'The menu could not be loaded. Please try again.',
        textHead: 'Group meal estimate – Hotel Grand Saigon' }
};

const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const store = { get(k){ try { return localStorage.getItem(k) } catch { return null } }, set(k,v){ try { localStorage.setItem(k,v) } catch {} } };
const CACHE = 'gs-comdoan-data', PICK = 'gs-comdoan-pick', LANGKEY = 'gs-menu-lang', THEMEKEY = 'gs-menu-theme';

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
const hidden = s => fold(s) === 'an';
const pct = v => { const s = String(v || '').trim().replace(',', '.'); if (!s) return null; const n = parseFloat(s); if (isNaN(n)) return null; return s.includes('%') || n > 1 ? n / 100 : n };
const pc = x => Math.round(x * 1000) / 10 + '%';

const S = { lang: 'vi', tier: '', data: null, offline: false, pick: { menu: '', b: 0 } };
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
  if (!d.menu.length || !d.mon.length || !('menu_id' in d.menu[0])) throw new Error('empty');
  return d;
}
async function load(){
  try { const d = await fetchAll(CD.sheet); store.set(CACHE, JSON.stringify(d)); return d } catch (e) {
    const c = store.get(CACHE); if (c){ S.offline = true; return JSON.parse(c) }
  }
  return fetchAll(CD.backup);
}
function prepare(raw){
  const P = Object.fromEntries(raw.tham_so.map(r => [r.khoa, r.gia_tri]));
  const menus = raw.menu.filter(m => !hidden(m.trang_thai) && num(m.gia)).sort((a,b) => num(a.thu_tu) - num(b.thu_tu)).map(m => ({ ...m, price: num(m.gia),
    dishes: raw.mon.filter(x => x.menu_id === m.menu_id).sort((a,b) => a.ma_nhom.localeCompare(b.ma_nhom) || num(a.thu_tu) - num(b.thu_tu)) }));
  const byId = Object.fromEntries(menus.map(m => [m.menu_id, m]));
  const tiers = [...new Set(menus.map(m => m.price))].sort((a,b) => a - b);
  const svc = pct(P.phi_phuc_vu) ?? 0.05, vat = pct(P.vat) ?? 0.08;
  menus.forEach(m => m.pp = Math.round(m.price / ((1 + svc) * (1 + vat))));
  return { P, menus, byId, tiers, svc, vat, guests: num(P.comdoan_so_khach_moi_ban) || 10, min: P.comdoan_ban_toi_thieu === '' ? 0 : (num(P.comdoan_ban_toi_thieu) || 1) };
}

function calc(){
  const D = S.data, m = D.byId[S.pick.menu] || D.menus[0], b = Math.max(0, S.pick.b | 0);
  const below = b < Math.max(1, D.min);
  const sub = b * m.pp, total = b * m.price, svc = Math.round(sub * D.svc), vat = total - sub - svc;
  return { m, b, sub, svc, vat, total, below, ok: !below };
}

const ICON = {
  copy: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg>',
  phone: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 0-2 2A16 16 0 0 1 3 6a2 2 0 0 0 2-2"/></svg>'
};
let ANH = {};
async function loadAnh(){ try { const r = await fetch('../images/anh.json', { cache: 'no-cache' }); if (r.ok) ANH = (await r.json()).tiec || {} } catch (e) {} }
const img = (f, cls, ma) => {
  const src = f ? CD.imageBase + f : ANH[ma] ? `${CD.imageBase}${ma}.webp?v=${ANH[ma]}` : '';
  return src ? `<img class="${cls}" src="${esc(src)}" alt="" loading="lazy" onerror="this.remove()">` : '';
};
const tel = h => String(h || '').replace(/[^\d+]/g, '');

function renderTop(){
  const D = S.data, L = UI[S.lang];
  document.documentElement.lang = S.lang;
  document.querySelectorAll('.switch a').forEach(a => a.textContent = a.dataset[S.lang]);
  $('#title').textContent = D.P['comdoan_ten_trang_' + S.lang] || D.P.comdoan_ten_trang_vi || $('#title').textContent;
  document.title = $('#title').textContent + ' – Hotel Grand Saigon';
  document.querySelectorAll('.seg button').forEach(b => b.setAttribute('aria-pressed', b.dataset.lang === S.lang));
  $('#fnote').textContent = L.note(D.guests, pc(D.svc), pc(D.vat));
  $('#fextra').textContent = D.P['comdoan_ghi_chu_' + S.lang] || D.P.comdoan_ghi_chu_vi || ''; $('#fextra').hidden = !$('#fextra').textContent;
  const h = D.P.hotline;
  $('#fhot').innerHTML = h ? `${esc(L.hot)}: <a href="tel:${esc(tel(h))}">${esc(h)}</a>` : ''; $('#fhot').hidden = !h;
  $('#notice').hidden = !S.offline; $('#notice').textContent = L.offline;
  $('#chips').innerHTML = D.tiers.map(t => `<button type="button" data-tier="${t}" class="${t === S.tier ? 'on' : ''}">${money(t)}<small>${esc(L.cur)} ${esc(L.perTable)}</small></button>`).join('');
}

function renderMenus(){
  const D = S.data, L = UI[S.lang], r = calc();
  const list = D.menus.filter(m => m.price === S.tier);
  $('#menus').innerHTML = `<p class="lead">${esc(L.lead(D.guests))}</p><div class="bmenus">` + list.map(m => {
    const groups = []; m.dishes.forEach(d => { const g = T(d, 'nhom'); if (!groups.length || groups[groups.length - 1].g !== g) groups.push({ g, ds: [] }); groups[groups.length - 1].ds.push(d) });
    const on = r.m === m;
    return `<article class="set${on ? ' on' : ''}">
      ${img(m.anh, 'set-img', m.menu_id)}
      <div class="set-hd">
        <h3>${esc(T(m, 'ten'))}</h3>
        <p class="price num"><b>${money(m.price)}</b><span>${esc(L.cur)} ${esc(L.nett)} ${esc(L.perTable)}</span></p>
        <p class="price num pp"><b>${money(m.pp)}</b><span>${esc(L.cur)}${esc(L.pp)} ${esc(L.perTable)}</span></p>
      </div>
      <div class="groups">${groups.map(x => `<h4>${esc(x.g)}</h4><ul>${x.ds.map(d => `<li>${esc(T(d, 'ten'))}${S.lang === 'vi' && d.ten_en ? `<small>${esc(d.ten_en)}</small>` : ''}</li>`).join('')}</ul>`).join('')}</div>
      <div class="set-ft"><button type="button" class="btn ${on ? '' : 'ghost '}wide" data-menu="${esc(m.menu_id)}" aria-pressed="${on}">${esc(on ? L.picked : L.pick)}</button></div>
    </article>` }).join('') + '</div>';
}

function renderEst(){
  const D = S.data, L = UI[S.lang], r = calc();
  $('#est').innerHTML = `<div class="box" id="estBox">
    <h3>${esc(L.estTitle)}</h3>
    <div class="cnt">
      <label><span class="hint" style="margin:0 0 4px;display:block">${esc(L.menu)}</span>
        <select class="msel" id="msel">${D.menus.map(m => `<option value="${esc(m.menu_id)}"${m === r.m ? ' selected' : ''}>${esc(T(m, 'ten'))} – ${money(m.price)} ${esc(L.perTable)}</option>`).join('')}</select></label>
      <div class="row"><div><b>${esc(L.tables)}</b><small>${esc(L.tablesSub(D.guests))}</small></div>
        <div class="stepper"><button type="button" data-step="b" data-d="-1" aria-label="${esc(L.tables)} −">−</button><input id="in-b" data-key="b" type="number" inputmode="numeric" min="0" value="${r.b}" aria-label="${esc(L.tables)}"><button type="button" data-step="b" data-d="1" aria-label="${esc(L.tables)} +">+</button></div></div>
    </div>
    <div id="estOut"></div>
    <div class="acts">
      <button type="button" class="btn" id="copy">${ICON.copy}${esc(L.copy)}</button>
      ${D.P.hotline ? `<a class="btn ghost" href="tel:${esc(tel(D.P.hotline))}">${ICON.phone}${esc(L.call)}</a>` : ''}
    </div>
  </div>`;
  renderOut();
}
function renderOut(){
  const D = S.data, L = UI[S.lang], r = calc(), mn = Math.max(1, D.min);
  $('#estOut').innerHTML = `
    <p class="hint">${esc(L.min(mn, mn * D.guests))}</p>
    ${r.below ? `<p class="stop">${esc(L.belowMin(mn))}</p>` : `<table class="sum" style="margin-top:12px"><tbody>
      <tr><td>${esc(L.line(r.b, money(r.m.pp) + L.pp))}<small style="display:block">${esc(L.guests(r.b * D.guests))}</small></td><td>${money(r.sub)}</td></tr>
      <tr><td>${esc(L.svc(pc(D.svc)))}</td><td>${money(r.svc)}</td></tr>
      <tr><td>${esc(L.vat(pc(D.vat)))}</td><td>${money(r.vat)}</td></tr>
      <tr class="total"><td>${esc(L.total)}</td><td>${money(r.total)} ${esc(L.cur)}</td></tr>
    </tbody></table>`}
    <p class="disc">${esc(L.disc)}</p>`;
  $('#copy').disabled = !r.ok;
}
function renderBar(){
  const L = UI[S.lang], r = calc(), box = $('#estBox');
  const wide = window.matchMedia('(min-width:1100px)').matches;
  const show = !wide && !!box && box.getBoundingClientRect().top > window.innerHeight;
  $('#bar').hidden = !show; document.body.classList.toggle('has-bar', show);
  if (!show) return;
  $('#barCount').textContent = `${T(r.m, 'ten')} · ${L.bar(r.b)}`;
  $('#barSum').textContent = r.ok ? ` ≈ ${money(r.total)} ${L.cur}` : '';
  $('#barGo').textContent = L.view;
}
function render(){ renderTop(); renderMenus(); renderEst(); renderBar() }

let toastT;
function toast(msg){ const t = $('#toast'); t.textContent = msg; t.hidden = false; clearTimeout(toastT); toastT = setTimeout(() => t.hidden = true, 1800) }
function estText(){
  const D = S.data, L = UI[S.lang], r = calc(), lines = [L.textHead, `${T(r.m, 'ten')}: ${money(r.m.price)} ${L.cur} ${L.nett} / ${money(r.m.pp)} ${L.cur}${L.pp} ${L.perTable}`];
  let g = ''; r.m.dishes.forEach(d => { const n = T(d, 'nhom'); if (n !== g){ lines.push('', n); g = n } lines.push('- ' + T(d, 'ten')) });
  lines.push('', `${L.line(r.b, money(r.m.pp) + L.pp)} (${L.guests(r.b * D.guests)}): ${money(r.sub)}`, `${L.svc(pc(S.data.svc))}: ${money(r.svc)}`, `${L.vat(pc(S.data.vat))}: ${money(r.vat)}`, `${L.total}: ${money(r.total)} ${L.cur}`, '', L.disc);
  return lines.join('\n');
}
function setCount(v){ S.pick.b = Math.max(0, v | 0); savePick(); const i = $('#in-b'); if (i && i.value !== String(S.pick.b)) i.value = S.pick.b; renderOut(); renderBar() }

document.addEventListener('click', e => {
  const b = e.target.closest('button,a'); if (!b || !S.data) return;
  if (b.dataset.lang){ S.lang = b.dataset.lang; store.set(LANGKEY, S.lang); render(); return }
  if (b.id === 'themeBtn'){ const d = document.documentElement, t = d.dataset.theme === 'dark' ? 'light' : 'dark'; d.dataset.theme = t; store.set(THEMEKEY, t); document.querySelector('meta[name=theme-color]').content = t === 'dark' ? '#141316' : '#fdf8fc'; return }
  if (b.dataset.tier !== undefined){ S.tier = Number(b.dataset.tier); if (calc().m.price !== S.tier){ S.pick.menu = S.data.menus.find(m => m.price === S.tier).menu_id; savePick() } render(); window.scrollTo({ top: 0 }); return }
  if (b.dataset.menu){ S.pick.menu = b.dataset.menu; savePick(); renderMenus(); renderEst(); renderBar();
    if (!window.matchMedia('(min-width:1100px)').matches) $('#estBox').scrollIntoView({ behavior: 'smooth' }); return }
  if (b.dataset.step){ setCount(S.pick.b + Number(b.dataset.d)); return }
  if (b.id === 'barGo'){ $('#estBox').scrollIntoView({ behavior: 'smooth' }); return }
  if (b.id === 'copy'){ const t = estText(); (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(() => toast(UI[S.lang].copied)).catch(() => window.prompt('', t)); return }
});
document.addEventListener('change', e => {
  if (e.target.id === 'msel'){ S.pick.menu = e.target.value; S.tier = S.data.byId[S.pick.menu].price; savePick(); render(); return }
  if (e.target.dataset.key) setCount(parseInt(e.target.value, 10) || 0);
});
window.addEventListener('scroll', () => { if (S.data) renderBar() }, { passive: true });
window.addEventListener('resize', () => { if (S.data) renderBar() });

Promise.all([load(), loadAnh()]).then(([raw]) => {
  S.data = prepare(raw);
  if (!S.data.byId[S.pick.menu]) S.pick.menu = (S.data.menus[0] || {}).menu_id || '';
  if (!S.pick.b) S.pick.b = Math.max(1, S.data.min);
  S.tier = S.data.byId[S.pick.menu].price;
  $('#loading').hidden = true;
  render();
}).catch(() => { $('#loading').textContent = UI[S.lang].error });
}
