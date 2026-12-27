'use strict';
/* Abu's Kitchen (Catering & Events, Goa) — all client-side. Pure logic first (testable in Node), UI below. */

const CATS = ['Rice/Biryani', 'Gravy', 'Starter', 'Dessert', 'Goan Special'];
const ICATS = ['Produce', 'Meat', 'Grocery', 'Spices', 'Dairy', 'Disposables'];
const UNITS = ['kg', 'g', 'L', 'ml', 'pcs'];
const ing = (name, cat, qty, unit, note = '') => ({ name, cat, qty, unit, note });

const SAMPLE = [
  { id: 'biryani', name: 'Chicken Dum Biryani', cat: 'Rice/Biryani', unit: 'plates', baseQty: 50, ings: [
    ing('Basmati Rice', 'Grocery', 5, 'kg', 'Soak 30 min'),
    ing('Chicken (curry cut)', 'Meat', 7.5, 'kg', 'Marinate 4 hrs'),
    ing('Onions', 'Produce', 3, 'kg', 'Thin slice & fry (birista)'),
    ing('Curd', 'Dairy', 1.5, 'kg'),
    ing('Ghee', 'Dairy', 500, 'g'),
    ing('Refined Oil', 'Grocery', 750, 'ml'),
    ing('Ginger Garlic Paste', 'Grocery', 400, 'g'),
    ing('Green Chillies', 'Produce', 150, 'g', 'Slit'),
    ing('Mint Leaves', 'Produce', 200, 'g'),
    ing('Coriander Leaves', 'Produce', 200, 'g'),
    ing('Lemon', 'Produce', 10, 'pcs'),
    ing('Biryani Masala', 'Spices', 150, 'g'),
    ing('Red Chilli Powder', 'Spices', 100, 'g'),
    ing('Saffron', 'Spices', 2, 'g', 'Soak in warm milk'),
    ing('Milk', 'Dairy', 250, 'ml'),
    ing('Salt', 'Grocery', 250, 'g'),
  ] },
  { id: 'hydgravy', name: 'Hyderabadi Gravy', cat: 'Gravy', unit: 'kg', baseQty: 5, ings: [
    ing('Onions', 'Produce', 2, 'kg', 'Brown fry & grind'),
    ing('Tomatoes', 'Produce', 1.5, 'kg', 'Puree'),
    ing('Cashew Nuts', 'Grocery', 250, 'g', 'Soak & grind'),
    ing('Curd', 'Dairy', 500, 'g', 'Whisk'),
    ing('Refined Oil', 'Grocery', 500, 'ml'),
    ing('Ginger Garlic Paste', 'Grocery', 200, 'g'),
    ing('Red Chilli Powder', 'Spices', 60, 'g'),
    ing('Coriander Powder', 'Spices', 60, 'g'),
    ing('Garam Masala', 'Spices', 30, 'g'),
    ing('Fresh Cream', 'Dairy', 250, 'ml'),
    ing('Coriander Leaves', 'Produce', 100, 'g'),
    ing('Salt', 'Grocery', 100, 'g'),
  ] },
  { id: 'xacuti', name: 'Goan Chicken Xacuti', cat: 'Goan Special', unit: 'plates', baseQty: 50, ings: [
    ing('Chicken (curry cut)', 'Meat', 6, 'kg'),
    ing('Grated Coconut', 'Produce', 2, 'kg', 'Roast till brown'),
    ing('Onions', 'Produce', 2, 'kg', 'Slice; half roasted for masala'),
    ing('Kashmiri Red Chillies', 'Spices', 100, 'g', 'Dry roast'),
    ing('Coriander Seeds', 'Spices', 80, 'g'),
    ing('Poppy Seeds (Khus Khus)', 'Spices', 50, 'g'),
    ing('Cumin Seeds', 'Spices', 20, 'g'),
    ing('Black Peppercorns', 'Spices', 15, 'g'),
    ing('Cloves', 'Spices', 10, 'g'),
    ing('Cinnamon', 'Spices', 10, 'g'),
    ing('Star Anise', 'Spices', 10, 'g'),
    ing('Nutmeg', 'Spices', 2, 'pcs'),
    ing('Tamarind', 'Grocery', 100, 'g', 'Soak in warm water'),
    ing('Ginger Garlic Paste', 'Grocery', 250, 'g'),
    ing('Refined Oil', 'Grocery', 500, 'ml'),
    ing('Salt', 'Grocery', 120, 'g'),
  ] },
  { id: 'chicken65', name: 'Chicken 65', cat: 'Starter', unit: 'plates', baseQty: 50, ings: [
    ing('Boneless Chicken', 'Meat', 5, 'kg', 'Cut 1 inch cubes'),
    ing('Curd', 'Dairy', 500, 'g'),
    ing('Corn Flour', 'Grocery', 400, 'g'),
    ing('Rice Flour', 'Grocery', 200, 'g'),
    ing('Ginger Garlic Paste', 'Grocery', 200, 'g'),
    ing('Kashmiri Chilli Powder', 'Spices', 80, 'g'),
    ing('Curry Leaves', 'Produce', 100, 'g'),
    ing('Refined Oil', 'Grocery', 3, 'L', 'For deep frying'),
    ing('Salt', 'Grocery', 80, 'g'),
  ] },
  { id: 'gulabjamun', name: 'Gulab Jamun', cat: 'Dessert', unit: 'plates', baseQty: 100, ings: [
    ing('Khoya (Mawa)', 'Dairy', 2, 'kg'),
    ing('Maida', 'Grocery', 300, 'g'),
    ing('Sugar', 'Grocery', 4, 'kg', 'Syrup'),
    ing('Ghee', 'Dairy', 2, 'L', 'For frying'),
    ing('Cardamom Powder', 'Spices', 20, 'g'),
  ] },
];

