/* Grand Saigon QR Menu – đọc CSV (Google Sheet), hiển thị menu. JS thuần, không cần build. */
{
const C = window.MENU_CONFIG;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold = s => String(s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
const CACHE = 'gs-menu-' + C.outlet, LANGKEY = 'gs-menu-lang', THEMEKEY = 'gs-menu-theme';
const store = { get(k){ try { return localStorage.getItem(k) } catch { return null } },
                set(k,v){ try { localStorage.setItem(k,v) } catch {} } };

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

/* trang_thai: OUTLETS/MENUS/CATEGORIES = Hiện/Ẩn; ITEMS = Đang bán/Hết món/Ẩn */
const status = s => { const v = fold(s); return v === 'an' ? 'hidden' : v === 'het mon' ? 'soldout' : 'on' };
const num = v => String(v || '').replace(/\D/g, '');   // CSV locale vi_VN có thể ra 180.000
const S = { lang: null, data: null, menu: null, q: '', offline: false, dich: {}, auto: false };
const savedLang = store.get(LANGKEY);
/* Lần đầu: theo ngôn ngữ điện thoại của khách, không có trong danh sách thì tiếng Anh */
const phoneLang = () => { for (const l of (navigator.languages || [navigator.language || ''])) { const c = l.toLowerCase().slice(0, 2); if (C.langs.includes(c)) return c } return 'en' };
S.lang = C.langs.includes(savedLang) ? savedLang : phoneLang();

/* Bản dịch tab DICH: S.dich[ngôn ngữ][mã] = { ten, mo_ta, ok }. Mã: item_id, cat_id, menu_id, outlet_id; trường khác của outlet: LNG:phu_de */
const rowKey = r => r.item_id || r.cat_id || r.menu_id || r.outlet_id || '';
function dichOf(row, f){
  const D = S.dich[S.lang]; if (!D) return null;
  const k = rowKey(row);
  const e = f === 'ten' || f === 'mo_ta' ? D[k] : D[k + ':' + f];
  const v = e && (f === 'mo_ta' ? e.mo_ta : e.ten);
  if (!v) return null;
  if (!e.ok) S.auto = true;
  return v;
}
const T = (row, f) => row[f + '_' + S.lang] || dichOf(row, f) || row[f + '_' + C.fallbackLang] || row[f + '_vi'] || '';
const U = k => C.ui[S.lang]?.[k] ?? C.ui[C.fallbackLang][k];
const money = n => (Number(num(n)) / (C.priceDivisor || 1)).toLocaleString(S.lang === 'vi' ? 'vi-VN' : 'en-US', { maximumFractionDigits: 1 });
const unit = u => { const x = C.units[fold(u).trim()] || C.units[(u||'').trim()]; return x ? (x[S.lang] || x.en) : u };

/* Giờ phục vụ menu: cột gio_bat_dau, gio_ket_thuc (HH:MM). Trống = theo giờ mở cửa outlet. */
const mins = t => { const m = /^(\d{1,2})[:h.](\d{2})$/.exec((t || '').trim()); return m ? +m[1] * 60 + +m[2] : null };
const hhmm = t => { const v = mins(t); return v == null ? '' : String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0') };
function nowMins(){
  const p = new Intl.DateTimeFormat('en-GB', { timeZone: C.timeZone, hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date());
  return +p.find(x => x.type === 'hour').value * 60 + +p.find(x => x.type === 'minute').value;
}
const hasHours = m => mins(m.gio_bat_dau) != null && mins(m.gio_ket_thuc) != null;
const hoursText = m => hhmm(m.gio_bat_dau) + ' – ' + hhmm(m.gio_ket_thuc);
function openNow(m){
  if (!hasHours(m)) return true;
  const s = mins(m.gio_bat_dau), e = mins(m.gio_ket_thuc), n = nowMins();
  return e > s ? n >= s && n < e : n >= s || n < e;   // e <= s: qua đêm
}

async function fetchAll(src){
  const keys = Object.keys(src);
  const texts = await Promise.all(keys.map(k => fetch(src[k], { cache: 'no-cache' }).then(r => { if (!r.ok) throw new Error(r.status); return r.text() })));
  const d = Object.fromEntries(keys.map((k,i) => [k, parseCSV(texts[i])]));
  if (!d.items || !d.items.length) throw new Error('empty');
  return d;
}

async function load(){
  const useSheet = C.sheet && Object.values(C.sheet).every(Boolean);
  if (useSheet){
    try {
      const d = await fetchAll(C.sheet);
      store.set(CACHE, JSON.stringify({ t: Date.now(), d }));
      return d;
    } catch (e) {
      const c = store.get(CACHE);
      if (c){ S.offline = true; return JSON.parse(c).d }
      S.offline = true;               // Sheet lỗi, máy chưa có bản lưu: dùng bản dự phòng
    }
  }
  return fetchAll(C.backup);          // chưa nối Sheet: bản chép trong data/ là nguồn chính
}

/* Ảnh món: images/anh.json do bộ đồng bộ Drive tự ghi (mã món -> phiên bản ảnh).
   Cột anh trong Sheet vẫn ưu tiên nếu có ghi; trống thì tìm ảnh theo mã món. */
let ANH = {};
async function loadAnh(){
  try { const r = await fetch(C.imageBase + 'anh.json', { cache: 'no-cache' }); if (r.ok) ANH = (await r.json()).mon || {} } catch (e) {}
}
const imgSrc = it => it.anh ? C.imageBase + it.anh : ANH[it.item_id] ? `${C.imageBase}mon/${it.item_id}.webp?v=${ANH[it.item_id]}` : '';

/* Tab DICH không bắt buộc: lỗi thì thử bản chép data/dich.csv, vẫn lỗi thì chỉ còn Việt/Anh */
async function loadDich(){
  if (!C.dich) return;
  for (const url of [C.dich.sheet, C.dich.backup].filter(Boolean)){
    try {
      const r = await fetch(url, { cache: 'no-cache' }); if (!r.ok) continue;
      const rows = parseCSV(await r.text()).filter(x => x.ma && x.ngon_ngu);
      if (!rows.length) continue;
      const D = {};
      for (const x of rows){
        const l = x.ngon_ngu.toLowerCase();
        (D[l] ||= {})[x.ma] = { ten: x.ten, mo_ta: x.mo_ta, ok: fold(x.trang_thai) === 'da duyet' };
      }
      S.dich = D; return;
    } catch {}
  }
}

function prep(d){
  const outlet = d.outlets.find(o => o.slug === C.outlet) || d.outlets[0] || {};
  const menus = d.menus.filter(m => m.outlet_id === outlet.outlet_id && status(m.trang_thai) !== 'hidden').sort((a,b) => (+a.thu_tu||0) - (+b.thu_tu||0));
  const cats = d.categories.filter(c => status(c.trang_thai) !== 'hidden')
    .sort((a,b) => (a.ma_nhom || '').localeCompare(b.ma_nhom || '', 'en', { numeric: true }));
  const items = d.items.filter(i => status(i.trang_thai) !== 'hidden')
    .sort((a,b) => (+a.thu_tu||0) - (+b.thu_tu||0));
  return { outlet, menus, cats, items };
}

function tagsHTML(it, out){
  const list = (it.nhan || '').split(',').map(s => s.trim()).filter(Boolean);
  const html = list.map(t => { const m = C.tags[t]; return `<span class="tag ${m ? m.kind : ''}">${esc(m ? (m[S.lang] || m.en) : t)}</span>` });
  if (out) html.unshift(`<span class="tag out">${esc(U('soldout'))}</span>`);
  return html.length ? `<div class="tags">${html.join('')}</div>` : '';
}

function priceHTML(it){
  const units = (it.don_vi_gia || '').split('/').map(s => s.trim()).filter(Boolean);
  const g1 = num(it.gia), g2 = num(it.gia_2);
  if (g1 && g2) return `<div class="price"><span>${money(g1)} / ${money(g2)}</span>${units.length ? `<small>${esc(units.map(unit).join(' / '))}</small>` : ''}</div>`;
  const p = g1 || g2;
  if (!p) return '';
  const u = units.length === 1 ? units[0] : !g1 ? units[1] : '';
  return `<div class="price"><span>${money(p)}</span>${u ? `<small>${esc(unit(u))}</small>` : ''}</div>`;
}

function itemHTML(it, wine){
  const out = status(it.trang_thai) === 'soldout';
  const other = S.lang === 'vi' ? it.ten_en : S.lang === 'en' ? it.ten_vi : it.ten_en;
  const name = T(it, 'ten');
  const desc = T(it, 'mo_ta');
  const meta = wine ? [T(it, 'vung'), it.giong_nho].filter(Boolean).join(' · ') : '';
  const src = imgSrc(it);
  return `<article class="card${out ? ' soldout' : ''}${src ? ' img' : ''}">
    <div class="txt">
      <div class="row">
        <h3>${esc(name)}${wine && it.nien_vu ? ` <span class="yr">${esc(it.nien_vu)}</span>` : ''}${!wine && other && other !== name ? `<span class="alt">${esc(other)}</span>` : ''}</h3>
        ${priceHTML(it)}
      </div>
      ${meta ? `<p class="meta">${esc(meta)}</p>` : ''}
      ${desc ? `<p class="desc">${esc(desc)}</p>` : ''}
      ${tagsHTML(it, out)}
    </div>
     ${src ? `<img src="${esc(src)}" alt="" loading="lazy" onerror="this.parentNode.classList.remove('img');this.remove()">` : ''}
  </article>`;
}

function render(){
  const P = prep(S.data);
  S.auto = false;
  document.documentElement.lang = S.lang;
  langUI();
  $('#q').placeholder = U('search');
  $('#clear').setAttribute('aria-label', U('clear'));
  $('#clear').hidden = !S.q;

  const o = P.outlet || {};
  $('#oname').textContent = T(o, 'ten');
  $('#osub').textContent = T(o, 'phu_de');

  if (!P.menus.find(m => m.ma_link === S.menu)) S.menu = (P.menus.find(openNow) || P.menus[0])?.ma_link;
  $('#tabs').innerHTML = P.menus.map(m => `<a href="#${esc(m.ma_link)}" class="${openNow(m) ? '' : 'off'}" ${m.ma_link === S.menu && !S.q ? 'aria-current="page"' : ''}>${esc(T(m, 'ten'))}${hasHours(m) ? `<small>${esc(hoursText(m))}</small>` : ''}</a>`).join('');
  centerTab();
  const cm = P.menus.find(m => m.ma_link === S.menu);
  const mh = $('#mhours');
  mh.hidden = !!S.q || !cm || !hasHours(cm);
  if (cm && hasHours(cm)){
    const open = openNow(cm);
    mh.className = 'mhours' + (open ? '' : ' warn');
    mh.textContent = (open ? '' : U('closedNow') + '. ') + U('served') + ' ' + hoursText(cm);
  }

  let sections = [];
  if (S.q){
    const q = fold(S.q);
    for (const m of P.menus) for (const c of P.cats.filter(c => c.menu_id === m.menu_id)){
      const its = P.items.filter(i => i.cat_id === c.cat_id && [i.ten_vi, i.ten_en, T(i, 'ten')].some(t => fold(t).includes(q)));
      if (its.length) sections.push({ c, m, its });
    }
  } else {
    const m = P.menus.find(m => m.ma_link === S.menu);
    if (m) for (const c of P.cats.filter(c => c.menu_id === m.menu_id)){
      const its = P.items.filter(i => i.cat_id === c.cat_id);
      if (its.length) sections.push({ c, m, its });
    }
  }
  $('#cats').innerHTML = S.q ? '' : sections.map(s => `<button type="button" data-id="${esc(s.c.cat_id)}">${esc(T(s.c, 'ten'))}</button>`).join('');
  $('#list').innerHTML = sections.length ? sections.map(s => `<section class="cat" id="c-${esc(s.c.cat_id)}">
      <h2>${esc(T(s.c, 'ten'))}${S.q ? `<small>${esc(T(s.m, 'ten'))}</small>` : ''}</h2>
      ${s.its.map(i => itemHTML(i, s.m.loai === 'vang')).join('')}
    </section>`).join('') : `<p class="empty">${esc(U(P.menus.length ? 'empty' : 'soon'))}</p>`;

  $('#fhours').textContent = T(o, 'gio_mo_cua');
  $('#fallergy').textContent = U('allergy');
  /* cột hotline: số ngắn (≤ 5 chữ số) là máy lẻ nội bộ, hiện "Máy lẻ 66"; số dài là điện thoại, bấm gọi được */
  const ph = (o.hotline || '').trim(), isExt = ph && ph.replace(/\D/g, '').length <= 5;
  const tel = '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2"/></svg>';
  $('#fhot').innerHTML = !ph ? '' : isExt ? `${tel}${esc(U('ext'))} ${esc(ph)}`
    : `${tel}<a href="tel:${esc(ph.replace(/[^\d+]/g, ''))}">${esc(ph)}</a>`;
  $('#fnote').textContent = T(o, 'ghi_chu_thue');
  const timed = P.menus.filter(hasHours);
  $('#fmenus').innerHTML = timed.length ? `<b>${esc(U('menuHours'))}</b>` + timed.map(m => `<span>${esc(T(m, 'ten'))}: ${esc(hoursText(m))}</span>`).join('') : '';
  $('#fmenus').hidden = !timed.length;
  /* Dòng báo: mất mạng (cảnh báo), bản xem thử, hoặc bản dịch tự động chưa duyệt */
  const note = [S.offline && U('offline'), !S.offline && C.sampleNotice && U('sample'), S.auto && U('auto')].filter(Boolean);
  $('#notice').hidden = !note.length;
  $('#notice').className = 'notice' + (S.offline ? ' warn' : '');
  $('#notice').textContent = note.join(' ');
  measure(); spy();
}

function centerTab(){
  const tabs = $('#tabs'), at = tabs.querySelector('[aria-current]');
  if (!at) return edges(tabs);
  const r = at.getBoundingClientRect(), t = tabs.getBoundingClientRect();
  tabs.scrollLeft += (r.left + r.width / 2) - (t.left + t.width / 2);
  edges(tabs);
}
document.fonts?.ready.then(() => { if (S.data){ centerTab(); measure() } });
/* Thanh tab nhiều menu: mờ dần ở mép còn nội dung để khách biết vuốt ngang được */
function edges(el){
  el.classList.toggle('more-l', el.scrollLeft > 4);
  el.classList.toggle('more-r', el.scrollLeft + el.clientWidth < el.scrollWidth - 4);
}
$('#tabs').addEventListener('scroll', e => edges(e.target), { passive: true });

/* Thanh nhóm món: nhảy tới nhóm, tô sáng nhóm đang xem */
function measure(){ document.documentElement.style.setProperty('--stick', ($('.sticky').offsetHeight + 8) + 'px') }
let ticking = false;
function spy(){
  const bar = $('#cats'), btns = [...bar.children]; if (!btns.length) return;
  const top = $('.sticky').offsetHeight + 24;
  let cur = btns[0].dataset.id;
  for (const s of document.querySelectorAll('section.cat')) if (s.getBoundingClientRect().top <= top) cur = s.id.slice(2);
  for (const b of btns){
    const on = b.dataset.id === cur;
    if (on && !b.classList.contains('on') && !wide.matches) bar.scrollTo({ left: b.offsetLeft - bar.offsetLeft - bar.clientWidth / 2 + b.offsetWidth / 2, behavior: 'smooth' });
    b.classList.toggle('on', on);
  }
}
addEventListener('scroll', () => { if (!ticking){ ticking = true; requestAnimationFrame(() => { spy(); ticking = false }) } }, { passive: true });
/* Màn hình rộng (tablet ngang, máy tính ≥ 1100px): ô tìm món + nhóm món dời sang cột trái, dính khi cuộn.
   Điện thoại và tablet dọc giữ nguyên bố cục cũ. */
const wide = matchMedia('(min-width: 1100px)');
function layout(){
  let side = $('#side');
  if (wide.matches && !side){
    side = document.createElement('aside'); side.id = 'side'; side.className = 'side';
    side.append($('.search'), $('#cats')); $('main').prepend(side);
  } else if (!wide.matches && side){
    $('.sticky .wrap').append($('#cats')); $('#list').before($('.search')); side.remove();
  }
  measure(); if (S.data) spy();
}
wide.addEventListener ? wide.addEventListener('change', layout) : wide.addListener(layout);
layout();
addEventListener('resize', () => { measure(); edges($('#tabs')) });

$('#cats').addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  document.getElementById('c-' + b.dataset.id)?.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
});
/* Nút ngôn ngữ: 1 nút nhỏ ở đầu trang, bấm mở bảng chọn từ dưới lên */
const sheet = $('#langs');
function langUI(){
  $('#langCode').textContent = C.langShort[S.lang] || S.lang.toUpperCase();
  $('#langBtn').setAttribute('aria-label', U('language') + ': ' + C.langNames[S.lang]);
  $('#langTitle').textContent = U('language');
  $('#langClose').setAttribute('aria-label', U('close'));
  $('#themeBtn').setAttribute('aria-label', U('theme'));
  $('#langList').innerHTML = C.langs.map(l => `<button type="button" data-l="${l}" lang="${l}" aria-pressed="${l === S.lang}"><span>${esc(C.langNames[l])}</span><svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12 5 5 9-10"/></svg></button>`).join('');
}
$('#langBtn').addEventListener('click', () => { langUI(); sheet.showModal ? sheet.showModal() : sheet.setAttribute('open', '') });
const closeSheet = () => sheet.close ? sheet.close() : sheet.removeAttribute('open');
$('#langClose').addEventListener('click', closeSheet);
sheet.addEventListener('click', e => {
  if (e.target === sheet) return closeSheet();        // bấm ra ngoài bảng
  const b = e.target.closest('button[data-l]'); if (!b) return;
  S.lang = b.dataset.l; store.set(LANGKEY, S.lang); closeSheet(); if (S.data) render(); else langUI();
});

/* Nút sáng / tối: mặc định theo tông của outlet (data-theme trong HTML), khách đổi thì nhớ cho lần sau */
const root = document.documentElement;
function themeUI(){
  const dark = root.dataset.theme === 'dark';
  $('#themeBtn').setAttribute('aria-pressed', dark);
  const m = document.querySelector('meta[name=theme-color]');
  if (m) m.content = getComputedStyle(root).getPropertyValue('--bg').trim();
}
$('#themeBtn').addEventListener('click', () => {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  store.set(THEMEKEY, root.dataset.theme); themeUI();
});
themeUI(); langUI();
function route(){ S.menu = location.hash.slice(1) || S.menu; if (S.q){ S.q = ''; $('#q').value = '' } if (S.data){ render(); scrollTo(0, Math.min(scrollY, $('main').offsetTop - $('.sticky').offsetHeight)) } }
addEventListener('hashchange', route);
$('#q').addEventListener('input', e => { S.q = e.target.value.trim(); render() });
$('#clear').addEventListener('click', () => { $('#q').value = ''; S.q = ''; render(); $('#q').focus() });

S.menu = location.hash.slice(1) || null;
Promise.all([load(), loadDich(), loadAnh()]).then(([d]) => { S.data = d; render(); setInterval(() => { if (!S.q) render() }, 60000) })
  .catch(() => { $('#list').innerHTML = `<p class="err">${esc(U('error'))}</p>` });
}