// Every quantity is normalised to g / ml / pcs so identical ingredients add up across dishes.
const TO_BASE = { kg: [1000, 'g'], g: [1, 'g'], L: [1000, 'ml'], ml: [1, 'ml'], pcs: [1, 'pcs'] };
function toBase(qty, unit) { const [m, b] = TO_BASE[unit] || [1, unit]; return [qty * m, b]; }
function fmt(q, b) {
  const r = n => +n.toFixed(2);
  if (b === 'g') return q >= 1000 ? `${r(q / 1000)} kg` : `${r(q)} g`;
  if (b === 'ml') return q >= 1000 ? `${r(q / 1000)} L` : `${r(q)} ml`;
  if (b === 'pcs') return `${Math.ceil(q - 1e-9)} pcs`;
  return `${r(q)} ${b}`;
}
function scaleItem(dish, qty) {
  const f = qty / dish.baseQty;
  return dish.ings.map(i => { const [q, b] = toBase(i.qty * f, i.unit); return { ...i, q, b }; });
}
function consolidate(lines) {
  const m = new Map();
  for (const l of lines) {
    const k = l.name.trim().toLowerCase() + '|' + l.b;
    const e = m.get(k);
    if (e) e.q += l.q; else m.set(k, { name: l.name.trim(), cat: l.cat, q: l.q, b: l.b });
  }
  const rank = c => { const i = ICATS.indexOf(c); return i < 0 ? 99 : i; };
  return [...m.values()].sort((a, b) => rank(a.cat) - rank(b.cat) || a.name.localeCompare(b.name));
}
function compute(order, dishes) {
  const parts = order.items
    .map(it => ({ dish: dishes.find(d => d.id === it.dishId), qty: +it.qty || 0 }))
    .filter(p => p.dish && p.qty > 0)
    .map(p => ({ ...p, lines: scaleItem(p.dish, p.qty) }));
  return { parts, total: consolidate(parts.flatMap(p => p.lines)) };
}
// Total prep weight of scaled lines: solids and liquids kept apart (pcs excluded).
function prepWeight(lines) {
  const sum = b => lines.filter(l => l.b === b).reduce((s, l) => s + l.q, 0);
  const w = sum('g'), v = sum('ml');
  return [w && fmt(w, 'g'), v && fmt(v, 'ml')].filter(Boolean).join(' + ') || '—';
}
function totalsLine(parts) {
  const sum = u => +parts.filter(p => p.dish.unit === u).reduce((s, p) => s + p.qty, 0).toFixed(2);
  return [sum('plates') && `${sum('plates')} plates`, sum('kg') && `${sum('kg')} kg`].filter(Boolean).join(' + ') || '0';
}

const CAT_LABEL = { Meat: 'Meat & Seafood', Spices: 'Spices & Masala' };

// Staff & logistics from the guest count (banquet ratios: 1 waiter per 32 guests, etc.).
// shortcut: ratios are fixed here, move them to Settings if different events need different ratios.
function staffPlan(guests, dishCount) {
  const g = Math.max(0, Math.round(+guests || 0)); if (!g) return null;
  const up = (per, min) => Math.max(min, Math.ceil(g / per));
  return {
    staff: [['Head cook', 1], ['Waiters', up(32, 6)], ['Frymen', up(250, 1)], ['Kitchen helpers', up(150, 2)], ['Washing (akkas)', up(200, 2)]],
    logistics: [['Tempo trips', up(350, 1)], ['Chafing dishes', dishCount + 2]],
    supplies: [['Plate & cup sets', Math.ceil(g * 1.15)], ['Drinking water', `${Math.ceil(g * 1.5)} L`]],
  };
}
// WhatsApp number for wa.me: digits only, Indian 10-digit numbers get 91. '' means "pick the contact in WhatsApp".
function waPhone(p) {
  let d = String(p || '').replace(/\D/g, '').replace(/^0+/, '');
  if (d.length === 10) d = '91' + d;
  return d.length >= 11 && d.length <= 15 ? d : '';
}
function fmtDate(d) {
  const t = d ? new Date(d + 'T00:00') : null;
  return t && !isNaN(t) ? t.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) : (d || '-');
}
// One WhatsApp message per vendor (categories sharing a number are merged) + a duty roster for the staff lead.
function dispatchList(order, dishes, vendors = {}, biz = "Abu's Kitchen") {
  const { parts, total } = compute(order, dishes);
  const g = Math.round(+order.guests || 0), plan = staffPlan(g, parts.length), forG = g ? ` (${g} guests)` : '';
  const head = title => [`*${title} - ${String(biz || "Abu's Kitchen").toUpperCase()}*`, `📅 *Date:* ${fmtDate(order.date)}`];
  const cats = [...new Set(total.map(l => l.cat))];
  if (plan && !cats.includes('Disposables')) cats.push('Disposables');
  const groups = new Map();
  for (const c of cats) {
    const phone = waPhone(vendors[c]), k = phone || c;
    if (!groups.has(k)) groups.set(k, { phone, cats: [] });
    groups.get(k).cats.push(c);
  }
  const out = [...groups.values()].map(gr => {
    const lines = [...head('ORDER'), `📍 *Deliver to:* ${order.deliverTo || order.venue || '-'}`];
    if (order.deliverBy) lines.push(`⏰ *Deliver by:* ${order.deliverBy} sharp`);
    let count = 0;
    for (const c of gr.cats) {
      const items = total.filter(l => l.cat === c).map(l => `• ${l.name}: ${fmt(l.q, l.b)}`);
      if (c === 'Disposables' && plan) plan.supplies.forEach(([k, v]) => items.push(`• ${k}: ${v}`));
      count += items.length;
      lines.push('', `*${(CAT_LABEL[c] || c).toUpperCase()}${forG}:*`, ...items);
    }
    lines.push('', '_Please reply "ACCEPTED" to confirm._');
    return { key: gr.cats.map(c => CAT_LABEL[c] || c).join(' + '), phone: gr.phone, count, text: lines.join('\n') };
  });
  if (plan) {
    const lines = [...head('DUTY ROSTER'), `📍 *Venue:* ${order.venue || '-'}`];
    if (order.reportAt) lines.push(`⏰ *Reporting:* ${order.reportAt} sharp`);
    if (order.dress) lines.push(`👔 *Dress code:* ${order.dress}`);
    lines.push('', `*CREW${forG}:*`, ...plan.staff.map(([k, n]) => `• ${k}: ${n}`), '', '_Please confirm the attendance list._');
    out.push({ key: 'Staff lead', phone: waPhone(vendors.Staff), count: plan.staff.length, text: lines.join('\n') });
  }
  return out;
}

// Costing: prices are ₹ per kg / L / pc, saved once per item (name + base unit) and reused for every order.
const priceKey = l => l.name.trim().toLowerCase() + '|' + l.b;
const PRICE_UNIT = { g: 'kg', ml: 'L', pcs: 'pc' };
function costing(total, prices = {}, { staff = 0, other = 0, profit = 0, plates = 0 } = {}) {
  const lines = total.map(l => {
    const rate = Math.max(0, +prices[priceKey(l)] || 0);
    return { ...l, rate, amount: rate * (l.b === 'pcs' ? Math.ceil(l.q - 1e-9) : l.q / 1000) };
  });
  const food = lines.reduce((s, l) => s + l.amount, 0);
  const cost = food + Math.max(0, +staff || 0) + Math.max(0, +other || 0);
  const quote = cost * (1 + Math.max(0, +profit || 0) / 100);
  return { lines, missing: lines.filter(l => !l.rate).length, food, cost, quote, profit: quote - cost,
    perPlate: plates ? cost / plates : 0, pricePerPlate: plates ? quote / plates : 0 };
}
const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');

if (typeof module !== 'undefined') module.exports = { toBase, fmt, scaleItem, consolidate, compute, totalsLine, prepWeight, staffPlan, waPhone, dispatchList, costing, rupees, SAMPLE };

/* ---------------- UI ---------------- */
const KEY = 'caterprep.v1';
let S, view = 'dish', editing = null, heroHas = null;
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const opts = (list, sel) => list.map(v => `<option${v === sel ? ' selected' : ''}>${esc(v)}</option>`).join('');
const dishById = id => S.dishes.find(d => d.id === id);
const blankOrder = () => ({ id: uid(), event: '', date: new Date().toISOString().slice(0, 10), venue: '', time: '', items: [],
  guests: '', deliverBy: '', deliverTo: '', reportAt: '', dress: '', sent: {}, staffCost: '', otherCost: '', profit: 30 });
// Order text fields bound to inputs (older saved orders simply lack the newer ones).
const FIELDS = [['#oEvent', 'event'], ['#oDate', 'date'], ['#oVenue', 'venue'], ['#oTime', 'time'], ['#oDeliverBy', 'deliverBy'], ['#oDeliverTo', 'deliverTo'], ['#oReport', 'reportAt'], ['#oDress', 'dress']];
const VENDOR_FIELDS = [['Produce', 'Vegetables & produce'], ['Meat', 'Meat & seafood'], ['Grocery', 'Grocery / kirana'], ['Spices', 'Spices & masala'], ['Dairy', 'Dairy'], ['Disposables', 'Disposables'], ['Staff', 'Staff lead (duty roster)']];

function load() {
  try { S = JSON.parse(localStorage.getItem(KEY)); } catch { S = null; }
  if (!S || !Array.isArray(S.dishes)) S = { biz: "Abu's Kitchen", dishes: structuredClone(SAMPLE), orders: [], cur: blankOrder() };
  S.vendors ||= {};
  S.prices ||= {};
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(S)); }
  catch (e) { alert('Could not save on this device (storage full?). Export a backup now.\n' + e.message); }
}

function renderOrder() {
  const o = S.cur;
  FIELDS.forEach(([sel, k]) => { $(sel).value = o[k] || ''; });
  $('#oGuests').value = o.guests || '';
  $('#dishPick').innerHTML = S.dishes.map(d => `<option value="${esc(d.id)}">${esc(d.name)} (per ${d.baseQty} ${d.unit})</option>`).join('');
  $('#items').innerHTML = o.items.map((it, i) => {
    const d = dishById(it.dishId);
    if (!d) return '';
    const step = d.unit === 'kg' ? 1 : 5;
    const notes = d.ings.filter(g => g.note).length;
    return `<div class="item" data-i="${i}">
      <div class="item-head">
        <div class="item-title"><h3>${esc(d.name)}</h3>${badge(d.cat)}</div>
        <button data-act="del" class="rm" aria-label="Remove ${esc(d.name)}"><svg viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18"/></svg></button>
      </div>
      <div class="item-meta"><b class="item-prep"></b><span>${d.ings.length} ingredients${notes ? ` · ${notes} prep notes` : ''} · base ${d.baseQty} ${d.unit}</span></div>
      <div class="item-ctl">
        <div class="stepper"><button data-n="-${step}" aria-label="Decrease by ${step}">−</button>
          <input type="number" min="0" step="any" inputmode="decimal" value="${it.qty}" aria-label="Quantity in ${d.unit}"><span class="unit">${d.unit}</span>
          <button data-n="${step}" aria-label="Increase by ${step}">+</button></div>
        <div class="chips"><button data-n="10">+10</button><button data-n="25">+25</button><button data-n="50">+50</button></div>
      </div></div>`;
  }).join('') || '<div class="empty"><b>Your menu is empty</b>Choose a dish above and tap “+ Add Dish”.</div>';
  // Hero collapses once the menu has dishes; only re-decided when that changes, so a manual toggle sticks.
  const has = o.items.length > 0;
  if (has !== heroHas) { heroHas = has; $('#hero').open = !has && matchMedia('(min-width: 761px)').matches; }
  renderResults();
}

const catCls = c => `b${Math.max(0, CATS.indexOf(c))}`;
const dot = c => `<span class="dot ${catCls(c)}" aria-hidden="true"></span>`;
const badge = c => `<span class="badge ${catCls(c)}"><span class="dot" aria-hidden="true"></span>${esc(c)}</span>`;
function renderOps() {
  const n = compute(S.cur, S.dishes).parts.length, plan = staffPlan(S.cur.guests, n);
  $('#staffPill').textContent = plan ? `${plan.staff.reduce((s, [, c]) => s + c, 0)} staff · ${S.cur.guests} guests` : 'Set guests';
  const grp = (title, rows) => `<div class="res-group"><p class="cat">${title}</p><ul class="lines">${rows.map(([k, v]) => `<li><div class="ln"><span>${esc(k)}</span><i></i><b>${esc(v)}</b></div></li>`).join('')}</ul></div>`;
  $('#staffBody').innerHTML = plan
    ? `<div class="ops">${grp('Crew', plan.staff)}${grp('Logistics', plan.logistics)}${grp('Supplies', plan.supplies)}</div>`
    : '<div class="empty"><b>How many guests?</b>Enter the guest count in Event Details to see waiters, cooks, helpers and supplies.</div>';
  const sent = S.cur.sent || {};
  $('#dispatch').innerHTML = dispatchList(S.cur, S.dishes, S.vendors, S.biz).map(m => `<div class="vrow"><div><b>${esc(m.key)}</b>
    <small>${m.count} ${m.key === 'Staff lead' ? 'role' : 'item'}${m.count === 1 ? '' : 's'} · ${m.phone ? '+' + m.phone : 'no number saved'}${sent[m.key] ? ` · <span class="sent">✓ Sent ${esc(sent[m.key])}</span>` : ''}</small></div>
    <button class="btn-cta sm" data-key="${esc(m.key)}">${sent[m.key] ? 'Resend' : 'Send'}</button></div>`).join('')
    || '<div class="empty"><b>Nothing to send yet</b>Add dishes, or enter the guest count for the staff roster.</div>';
}
// Plates to divide the cost by: the guest count, else the biggest plate dish.
const costPlates = parts => +S.cur.guests || Math.max(0, ...parts.filter(p => p.dish.unit === 'plates').map(p => p.qty));
function renderCost(rows = true) {
  const { parts, total } = compute(S.cur, S.dishes), plates = costPlates(parts), o = S.cur;
  const c = costing(total, S.prices, { staff: o.staffCost, other: o.otherCost, profit: o.profit ?? 30, plates });
  document.querySelectorAll('#costInputs [data-c]').forEach(el => { if (el !== document.activeElement) el.value = o[el.dataset.c] ?? (el.dataset.c === 'profit' ? 30 : ''); });
  $('#costPill').textContent = parts.length ? `Cost ${rupees(c.cost)}` : 'Private';
  $('#priceMissing').textContent = c.missing ? `· ${c.missing} without price` : total.length ? '· all priced' : '';
  const stat = (k, v, sub = '') => `<div><small>${k}</small><b>${v}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  $('#costSum').innerHTML = !parts.length ? '<div class="empty"><b>No menu yet</b>Add dishes to see what the event costs you.</div>'
    : `<div class="cost-sum">${stat('Ingredients', rupees(c.food), c.missing ? `${c.missing} item${c.missing === 1 ? '' : 's'} not priced` : 'all priced')}
      ${stat('Total cost', rupees(c.cost), 'with staff & other')}
      ${plates ? stat('Cost per plate', rupees(c.perPlate), `for ${plates} plates`) : stat('Cost per plate', '—', 'enter guests')}
      ${plates ? stat('Charge per plate', rupees(c.pricePerPlate), `profit ${+(o.profit ?? 30) || 0}%`) : stat('Charge per plate', '—', 'enter guests')}
      ${stat('Quote total', rupees(c.quote))}
      ${stat('Your profit', rupees(c.profit))}</div>`;
  if (!rows) {
    c.lines.forEach(l => { const el = document.querySelector(`#priceRows [data-pk="${CSS.escape(priceKey(l))}"]`); if (el) el.closest('.prow').querySelector('small').textContent = `${fmt(l.q, l.b)} · ${l.rate ? rupees(l.amount) : 'no price'}`; });
    return;
  }
  $('#priceRows').innerHTML = c.lines.map(l => `<div class="prow"><div><b>${esc(l.name)}</b><small>${fmt(l.q, l.b)} · ${l.rate ? rupees(l.amount) : 'no price'}</small></div>
    <span class="pin">₹<input type="number" min="0" step="any" inputmode="decimal" data-pk="${esc(priceKey(l))}" value="${l.rate || ''}" aria-label="${esc(l.name)} price per ${PRICE_UNIT[l.b] || l.b}">/${PRICE_UNIT[l.b] || l.b}</span></div>`).join('')
    || '<p class="muted small">Add dishes to list their ingredients here.</p>';
}
function renderResults() {
  renderOps();
  renderCost();
  const { parts, total } = compute(S.cur, S.dishes);
  const plates = parts.filter(p => p.dish.unit === 'plates').reduce((s, p) => s + p.qty, 0);
  const kg = parts.filter(p => p.dish.unit === 'kg').reduce((s, p) => s + p.qty, 0);
  $('#kPlates').textContent = +plates.toFixed(2);
  $('#kKg').textContent = `+ ${+kg.toFixed(2)} kg by weight`;
  $('#kDishes').textContent = parts.length;
  $('#kIngs').textContent = total.length;
  $('#kReady').textContent = parts.length ? 'Ready' : '—';
  $('#kReadySub').textContent = parts.length ? 'PDF & WhatsApp enabled' : 'add a dish to begin';
  $('#menuPill').textContent = parts.length ? `Prep ${prepWeight(total)} · ${total.length} items` : 'No dishes yet';
  document.querySelectorAll('#items .item').forEach(el => {
    const it = S.cur.items[+el.dataset.i], d = it && dishById(it.dishId);
    el.querySelector('.item-prep').textContent = d && +it.qty > 0 ? `Prep ${prepWeight(scaleItem(d, +it.qty))}` : 'Set a quantity';
  });
  $('#pdfBtn').disabled = $('#waBtn').disabled = !parts.length;
  if (!parts.length) { $('#results').innerHTML = '<div class="empty"><b>Nothing to prep yet</b>Add dishes with a quantity to see scaled ingredients.</div>'; return; }
  const row = l => `<li><div class="ln"><span>${esc(l.name)}</span><i></i><b>${fmt(l.q, l.b)}</b></div>${l.note ? `<small>${esc(l.note)}</small>` : ''}</li>`;
  $('#results').innerHTML = view === 'dish'
    ? parts.map(p => `<div class="res-group"><h3><span>${dot(p.dish.cat)}${esc(p.dish.name)}</span><small>${p.qty} ${p.dish.unit}</small></h3><ul class="lines">${p.lines.map(row).join('')}</ul></div>`).join('')
    : `<div class="res-total"><span>Combined for <b>${totalsLine(parts)}</b></span><span><b>${total.length}</b> items</span></div>` +
      [...new Set(total.map(l => l.cat))].map(c => {
        const ls = total.filter(l => l.cat === c);
        return `<div class="res-group"><p class="cat">${esc(CAT_LABEL[c] || c)}<span>${ls.length}</span></p><ul class="lines">${ls.map(row).join('')}</ul></div>`;
      }).join('');
}

function renderDishes() {
  $('#dishList').innerHTML = S.dishes.map((d, i) => `<div class="dish" style="animation-delay:${i * 40}ms"><div class="item-title"><h3>${esc(d.name)}</h3>${badge(d.cat)}</div>
    <div class="meta">Base ${d.baseQty} ${d.unit} · ${d.ings.length} ingredients</div>
    <div class="acts"><button data-act="edit" data-id="${esc(d.id)}" class="btn-outline sm">Edit Recipe</button>
    <button data-act="del" data-id="${esc(d.id)}" class="btn-ghost btn-danger sm">Delete</button></div></div>`).join('')
    || '<div class="empty"><b>No dishes yet</b>Tap “+ Add New Dish” to create your first recipe.</div>';
}

function renderOrders() {
  $('#orderList').innerHTML = S.orders.map((o, i) => `<div class="dish" style="animation-delay:${i * 40}ms"><p class="eyebrow">${esc(o.date || 'No date')}</p><h3>${esc(o.event || 'Untitled')}</h3>
    <div class="meta">${esc(o.venue || 'Venue TBC')} · ${o.items.length} dishes</div>
    <div class="acts"><button data-act="load" data-id="${esc(o.id)}" class="btn-outline sm">Open Order</button>
    <button data-act="del" data-id="${esc(o.id)}" class="btn-ghost btn-danger sm">Delete</button></div></div>`).join('')
    || '<div class="empty"><b>No saved orders yet</b>Use “Save Order” on the Order tab.</div>';
}

function renderAll() {
  renderOrder(); renderDishes(); renderOrders(); $('#biz').value = S.biz;
  $('#vendorFields').innerHTML = VENDOR_FIELDS.map(([k, label]) =>
    `<label>${label}<input type="tel" inputmode="tel" data-v="${k}" value="${esc(S.vendors[k])}" placeholder="WhatsApp number"></label>`).join('');
}

/* ---- dish editor ---- */
function openDish(d) {
  editing = d ? structuredClone(d) : { id: uid(), name: '', cat: CATS[0], unit: 'plates', baseQty: 50, ings: [ing('', 'Produce', 1, 'kg')] };
  $('#dlgTitle').textContent = d ? 'Edit Dish' : 'Add New Dish';
  $('#dName').value = editing.name; $('#dCat').innerHTML = opts(CATS, editing.cat);
  $('#dUnit').value = editing.unit; $('#dBase').value = editing.baseQty;
  renderIngRows();
  $('#dishDlg').showModal();
}
function renderIngRows() {
  $('#ingRows').innerHTML = editing.ings.map((g, i) => `<div class="ingrow" data-i="${i}">
    <input data-f="name" value="${esc(g.name)}" placeholder="Ingredient" aria-label="Ingredient name">
    <select data-f="cat" aria-label="Ingredient category">${opts(ICATS, g.cat)}</select>
    <input data-f="qty" type="number" min="0" step="any" inputmode="decimal" value="${g.qty}" aria-label="Quantity">
    <select data-f="unit" aria-label="Unit">${opts(UNITS, g.unit)}</select>
    <input data-f="note" value="${esc(g.note)}" placeholder="Prep note (optional)" aria-label="Prep note">
    <button type="button" data-act="rm" aria-label="Remove ingredient">✕</button></div>`).join('');
}

/* ---- PDF + WhatsApp ---- */
const pdfName = () => `prep-${(S.cur.event || 'order').replace(/[^\w]+/g, '-').toLowerCase()}-${S.cur.date || ''}.pdf`;
function buildPdf() {
  const { parts, total } = compute(S.cur, S.dishes);
  if (!parts.length) { alert('Add at least one dish with a quantity first.'); return null; }
  if (!window.jspdf) { alert('PDF library not loaded yet. Open the app once while online, then it works offline.'); return null; }
  const o = S.cur, doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' });
  // White-and-gold editorial sheet
  const GOLD = [184, 145, 42], INK = [28, 26, 24], SAND = [120, 112, 100], CREAM = [250, 245, 230], W = 210;
  const rule = (y, w = 0.6) => { doc.setDrawColor(...GOLD); doc.setLineWidth(w); doc.line(14, y, W - 14, y); };
  const section = (label, y) => {
    doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...GOLD); doc.setCharSpace(1.2);
    doc.text(label.toUpperCase(), 14, y); doc.setCharSpace(0); rule(y + 2, 0.2);
  };
  const table = { theme: 'plain', margin: { left: 14, right: 14, top: 20, bottom: 18 },
    styles: { font: 'helvetica', fontSize: 9.5, textColor: INK, cellPadding: { top: 2.2, bottom: 2.2, left: 2, right: 2 }, lineColor: [232, 222, 196], lineWidth: { bottom: 0.2 } },
    headStyles: { fillColor: CREAM, textColor: INK, fontStyle: 'bold', lineColor: GOLD, lineWidth: { bottom: 0.5 } } };

  rule(12, 1.2); rule(13.6, 0.2);
  doc.setFont('times', 'bold'); doc.setFontSize(22); doc.setTextColor(...INK);
  doc.text(S.biz || "Abu's Kitchen", W / 2, 25, { align: 'center' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...GOLD); doc.setCharSpace(2);
  doc.text('KITCHEN PREP SHEET', W / 2, 31, { align: 'center' }); doc.setCharSpace(0);
  doc.setFont('times', 'italic'); doc.setFontSize(15); doc.setTextColor(...INK);
  doc.text(o.event || 'Event', W / 2, 40, { align: 'center' });
  rule(45, 0.2);
  const info = [['DATE', o.date || '-'], ['TIME', o.time || '-'], ['VENUE', o.venue || '-'], ['GUESTS', String(o.guests || '-')], ['DISHES', String(parts.length)], ['TOTAL', totalsLine(parts)]];
  const cw = (W - 28) / info.length;
  info.forEach(([k, v], i) => {
    const x = 14 + cw * i + cw / 2;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...SAND); doc.text(k, x, 51, { align: 'center' });
    doc.setFontSize(9.5); doc.setTextColor(...INK); doc.text(doc.splitTextToSize(v, cw - 4)[0], x, 56.5, { align: 'center' });
  });
  rule(60, 0.2);

  section('A.  Dish-wise breakdown', 70);
  let y = 76;
  for (const p of parts) {
    doc.autoTable({ ...table, startY: y, head: [[`${p.dish.name}  -  ${p.qty} ${p.dish.unit}`, 'Qty', 'Prep note']],
      body: p.lines.map(l => [l.name, fmt(l.q, l.b), l.note || '']),
      columnStyles: { 1: { halign: 'right', cellWidth: 26, fontStyle: 'bold' }, 2: { textColor: SAND, fontStyle: 'italic' } } });
    y = doc.lastAutoTable.finalY + 6;
  }
  doc.addPage();
  rule(12, 1.2); rule(13.6, 0.2);
  section('B.  Consolidated market / kirana list', 24);
  doc.autoTable({ ...table, startY: 29, head: [['', 'Ingredient', 'Category', 'Total qty']],
    body: total.map(l => ['', l.name, CAT_LABEL[l.cat] || l.cat, fmt(l.q, l.b)]),
    columnStyles: { 0: { cellWidth: 10 }, 2: { textColor: SAND }, 3: { halign: 'right', fontStyle: 'bold' } },
    didDrawCell: d => { if (d.section === 'body' && d.column.index === 0) { doc.setDrawColor(...GOLD); doc.setLineWidth(0.35); doc.roundedRect(d.cell.x + 3, d.cell.y + d.cell.height / 2 - 2, 4, 4, 0.6, 0.6); } } });
  const pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); rule(285, 0.2);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...SAND);
    doc.text(`${S.biz || "Abu's Kitchen"}  ·  ${o.event || 'Event'}`, 14, 290);
    doc.text(`Page ${i} of ${pages}`, W - 14, 290, { align: 'right' });
  }
  return doc;
}
function summary() {
  const o = S.cur, { parts, total } = compute(o, S.dishes);
  const lines = [`*Kitchen Prep: ${o.event || 'Event'}*`, `📅 ${o.date || '-'}  ⏰ ${o.time || '-'}  📍 ${o.venue || '-'}${o.guests ? `  👥 ${o.guests} guests` : ''}`, '', '*Dishes*'];
  parts.forEach(p => lines.push(`• ${p.dish.name} – ${p.qty} ${p.dish.unit}`));
  lines.push('', `*Market List* (${totalsLine(parts)})`);
  [...new Set(total.map(l => l.cat))].forEach(c => {
    lines.push(`_${c}_`);
    total.filter(l => l.cat === c).forEach(l => lines.push(`• ${l.name}: ${fmt(l.q, l.b)}`));
  });
  return lines.join('\n');
}
async function sendWhatsApp() {
  const doc = buildPdf(); if (!doc) return;
  const name = pdfName(), text = summary();
  const file = new File([doc.output('blob')], name, { type: 'application/pdf' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: name, text }); return; }
    catch (e) { if (e.name === 'AbortError') return; }
  }
  doc.save(name);
  const url = 'https://wa.me/?text=' + encodeURIComponent(text);
  if (!window.open(url, '_blank')) location.href = url;
}

/* ---- backup ---- */
function exportBackup() {
  const blob = new Blob([JSON.stringify({ app: 'caterprep-goa', version: 1, biz: S.biz, vendors: S.vendors, prices: S.prices, dishes: S.dishes, orders: S.orders }, null, 2)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `abus-kitchen-backup-${new Date().toISOString().slice(0, 10)}.json` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
const validDish = d => d && typeof d.id === 'string' && d.name && +d.baseQty > 0 && Array.isArray(d.ings)
  && d.ings.every(i => i && i.name && +i.qty >= 0 && TO_BASE[i.unit]);
const validOrder = o => o && typeof o.id === 'string' && Array.isArray(o.items);
async function importBackup(file) {
  let data;
  try { data = JSON.parse(await file.text()); } catch { return alert('That file is not valid JSON.'); }
  const dishes = Array.isArray(data?.dishes) ? data.dishes.filter(validDish) : [];
  const orders = Array.isArray(data?.orders) ? data.orders.filter(validOrder) : [];
  if (!dishes.length && !orders.length) return alert('No dishes or orders found in this backup.');
  if (!confirm(`Import ${dishes.length} dishes and ${orders.length} orders? Items with the same ID will be overwritten.`)) return;
  const merge = (into, list) => list.forEach(x => { const i = into.findIndex(y => y.id === x.id); i >= 0 ? (into[i] = x) : into.push(x); });
  merge(S.dishes, dishes); merge(S.orders, orders);
  if (data.biz) S.biz = String(data.biz);
  if (data.vendors && typeof data.vendors === 'object') for (const [k] of VENDOR_FIELDS) if (typeof data.vendors[k] === 'string') S.vendors[k] = data.vendors[k];
  if (data.prices && typeof data.prices === 'object') for (const [k, v] of Object.entries(data.prices)) if (+v > 0) S.prices[k] = +v;
  save(); renderAll(); alert('Backup imported.');
}

/* ---- wire up ---- */
function initUI() {
  load();
  document.querySelectorAll('.tabs button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.tabs button, .tab').forEach(x => x.classList.remove('active'));
    b.classList.add('active'); $('#tab-' + b.dataset.tab).classList.add('active');
    $('#actionbar').hidden = b.dataset.tab !== 'order'; // PDF/WhatsApp bar belongs to the Order view only
    $('main').scrollTop = 0;
  });
  document.querySelectorAll('.seg button').forEach(b => b.onclick = () => {
    document.querySelectorAll('.seg button').forEach(x => x.classList.toggle('active', x === b));
    view = b.dataset.view; b.parentElement.classList.toggle('total', view === 'total'); renderResults();
  });
  FIELDS.forEach(([sel, k]) => $(sel).addEventListener('input', e => { S.cur[k] = e.target.value; save(); }));
  // Guest count drives every plate-based dish that still follows it (manual per-dish changes are kept).
  $('#oGuests').addEventListener('input', e => {
    const n = Math.max(0, Math.round(+e.target.value || 0)), o = S.cur;
    o.guests = n || '';
    if (n) {
      o.items.forEach(it => { const d = dishById(it.dishId); if (d?.unit === 'plates' && (!o.lastGuests || +it.qty === o.lastGuests)) it.qty = n; });
      o.lastGuests = n;
    }
    save(); renderOrder();
  });
  $('#dispatch').addEventListener('click', e => {
    const b = e.target.closest('button[data-key]'); if (!b) return;
    const m = dispatchList(S.cur, S.dishes, S.vendors, S.biz).find(x => x.key === b.dataset.key); if (!m) return;
    const sent = (S.cur.sent ||= {});
    if (sent[m.key] && !confirm(`${m.key} was already sent at ${sent[m.key]}. Send again?`)) return;
    const url = `https://wa.me/${m.phone}?text=` + encodeURIComponent(m.text);
    if (!window.open(url, '_blank')) location.href = url;
    sent[m.key] = new Date().toTimeString().slice(0, 5); save(); renderOps();
  });
  $('#costInputs').addEventListener('input', e => { const k = e.target.dataset.c; if (k) { S.cur[k] = e.target.value; save(); renderCost(false); } });
  $('#priceRows').addEventListener('input', e => {
    const k = e.target.dataset.pk; if (!k) return;
    const v = +e.target.value; if (v > 0) S.prices[k] = v; else delete S.prices[k];
    save(); renderCost(false);
  });
  $('#vendorFields').addEventListener('input', e => { const k = e.target.dataset.v; if (k) { S.vendors[k] = e.target.value.trim(); save(); renderOps(); } });
  document.addEventListener('click', e => { const a = e.target.closest('[data-goto]'); if (a) { e.preventDefault(); document.querySelector(`[data-tab=${a.dataset.goto}]`).click(); } });

  $('#addDish').onclick = () => {
    const d = dishById($('#dishPick').value);
    if (d && !S.cur.items.some(it => it.dishId === d.id)) { S.cur.items.push({ dishId: d.id, qty: d.unit === 'plates' && +S.cur.guests || d.baseQty }); save(); renderOrder(); }
  };
  $('#items').addEventListener('input', e => {
    S.cur.items[+e.target.closest('.item').dataset.i].qty = Math.max(0, +e.target.value || 0); save(); renderResults();
  });
  $('#items').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.closest('.item').dataset.i;
    if (b.dataset.act === 'del') S.cur.items.splice(i, 1);
    else S.cur.items[i].qty = Math.max(0, +((+S.cur.items[i].qty || 0) + +b.dataset.n).toFixed(2));
    save(); renderOrder();
  });
  $('#pdfBtn').onclick = () => { const doc = buildPdf(); if (doc) doc.save(pdfName()); };
  $('#waBtn').onclick = sendWhatsApp;
  $('#saveOrder').onclick = () => {
    const i = S.orders.findIndex(o => o.id === S.cur.id), copy = structuredClone(S.cur);
    i >= 0 ? (S.orders[i] = copy) : S.orders.unshift(copy);
    save(); renderOrders(); alert('Order saved.');
  };
  $('#newOrder').onclick = () => { if (confirm('Start a new order? Unsaved changes to this one will be lost.')) { S.cur = blankOrder(); save(); renderOrder(); } };

  $('#newDish').onclick = () => openDish(null);
  $('#dishList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = dishById(b.dataset.id);
    if (b.dataset.act === 'edit') return openDish(d);
    if (confirm(`Delete "${d.name}"? This cannot be undone (export a backup first if unsure).`)) {
      S.dishes = S.dishes.filter(x => x !== d);
      S.cur.items = S.cur.items.filter(it => it.dishId !== d.id);
      save(); renderAll();
    }
  });
  $('#orderList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const o = S.orders.find(x => x.id === b.dataset.id);
    if (b.dataset.act === 'load') { S.cur = structuredClone(o); save(); renderOrder(); document.querySelector('[data-tab=order]').click(); }
    else if (confirm(`Delete saved order "${o.event || 'Untitled'}"?`)) { S.orders = S.orders.filter(x => x !== o); save(); renderOrders(); }
  });

  $('#ingRows').addEventListener('input', e => {
    const f = e.target.dataset.f; if (!f) return;
    editing.ings[+e.target.closest('.ingrow').dataset.i][f] = f === 'qty' ? +e.target.value || 0 : e.target.value;
  });
  $('#ingRows').addEventListener('click', e => {
    if (e.target.dataset.act !== 'rm') return;
    editing.ings.splice(+e.target.closest('.ingrow').dataset.i, 1); renderIngRows();
  });
  $('#addIng').onclick = () => { editing.ings.push(ing('', 'Produce', 1, 'kg')); renderIngRows(); $('#ingRows .ingrow:last-child input').focus(); };
  $('#cancelDish').onclick = () => $('#dishDlg').close();
  $('#dishForm').addEventListener('submit', e => {
    e.preventDefault();
    Object.assign(editing, { name: $('#dName').value.trim(), cat: $('#dCat').value, unit: $('#dUnit').value, baseQty: +$('#dBase').value });
    editing.ings = editing.ings.filter(i => i.name.trim());
    if (!editing.name || !(editing.baseQty > 0)) return alert('Enter a dish name and a base quantity above 0.');
    if (!editing.ings.length) return alert('Add at least one ingredient.');
    const i = S.dishes.findIndex(d => d.id === editing.id);
    i >= 0 ? (S.dishes[i] = editing) : S.dishes.push(editing);
    save(); renderAll(); $('#dishDlg').close();
  });

  $('#biz').addEventListener('input', e => { S.biz = e.target.value; save(); });
  $('#exportBtn').onclick = exportBackup;
  $('#importFile').addEventListener('change', e => { if (e.target.files[0]) importBackup(e.target.files[0]); e.target.value = ''; });

  // Install prompt (Android/desktop Chrome/Edge) + iOS hint
  let deferred;
  addEventListener('beforeinstallprompt', e => { e.preventDefault(); deferred = e; $('#installBtn').hidden = false; });
  addEventListener('appinstalled', () => { $('#installBtn').hidden = true; });
  $('#installBtn').onclick = async () => { if (!deferred) return; deferred.prompt(); await deferred.userChoice; deferred = null; $('#installBtn').hidden = true; };
  const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone;
  if (/iphone|ipad|ipod/i.test(navigator.userAgent) && !standalone) $('#iosHint').hidden = false;
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
    // When a new version's worker takes over, reload once so the old cached layout never lingers.
    const hadController = !!navigator.serviceWorker.controller;
    let reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController && !reloaded) { reloaded = true; location.reload(); } });
    navigator.serviceWorker.register('sw.js');
  }

  renderAll();
}

if (typeof document !== 'undefined') initUI();
