'use strict';
/* Abu's Kitchen (Catering & Events, Goa) — all client-side. Pure logic first (testable in Node), UI below. */

const CATS = ['Rice/Biryani', 'Gravy', 'Starter', 'Dessert', 'Goan Special', 'Veg Rice', 'Veg Gravy', 'Veg Starter', 'Breads', 'Salad & Raita', 'Drinks', 'Live Counter', 'Paan'];
const LIB = typeof MENU_LIB !== 'undefined' ? MENU_LIB : require('./menu.js'); // dish library + ready packages (menu.js)
// Vendor buckets: each category can go to its own vendor.
const ICATS = ['Bhaji / Kachha Masala', 'Sukha Masala', 'Ration', 'Dairy', 'Meat & Seafood', 'Disposables & Utensils', 'Extras (Tea / Paan / Counters)'];
const SUPPORT_PHONE = '919699791068'; // the app maker's WhatsApp for "Report a problem"; empty = the user picks the contact
const DISP = ICATS[5], STAFF_LEAD = 'Staff lead', BIZ_FALLBACK = 'Catering & Events'; // printed only when Settings has no business name
// Category names before the vendor-bucket upgrade, so old recipes and backups keep working.
const OLD_CAT = { Produce: ICATS[0], Spices: ICATS[1], Grocery: ICATS[2], Dairy: ICATS[3], Meat: ICATS[4], Disposables: ICATS[5] };
const catOf = c => OLD_CAT[c] || (ICATS.includes(c) ? c : ICATS[2]);
const UNITS = ['kg', 'g', 'L', 'ml', 'pcs'];
const EQUIP_TYPES = ['utensil', 'disposable', 'ppe'];
const ing = (name, cat, qty, unit, note = '', itemCode = '') => ({ name, cat: catOf(cat), qty, unit, note, itemCode });
const eq = (itemName, category, qtyPerBase, backupCount = 0, notes = '') => ({ itemName, category, qtyPerBase, backupCount, notes });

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
  ], equipmentBom: [eq('Biryani deg (handi)', 'utensil', 0.5, 0, 'With lid & dough seal'), eq('Serving ladle', 'utensil', 0.2, 1),
    eq('Foil containers', 'disposable', 5, 5, 'For parcels'), eq('Food-grade gloves (pairs)', 'ppe', 2, 4)] },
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
  ], equipmentBom: [eq('Gravy patila (20 L)', 'utensil', 0.25, 0), eq('Serving ladle', 'utensil', 0.25, 0)] },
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
  ], equipmentBom: [eq('Gravy patila (20 L)', 'utensil', 0.5, 0), eq('Serving ladle', 'utensil', 0.2, 1)] },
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
  ], equipmentBom: [eq('Kadhai (frying)', 'utensil', 0.2, 0), eq('Slotted spoon (jhara)', 'utensil', 0.2, 1), eq('Tissue paper rolls', 'disposable', 1, 2), eq('Heat gloves (pairs)', 'ppe', 0.2, 1)] },
  { id: 'gulabjamun', name: 'Gulab Jamun', cat: 'Dessert', unit: 'plates', baseQty: 100, ings: [
    ing('Khoya (Mawa)', 'Dairy', 2, 'kg'),
    ing('Maida', 'Grocery', 300, 'g'),
    ing('Sugar', 'Grocery', 4, 'kg', 'Syrup'),
    ing('Ghee', 'Dairy', 1.8, 'kg', 'For frying'),
    ing('Cardamom Powder', 'Spices', 20, 'g'),
  ], equipmentBom: [eq('Dessert bowls', 'disposable', 110, 20), eq('Serving spoon', 'utensil', 0.4, 1)] },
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
    if (e) { e.q += l.q; e.itemCode ||= l.itemCode || ''; } else m.set(k, { name: l.name.trim(), cat: l.cat, q: l.q, b: l.b, itemCode: l.itemCode || '' });
  }
  const rank = c => { const i = ICATS.indexOf(c); return i < 0 ? 99 : i; };
  return [...m.values()].sort((a, b) => rank(a.cat) - rank(b.cat) || a.name.localeCompare(b.name));
}
const haveKey = l => l.name.trim().toLowerCase() + '|' + l.b;
// One ingredient above this much per guest is almost always a typing mistake in a recipe (e.g. 3.5 lemons a guest).
const HIGH = { g: 800, ml: 1500, pcs: 3 };
const perGuest = (l, guests) => (guests > 0 ? (l.b === 'pcs' ? `${+(l.q / guests).toFixed(1)} pcs` : fmt(l.q / guests, l.b)) : '');
const tooHigh = (l, guests) => guests > 0 && l.q / guests > (HIGH[l.b] ?? Infinity);
// After the event: what was left over -> what was really used, and the share of the recipe amount that was needed (f).
function leftFix(total, left = {}) {
  return total.map(l => { const k = haveKey(l), lq = Math.min(+left[k] || 0, l.q); return lq > 0 && l.q > 0 ? { ...l, k, left: lq, used: l.q - lq, f: (l.q - lq) / l.q } : null; }).filter(Boolean);
}
// Lowers one ingredient by factor f in every recipe on this menu. Returns how many recipes changed.
function applyLeftFix(dishes, items, name, f) {
  const ids = new Set(items.map(it => it.dishId)), n = name.trim().toLowerCase(); let c = 0;
  for (const d of dishes) if (ids.has(d.id)) for (const i of d.ings) if (i.name.trim().toLowerCase() === n) { i.qty = +(i.qty * f).toFixed(3); c++; }
  return c;
}
/* ---- Paste your menu: match a caterer's dish names to the dishes in the app ---- */
const SYN = { murgh: 'chicken', murg: 'chicken', chiken: 'chicken', gosht: 'mutton', ghosht: 'mutton', machli: 'fish', macchi: 'fish', machhi: 'fish', jhinga: 'prawn', kebab: 'kabab', kebob: 'kabab', biriyani: 'biryani', briyani: 'biryani', pulav: 'pulao', pulau: 'pulao', panner: 'paneer', matar: 'mutter', mattar: 'mutter', muttar: 'mutter', alu: 'aloo', gobhi: 'gobi', daal: 'dal', dhal: 'dal', channa: 'chana', chhole: 'chole', nan: 'naan', parotha: 'paratha', parantha: 'paratha', manchuriyan: 'manchurian', szechuan: 'schezwan', shezwan: 'schezwan', schezuan: 'schezwan', halva: 'halwa', lime: 'lemon', nimbu: 'lemon' };
const STOP = new Set(['special', 'spl', 'style', 'the', 'of', 'with', 'and', 'n', 'a']);
const dishWords = s => String(s).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ')
  .map(w => w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w).map(w => SYN[w] || w).filter(w => w && !STOP.has(w));
// Pasted menu text -> dish names: one per line (or comma), without numbers, bullets and prices.
function menuNames(text) {
  const seen = new Set();
  return String(text).split(/[\n,;/|]+/)
    .map(s => s.replace(/^\s*(\d+\s*[.)-]|[-•*·>]+)\s*/, '').replace(/\s*(rs\.?|₹|inr)\s*[\d,.]+.*$/i, '').replace(/[\s:-]*\d[\d,.]*\s*$/, '').replace(/[\s\-–:.]+$/, '').trim())
    .filter(s => /[a-z]{3}/i.test(s) && s.length <= 60 && !seen.has(s.toLowerCase()) && seen.add(s.toLowerCase())).slice(0, 300);
}
// Same words (in any order, spelling fixed) = the dish is ready. Otherwise the closest dish to start from.
function matchMenu(names, dishes) {
  const ws = dishes.map(d => ({ d, w: new Set(dishWords(d.name)) }));
  return names.map(name => {
    const a = new Set(dishWords(name)); let near = null, top = 0;
    for (const x of ws) {
      const both = [...a].filter(w => x.w.has(w)).length, score = 2 * both / (a.size + x.w.size || 1);
      if (score === 1) return { name, dish: x.d };
      if (score > top) { top = score; near = x.d; }
    }
    return { name, near: top >= 0.4 ? near : null };
  });
}
function compute(order, dishes) {
  const parts = order.items
    .map(it => ({ dish: dishes.find(d => d.id === it.dishId), qty: +it.qty || 0 }))
    .filter(p => p.dish && p.qty > 0)
    .map(p => ({ ...p, lines: scaleItem(p.dish, p.qty) }));
  const equipAll = equipmentList(parts, order); // lines brought down to 0 stay on screen (so + can bring them back) but are not ordered or packed
  return { parts, total: consolidate(parts.flatMap(p => p.lines)), equip: equipAll.filter(e => e.total > 0), equipAll };
}
// Equipment & disposables per dish, scaled like ingredients (rounded up per dish) plus fixed backup units.
// order.eqAdd = extra items for this order only; order.eqAdj = { key: +/- count } on top of the recipe count (an extra item's whole count).
function equipmentList(parts, order = {}) {
  const m = new Map(), add = (e, need) => {
    const name = String(e.itemName || '').trim(); if (!name) return;
    const backup = Math.max(0, Math.round(+e.backupCount || 0)), k = name.toLowerCase(), x = m.get(k);
    if (x) { x.need += need; x.backup += backup; if (e.notes && !x.notes.includes(e.notes)) x.notes = [x.notes, e.notes].filter(Boolean).join('; '); }
    else m.set(k, { key: k, itemName: name, category: EQUIP_TYPES.includes(e.category) ? e.category : 'utensil', need, backup, notes: e.notes || '' });
  };
  for (const p of parts) for (const e of p.dish.equipmentBom || []) add(e, Math.ceil((+e.qtyPerBase || 0) * p.qty / p.dish.baseQty - 1e-9));
  // Per event, not per dish: the menu display table, and a cap + gloves for every waiter.
  if (parts.length) add(eq('Golden table (menu)', 'utensil', 0, 0, 'Menu display'), 1);
  // One chafing dish per menu item for the waiters to serve from; a plate, spoon and gravy bowl per guest.
  if (parts.length) add(eq('Chafing dishes', 'utensil', 0, 0, 'One per menu item'), parts.length);
  const g = parts.length ? Math.max(0, Math.round(+order.guests || 0)) : 0;
  if (g) for (const n of ['Plates', 'Spoons', 'Gravy bowls (vati)']) add(eq(n, 'utensil', 0, 0, 'One per guest'), g);
  const plan = parts.length && staffPlan(order.guests, parts, order.pkgWaiters), waiters = plan ? crewCounts(plan, order.adjust).find(r => r[0] === 'Waiters')[1] : 0;
  if (waiters) { add(eq('Waiter caps', 'ppe', 0, 2), waiters); add(eq('Waiter gloves (pairs)', 'ppe', 0, 2), waiters); }
  for (const a of order.eqAdd || []) {
    const name = String(a.itemName || '').trim(), k = name.toLowerCase();
    if (name && !m.has(k)) m.set(k, { key: k, itemName: name, category: EQUIP_TYPES.includes(a.category) ? a.category : 'utensil', need: 0, backup: 0, notes: '', extra: true });
  }
  return [...m.values()].map(x => { const adj = Math.round(+order.eqAdj?.[x.key] || 0); return { ...x, auto: x.need + x.backup, adj, total: Math.max(0, x.need + x.backup + adj), cook: !!order.eqCook?.[x.key] }; })
    .sort((a, b) => EQUIP_TYPES.indexOf(a.category) - EQUIP_TYPES.indexOf(b.category) || a.itemName.localeCompare(b.itemName));
}
// Returnable items (not disposables, not what the cook brings and takes home): dispatched vs returned. Dispatched defaults to the planned total.
function reconcile(equip, recon = {}) {
  const num = v => (v === '' || v == null ? null : Math.max(0, +v || 0));
  const rows = equip.filter(e => e.category !== 'disposable' && !e.cook).map(e => {
    const r = recon[e.key] || {}, out = num(r.out) ?? e.total, back = num(r.back), cost = num(r.cost) || 0;
    const missingQty = back == null ? 0 : Math.max(0, out - back);
    return { ...e, out, back, missingQty, cost, loss: missingQty * cost };
  });
  return { rows, missing: rows.reduce((s, r) => s + r.missingQty, 0), loss: rows.reduce((s, r) => s + r.loss, 0) };
}
// Total prep weight of scaled lines: solids and liquids kept apart (pcs excluded).
function prepWeight(lines) {
  const sum = b => lines.filter(l => l.b === b).reduce((s, l) => s + l.q, 0);
  const w = sum('g'), v = sum('ml');
  return [w && fmt(w, 'g'), v && fmt(v, 'ml')].filter(Boolean).join(' + ') || '—';
}
function totalsLine(parts) {
  const sum = u => +parts.filter(p => p.dish.unit === u).reduce((s, p) => s + p.qty, 0).toFixed(2);
  return [sum('plates') && `${sum('plates')} portions`, sum('kg') && `${sum('kg')} kg`].filter(Boolean).join(' + ') || '0'; // portions of all dishes added up, not plates
}


// Staff & logistics from the guest count (banquet ratios: 1 waiter per 32 guests, etc.).
// shortcut: ratios are fixed here, move them to Settings if different events need different ratios.
// parts = the menu (compute().parts): roti makers only with breads, a drinks counter only with drinks.
// minWaiters = what the package promises the client (e.g. Premium 1: 35), the ratio is used when it is higher.
function staffPlan(guests, parts = [], minWaiters = 0) {
  const g = Math.max(0, Math.round(+guests || 0)); if (!g) return null;
  const up = (per, min) => Math.max(min, Math.ceil(g / per)), has = c => parts.some(p => p.dish.cat === c);
  const sup = supplies(g, parts.some(p => p.dish.ings.some(i => /packaged water/i.test(i.name))));
  return {
    staff: [['Head cook', 1], ['Cooks', up(200, 1)], ['Roti makers', has('Breads') ? up(250, 1) : 0], ['Waiters', Math.max(up(32, 6), Math.round(+minWaiters || 0))],
      ['Drinks counter', has('Drinks') ? up(300, 1) : 0], ['Frymen', up(250, 1)], ['Kitchen helpers', up(100, 2)], ['Washing (akkas)', up(200, 2)]],
    logistics: [['Tempo trips', up(350, 1)]], // chafing dishes are on the equipment list (one per menu item)
    sup, supplies: sup.map(([n, q, b]) => [n, b === 'pcs' ? q : fmt(q, b)]),
  };
}
// Bottled water on the menu: no separate drinking water, or it would be bought twice.
// No disposable plate sets: plates, spoons and bowls go on the equipment list (one per guest).
const supplies = (g, bottled = false) => bottled ? [] : [['Drinking water', Math.ceil(g * 1.5) * 1000, 'ml']];
// Crew after manual changes (e.g. +5 waiters for a VIP section); each change is logged with its reason.
function crewCounts(plan, adjust = []) {
  return plan.staff.map(([role, n]) => {
    const d = adjust.filter(a => a.role === role).reduce((s, a) => s + (+a.delta || 0), 0);
    return [role, Math.max(0, n + d), d];
  });
}
// Who gets a category's order: the first active main vendor with a number, else the first active backup.
function pickVendor(list = [], cat) {
  const act = list.filter(v => v.cat === cat && v.active !== false && waPhone(v.phone));
  return act.find(v => !v.isBackup) || act[0] || null;
}
const PHASES = ['prep', 'cooking', 'serving', 'cleanup', 'segregation', 'washing'];
const ROLES = ['Waiter', 'Head Waiter', 'Cook', 'Helper', 'Cleaner', 'Washer'];
// Duty form: suggested tasks per phase, and the role a newly typed name gets.
const PHASE_TASKS = {
  prep: ['Cut vegetables', 'Clean chicken / mutton', 'Clean fish', 'Grind masala', 'Wash rice & dal', 'Marinate'],
  cooking: ['Main cook', 'Biryani & rice', 'Curries', 'Fry starters', 'Tandoor', 'Sweets'],
  serving: ['Buffet counter', 'Starters round', 'Drinks counter', 'Sweet counter', 'VIP table', 'Refill dishes'],
  cleanup: ['Clear tables', 'Pack leftovers', 'Sweep the hall', 'Load the tempo'],
  segregation: ['Wet & dry waste', 'Bag disposables', 'Return crates'],
  washing: ['Wash big vessels', 'Wash serving dishes', 'Count utensils back'] };
const PHASE_ROLE = { prep: 'Cook', cooking: 'Cook', serving: 'Waiter', cleanup: 'Cleaner', segregation: 'Helper', washing: 'Washer' };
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
// What vendors get for this order: recipe lines minus in-stock ticks, amounts changed by hand (order.mktAdj, base units), plus extra items (order.mktAdd).
// Recipes and the kitchen PDF are not touched.
function buyLines(order, all) {
  const adj = order.mktAdj || {};
  const rec = all.filter(l => !order.have?.[haveKey(l)]).map(l => { const k = haveKey(l), q = adj[k]; return typeof q === 'number' && q >= 0 && q !== l.q ? { ...l, q, was: l.q, k } : { ...l, k }; }).filter(l => l.q > 0);
  const ext = (order.mktAdd || []).filter(x => x.n && +x.q > 0 && ICATS.includes(x.cat))
    .map(x => { const [q, b] = toBase(+x.q, x.u); return { name: x.n, cat: x.cat, q, b, itemCode: '', xid: x.id }; });
  return [...rec, ...ext];
}
// One WhatsApp message per vendor (categories sharing a number are merged) + a duty roster for the staff lead.
function dispatchList(order, dishes, vendors = [], biz = BIZ_FALLBACK, staff = []) {
  const { parts, equip, total: all } = compute(order, dishes), total = buyLines(order, all);
  const g = Math.round(+order.guests || 0), plan = staffPlan(g, parts, order.pkgWaiters), forG = g ? ` (${g} guests)` : '';
  const head = title => [`*${title} - ${String(biz || BIZ_FALLBACK).toUpperCase()}*`, `📅 *Date:* ${fmtDate(order.date)}`];
  const disp = equip.filter(e => e.category === 'disposable');
  const cats = ICATS.filter(c => total.some(l => l.cat === c) || (c === DISP && (plan || disp.length)));
  const groups = new Map();
  for (const c of cats) {
    const v = pickVendor(vendors, c), phone = v ? waPhone(v.phone) : '', k = phone || c;
    if (!groups.has(k)) groups.set(k, { phone, cats: [], who: new Set(), ids: new Set() });
    groups.get(k).cats.push(c); if (v) groups.get(k).ids.add(v.id);
    if (v) groups.get(k).who.add((v.name || '').trim() + (v.isBackup ? ' (backup)' : ''));
  }
  const out = [...groups.values()].map(gr => {
    const lines = [...head('ORDER'), `📍 *Deliver to:* ${order.deliverTo || order.venue || '-'}`];
    if (order.deliverBy) lines.push(`⏰ *Deliver by:* ${order.deliverBy} sharp`);
    const items = [];
    for (const c of gr.cats) {
      const its = total.filter(l => l.cat === c).map(l => ({ n: l.name, code: l.itemCode || '', q: l.q, b: l.b, k: l.k, was: l.was, xid: l.xid }));
      if (c === DISP) {
        disp.forEach(e => its.push({ n: e.itemName, code: '', q: e.total, b: 'pcs' }));
        if (plan) plan.sup.forEach(([n, q, b]) => its.push({ n, code: '', q, b }));
      }
      items.push(...its);
      lines.push('', `*${c.toUpperCase()}${forG}:*`, ...its.map(i => `• ${i.n}${i.code ? ` [${i.code}]` : ''}: ${fmt(i.q, i.b)}`));
    }
    lines.push('', '_Please reply "ACCEPTED" to confirm._');
    return { key: gr.cats.join(' + '), cats: gr.cats, phone: gr.phone, who: [...gr.who].filter(w => w && w !== ' (backup)').join(', '), ids: [...gr.ids], count: items.length, items, text: lines.join('\n') };
  });
  if (plan) {
    const crew = crewCounts(plan, order.adjust), lead = pickVendor(vendors, STAFF_LEAD);
    const lines = [...head('DUTY ROSTER'), `📍 *Venue:* ${order.venue || '-'}`];
    if (order.reportAt) lines.push(`⏰ *Reporting:* ${order.reportAt} sharp`);
    if (order.dress) lines.push(`👔 *Dress code:* ${order.dress}`);
    lines.push('', `*CREW${forG}:*`, ...crew.filter(c => c[1] > 0).map(([k, n]) => `• ${k}: ${n}`));
    const team = (order.team?.members || []).map(m => ({ ...m, who: staff.find(x => x.id === m.staffId) })).filter(m => m.who);
    if (team.length) lines.push('', '*TEAM:*', ...team.map(m => `• ${m.role}: ${m.who.name}${m.who.phone ? ` (${m.who.phone})` : ''}`));
    const duty = (order.duty || []).map(d => ({ ...d, who: staff.find(x => x.id === d.staffId) })).filter(d => d.who);
    if (duty.length) {
      lines.push('', '*DUTIES:*');
      PHASES.forEach(ph => duty.filter(d => d.phase === ph).forEach(d => lines.push(`• ${ph[0].toUpperCase() + ph.slice(1)}: ${d.who.name} (${d.who.role})${d.task ? ` - ${d.task}` : ''}`)));
    }
    lines.push('', '_Please confirm the attendance list._');
    out.push({ key: STAFF_LEAD, cats: [], phone: lead ? waPhone(lead.phone) : '', who: lead?.name || '', ids: lead ? [lead.id] : [], count: crew.length, items: [], text: lines.join('\n') });
  }
  return out;
}

/* ---- Vendor quotes: request and reply travel as links inside WhatsApp messages (no server) ---- */
const b64e = obj => { let bin = ''; new TextEncoder().encode(JSON.stringify(obj)).forEach(c => { bin += String.fromCharCode(c); }); return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
const b64d = str => JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(str.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))));
const STATUSES = ['matched', 'replaced', 'unavailable'];
function quoteRequest(order, msg, biz, myPhone) {
  return { t: 'q', id: order.id, ev: order.event || '', date: order.date || '', venue: order.deliverTo || order.venue || '', biz: biz || '', ph: waPhone(myPhone), key: msg.key,
    items: msg.items.map(i => [i.n, i.code, +i.q.toFixed(3), i.b]) };
}
// Reads a quote/team link or its reply (or a whole pasted WhatsApp message containing one). Returns null if there is none.
const LINK_T = { quote: 'q', reply: 'r', team: 't', crew: 'tr', wash: 'w', back: 'wr', dish: 'd' };
function parseLink(text) {
  const m = String(text || '').match(/#(quote|reply|team|crew|wash|back|dish)=([\w-]+)/); if (!m) return null;
  let d; try { d = b64d(m[2]); } catch { return null; }
  const t = LINK_T[m[1]];
  if (!d || d.t !== t || typeof d.id !== 'string') return null;
  const ok = t === 'q' || t === 'r' ? typeof d.key === 'string' && Array.isArray(d.items) : t === 'w' || t === 'wr' ? Array.isArray(d.items) : t === 'd' ? validDish(d.dish) : t === 't' ? Array.isArray(d.roles) : Array.isArray(d.people);
  return ok ? d : null;
}
/* ---- Team link: the head waiter fills in who is coming (name + number per role) and sends it back ---- */
function teamRequest(order, crew, biz, myPhone) {
  return { t: 't', id: order.id, ev: order.event || '', date: order.date || '', venue: order.venue || '', rep: order.reportAt || '', dress: order.dress || '',
    biz: biz || '', ph: waPhone(myPhone), roles: crew.filter(([, n]) => n > 0).map(([role, n]) => [role, n]) };
}
function teamReply(req, by, people) {
  return { t: 'tr', id: req.id, by: String(by || '').slice(0, 60), people: people.filter(p => String(p.name || '').trim())
    .map(p => [String(p.name).trim().slice(0, 60), String(p.phone || '').trim().slice(0, 20), String(p.role || '').slice(0, 40)]) };
}
const CREW_TO_ROLE = { 'Head cook': 'Cook', Cooks: 'Cook', 'Roti makers': 'Cook', 'Drinks counter': 'Waiter', Waiters: 'Waiter', Frymen: 'Cook', 'Kitchen helpers': 'Helper', 'Washing (akkas)': 'Washer' };
// Saves the team on the event. New people join the staff directory; known ones are matched by phone (or by name when there is no phone).
function applyTeam(order, staff, rep, at = '', newId = () => Math.random().toString(36).slice(2)) {
  let added = 0;
  const members = rep.people.filter(p => Array.isArray(p) && String(p[0] || '').trim()).map(([name, phone, role]) => {
    name = String(name).trim(); const ph = waPhone(phone);
    let x = staff.find(y => (ph ? waPhone(y.phone) === ph : String(y.name).trim().toLowerCase() === name.toLowerCase()));
    if (!x) { x = { id: newId(), name, phone: String(phone || ''), role: CREW_TO_ROLE[role] || 'Helper' }; staff.push(x); added++; }
    return { staffId: x.id, role: String(role || '') };
  });
  order.team = { by: String(rep.by || ''), at, members };
  return added;
}
/* ---- Washer link: after washing, the washer writes how many of each utensil came back; it fills the Return check ---- */
function washRequest(order, rows, biz, myPhone) {
  return { t: 'w', id: order.id, ev: order.event || '', date: order.date || '', biz: biz || '', ph: waPhone(myPhone), items: rows.map(r => [r.key, r.itemName, r.out]) };
}
function washReply(req, by, counts) {
  return { t: 'wr', id: req.id, by: String(by || '').slice(0, 60), items: req.items.map(([k, n], i) => [k, n, counts[i]]).filter(x => x[2] !== '' && x[2] != null && +x[2] >= 0) };
}
function applyWash(order, rep, at = '') {
  for (const [k, , back] of rep.items) if (typeof k === 'string' && +back >= 0) ((order.recon ||= {})[k] ||= {}).back = String(Math.round(+back));
  order.washBy = { by: String(rep.by || ''), at };
}
function quoteReply(req, vendor, rows, phone = '') {
  return { t: 'r', id: req.id, key: req.key, by: String(vendor || '').slice(0, 60), ph: String(phone || '').replace(/[^\d+]/g, '').slice(0, 16), items: rows.map(r => [r.n, r.b, Math.max(0, +r.rate || 0), STATUSES.includes(r.st) ? r.st : 'matched', String(r.note || '').slice(0, 120)]) };
}
function applyReply(order, rep, at = '') {
  (order.quotes ||= {})[rep.key] = { by: rep.by || '', ph: String(rep.ph || '').replace(/[^\d+]/g, '').slice(0, 16), at, items: rep.items.filter(i => Array.isArray(i) && i[0])
    .map(([n, b, rate, st, note]) => ({ n: String(n), b: String(b), rate: Math.max(0, +rate || 0), st: STATUSES.includes(st) ? st : 'matched', note: String(note || '') })) };
}
// Rates from vendor quotes (override saved prices for this event) and the items that need attention.
function quoteState(order) {
  const rates = {}, issues = [];
  for (const [key, q] of Object.entries(order.quotes || {})) for (const i of q.items) {
    if (i.st !== 'unavailable' && i.rate > 0) rates[priceKey({ name: i.n, b: i.b })] = i.rate;
    if (i.st !== 'matched') issues.push({ ...i, key, by: q.by });
  }
  return { rates, issues };
}

// Costing: prices are ₹ per kg / L / pc, saved once per item (name + base unit) and reused for every order.
const priceKey = l => l.name.trim().toLowerCase() + '|' + l.b;
const PRICE_UNIT = { g: 'kg', ml: 'L', pcs: 'pc' };
// Goa guide prices: rough wholesale ranges in ₹ per kg / L / pc (2026). Used only when an item has no quote and no saved price,
// and to flag a rate more than 3x outside the range (a likely typo). shortcut: fixed list, update the ranges once a year or when rates jump.
const GOA_GUIDE = (() => {
  const U = { kg: 'g', L: 'ml', pc: 'pcs' }, out = {};
  `Onions kg 30-45; Onions (rings) kg 30-45; Tomatoes kg 20-45; Potatoes kg 25-40; Baby Potatoes kg 40-70; Garlic kg 120-250; Ginger kg 80-160; Green Chillies kg 40-100;
  Coriander Leaves kg 60-200; Mint Leaves kg 60-200; Curry Leaves kg 40-120; Cabbage kg 20-40; Capsicum kg 50-100; Capsicum (red, yellow, green) kg 80-200; Carrot kg 40-70;
  Cauliflower kg 30-60; French Beans kg 50-100; Green Peas kg 60-140; Spring Onion kg 50-120; Cucumber kg 30-60; Beetroot kg 35-60; Spinach (Palak) kg 40-80;
  Brinjal (small) kg 40-80; Bhindi (Okra) kg 50-90; Mushrooms kg 180-300; Baby Corn kg 150-250; Sweet Corn Kernels kg 150-250; Lettuce kg 100-200; Raw Mango kg 50-120;
  Lemon pc 3-6; Pineapple kg 50-90; Pomegranate kg 120-220; Watermelon kg 20-40; Papaya kg 30-60; Banana kg 50-80; Grapes kg 80-150; Apples kg 150-250;
  Muskmelon kg 40-70; Oranges kg 80-140; Mosambi kg 60-100; Chikoo kg 60-100; Grated Coconut kg 80-150; Drumsticks kg 60-120; Red Pumpkin kg 25-45;
  Turmeric Powder kg 200-350; Red Chilli Powder kg 250-450; Kashmiri Chilli Powder kg 450-800; Coriander Powder kg 180-300; Cumin Powder kg 400-700;
  Cumin Seeds kg 300-600; Garam Masala kg 500-1000; Biryani Masala kg 500-1000; Tandoori Masala kg 400-800; Chaat Masala kg 400-700; Green Cardamom kg 2000-3200;
  Cardamom Powder kg 2200-3500; Black Cardamom kg 1200-2200; Cloves kg 900-1500; Cinnamon kg 400-800; Black Peppercorns kg 700-1000; Black Pepper Powder kg 800-1100;
  White Pepper Powder kg 900-1400; Bay Leaves kg 100-250; Shahi Jeera kg 800-1400; Star Anise kg 800-1500; Mace (Javitri) kg 2500-4000; Nutmeg Powder kg 1500-2500;
  Saffron kg 200000-350000; Kasuri Methi kg 300-600; Black Salt kg 40-100; Food Colour (Orange) kg 300-800; Mustard Seeds kg 100-180; Fennel Seeds (Saunf) kg 200-400;
  Dry Red Chillies kg 250-450; Kashmiri Red Chillies kg 500-900; Salt kg 15-30;
  Basmati Rice kg 90-160; Kolam Rice kg 50-80; Sona Masoori Rice kg 50-75; Atta kg 35-50; Maida kg 35-50; Rava (Sooji) kg 40-60; Besan kg 80-120; Corn Flour kg 60-100;
  Rice Flour kg 40-70; Sugar kg 40-50; Jaggery kg 50-80; Refined Oil L 120-170; Mustard Oil L 150-220; Olive Oil L 600-1000; Toor Dal kg 120-180; Chana Dal kg 80-120;
  Moong Dal kg 100-140; Urad Dal kg 110-160; Kabuli Chana kg 100-160; Rajma kg 120-180; Cashew Nuts kg 750-1100; Almonds kg 750-1100; Pistachios kg 1300-2200;
  Raisins kg 250-450; Walnuts kg 900-1500; Desiccated Coconut kg 200-350; Tamarind kg 120-250; Vinegar L 40-80; Goan Vinegar L 80-150; Soy Sauce L 100-200;
  Red Chilli Sauce L 100-200; Green Chilli Sauce L 100-200; Tomato Ketchup kg 100-180; Schezwan Sauce kg 180-300; Mayonnaise kg 150-250; Ginger Garlic Paste kg 100-180;
  Hakka Noodles kg 100-180; Kewra Water L 150-400; Rose Water L 100-250; Rose Syrup L 150-300; Blue Curacao Syrup L 250-450; Coconut Milk L 150-280;
  Poha (thick) kg 50-80; Peanuts kg 120-180; Sev kg 150-250; Honey kg 300-500; Condensed Milk kg 250-350; Custard Powder kg 200-350; Vermicelli (Seviyan) kg 80-150;
  Sesame Seeds kg 200-350; Bread Crumbs kg 100-200; Tea Powder kg 400-600;
  Milk L 54-70; Curd kg 60-90; Paneer kg 320-450; Ghee kg 550-750; Butter kg 480-600; Fresh Cream L 200-320; Fresh Cream (whipping) L 250-400; Malai / Cream L 200-350;
  Cheese kg 450-650; Processed Cheese kg 450-650; Mozzarella Cheese kg 450-700; Khoya (Mawa) kg 350-500;
  Boneless Chicken kg 280-380; Chicken (curry cut) kg 200-280; Chicken (tandoori cut) kg 200-300; Chicken Kheema kg 280-380; Chicken Drumsticks pc 20-35;
  Chicken Lollipop (wings) pc 12-20; Chicken Wings pc 10-18; Mutton (biryani cut) kg 700-900; Mutton (curry cut) kg 700-900; Mutton (boneless) kg 850-1100;
  Boneless Mutton kg 850-1100; Mutton Kheema kg 750-950; Prawns (small, cleaned) kg 300-500; Prawns (medium, cleaned) kg 400-700; Prawns (large, cleaned) kg 600-1000;
  Fish (Kingfish / Surmai) kg 600-1200; Fish (Basa, boneless) kg 250-400; Squid (Calamari, rings) kg 300-500; Crabs (medium, cleaned) kg 300-600; Eggs pc 6-8;
  Dessert bowls pc 0.8-2; Dessert spoons pc 0.3-1; Glasses (disposable) pc 0.5-1.5; Paper Cups pc 0.5-1.5; Tissue paper rolls pc 15-40; Soup bowls pc 1-2.5;
  Soup spoons pc 0.3-1; Forks pc 0.3-1; Ice cream cups pc 1-3; Counter plates pc 1-3; Chaat / counter plates pc 1-3; Long spoons pc 0.5-1.5; Falooda glasses pc 2-5;
  Earthen Cups (Kulhad) pc 4-8; Bamboo Skewers pc 0.3-1; Butter Paper Wraps pc 0.3-1; Dessert Cups pc 1-3;
  Ice Cubes kg 6-12; Dry Ice / Ice kg 6-12; Packaged Water (500 ml) pc 5-9; Soda (750 ml) pc 15-25; Soft Drinks (2 L) pc 80-110; Lemon Soda (2 L) pc 80-110;
  Charcoal kg 25-50; Paan Leaves (Calcutta) pc 1-3; Paan Leaves (Banarasi) pc 2-5; Pav (laadi) pc 2-5; Papad (Urad) pc 1.5-4;
  Sweet Corn kg 80-150; Ajwain kg 200-350; Boondi kg 150-250; Dates kg 150-350; White Peas (Ragda) kg 80-130; Tutti Frutti kg 150-300; Gulkand kg 200-400;
  Ice Cream (bulk, assorted) L 150-300; Vanilla Ice Cream L 150-300; Chocolate Ice Cream L 180-320; Drinking Water L 1.5-3; Slice Bread (loaf) pc 40-60; Pani Puri Puris pc 0.5-1.5`
    .split(';').forEach(x => { const m = /^\s*(.+) (kg|L|pc) ([\d.]+)-([\d.]+)\s*$/.exec(x); if (!m) throw new Error('Bad guide price: ' + x); out[m[1].toLowerCase() + '|' + U[m[2]]] = [+m[3], +m[4]]; });
  out['tempo trips'] = [1500, 3500]; // ₹ per tempo trip inside Goa
  return out;
})();
const guideOff = (rate, g) => !!(g && rate > 0 && (rate > g[1] * 3 || rate < g[0] / 3)); // more than 3x outside the usual range
const lineAmount = (rate, q, b) => rate * (b === 'pcs' ? Math.ceil(q - 1e-9) : q / 1000);
// Rate order: vendor quote, then your saved price, then the guide (if given). warn = the rate looks far off the guide.
function costing(total, prices = {}, { staff = 0, other = 0, profit = 0, plates = 0, quoted = {}, foodOverride = '', guide = {} } = {}) {
  const lines = total.map(l => {
    const k = priceKey(l), g = guide[k], src = quoted[k] > 0 ? 'quote' : +prices[k] > 0 ? '' : g ? 'guide' : '';
    const rate = src === 'guide' ? (g[0] + g[1]) / 2 : Math.max(0, +(src ? quoted[k] : prices[k]) || 0);
    return { ...l, rate, src, guide: g || null, warn: src !== 'guide' && guideOff(rate, g), amount: lineAmount(rate, l.q, l.b) };
  });
  const over = foodOverride === '' || foodOverride == null ? null : Math.max(0, +foodOverride || 0);
  const food = over ?? lines.reduce((s, l) => s + l.amount, 0);
  const cost = food + Math.max(0, +staff || 0) + Math.max(0, +other || 0);
  const quote = cost * (1 + Math.max(0, +profit || 0) / 100);
  return { lines, missing: over == null ? lines.filter(l => !l.rate).length : 0, guessed: over == null ? lines.filter(l => l.src === 'guide').length : 0, warned: lines.filter(l => l.warn), overridden: over != null, food, cost, quote, profit: quote - cost,
    perPlate: plates ? cost / plates : 0, pricePerPlate: plates ? quote / plates : 0 };
}
const rupees = n => '₹' + Math.round(n).toLocaleString('en-IN');

// Plates a dish gets when it follows the guest count. Veg dishes feed the veg guests, non-veg mains the rest, everything else all guests.
// it.share comes from a package (veg mains 0.1, starters 0.5); a dish added by hand has none.
const VEG_CATS = ['Veg Rice', 'Veg Gravy', 'Veg Starter'], NONVEG_CATS = ['Rice/Biryani', 'Gravy', 'Starter'];
function autoQty(it, o, dishes) {
  const d = dishes.find(x => x.id === it.dishId); if (!d || d.unit !== 'plates') return null;
  const g = Math.max(0, Math.round(+o.guests || 0)), v = Math.min(g, Math.max(0, Math.round(+o.veg || 0)));
  let share = it.share ?? 1;
  if (v && VEG_CATS.includes(d.cat) && share === 0.1) share = 1; // 0.1 was the guess for veg guests: the real count replaces it
  // 3 or more starters of one kind added by hand: each is half a portion, as in the packages
  if (it.share == null && /Starter/.test(d.cat) && o.items.filter(x => !x.share && dishes.find(y => y.id === x.dishId)?.cat === d.cat).length >= 3) share = 0.5;
  const base = v && VEG_CATS.includes(d.cat) ? v : v && NONVEG_CATS.includes(d.cat) ? g - v : g;
  return Math.max(1, Math.round(base * share));
}
// After guests, veg guests or the dish list changed: dishes still on their automatic number (as of prev) get the new one.
function reflow(o, prev, dishes) {
  o.items.forEach(it => { const was = prev.items.includes(it) ? autoQty(it, prev, dishes) : null, now = autoQty(it, o, dishes);
    if (now != null && +o.guests && (!+prev.guests || !prev.items.includes(it) || +it.qty === was)) it.qty = now; });
}
// A ready package as order lines: each dish gets its share of the guests (veg mains 10%, etc.).
function packageItems(pkg, guests, dishes, veg = 0) {
  const g = Math.max(1, Math.round(+guests || 0));
  const has = id => dishes.some(d => d.id === id);
  const items = pkg.items.map(([id, share, alts = [id]]) => {
    const ok = alts.filter(has), it = { dishId: ok[0], share };
    if (ok.length > 1) it.alts = ok; // client picks one of these (A / B on the menu card)
    return it;
  }).filter(it => it.dishId);
  items.forEach(it => { it.qty = autoQty(it, { guests: g, veg, items }, dishes) ?? Math.max(1, Math.round(g * it.share)); });
  return items;
}
// Client bill: agreed rate x guests. Booking amount holds the date (default Rs 10,000), the client pays up to
// prePct % (default 90) a month before the event, and the rest after the event.
const PAY_STEPS = ['Booking amount', 'A month before the event', 'After the event'];
const monthBefore = d => { if (!d) return ''; const t = new Date(d + 'T00:00:00'); t.setMonth(t.getMonth() - 1); return t.toLocaleDateString('en-CA'); };
function payPlan(order) {
  // Booked guests are the minimum; if more plates were served, those are billed too.
  const plates = Math.max(0, Math.round(+order.guests || 0), Math.round(+order.served || 0));
  const total = Math.max(0, +order.rate || 0) * plates;
  const paid = (order.payments || []).reduce((s, p) => s + Math.max(0, +p.amt || 0), 0);
  const book = Math.min(total, Math.max(0, Math.round(order.booking === '' || order.booking == null ? 10000 : +order.booking || 0)));
  const pre = Math.min(100, Math.max(0, order.prePct === '' || order.prePct == null ? 90 : +order.prePct || 0)) / 100;
  const upto = [book, Math.max(book, Math.round(total * pre)), total], by = ['', monthBefore(order.date), order.date || ''];
  const sched = PAY_STEPS.map((label, i) => {
    const due = upto[i] - (upto[i - 1] || 0), left = Math.min(due, Math.max(0, upto[i] - paid));
    return { label, by: by[i], due, left, done: total > 0 && !left };
  }).filter(s => s.due > 0);
  return { total, plates, paid, balance: Math.max(0, total - paid), sched, next: sched.find(s => !s.done) || null, book, pre: Math.round(pre * 100) };
}
// Where an order stands. Older orders have no status: they were booked. An inquiry with money received counts as booked.
const STAGES = { inquiry: 'Inquiry', quoted: 'Quoted', booked: 'Booked', done: 'Done', cancelled: 'Cancelled' };
function stage(o, today) {
  if (o.status === 'cancelled') return 'cancelled';
  if ((o.status === 'inquiry' || o.status === 'quoted') && !payPlan(o).paid) return o.status;
  return o.date && o.date < today ? 'done' : 'booked';
}

// Everything money for one event: ingredients, staff by role, tempo trips, other costs, utensil losses, bill and profit.
// pay = saved ₹ per person for each crew role, plus ₹ per tempo trip. Hand-entered staff wages win over the role rates.
const TRIP = 'Tempo trips';
function moneyReport(order, dishes, prices = {}, pay = {}, vendors = []) {
  const { parts, total, equip } = compute(order, dishes), qs = quoteState(order);
  const plan = staffPlan(order.guests, parts, order.pkgWaiters);
  const staffRows = (plan ? crewCounts(plan, order.adjust) : []).filter(([, n]) => n > 0)
    .map(([role, n]) => { const rate = Math.max(0, +pay[role] || 0); return { role, n, rate, amt: n * rate }; });
  const staffAuto = staffRows.reduce((s, r) => s + r.amt, 0);
  const handStaff = order.staffCost === '' || order.staffCost == null ? null : Math.max(0, +order.staffCost || 0);
  const trips = plan ? plan.logistics.find(([k]) => k === TRIP)[1] : 0, tripRate = Math.max(0, +pay[TRIP] || 0), transport = trips * tripRate;
  const rc = reconcile(equip, order.recon), other = Math.max(0, +order.otherCost || 0);
  const plates = +order.guests || Math.max(0, ...parts.filter(p => p.dish.unit === 'plates').map(p => p.qty));
  const g = Math.round(+order.guests || 0), disp = equip.filter(e => e.category === 'disposable').map(e => ({ name: e.itemName, cat: DISP, q: e.total, b: 'pcs' }));
  const buy = consolidate([...total, ...buyLines(order, []), ...disp, ...(plan ? plan.sup.map(([name, q, b]) => ({ name, cat: DISP, q, b })) : [])]); // buyLines(order, []) = extra market items, they cost money too
  const c = costing(buy, prices, { staff: handStaff ?? staffAuto, other: other + transport + rc.loss, profit: order.profit ?? 30, plates, quoted: qs.rates, foodOverride: order.foodOverride, guide: GOA_GUIDE });
  const pp = payPlan(order), bill = pp.total || c.quote, profit = bill - c.cost;
  const vendorPay = dispatchList(order, dishes, vendors).filter(m => m.key !== STAFF_LEAD)
    .map(m => ({ ...m, by: order.quotes?.[m.key]?.by || '', phone: m.phone || waPhone(order.quotes?.[m.key]?.ph), amount: c.lines.filter(l => m.cats.includes(l.cat)).reduce((s, l) => s + l.amount, 0) }));
  return { parts, c, plates, vendorPay, staffRows, staffAuto, staff: handStaff ?? staffAuto, staffByHand: handStaff != null, trips, tripRate, transport, other, rc, equip, pp,
    bill, billFromRate: pp.total > 0, profit, margin: bill ? profit / bill * 100 : 0 };
}

// Login sync: join this device's data (L) with the cloud copy (C). Same id on both sides: the side edited last wins.
// Anything deleted on either device (its id is in gone) stays deleted.
function syncMerge(L, C) {
  const cloudWins = (+C.at || 0) > (+L.editAt || 0), gone = new Set([...(L.gone || []), ...(C.gone || [])]);
  const [lose, win] = cloudWins ? [L, C] : [C, L];
  const list = k => { const m = new Map(); [lose[k], win[k]].forEach(a => (Array.isArray(a) ? a : []).forEach(x => x && x.id && m.set(x.id, x))); return [...m.values()].filter(x => !gone.has(x.id)); };
  return { biz: win.biz || lose.biz, myPhone: win.myPhone || lose.myPhone, bizAddr: win.bizAddr || lose.bizAddr || '', prices: { ...lose.prices, ...win.prices }, pay: { ...lose.pay, ...win.pay },
    dishes: list('dishes'), orders: list('orders'), staff: list('staff'), vendorList: list('vendorList'), gone: [...gone], libV: Math.max(+L.libV || 0, +C.libV || 0) };
}

if (typeof module !== 'undefined') module.exports = { GOA_GUIDE, guideOff, syncMerge, toBase, fmt, scaleItem, consolidate, compute, totalsLine, prepWeight, staffPlan, waPhone, dispatchList, costing, rupees, equipmentList, reconcile, crewCounts, pickVendor, catOf, quoteRequest, parseLink, quoteReply, applyReply, quoteState, b64e, teamRequest, teamReply, applyTeam, tooHigh, leftFix, applyLeftFix, menuNames, matchMenu, washRequest, washReply, applyWash, ICATS, SAMPLE, CATS, LIB, packageItems, autoQty, reflow, payPlan, moneyReport, TRIP, stage };

/* ---------------- UI ---------------- */
const KEY = 'caterprep.v1';
let S, view = 'dish', editing = null, heroHas = null, lang = 'en', openV = new Set(); // openV: vendor rows showing their list
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const opts = (list, sel) => list.map(v => `<option${v === sel ? ' selected' : ''}>${esc(v)}</option>`).join('');
const dishById = id => S.dishes.find(d => d.id === id);
const blankOrder = () => ({ id: uid(), event: '', date: new Date().toISOString().slice(0, 10), venue: '', time: '', items: [],
  guests: '', deliverBy: '', deliverTo: '', reportAt: '', dress: '', sent: {}, staffCost: '', otherCost: '', profit: 30, foodOverride: '',
  adjust: [], duty: [], recon: {}, quotes: {}, status: 'inquiry' });
// Order text fields bound to inputs (older saved orders simply lack the newer ones).
const FIELDS = [['#oEvent', 'event'], ['#oDate', 'date'], ['#oVenue', 'venue'], ['#oTime', 'time'], ['#oDeliverBy', 'deliverBy'], ['#oDeliverTo', 'deliverTo'], ['#oReport', 'reportAt'], ['#oDress', 'dress']];
const CREW_ROLES = staffPlan(1).staff.map(r => r[0]);
const HELP_VIDEO = ''; // paste a YouTube embed link (https://www.youtube.com/embed/...) to show the walkthrough video

// All saving goes through here.
// shortcut: localStorage only. For accounts + cloud sync later, set cloud = { signIn(), push(data), pull() }; nothing is sent anywhere today.
const storageAdapter = {
  load: () => JSON.parse(localStorage.getItem(KEY)),
  save: data => localStorage.setItem(KEY, JSON.stringify(data)),
  cloud: null,
};
// Old single-number-per-category vendors ({ Produce: '98...' }) become vendor entries.
const vendorsFromOld = obj => Object.entries(obj || {}).filter(([, ph]) => typeof ph === 'string' && ph.trim())
  .map(([k, ph]) => ({ id: uid(), cat: k === 'Staff' ? STAFF_LEAD : catOf(k), name: '', phone: ph.trim(), active: true, isBackup: false }));
function migrate() {
  S.prices ||= {}; S.pay ||= {}; S.staff ||= []; S.myPhone ||= ''; S.bizAddr ||= '';
  S.dishes.forEach(d => { d.ings.forEach(i => { i.cat = catOf(i.cat); i.itemCode ||= ''; }); d.equipmentBom ||= []; });
  if (!Array.isArray(S.vendorList)) S.vendorList = vendorsFromOld(S.vendors);
  delete S.vendors;
  // Add library dishes once per library version; a dish you deleted or renamed-to-match is not brought back.
  if ((S.libV || 0) < LIB.version) {
    const have = new Set([...S.dishes.flatMap(d => [d.id, d.name.trim().toLowerCase()]), ...(S.gone || [])]);
    LIB.dishes.forEach(d => { if (!have.has(d.id) && !have.has(d.name.toLowerCase())) S.dishes.push(structuredClone(d)); });
    LIB.fixes.forEach(([id, name, q0, u0, q, u]) => S.dishes.find(d => d.id === id)?.ings.forEach(i => { if (i.name === name && +i.qty === q0 && i.unit === u0) Object.assign(i, { qty: q, unit: u }); }));
    S.libV = LIB.version;
  }
}
const freshState = () => ({ biz: '', simple: true, dishes: structuredClone(SAMPLE), orders: [], cur: blankOrder() });
function load() {
  try { S = storageAdapter.load(); } catch { S = null; }
  if (!S || !Array.isArray(S.dishes)) S = freshState();
  migrate();
}
function save() {
  try { S.editAt = Date.now(); storageAdapter.save(S); storageAdapter.cloud?.push(S); }
  catch (e) { alert('Could not save on this device (storage full?). Export a backup now.\n' + e.message); }
}

/* ---- language ---- */
const t = s => (lang !== 'en' && I18N[s]?.[LANGS.indexOf(lang) - 1]) || s;
function applyLang() {
  document.documentElement.lang = lang;
  $('#lang').value = lang; $('#langCode').textContent = LANG_CODE[lang] || 'EN';
  document.querySelectorAll('[data-i18n]').forEach(el => {
    if (el.dataset.en == null) { el.dataset.en = el.innerHTML; el.dataset.k = el.dataset.i18n || el.textContent.trim(); }
    if (lang === 'en') el.innerHTML = el.dataset.en; else el.textContent = t(el.dataset.k);
  });
  document.querySelectorAll('[data-i18n-ph]').forEach(el => { el.dataset.ph ??= el.placeholder; el.placeholder = t(el.dataset.ph); });
}
const openWa = (phone, text) => { const url = `https://wa.me/${phone || ''}?text=` + encodeURIComponent(text); if (!window.open(url, '_blank')) location.href = url; };
async function copyText(text, btn) {
  try { await navigator.clipboard.writeText(text); const old = btn.textContent; btn.textContent = '✓'; setTimeout(() => { btn.textContent = old; }, 1200); }
  catch { prompt('Copy this text:', text); }
}
// Only touch a <select> when its options change, so a choice in progress is kept.
const setOpts = (el, html) => { if (el.dataset.sig !== html) { el.innerHTML = html; el.dataset.sig = html; } };
const cap = s => s[0].toUpperCase() + s.slice(1);

function renderOrder() {
  const o = S.cur;
  FIELDS.forEach(([sel, k]) => { $(sel).value = o[k] || ''; });
  $('#oGuests').value = o.guests || '';
  $('#oVeg').value = o.veg || '';
  $('#vegNote').textContent = +o.veg && +o.guests ? `${Math.max(0, o.guests - o.veg)} non-veg · ${o.veg} veg` : '';
  fillDishPick();
  setOpts($('#pkgPick'), '<option value="">Choose a ready package…</option>' + LIB.packages.map(p => `<option value="${p.id}">${esc(p.name)}: ${esc(p.note)} (${p.items.length} dishes)</option>`).join(''));
  renderPay();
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
      ${it.alts ? `<label class="havebox alt">Client's choice: <select data-alt aria-label="Choose the dish">${it.alts.filter(dishById).map(a => `<option value="${esc(a)}"${a === it.dishId ? ' selected' : ''}>${esc(dishById(a).name)}</option>`).join('')}</select></label>` : ''}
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

// Dish picker, narrowed by the search box (every typed word must be in the name or category).
function fillDishPick() {
  const words = $('#dishFind').value.toLowerCase().split(/\s+/).filter(Boolean), hit = d => words.every(w => `${d.name} ${d.cat}`.toLowerCase().includes(w));
  setOpts($('#dishNames'), S.dishes.map(d => `<option value="${esc(d.name)}">${esc(d.cat)}</option>`).join('')); // suggestions while typing
  const cats = [...new Set([...CATS, ...S.dishes.map(d => d.cat)])];
  setOpts($('#dishPick'), cats.map(c => {
    const ds = S.dishes.filter(d => d.cat === c && hit(d)).sort((a, b) => a.name.localeCompare(b.name));
    return ds.length ? `<optgroup label="${esc(c)}">${ds.map(d => `<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}</optgroup>` : '';
  }).join('') || `<option value="">${esc(t('No dish found'))}</option>`);
}
const catCls = c => `b${Math.max(0, CATS.indexOf(c)) % 5}`;
const CAT_IC = { 'Rice/Biryani': '🍛', Gravy: '🍲', Starter: '🍢', Dessert: '🍮', 'Goan Special': '🦐', 'Veg Rice': '🍚', 'Veg Gravy': '🥘', 'Veg Starter': '🥗', Breads: '🫓', 'Salad & Raita': '🥒', Drinks: '🥤', 'Live Counter': '🔥', Paan: '🌿' };
const dot = c => `<span class="dot ${catCls(c)}" aria-hidden="true"></span>`;
const badge = c => `<span class="badge ${catCls(c)}"><span class="dot" aria-hidden="true"></span>${esc(c)}</span>`;
function renderOps() {
  const o = S.cur, plan = staffPlan(o.guests, compute(o, S.dishes).parts, o.pkgWaiters);
  const crew = plan ? crewCounts(plan, o.adjust) : [];
  $('#staffPill').textContent = plan ? `${crew.reduce((s, [, c]) => s + c, 0)} staff · ${o.guests} guests` : 'Set guests';
  const grp = (title, rows) => `<div class="res-group"><p class="cat">${title}</p><ul class="lines">${rows.map(([k, v]) => `<li><div class="ln"><span>${esc(k)}</span><i></i><b>${esc(v)}</b></div></li>`).join('')}</ul></div>`;
  $('#staffBody').innerHTML = plan
    ? `<div class="ops">${grp('Crew', crew.filter(([, c, d]) => c || d).map(([k, c, d]) => [k, d ? `${c} (${d > 0 ? '+' : ''}${d})` : c]))}${grp('Logistics', plan.logistics)}${plan.supplies.length ? grp('Supplies', plan.supplies) : ''}</div>`
    : '<div class="empty"><b>How many guests?</b>Enter the guest count in Event Details to see waiters, cooks, helpers and supplies.</div>';
  setOpts($('#adjRole'), opts(CREW_ROLES, 'Waiters'));
  const adj = o.adjust || [];
  $('#adjCount').textContent = adj.length ? `· ${adj.length}` : '';
  $('#adjLog').innerHTML = adj.map((a, i) => `<div class="logrow"><span><b>${a.delta > 0 ? '+' : ''}${a.delta} ${esc(a.role)}</b> ${esc(a.reason || 'no reason given')} <small>${esc(a.at || '')}</small></span>
    <button type="button" class="rm" data-i="${i}" aria-label="Remove this change">✕</button></div>`).join('');
  const inTeam = new Set((o.team?.members || []).map(m => m.staffId));
  const team = (o.team?.members || []).map(m => ({ ...m, who: S.staff.find(x => x.id === m.staffId) })).filter(m => m.who);
  $('#teamCount').textContent = team.length ? `· ${team.length} people` : '';
  $('#teamBox').innerHTML = team.length
    ? `<p class="muted small">From ${esc(o.team.by || 'head waiter')}${o.team.at ? ` at ${esc(o.team.at)}` : ''}. Tap <b>Ask team</b> again for an updated list.</p>` +
      `<div class="ops tteam">${[...new Set([...crew.map(c => c[0]), ...team.map(m => m.role)])].filter(role => team.some(m => m.role === role)).map(role => {
        const ms = team.filter(m => m.role === role), need = crew.find(c => c[0] === role)?.[1] || 0;
        return `<div class="res-group"><p class="cat">${esc(role)}<span class="${need && ms.length < need ? 'miss' : ''}">${ms.length}${need ? ` of ${need}` : ''}</span></p><ul class="lines">${ms.map(m =>
          `<li><div class="ln"><span>${esc(m.who.name)}</span><i></i><b>${esc(m.who.phone || '—')}</b></div></li>`).join('')}</ul></div>`;
      }).join('')}</div>`
    : `<p class="muted small">Nobody yet. Tap <b>Ask team</b> on the Staff lead row below: your head waiter fills in the name and number of everyone coming and sends it back.
      <b>Got his reply?</b> In WhatsApp long-press it, tap Copy, then tap <b>Paste reply</b> in the Send card.</p>`;
  setOpts($('#dutyNames'), [...S.staff].filter(x => x.name).sort((a, b) => inTeam.has(b.id) - inTeam.has(a.id))
    .map(x => `<option value="${esc(x.name)}">${inTeam.has(x.id) ? '★ ' : ''}${esc(x.role)}</option>`).join(''));
  setOpts($('#dutyPhase'), PHASES.map(p => `<option value="${p}">${cap(p)}</option>`).join(''));
  setOpts($('#dutyTasks'), (PHASE_TASKS[$('#dutyPhase').value] || []).map(t => `<option value="${esc(t)}">`).join(''));
  const duty = (o.duty || []).map((d, i) => ({ ...d, i, who: S.staff.find(x => x.id === d.staffId) }));
  $('#dutyCount').textContent = duty.length ? `· ${duty.length}` : '';
  $('#dutyList').innerHTML = PHASES.flatMap(ph => duty.filter(d => d.phase === ph)).map(d => `<div class="logrow"><span><b>${cap(d.phase)}</b> · ${esc(d.who ? `${d.who.name} (${d.who.role})` : 'Removed staff')}${d.task ? ` – ${esc(d.task)}` : ''}</span>
    ${d.who && waPhone(d.who.phone) ? `<button type="button" class="btn-ghost sm" data-wa="${d.i}">WhatsApp</button>` : ''}<button type="button" class="rm" data-i="${d.i}" aria-label="Remove duty">✕</button></div>`).join('');
  const sent = o.sent || {}, rateNow = o.date && o.date <= new Date().toLocaleDateString('en-CA'); // after the event: rate each vendor (private, never sent)
  const rateRow = id => { const v = S.vendorList.find(x => x.id === id); if (!v) return ''; const r = v.ratings?.[o.id] || {};
    return `<div class="rate" data-vid="${esc(id)}"><span>Rate ${esc(v.name || 'vendor')}</span>${[1, 2, 3, 4, 5].map(n => `<button type="button" class="star${n <= (r.s || 0) ? ' on' : ''}" data-star="${n}" aria-label="${n} star${n > 1 ? 's' : ''}">★</button>`).join('')}
      <input data-rnote value="${esc(r.c || '')}" placeholder="Comment: on time? quality?" aria-label="Comment about ${esc(v.name || 'vendor')}"></div>`; };
  const all = compute(o, S.dishes).total;
  // Check one vendor's list before sending: ✕ ticks the item as in stock (same as the market list), Put back unticks it.
  // Tap an amount to change it, + Add for items no recipe has. All for this order only.
  const vitem = i => i.xid ? `<li><div class="ln"><span>${esc(i.n)} <small>· extra</small></span><i></i><b>${fmt(i.q, i.b)}</b><button type="button" class="rm" data-xrm="${esc(i.xid)}" aria-label="Remove extra ${esc(i.n)}">✕</button></div></li>`
    : !i.k ? `<li><div class="ln"><span>${esc(i.n)}</span><i></i><b>${fmt(i.q, i.b)}</b></div></li>`
    : `<li><div class="ln"><span>${esc(i.n)}</span><i></i><button type="button" class="linkish" data-qe="${esc(i.k)}" data-b="${esc(i.b)}" data-q="${i.q}" aria-label="Change amount of ${esc(i.n)}">${fmt(i.q, i.b)}</button><button type="button" class="rm" data-unhave="0" data-hk="${esc(i.k)}" aria-label="Remove ${esc(i.n)}, I have it">✕</button></div>${i.was != null ? `<small>Recipe says ${fmt(i.was, i.b)} <button type="button" class="linkish" data-qr="${esc(i.k)}">Back to ${fmt(i.was, i.b)}</button></small>` : ''}</li>`;
  const vlist = m => `<ul class="lines vlist">${m.items.map(vitem).join('')
    + all.filter(l => m.cats.includes(l.cat) && o.have?.[haveKey(l)]).map(l => `<li class="have"><div class="ln"><span>${esc(l.name)}</span><i></i><b>✓ in stock · ${fmt(l.q, l.b)}</b><button type="button" class="linkish" data-unhave="1" data-hk="${esc(haveKey(l))}">Put back</button></div></li>`).join('')}</ul>
    <form class="eqadd vadd" data-cats="${esc(m.cats.join('|'))}"><input name="n" placeholder="Add item, e.g. Ice" aria-label="Item name" required><input name="q" type="number" min="0" step="any" inputmode="decimal" placeholder="Qty" aria-label="How much" required>
    <select name="u" aria-label="Unit">${UNITS.map(u => `<option>${u}</option>`).join('')}</select>${m.cats.length > 1 ? `<select name="c" aria-label="Category">${m.cats.map(c => `<option>${esc(c)}</option>`).join('')}</select>` : ''}<button class="btn-outline sm">+ Add</button></form>`;
  $('#dispatch').innerHTML = dispatchList(o, S.dishes, S.vendorList, S.biz, S.staff).map(m => {
    const q = o.quotes?.[m.key], bad = q ? q.items.filter(i => i.st !== 'matched').length : 0, open = m.key !== STAFF_LEAD && openV.has(m.key);
    return `<div class="vrow"><div><b>${esc(m.key)}</b>
    <small>${m.count} ${m.key === STAFF_LEAD ? 'role' : 'item'}${m.count === 1 ? '' : 's'} · ${m.phone ? `${m.who ? esc(m.who) + ' ' : ''}+${m.phone}` : 'no number saved'}${sent[m.key] ? ` · <span class="sent">✓ Sent ${esc(sent[m.key])}</span>` : ''}${q ? ` · <span class="${bad ? 'bad' : 'sent'}">Quote${q.by ? ' from ' + esc(q.by) : ''}${q.ph ? ' ' + esc(q.ph) : ''}${bad ? ` ⚠ ${bad}` : ' ✓'}</span>` : ''}</small></div>
    <div class="vbtns">${m.key === STAFF_LEAD ? `<button class="btn-ghost sm" data-act="team" data-key="${esc(m.key)}">${t('Ask team')}</button>` : `<button class="btn-ghost sm" data-act="view" data-key="${esc(m.key)}" aria-expanded="${open}">${t(open ? 'Hide list' : 'See list')}</button><button class="btn-ghost sm" data-act="quote" data-key="${esc(m.key)}">${t('Quote')}</button>`}<button class="btn-ghost sm" data-act="copy" data-key="${esc(m.key)}">${t('Copy')}</button>
    <button class="btn-cta sm" data-act="send" data-key="${esc(m.key)}">${t(sent[m.key] ? 'Resend' : 'Send')}</button></div></div>${open ? vlist(m) : ''}${rateNow ? m.ids.map(rateRow).join('') : ''}`;
  }).join('') || '<div class="empty"><b>Nothing to send yet</b>Add dishes, or enter the guest count for the staff roster.</div>';
  renderEquip();
}
const EQ_LABEL = { utensil: 'Utensils', disposable: 'Disposables', ppe: 'PPE (gloves, aprons)' };
function renderEquip() {
  const { parts, equip, equipAll } = compute(S.cur, S.dishes);
  $('#equipPill').textContent = equip.length ? `${equip.reduce((s, e) => s + e.total, 0)} pcs · ${equip.length} items` : 'From recipes';
  $('#equipPdf').disabled = !equip.length;
  const k = e => esc(e.key);
  const info = e => [e.cook ? '👨‍🍳 Cook brings it (not in the return check)' : '', e.extra ? 'Added for this order' : e.adj ? `Recipes say ${e.auto}, changed ${e.adj > 0 ? '+' : ''}${e.adj}` : e.backup ? `${e.need} + ${e.backup} backup` : '', esc(e.notes)].filter(Boolean).join(' · ');
  const fix = e => (e.extra ? `<button type="button" class="linkish" data-eqx="${k(e)}">Remove</button>` : e.adj ? `<button type="button" class="linkish" data-eqr="${k(e)}">Back to ${e.auto}</button>` : '')
    + (e.category === 'disposable' ? '' : ` <button type="button" class="linkish" data-eqc="${k(e)}">${e.cook ? 'We take it' : 'Cook brings it'}</button>`);
  $('#equipBody').innerHTML = (equipAll.length
    ? `<div class="ops">${EQUIP_TYPES.filter(ty => equipAll.some(e => e.category === ty)).map(ty => `<div class="res-group"><p class="cat">${EQ_LABEL[ty]}</p><ul class="lines">${equipAll.filter(e => e.category === ty)
      .map(e => `<li class="${e.total ? '' : 'have'}"><div class="ln"><span>${esc(e.itemName)}</span><i></i><span class="eqstep"><button type="button" class="btn-ghost sm" data-eqd="-1" data-k="${k(e)}" aria-label="One less ${esc(e.itemName)}">−</button><b>${e.total}</b><button type="button" class="btn-ghost sm" data-eqd="1" data-k="${k(e)}" aria-label="One more ${esc(e.itemName)}">+</button></span></div>${info(e) || fix(e) ? `<small>${info(e)} ${fix(e)}</small>` : ''}</li>`).join('')}</ul></div>`).join('')}</div>`
    : `<div class="empty"><b>No equipment yet</b>${parts.length ? 'Add utensils and disposables to your recipes on the Dishes tab, or add an item below.' : 'Add dishes to see utensils and disposables.'}</div>`)
    + `<form id="eqAddForm" class="eqadd"><input id="eqName" placeholder="Add item, e.g. Gas cylinder" aria-label="Item name" required><select id="eqType" aria-label="Type">${EQUIP_TYPES.map(ty => `<option value="${ty}">${EQ_LABEL[ty]}</option>`).join('')}</select><input id="eqN" type="number" min="1" value="1" inputmode="numeric" aria-label="How many"><button class="btn-outline sm">+ Add</button></form>`;
  renderRecon(true);
}
function renderRecon(rows) {
  const rc = reconcile(compute(S.cur, S.dishes).equip, S.cur.recon);
  $('#reconSum').textContent = rc.missing ? `· ${rc.missing} missing${rc.loss ? ` · ${rupees(rc.loss)}` : ''}` : '';
  const miss = r => `${r.missingQty ? `${r.missingQty} missing` : r.back == null ? '' : '✓ all back'}${r.loss ? ` · ${rupees(r.loss)}` : ''}`;
  if (!rows) { rc.rows.forEach(r => { const el = document.querySelector(`#reconRows [data-k="${CSS.escape(r.key)}"] b`); if (el) { el.textContent = miss(r); el.className = r.missingQty ? 'miss' : ''; } }); return; }
  const v = (k, f) => esc(S.cur.recon?.[k]?.[f] ?? ''), w = S.cur.washBy;
  $('#reconRows').innerHTML = (w ? `<p class="small">✓ Counted by ${esc(w.by || 'washer')}${w.at ? ` at ${esc(w.at)}` : ''}</p>` : '') + (rc.rows.length ? '<div class="rrow rhead"><span>Item</span><span>Sent</span><span>Back</span><span>₹ / pc</span><span>Result</span></div>' + rc.rows.map(r => `<div class="rrow" data-k="${esc(r.key)}"><span>${esc(r.itemName)}</span>
    <input type="number" min="0" step="1" inputmode="numeric" data-r="out" value="${v(r.key, 'out')}" placeholder="${r.total}" aria-label="${esc(r.itemName)} sent">
    <input type="number" min="0" step="1" inputmode="numeric" data-r="back" value="${v(r.key, 'back')}" placeholder="—" aria-label="${esc(r.itemName)} returned">
    <input type="number" min="0" step="any" inputmode="decimal" data-r="cost" value="${v(r.key, 'cost')}" placeholder="0" aria-label="${esc(r.itemName)} replacement cost per piece">
    <b class="${r.missingQty ? 'miss' : ''}">${miss(r)}</b></div>`).join('') : '<p class="muted small">No returnable utensils on this menu.</p>');
}
// Plates to divide the cost by: the guest count, else the biggest plate dish.
const costPlates = parts => +S.cur.guests || Math.max(0, ...parts.filter(p => p.dish.unit === 'plates').map(p => p.qty));
function renderCost(rows = true) {
  const o = S.cur, R = moneyReport(o, S.dishes, S.prices, S.pay), { parts, c, plates } = R, total = c.lines;
  const qs = quoteState(o);
  document.querySelectorAll('#costInputs [data-c]').forEach(el => { if (el !== document.activeElement) el.value = o[el.dataset.c] ?? (el.dataset.c === 'profit' ? 30 : ''); });
  $('#costInputs [data-c="staffCost"]').placeholder = R.staffAuto ? `Auto ${rupees(R.staffAuto)}` : 'Set rates below';
  const unit = l => PRICE_UNIT[l.b] || l.b, gr = g => `₹${g[0]}–${g[1]}`;
  const odd = c.warned.map(l => `<li><b>${esc(l.name)}</b>: ₹${+l.rate.toFixed(2)}/${unit(l)}${l.src === 'quote' ? ' (vendor quote)' : ''}, usual ${gr(l.guide)}</li>`);
  if (guideOff(R.tripRate, GOA_GUIDE['tempo trips'])) odd.push(`<li><b>Tempo trip</b>: ${rupees(R.tripRate)}, usual ${gr(GOA_GUIDE['tempo trips'])}</li>`);
  $('#quoteWarn').innerHTML = (odd.length ? `<div class="warn"><b>⚠ ${odd.length} rate${odd.length === 1 ? '' : 's'} look${odd.length === 1 ? 's' : ''} wrong. Check for a typo before trusting the profit</b><ul>${odd.join('')}</ul></div>` : '') + (qs.issues.length ? `<div class="warn"><b>⚠ ${qs.issues.length} item${qs.issues.length === 1 ? '' : 's'} replaced or unavailable</b><ul>${qs.issues.map(i =>
    `<li><b>${esc(i.n)}</b>: ${i.st === 'replaced' ? 'replaced' : 'not available'}${i.note ? ` (${esc(i.note)})` : ''} <small>${esc(i.by || i.key)}</small></li>`).join('')}</ul></div>` : '');
  $('#costPill').textContent = parts.length ? `Cost ${rupees(c.cost)}` : 'Private';
  $('#ownerPdf').disabled = !parts.length;
  $('#priceMissing').textContent = c.overridden ? '· overridden' : [c.missing && `${c.missing} without price`, c.guessed && `${c.guessed} from Goa guide`, c.warned.length && `${c.warned.length} to check`].filter(Boolean).map(x => '· ' + x).join(' ') || (total.length ? '· all priced' : '');
  const stat = (k, v, sub = '') => `<div><small>${k}</small><b>${v}</b>${sub ? `<span>${sub}</span>` : ''}</div>`;
  $('#costSum').innerHTML = !parts.length ? '<div class="empty"><b>No menu yet</b>Add dishes to see what the event costs you.</div>'
    : `<div class="cost-sum">${stat('Ingredients & disposables', rupees(c.food), c.overridden ? 'entered by hand' : [c.missing && `${c.missing} not priced`, c.guessed && `${c.guessed} from Goa guide`].filter(Boolean).join(', ') || 'all priced')}
      ${stat('Staff', rupees(R.staff), R.staffByHand ? 'entered by hand' : `${R.staffRows.reduce((s, r) => s + r.n, 0)} people`)}
      ${stat('Transport', rupees(R.transport), R.trips ? `${R.trips} tempo trip${R.trips === 1 ? '' : 's'}${R.tripRate ? '' : ', no rate'}` : 'enter guests')}
      ${stat('Total cost', rupees(c.cost), `with other${R.rc.loss ? ' & utensil loss' : ''}`)}
      ${plates ? stat('Cost per plate', rupees(c.perPlate), `for ${plates} plates`) : stat('Cost per plate', '—', 'enter guests')}
      ${plates ? stat('Charge per plate', rupees(c.pricePerPlate), `profit ${+(o.profit ?? 30) || 0}%`) : stat('Charge per plate', '—', 'enter guests')}
      ${stat(R.billFromRate ? 'Client bill' : 'Quote total', rupees(R.bill), R.billFromRate ? 'from Client & Payments' : '')}
      ${stat('Your profit', rupees(R.profit), R.bill ? `${Math.round(R.margin)}% of the bill` : '')}</div>`;
  const payRow = (k, n, unit) => `<div class="prow"><div><b>${esc(k)}</b><small>${n ? `${n} × ${S.pay[k] ? rupees(S.pay[k]) : 'no rate'}` : 'not needed for this event'}</small></div>
    <span class="pin">₹<input type="number" min="0" step="any" inputmode="decimal" data-pay="${esc(k)}" value="${S.pay[k] || ''}" aria-label="${esc(k)} ₹ per ${unit}">/${unit}</span></div>`;
  if (rows || document.activeElement?.dataset.pay == null) $('#payRates').innerHTML = CREW_ROLES.map(k => payRow(k, R.staffRows.find(r => r.role === k)?.n || 0, 'person')).join('') + payRow(TRIP, R.trips, 'trip');
  const sub = l => `${fmt(l.q, l.b)} · ${l.rate ? rupees(l.amount) : 'no price'}${l.src === 'quote' ? ` (vendor quote ₹${l.rate}/${unit(l)})` : l.src === 'guide' ? ` (Goa guide ₹${l.rate}/${unit(l)}, enter your price)` : ''}${l.warn ? ` ⚠ usual ${gr(l.guide)}` : ''}`;
  if (!rows) {
    c.lines.forEach(l => { const el = document.querySelector(`#priceRows [data-pk="${CSS.escape(priceKey(l))}"]`); if (el) el.closest('.prow').querySelector('small').textContent = sub(l); });
    return;
  }
  $('#priceRows').innerHTML = c.lines.map(l => `<div class="prow"><div><b>${esc(l.name)}</b><small>${sub(l)}</small></div>
    <span class="pin">₹<input type="number" min="0" step="any" inputmode="decimal" data-pk="${esc(priceKey(l))}" value="${S.prices[priceKey(l)] || ''}" aria-label="${esc(l.name)} price per ${PRICE_UNIT[l.b] || l.b}">/${PRICE_UNIT[l.b] || l.b}</span></div>`).join('')
    || '<p class="muted small">Add dishes to list their ingredients here.</p>';
}
// Numbers roll from the old value to the new one (skipped when the phone asks for less motion).
function countUp(el, to) {
  const from = +el.textContent || 0; cancelAnimationFrame(el._raf);
  if (from === to || matchMedia('(prefers-reduced-motion: reduce)').matches) { el.textContent = to; return; }
  const t0 = performance.now(), dec = Number.isInteger(to) ? 0 : 2;
  const step = now => { const k = Math.min(1, (now - t0) / 600), v = from + (to - from) * (1 - (1 - k) ** 3);
    el.textContent = k < 1 ? +v.toFixed(dec) : to; if (k < 1) el._raf = requestAnimationFrame(step); };
  el._raf = requestAnimationFrame(step);
}
function renderResults() {
  renderOps();
  renderCost();
  const { parts, total } = compute(S.cur, S.dishes);
  const plates = costPlates(parts) || 0;
  const kg =parts.filter(p => p.dish.unit === 'kg').reduce((s, p) => s + p.qty, 0);
  countUp($('#kPlates'), +plates.toFixed(2));
  $('#kKg').textContent = `+ ${+kg.toFixed(2)} kg by weight`;
  countUp($('#kDishes'), parts.length);
  countUp($('#kIngs'), total.length);
  $('#kReady').textContent = parts.length ? 'Ready' : '—';
  $('#kReadySub').textContent = parts.length ? 'PDF & WhatsApp enabled' : 'add a dish to begin';
  $('#menuPill').textContent = parts.length ? `Prep ${prepWeight(total)} · ${total.length} items` : 'No dishes yet';
  document.querySelectorAll('#items .item').forEach(el => {
    const it = S.cur.items[+el.dataset.i], d = it && dishById(it.dishId);
    el.querySelector('.item-prep').textContent = d && +it.qty > 0 ? `Prep ${prepWeight(scaleItem(d, +it.qty))}` : 'Set a quantity';
  });
  $('#pdfBtn').disabled = $('#waBtn').disabled = !parts.length;
  if (!parts.length) { $('#results').innerHTML = '<div class="empty"><b>Nothing to prep yet</b>Add dishes with a quantity to see scaled ingredients.</div>'; return; }
  const g = Math.round(+S.cur.guests || 0), hi = l => tooHigh(l, g) ? `<small class="miss">⚠ ${perGuest(l, g)} per guest. Please check this is right.</small>` : '';
  const row = l => `<li><div class="ln"><span>${esc(l.name)}</span><i></i><b>${fmt(l.q, l.b)}</b></div>${l.note ? `<small>${esc(l.note)}</small>` : ''}${hi(l)}</li>`;
  // Market list: tick what is already in the kitchen so vendor orders and quote requests leave it out.
  const have = l => { const k = haveKey(l), on = !!S.cur.have?.[k]; return `<li class="${on ? 'have' : ''}"><div class="ln"><label class="havebox"><input type="checkbox" data-have="${esc(k)}"${on ? ' checked' : ''} aria-label="Already have ${esc(l.name)}"><span>${esc(l.name)}</span></label><i></i><b>${on ? '✓ in stock · ' : ''}${fmt(l.q, l.b)}</b></div>${hi(l)}</li>`; };
  $('#results').innerHTML = view === 'dish'
    ? parts.map(p => `<div class="res-group"><h3><span>${dot(p.dish.cat)}${esc(p.dish.name)}</span><small>${p.qty} ${p.dish.unit}</small></h3><ul class="lines">${p.lines.map(row).join('')}</ul></div>`).join('')
    : `<div class="res-total"><span>Combined for <b>${totalsLine(parts)}</b></span><span><b>${total.length}</b> items</span></div>` + (total.some(l => tooHigh(l, g)) ? `<p class="warn">⚠ ${total.filter(l => tooHigh(l, g)).length} item(s) have a lot per guest for ${g} guests. Please check them once before you send the lists.</p>` : '') +
      [...new Set(total.map(l => l.cat))].map(c => {
        const ls = total.filter(l => l.cat === c);
        return `<div class="res-group"><p class="cat">${esc(c)}<span>${ls.length}</span></p><ul class="lines">${ls.map(have).join('')}</ul></div>`;
      }).join('');
  renderLeft(total);
}
// "After the event": write what was left over; the app shows what was used and offers to lower the recipes.
const U_SHOW = { g: ['kg', 1000], ml: ['L', 1000], pcs: ['pcs', 1] };
function renderLeft(total) {
  const o = S.cur, fx = new Map(leftFix(total, o.left).map(x => [x.k, x]));
  $('#leftRows').innerHTML = total.map(l => {
    const k = haveKey(l), [u, m] = U_SHOW[l.b] || [l.b, 1], x = fx.get(k), pct = x ? Math.round((1 - x.f) * 100) : 0;
    return `<div class="lrow"><span>${esc(l.name)}<small>bought ${fmt(l.q, l.b)}</small></span>
      <label class="lin"><input type="number" min="0" step="any" inputmode="decimal" data-left="${esc(k)}" data-m="${m}" value="${o.left?.[k] != null ? +(o.left[k] / m).toFixed(3) : ''}" placeholder="0" aria-label="${esc(l.name)} left over in ${u}"> ${u}</label>
      ${o.leftDone?.[k] ? `<small>✓ Recipes lowered by ${o.leftDone[k]}%</small>` : x ? `<small>Used ${fmt(x.used, l.b)}. ${pct >= 5 ? `<button type="button" class="linkish" data-lf="${esc(k)}" data-f="${x.f}" data-n="${esc(l.name)}">Lower ${esc(l.name)} in these recipes by ${pct}%</button>` : 'Close to the recipe, no change needed.'}</small>` : ''}</div>`;
  }).join('');
}

function renderPay() {
  const o = S.cur, p = payPlan(o);
  document.querySelectorAll('#payInputs [data-p]').forEach(el => { if (el !== document.activeElement) el.value = o[el.dataset.p] ?? ''; });
  $('#payPill').textContent = p.total ? (p.balance ? `Due ${rupees(p.balance)}` : 'Fully paid') : 'No rate yet';
  $('#paySum').innerHTML = !p.total ? '<p class="muted small">Enter guests and the rate you agreed per plate to see the bill and the payment plan (booking, a month before, after the event).</p>'
    : `<div class="cost-sum"><div><small>Bill</small><b>${rupees(p.total)}</b><span>${p.plates} plates × ${rupees(+o.rate)}</span></div>
      <div><small>Received</small><b>${rupees(p.paid)}</b></div><div><small>Balance</small><b>${rupees(p.balance)}</b></div></div>
      <ul class="paysched">${p.sched.map(s => `<li class="${s.done ? 'ok' : ''}">${s.done ? '✓' : '○'} ${esc(s.label)}${s.by ? ` <small>(${s.label.startsWith('After') ? 'after' : 'by'} ${esc(fmtDate(s.by))})</small>` : ''}: <b>${rupees(s.due)}</b>${!s.done && s.left < s.due ? ` (${rupees(s.left)} left)` : ""}</li>`).join('')}</ul>`;
  $('#payRows').innerHTML = (o.payments || []).map((x, i) => `<div class="logrow"><span><b>${rupees(+x.amt || 0)}</b> ${esc(x.mode || '')} <small>${esc(fmtDate(x.date))}</small></span>
    <button type="button" class="btn-ghost sm" data-i="${i}" aria-label="Remove payment">✕</button></div>`).join('');
}

function renderDishes() {
  const q = ($('#dishSearch').value || '').trim().toLowerCase();
  const hits = d => d.ings.filter(i => q && (i.name.toLowerCase().includes(q) || (i.itemCode || '').toLowerCase().includes(q)));
  const list = S.dishes.filter(d => !q || d.name.toLowerCase().includes(q) || hits(d).length);
  // One foldable section per category; searching opens them all. openSec remembers what you opened.
  const card = (d, i) => `<div class="dish" style="animation-delay:${i * 40}ms"><div class="item-title"><h3>${esc(d.name)}</h3>${badge(d.cat)}</div>
    <div class="meta"><span class="badge cnt">${d.ings.length} ${esc(t('ingredients'))}</span>${d.equipmentBom?.length ? ` <span class="badge cnt">${d.equipmentBom.length} equipment</span>` : ''} Base ${d.baseQty} ${d.unit}</div>
    ${hits(d).length ? `<div class="meta">Match: ${hits(d).map(i => esc(i.name) + (i.itemCode ? ` [${esc(i.itemCode)}]` : '')).join(', ')}</div>` : ''}
    <div class="acts"><button data-act="edit" data-id="${esc(d.id)}" class="btn-outline sm">${esc(t('Edit Recipe'))}</button>
    <button data-act="share" data-id="${esc(d.id)}" class="btn-ghost sm">${esc(t('Share'))}</button>
    <button data-act="del" data-id="${esc(d.id)}" class="btn-ghost btn-danger sm">${esc(t('Delete'))}</button></div></div>`;
  $('#dishList').innerHTML = [...new Set([...CATS, ...list.map(d => d.cat)])].map(c => {
    const ds = list.filter(d => d.cat === c).sort((a, b) => a.name.localeCompare(b.name));
    return ds.length ? `<details class="dsec" data-sec="${esc(c)}"${q || openSec.has(c) ? ' open' : ''}><summary><span class="sec-ic" aria-hidden="true">${CAT_IC[c] || '🍽️'}</span>${esc(c)}<span class="pill">${ds.length}</span></summary><div class="cards">${ds.map(card).join('')}</div></details>` : '';
  }).join('')
    || (q ? '<div class="empty"><b>No match</b>Try another dish, ingredient or item code.</div>' : '<div class="empty"><b>No dishes yet</b>Tap “+ Add New Dish” to create your first recipe.</div>');
  renderMenu();
}
let menuList = [], openSec = new Set();
function renderMenu() {
  if (!menuList.length) return void ($('#menuResult').innerHTML = '');
  const r = matchMenu(menuList, S.dishes), ok = r.filter(x => x.dish), miss = r.filter(x => !x.dish);
  $('#menuResult').innerHTML = `<p class="mt"><b>✓ ${ok.length} of ${r.length} dishes are ready</b> with ingredients. ${miss.length ? `${miss.length} still need a recipe. Tap Add: it copies the closest dish, then change what your cook does differently.` : 'Nothing to type.'}</p>`
    + r.map((x, i) => x.dish ? '' : `<div class="lrow"><span>${esc(x.name)}<small>${x.near ? `Closest: ${esc(x.near.name)}` : 'No similar dish. Start blank.'}</small></span>
      <button type="button" class="btn-outline sm" data-mi="${i}">${esc(t('Add'))}</button></div>`).join('')
    + (ok.length ? `<details class="mt"><summary>Ready dishes (${ok.length})</summary><p class="small muted">${ok.map(x => esc(x.name) + (x.name.toLowerCase() === x.dish.name.toLowerCase() ? '' : ` → ${esc(x.dish.name)}`)).join(', ')}</p></details>` : '');
}

let ordF = '';
const todayIso = () => isoDay(new Date());
function renderOrders() {
  renderCal(); renderHome();
  const td = todayIso(), keep = o => { const g = stage(o, td); return !ordF || g === ordF || (ordF === 'open' && (g === 'inquiry' || g === 'quoted')); };
  document.querySelectorAll('#ordFilter button').forEach(b => b.classList.toggle('on', b.dataset.f === ordF));
  $('#orderList').innerHTML = S.orders.filter(keep).map((o, i) => `<div class="dish${o.status === 'cancelled' ? ' off' : ''}" style="animation-delay:${i * 40}ms"><p class="eyebrow">${esc(o.date ? fmtDate(o.date) : 'No date')} <span class="st st-${stage(o, td)}">${esc(t(STAGES[stage(o, td)]))}</span></p><h3>${esc(o.event || 'Untitled')}</h3>
    <div class="meta">${esc(o.venue || 'Venue TBC')} · ${o.items.length} dishes${o.client ? ` · ${esc(o.client)}` : ''}${payPlan(o).total ? ` · ${payPlan(o).balance ? `balance ${rupees(payPlan(o).balance)}` : 'paid'}` : ''}</div>
    <div class="acts"><button data-act="load" data-id="${esc(o.id)}" class="btn-outline sm">${esc(t('Open Order'))}</button>
    <button data-act="cancel" data-id="${esc(o.id)}" class="btn-ghost sm">${esc(t(o.status === 'cancelled' ? 'Restore' : 'Cancel order'))}</button>
    <button data-act="del" data-id="${esc(o.id)}" class="btn-ghost btn-danger sm">${esc(t('Delete'))}</button></div></div>`).join('')
    || (S.orders.length ? '<div class="empty"><b>No orders here</b>Tap All to see every order.</div>' : '<div class="empty"><b>No saved orders on this device</b>Tap “Save” on the Order tab. To see the same orders on your phone and laptop, tap Log in at the top and use the same email and password on both.</div>');
}

// Month calendar of saved orders: a gold dot per event, struck-through grey when cancelled, red when two events share a day.
let calMonth = null, calSel = '';
const isoDay = d => new Date(d.getTime() - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 10);
function renderCal() {
  calMonth ||= new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const y = calMonth.getFullYear(), m = calMonth.getMonth(), today = isoDay(new Date());
  const byDay = {}; S.orders.forEach(o => o.date && (byDay[o.date] ||= []).push(o));
  const key = d => `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
  const inMonth = S.orders.filter(o => (o.date || '').startsWith(key(1).slice(0, 7))), off = inMonth.filter(o => o.status === 'cancelled').length;
  const cells = Array((new Date(y, m, 1).getDay() + 6) % 7).fill('<span></span>');
  for (let d = 1; d <= new Date(y, m + 1, 0).getDate(); d++) {
    const k = key(d), os = byDay[k] || [], live = os.filter(o => o.status !== 'cancelled').length, tent = o => o.status === 'inquiry' || o.status === 'quoted';
    cells.push(`<button type="button" data-day="${k}" class="cd${k === today ? ' today' : ''}${live > 1 ? ' busy' : ''}${k === calSel ? ' sel' : ''}">${d}<i>${os.map(o => `<b class="${o.status === 'cancelled' ? 'x' : tent(o) ? 'q' : ''}"></b>`).join('')}</i></button>`);
  }
  const sel = byDay[calSel] || [];
  $('#cal').innerHTML = `<div class="card-head"><button type="button" class="btn-ghost sm" data-mv="-1" aria-label="Previous month">‹</button>
    <h2>${calMonth.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2><button type="button" class="btn-ghost sm" data-mv="1" aria-label="Next month">›</button></div>
    <p class="muted small">${inMonth.length - off} booked${off ? ` · ${off} cancelled` : ''} this month. Tap a date to see its events.</p>
    <div class="cgrid">${['M', 'T', 'W', 'T', 'F', 'S', 'S'].map(w => `<span class="wd">${w}</span>`).join('')}${cells.join('')}</div>
    ${calSel ? `<div class="mt"><p class="cat">${esc(fmtDate(calSel))}${sel.filter(o => o.status !== 'cancelled').length > 1 ? ' <span class="miss">two events on one day</span>' : ''}</p>${sel.map(o => `<div class="logrow"><span${o.status === 'cancelled' ? ' class="x"' : ''}><b>${esc(o.event || 'Untitled')}</b> · ${esc(o.venue || 'Venue TBC')} · ${+o.guests || 0} guests${o.status === 'cancelled' ? ' · Cancelled' : ''}</span>
      <button type="button" class="btn-outline sm" data-open="${esc(o.id)}">${esc(t('Open Order'))}</button></div>`).join('') || '<p class="muted small">No events on this day.</p>'}</div>` : ''}`;
}

// Home: what is coming up, money to collect, inquiries to chase, and this month's numbers. Built from saved orders only.
function renderHome() {
  const td = todayIso(), wk = isoDay(new Date(Date.now() + 7 * 864e5)), mon = td.slice(0, 7);
  const os = S.orders.map(o => ({ o, g: stage(o, td), pp: payPlan(o) }));
  const next = os.filter(x => x.g === 'booked').sort((a, b) => String(a.o.date).localeCompare(String(b.o.date)));
  const live = os.filter(x => x.g === 'booked' || x.g === 'done'), open = os.filter(x => x.g === 'inquiry' || x.g === 'quoted');
  const dueSoon = live.filter(x => x.pp.next && (x.pp.next.by || td) <= wk).sort((a, b) => String(a.pp.next.by || td).localeCompare(String(b.pp.next.by || td)));
  const month = live.filter(x => (x.o.date || '').startsWith(mon)), toGet = live.reduce((s, x) => s + x.pp.balance, 0);
  const mProfit = month.reduce((s, x) => s + moneyReport(x.o, S.dishes, S.prices, S.pay).profit, 0), mBill = month.reduce((s, x) => s + x.pp.total, 0);
  const h = new Date().getHours();
  $('#homeHi').textContent = `${t(h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening')}${S.biz ? ', ' + S.biz : ''}`;
  const row = (x, right) => `<div class="hrow"><span class="hdate">${x.o.date ? `<b>${new Date(x.o.date + 'T00:00').getDate()}</b>${new Date(x.o.date + 'T00:00').toLocaleDateString('en-GB', { month: 'short' })}` : '<b>–</b>'}</span>
    <span class="hmain"><b>${esc(x.o.event || 'Untitled')}</b><small>${esc(x.o.client || x.o.venue || '')}${+x.o.guests ? ` · ${+x.o.guests} guests` : ''}</small>${right}</span>
    <button type="button" class="btn-outline sm" data-open="${esc(x.o.id)}">${esc(t('Open'))}</button></div>`;
  const list = (title, xs, right, none) => `<div class="card"><div class="card-head"><h2>${esc(t(title))}</h2><span class="pill">${xs.length}</span></div>${xs.slice(0, 5).map(x => row(x, right(x))).join('') || `<p class="muted small">${esc(t(none))}</p>`}</div>`;
  $('#home').innerHTML = !S.orders.length ? `<div class="empty"><b>${esc(t('Nothing here yet'))}</b>${esc(t('Save your first order and this page shows your next events, money to collect and inquiries.'))}</div>` : `
    <div class="kpis">
      <div class="kpi"><span>${esc(t('Next events'))}</span><b>${next.length}</b><small>${next[0] ? esc(fmtDate(next[0].o.date)) : esc(t('none booked'))}</small></div>
      <div class="kpi"><span>${esc(t('To collect'))}</span><b>${rupees(toGet)}</b><small>${dueSoon.length} ${esc(t('due this week'))}</small></div>
      <div class="kpi"><span>${esc(t('Inquiries'))}</span><b>${open.length}</b><small>${esc(t('to follow up'))}</small></div>
      <div class="kpi"><span>${esc(t('This month'))}</span><b>${rupees(mBill)}</b><small class="${mProfit < 0 ? 'neg' : ''}">${esc(t('profit'))} ${rupees(mProfit)} · ${month.length} ${esc(t('events'))}</small></div>
    </div>
    <div class="home-grid">
      ${list('Next events', next, x => `<span class="st st-${x.pp.balance ? 'due' : 'booked'}">${x.pp.total ? x.pp.balance ? rupees(x.pp.balance) + ' due' : 'Paid' : 'No rate'}</span>`, 'No booked events coming up.')}
      ${list('Payments due this week', dueSoon, x => `<span class="st st-due">${rupees(x.pp.next.left)}${x.pp.next.by ? ' · ' + esc(fmtDate(x.pp.next.by)) : ''}</span>`, 'Nothing due this week.')}
      ${list('Inquiries to follow up', open, x => `<span class="st st-${x.g}">${esc(t(STAGES[x.g]))}</span>`, 'No open inquiries.')}
    </div>`;
}

// Owner's private rating: average stars over rated events, and the latest comments.
function vRating(v) {
  const rs = Object.values(v.ratings || {}).filter(r => r.s || r.c).sort((a, b) => String(b.d).localeCompare(String(a.d)));
  const st = rs.filter(r => r.s); if (!rs.length) return '';
  return `<p class="vrate">${st.length ? `<b>★ ${(st.reduce((s, r) => s + r.s, 0) / st.length).toFixed(1)}</b> from ${st.length} event${st.length > 1 ? 's' : ''}` : 'Not rated yet'}${rs.filter(r => r.c).slice(0, 3)
    .map(r => `<br><small>${r.s ? r.s + '★ ' : ''}${esc(r.ev || 'Event')} ${esc(fmtDate(r.d))}: “${esc(r.c)}”</small>`).join('')}</p>`;
}
function renderVendors() {
  $('#vendorFields').innerHTML = [...ICATS, STAFF_LEAD].map(c => {
    const vs = S.vendorList.filter(v => v.cat === c), on = vs.filter(v => v.active !== false).length;
    return `<div class="vcat"><p class="cat">${esc(c)}<span>${vs.length ? `${on} of ${vs.length} on` : ''}</span></p>${vs.map(v => `<div class="vedit" data-id="${esc(v.id)}">
      <input data-v="name" value="${esc(v.name)}" placeholder="Name / shop" aria-label="Vendor name">
      <input data-v="phone" type="tel" inputmode="tel" value="${esc(v.phone)}" placeholder="WhatsApp number" aria-label="WhatsApp number">
      <label class="tog"><input type="checkbox" data-v="active" ${v.active !== false ? 'checked' : ''}><span>${esc(t('Active'))}</span></label>
      <label class="tog"><input type="checkbox" data-v="isBackup" ${v.isBackup ? 'checked' : ''}><span>${esc(t('Backup'))}</span></label>
      <button type="button" class="rm" data-act="rm" aria-label="Remove vendor">✕</button></div>${vRating(v)}`).join('')}
      <button type="button" class="btn-ghost sm" data-add="${esc(c)}">${esc(t('+ Add vendor'))}</button></div>`;
  }).join('');
}
function renderStaffDir() {
  $('#staffDir').innerHTML = S.staff.map(x => `<div class="vedit sedit" data-id="${esc(x.id)}">
    <input data-s="name" value="${esc(x.name)}" placeholder="Name" aria-label="Staff name">
    <input data-s="phone" type="tel" inputmode="tel" value="${esc(x.phone)}" placeholder="WhatsApp number" aria-label="WhatsApp number">
    <select data-s="role" aria-label="Role">${opts(ROLES, x.role)}</select>
    <button type="button" class="rm" data-act="rm" aria-label="Remove staff member">✕</button></div>`).join('') || '<p class="muted small">No staff added yet.</p>';
}
// 6: not logged in and orders saved only on this phone -> ask to log in or download a backup (again 30 days after the last backup or "Later").
function renderSafe() {
  const last = Math.max(S.backupAt || 0, S.safeLater || 0);
  $('#safeBox').hidden = !!auth || !S.orders?.length || Date.now() - last < 30 * 864e5;
}
// The header always says Abu's Kitchen (the app); the business name goes only on bills, PDFs and messages. A new caterer is asked for it.
function renderBrand() { $('#bizSetup').hidden = !!(S.biz || '').trim(); }
function renderAll() {
  renderOrder(); renderDishes(); renderOrders(); renderVendors(); renderStaffDir();
  renderBrand(); renderSafe(); document.body.classList.toggle('simple', !!S.simple); $('#simpleMode').checked = !!S.simple; $('#biz').value = S.biz; $('#myPhone').value = S.myPhone || ''; $('#bizAddr').value = S.bizAddr || '';
  $('#helpVideo').innerHTML = HELP_VIDEO
    ? `<div class="video"><iframe src="${esc(HELP_VIDEO)}" title="Walkthrough video" allow="encrypted-media; picture-in-picture" allowfullscreen loading="lazy"></iframe></div>`
    : `<p class="muted">${esc(t('Video coming soon.'))}</p>`;
}

/* ---- dish editor ---- */
// New dish: name can come from the pasted menu, and `from` is a similar dish whose ingredients are copied in.
function openDish(d, name = '', from = null) {
  editing = d ? structuredClone(d) : { id: uid(), name, cat: CATS[0], unit: 'plates', baseQty: 50, ings: [ing('', 'Produce', 1, 'kg')] };
  if (from) copyDish(from);
  $('#dlgTitle').textContent = d ? 'Edit Dish' : 'Add New Dish';
  $('#dFromWrap').hidden = !!d;
  $('#dFrom').innerHTML = `<option value="">${esc(t('Start blank'))}</option>` + CATS.map(c => {
    const l = S.dishes.filter(x => x.cat === c).sort((a, b) => a.name.localeCompare(b.name));
    return l.length ? `<optgroup label="${esc(c)}">${l.map(x => `<option value="${esc(x.id)}"${x === from ? ' selected' : ''}>${esc(x.name)}</option>`).join('')}</optgroup>` : '';
  }).join('');
  $('#dName').value = editing.name;
  editing.equipmentBom ||= [];
  dishFields();
  $('#dishDlg').showModal();
}
const copyDish = src => Object.assign(editing, { cat: src.cat, unit: src.unit, baseQty: src.baseQty, ings: structuredClone(src.ings), equipmentBom: structuredClone(src.equipmentBom || []) });
function dishFields() {
  $('#dCat').innerHTML = opts(CATS, editing.cat);
  $('#dUnit').value = editing.unit; $('#dBase').value = editing.baseQty;
  renderIngRows(); renderEqRows();
}
function renderIngRows() {
  $('#ingRows').innerHTML = editing.ings.map((g, i) => `<div class="ingrow" data-i="${i}">
    <input data-f="name" value="${esc(g.name)}" placeholder="Ingredient" aria-label="Ingredient name">
    <input data-f="itemCode" value="${esc(g.itemCode)}" placeholder="Code" aria-label="Item code (optional)">
    <select data-f="cat" aria-label="Ingredient category">${opts(ICATS, g.cat)}</select>
    <input data-f="qty" type="number" min="0" step="any" inputmode="decimal" value="${g.qty}" aria-label="Quantity">
    <select data-f="unit" aria-label="Unit">${opts(UNITS, g.unit)}</select>
    <input data-f="note" value="${esc(g.note)}" placeholder="Prep note (optional)" aria-label="Prep note">
    <button type="button" data-act="rm" aria-label="Remove ingredient">✕</button></div>`).join('');
  $('#ingCount').textContent = `${editing.ings.length} ${t('ingredients')}`;
}
function renderEqRows() {
  $('#eqRows').innerHTML = editing.equipmentBom.map((e, i) => `<div class="ingrow eqrow" data-i="${i}">
    <input data-e="itemName" value="${esc(e.itemName)}" placeholder="Item, e.g. Serving ladle" aria-label="Equipment item">
    <select data-e="category" aria-label="Type">${EQUIP_TYPES.map(ty => `<option value="${ty}"${ty === e.category ? ' selected' : ''}>${EQ_LABEL[ty]}</option>`).join('')}</select>
    <input data-e="qtyPerBase" type="number" min="0" step="any" inputmode="decimal" value="${e.qtyPerBase}" aria-label="Quantity for the base quantity">
    <input data-e="backupCount" type="number" min="0" step="1" inputmode="numeric" value="${e.backupCount}" aria-label="Backup units">
    <input data-e="notes" value="${esc(e.notes)}" placeholder="Notes (optional)" aria-label="Notes">
    <button type="button" data-act="rm" aria-label="Remove equipment">✕</button></div>`).join('') || '<p class="muted small">No equipment for this dish yet.</p>';
}

/* ---- PDF + WhatsApp ---- */
const pdfName = () => `prep-${(S.cur.event || 'order').replace(/[^\w]+/g, '-').toLowerCase()}-${S.cur.date || ''}.pdf`;
function pdfStart(kind, parts) {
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
  doc.text(S.biz || BIZ_FALLBACK, W / 2, 25, { align: 'center' });
  doc.setFont('helvetica', 'bold'); doc.setFontSize(8); doc.setTextColor(...GOLD); doc.setCharSpace(2);
  doc.text(kind, W / 2, 31, { align: 'center' }); doc.setCharSpace(0);
  doc.setFont('times', 'italic'); doc.setFontSize(15); doc.setTextColor(...INK);
  doc.text(o.event || 'Event', W / 2, 40, { align: 'center' });
  rule(45, 0.2);
  const info = [['DATE', o.date || '-'], ['TIME', o.time || '-'], ['VENUE', o.venue || '-'], ['GUESTS', String(o.guests || '-')], ['DISHES', String(parts.length)], ['ALL DISHES', totalsLine(parts)]];
  const cw = (W - 28) / info.length;
  info.forEach(([k, v], i) => {
    const x = 14 + cw * i + cw / 2;
    doc.setFont('helvetica', 'bold'); doc.setFontSize(6.5); doc.setTextColor(...SAND); doc.text(k, x, 51, { align: 'center' });
    doc.setFontSize(9.5); doc.setTextColor(...INK); doc.text(doc.splitTextToSize(v, cw - 4)[0], x, 56.5, { align: 'center' });
  });
  rule(60, 0.2);
  return { doc, table, section, rule, SAND, GOLD };
}
function pdfFinish(doc) {
  const o = S.cur, W = 210, SAND = [120, 112, 100], pages = doc.getNumberOfPages();
  for (let i = 1; i <= pages; i++) {
    doc.setPage(i); doc.setDrawColor(184, 145, 42); doc.setLineWidth(0.2); doc.line(14, 285, W - 14, 285);
    doc.setFont('helvetica', 'normal'); doc.setFontSize(7); doc.setTextColor(...SAND);
    doc.text(`${S.biz || BIZ_FALLBACK}  ·  ${o.event || 'Event'}`, 14, 290);
    doc.text(`Page ${i} of ${pages}`, W - 14, 290, { align: 'right' });
  }
  return doc;
}
function buildEquipPdf() {
  const { parts, equip } = compute(S.cur, S.dishes);
  if (!equip.length) { alert('No equipment on this menu yet. Add it to your recipes on the Dishes tab.'); return null; }
  const P = pdfStart('EQUIPMENT & DISPOSABLES', parts); if (!P) return null;
  const { doc, table, section, SAND } = P;
  section('Checklist: pack, tick when sent, count when back', 70);
  doc.autoTable({ ...table, startY: 75, head: [['Item', 'Type', 'Need', 'Backup', 'Total', 'Sent', 'Back', 'Notes']],
    body: equip.map(e => [e.itemName, EQ_LABEL[e.category], e.need, e.backup || '-', e.total, '', e.category === 'disposable' ? '-' : '', [e.cook ? 'Cook brings it' : '', e.extra ? 'Added for this order' : e.adj ? `${e.adj > 0 ? '+' : ''}${e.adj} for this order` : '', e.notes].filter(Boolean).join('; ')]),
    columnStyles: { 1: { textColor: SAND }, 2: { halign: 'right' }, 3: { halign: 'right' }, 4: { halign: 'right', fontStyle: 'bold' }, 5: { cellWidth: 14 }, 6: { cellWidth: 14 }, 7: { textColor: SAND, fontStyle: 'italic' } } });
  return pdfFinish(doc);
}
// Private owner report: every cost, the bill and the profit. Built-in PDF fonts have no ₹ glyph, so amounts read "Rs".
const rs = n => 'Rs ' + Math.round(n).toLocaleString('en-IN');
function buildOwnerPdf() {
  const o = S.cur, R = moneyReport(o, S.dishes, S.prices, S.pay, S.vendorList), { c } = R;
  if (!R.parts.length) { alert('Add at least one dish with a quantity first.'); return null; }
  const P = pdfStart('OWNER REPORT  ·  PRIVATE', R.parts); if (!P) return null;
  const { doc, table, section, SAND } = P;
  const R_ = { halign: 'right' }, B_ = { halign: 'right', fontStyle: 'bold' };
  let y = 70;
  const block = (title, opts) => {
    if (y > 250) { doc.addPage(); y = 20; }
    section(title, y); doc.autoTable({ ...table, showFoot: 'lastPage', startY: y + 5, ...opts }); y = doc.lastAutoTable.finalY + 10;
  };
  const foot = (...cells) => [cells.map(v => ({ content: v, styles: { fontStyle: 'bold', halign: typeof v === 'string' && v.startsWith('Rs') ? 'right' : 'left' } }))];
  const plates = R.plates ? ` (${rs(c.perPlate)} / plate)` : '';
  block('Summary', { body: [
    ['Client', [o.client, o.clientPhone].filter(Boolean).join('  ·  ') || '-'],
    ['Plates', `booked ${Math.round(+o.guests) || '-'}  ·  served ${o.served ? Math.round(+o.served) : 'not entered yet'}`],
    [R.billFromRate ? `Client bill (${R.pp.plates} plates x ${rs(+o.rate)})` : `Quote (cost + ${+(o.profit ?? 30) || 0}%)`, rs(R.bill)],
    ['Received', rs(R.pp.paid)], ['Balance due', rs(R.billFromRate ? R.pp.balance : 0)],
    ['Ingredients & disposables' + (c.overridden ? ' (entered by hand)' : [c.missing && `${c.missing} not priced`, c.guessed && `${c.guessed} from Goa guide`, c.warned.length && `${c.warned.length} rates to check`].filter(Boolean).map(x => ` (${x})`).join('')), rs(c.food)],
    ['Staff' + (R.staffByHand ? ' (entered by hand)' : ''), rs(R.staff)], [`Transport (${R.trips} tempo trips)`, rs(R.transport)],
    ['Other costs', rs(R.other)], ['Utensils lost / broken', rs(R.rc.loss)], ['Total cost' + plates, rs(c.cost)],
    ['PROFIT', `${rs(R.profit)}  (${Math.round(R.margin)}%)`]],
    columnStyles: { 1: B_ }, didParseCell: d => { if (d.row.index >= 10) { d.cell.styles.fontStyle = 'bold'; d.cell.styles.fillColor = [250, 245, 230]; } } });

  block('A.  Ingredients & disposables: quantity and price', { head: [['Ingredient', 'Vendor bucket', 'Qty', 'Rate', 'Amount']],
    body: c.lines.map(l => [l.name, l.cat, fmt(l.q, l.b), l.rate ? `${rs(l.rate)}/${PRICE_UNIT[l.b] || l.b}${l.src === 'quote' ? ' (quote)' : l.src === 'guide' ? ' (guide)' : ''}${l.warn ? ' CHECK' : ''}` : 'no price', l.rate ? rs(l.amount) : '-']),
    foot: foot('Total', '', '', '', rs(c.lines.reduce((s, l) => s + l.amount, 0))),
    columnStyles: { 1: { textColor: SAND }, 2: R_, 3: R_, 4: B_ } });

  if (R.vendorPay.length) block('Vendors: who gets paid', { head: [['Buys', 'Vendor', 'Phone', 'Items', 'Amount']],
    body: R.vendorPay.map(m => [m.cats.join(', '), [m.who, m.by && m.by !== m.who ? `quote: ${m.by}` : ''].filter(Boolean).join('  ·  ') || 'not set', m.phone ? '+' + m.phone : '-', m.count, rs(m.amount)]),
    foot: foot('Total', '', '', '', rs(R.vendorPay.reduce((s, m) => s + m.amount, 0))), columnStyles: { 0: { textColor: SAND }, 3: R_, 4: B_ } });

  block('B.  Staff: count and pay', { head: [['Role', 'Count', 'Rs / person', 'Amount']],
    body: R.staffRows.map(r => [r.role, r.n, r.rate ? rs(r.rate) : 'no rate', rs(r.amt)]),
    foot: foot('Total' + (R.staffByHand ? ` (you entered ${rs(R.staff)})` : ''), String(R.staffRows.reduce((s, r) => s + r.n, 0)), '', rs(R.staffAuto)),
    columnStyles: { 1: R_, 2: R_, 3: B_ } });
  const team = (o.team?.members || []).map(m => ({ ...m, who: S.staff.find(x => x.id === m.staffId) })).filter(m => m.who);
  if (team.length) block('Team coming', { head: [['Name', 'Role', 'Phone', 'Pay']],
    body: team.map(m => [m.who.name, m.role, m.who.phone || '-', S.pay[m.role] ? rs(S.pay[m.role]) : '-']), columnStyles: { 3: R_ } });
  const duty = (o.duty || []).map(d => ({ ...d, who: S.staff.find(x => x.id === d.staffId) })).filter(d => d.who);
  if (duty.length) block('Duties', { head: [['Phase', 'Name', 'Phone', 'Task']], body: duty.map(d => [cap(d.phase), d.who.name, d.who.phone || '-', d.task || '']) });

  block('C.  Transport', { body: [['Tempo trips', String(R.trips)], ['Rate per trip', R.tripRate ? rs(R.tripRate) : 'no rate'],
    ['Deliver to', o.deliverTo || o.venue || '-'], ['Deliver by', o.deliverBy || '-'], ['Transport total', rs(R.transport)]], columnStyles: { 1: B_ } });

  if (R.equip.length) {
    const rc = new Map(R.rc.rows.map(r => [r.key, r]));
    block('D.  Utensils & disposables', { head: [['Item', 'Type', 'Total', 'Sent', 'Back', 'Missing', 'Loss']],
      body: R.equip.map(e => { const r = rc.get(e.key); return [e.itemName, EQ_LABEL[e.category], e.total, r ? r.out : '-', r?.back ?? '-', r ? r.missingQty || '-' : '-', r?.loss ? rs(r.loss) : '-']; }),
      foot: foot('Loss', '', '', '', '', String(R.rc.missing || 0), rs(R.rc.loss)), columnStyles: { 1: { textColor: SAND }, 2: R_, 3: R_, 4: R_, 5: R_, 6: R_ } });
  }
  block('E.  Payments', { head: [['Date', 'Mode', 'Amount']],
    body: (o.payments || []).map(p => [p.date || '-', p.mode || '-', rs(+p.amt || 0)]).concat(R.pp.total ? R.pp.sched.map(s => [s.label, s.done ? 'done' : `${rs(s.left)} left`, rs(s.due)]) : []),
    foot: foot('Received', '', rs(R.pp.paid)), columnStyles: { 2: B_ } });
  return pdfFinish(doc);
}
// Client bill: letterhead, amounts, payments received, the payment plan, the confirmed menu and the terms. No costs.
function buildBillPdf(quote = false) {
  if (!window.jspdf) { alert('PDF library not loaded yet. Open the app once while online, then it works offline.'); return null; }
  const o = S.cur, p = payPlan(o), { parts } = compute(o, S.dishes);
  if (!p.total) { alert('Enter guests and the rate per plate first.'); return null; }
  const doc = new window.jspdf.jsPDF({ unit: 'mm', format: 'a4' }), W = 210, biz = S.biz || BIZ_FALLBACK;
  const GOLD = [184, 145, 42], INK = [28, 26, 24], SAND = [120, 112, 100], CREAM = [250, 245, 230], GREEN = [22, 128, 61], RED = [176, 42, 42];
  const rule = (y, w = 0.6) => { doc.setDrawColor(...GOLD); doc.setLineWidth(w); doc.line(14, y, W - 14, y); };
  const table = { theme: 'grid', margin: { left: 14, right: 14, top: 20, bottom: 18 },
    styles: { font: 'helvetica', fontSize: 10, textColor: INK, cellPadding: 2.4, lineColor: [225, 214, 186], lineWidth: 0.2 },
    headStyles: { fillColor: CREAM, textColor: INK, fontStyle: 'bold' }, footStyles: { fillColor: CREAM, textColor: INK, fontStyle: 'bold' } };
  const head = (label, y) => { if (y > 262) { doc.addPage(); y = 20; } doc.setFont('helvetica', 'bold'); doc.setFontSize(9); doc.setTextColor(...GOLD); doc.setCharSpace(1.2);
    doc.text(label.toUpperCase(), 14, y); doc.setCharSpace(0); return y + 3; };
  const after = () => doc.lastAutoTable.finalY + 9, R_ = { halign: 'right' };

  doc.setFont('times', 'bold'); doc.setFontSize(26); doc.setTextColor(...INK); doc.text(biz, W / 2, 22, { align: 'center' });
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9); doc.setTextColor(...SAND);
  const sub = [S.bizAddr, waPhone(S.myPhone) && 'Contact: +' + waPhone(S.myPhone)].filter(Boolean);
  sub.forEach((t, i) => doc.text(doc.splitTextToSize(t, W - 40)[0], W / 2, 28.5 + i * 4.5, { align: 'center' }));
  let y = 30 + sub.length * 4.5; rule(y, 1.2); rule(y + 1.5, 0.2);
  y += 10; doc.setFont('helvetica', 'bold'); doc.setFontSize(10); doc.setTextColor(...GOLD); doc.setCharSpace(2);
  doc.text(quote ? 'QUOTATION' : p.balance ? 'BILL & PAYMENT RECEIPT' : 'PAYMENT RECEIPT  ·  PAID', 14, y); doc.setCharSpace(0);
  const now = new Date(), valid = fmtDate(isoDay(new Date(now.getTime() + 15 * 864e5)));
  doc.setTextColor(...INK); doc.text(`Date: ${fmtDate(isoDay(now))}`, W - 14, y, { align: 'right' });
  if (quote) { doc.setFont('helvetica', 'normal'); doc.setTextColor(...SAND); doc.text(`Valid till ${valid}`, W - 14, y + 5, { align: 'right' }); doc.setFont('helvetica', 'bold'); doc.setTextColor(...INK); }
  y += 7; doc.setFont('helvetica', 'normal'); doc.text('To,', 14, y);
  doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.text(o.client || 'Client', 14, y + 5.5);
  doc.setFont('helvetica', 'normal'); doc.setFontSize(10);
  [o.clientPhone && 'Phone: ' + o.clientPhone, o.date && 'Event date: ' + fmtDate(o.date)].filter(Boolean).forEach((t, i) => doc.text(t, 14, y + 11 + i * 5));
  y += 24;

  y = head('Event', y);
  doc.autoTable({ ...table, startY: y, body: [['Event', o.event || '-'], ['Venue', o.venue || '-'], ...(o.readyBy ? [['Food ready by', o.readyBy]] : []), ['Guests booked', String(Math.round(+o.guests || 0))],
    ...(+o.served > +o.guests ? [['Plates served', String(Math.round(+o.served))]] : [])], columnStyles: { 0: { cellWidth: 45, textColor: SAND } } });
  y = head('Amount', after());
  doc.autoTable({ ...table, startY: y, head: [['Description', 'Amount']], ...(quote ? { body: [[`${p.plates} plates x ${rs(+o.rate)} per plate`, rs(p.total)]], foot: [['Total', rs(p.total)]] } : {
    body: [[`${p.plates} plates x ${rs(+o.rate)} per plate`, rs(p.total)],
      ...(o.payments || []).map(x => [{ content: `Received ${fmtDate(x.date)}${x.mode ? ` (${x.mode})` : ''}`, styles: { textColor: GREEN } }, { content: '- ' + rs(+x.amt || 0), styles: { textColor: GREEN } }])],
    foot: [['Balance due', { content: rs(p.balance), styles: { textColor: p.balance ? RED : GREEN } }]] }), columnStyles: { 1: { ...R_, cellWidth: 45 } } });
  y = head('Payment plan', after());
  doc.autoTable({ ...table, startY: y, head: [['Step', 'When', 'Amount', ...(quote ? [] : ['Status'])]],
    body: p.sched.map(x => [x.label, x.by ? `${x.label.startsWith('After') ? 'After' : 'By'} ${fmtDate(x.by)}` : 'To book the date', rs(x.due),
      ...(quote ? [] : [{ content: x.done ? 'Paid' : x.left < x.due ? `${rs(x.left)} due` : 'Due', styles: { textColor: x.done ? GREEN : RED } }])]),
    columnStyles: { 2: R_, 3: { cellWidth: 32 } } });
  if (parts.length) {
    y = head(quote ? 'Menu' : 'Confirmed menu', after());
    doc.autoTable({ ...table, startY: y, head: [['No.', 'Dish', 'Type']], body: parts.map((x, i) => [i + 1, x.dish.name, x.dish.cat || '']),
      columnStyles: { 0: { cellWidth: 14 }, 2: { textColor: SAND, cellWidth: 40 } } });
  }
  y = head('Payment terms', after());
  const terms = [...(quote ? [`This quotation is valid till ${valid}. The date is held only after the booking amount is paid.`, 'The price may change if the menu or guest count changes.'] : []),
    `A booking amount of ${rs(p.book)} confirms your date.`,
    `${p.pre}% of the bill is to be paid a month before the event${o.date ? ` (by ${fmtDate(monthBefore(o.date))})` : ''}.`,
    'The remaining balance is paid after the event.',
    'Cash, GPay, PhonePe and bank transfer are accepted.',
    'Prices are for the number of guests booked. If more plates are served, they are charged at the same rate per plate; fewer guests do not reduce the bill.',
    'Please confirm the final guest count 3 days before the event.'];
  doc.setFont('helvetica', 'normal'); doc.setFontSize(9.5); doc.setTextColor(...INK);
  terms.forEach((t, i) => { const ls = doc.splitTextToSize(`${i + 1}.  ${t}`, W - 30); if (y + ls.length * 4.6 > 278) { doc.addPage(); y = 20; } doc.text(ls, 16, y + 2); y += ls.length * 4.6 + 1.2; });
  if (y > 255) { doc.addPage(); y = 14; }
  doc.setFont('times', 'italic'); doc.setFontSize(11); doc.text(`Thank you for choosing ${biz}. It is our pleasure to serve you.`, 14, y + 8);
  doc.setFont('times', 'normal'); doc.text('Yours faithfully,', 14, y + 17); doc.setFont('times', 'bold'); doc.text(biz, 14, y + 23);
  return pdfFinish(doc);
}
async function shareBill(quote = false) {
  const doc = buildBillPdf(quote); if (!doc) return;
  if (quote && (S.cur.status || 'booked') === 'inquiry') { // sending a quote moves an inquiry on, in the saved copy too
    S.cur.status = 'quoted'; const sv = S.orders.find(x => x.id === S.cur.id); if (sv) sv.status = 'quoted'; save(); renderPay(); renderOrders();
  }
  const name = `${quote ? 'quotation' : 'bill'}-${(S.cur.client || S.cur.event || 'client').replace(/[^\w]+/g, '-').toLowerCase()}-${S.cur.date || ''}.pdf`;
  const file = new File([doc.output('blob')], name, { type: 'application/pdf' });
  if (navigator.canShare?.({ files: [file] })) {
    try { return await navigator.share({ files: [file], title: name }); } catch (e) { if (e.name === 'AbortError') return; }
  }
  doc.save(name);
}
function buildPdf() {
  const { parts, total } = compute(S.cur, S.dishes);
  if (!parts.length) { alert('Add at least one dish with a quantity first.'); return null; }
  const P = pdfStart('KITCHEN PREP SHEET', parts); if (!P) return null;
  const { doc, table, section, rule, SAND, GOLD } = P;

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
    body: total.map(l => ['', l.name + (l.itemCode ? `  [${l.itemCode}]` : ''), l.cat, fmt(l.q, l.b)]),
    columnStyles: { 0: { cellWidth: 10 }, 2: { textColor: SAND }, 3: { halign: 'right', fontStyle: 'bold' } },
    didDrawCell: d => { if (d.section === 'body' && d.column.index === 0) { doc.setDrawColor(...GOLD); doc.setLineWidth(0.35); doc.roundedRect(d.cell.x + 3, d.cell.y + d.cell.height / 2 - 2, 4, 4, 0.6, 0.6); } } });
  return pdfFinish(doc);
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
  const blob = new Blob([JSON.stringify({ app: 'caterprep-goa', version: 2, biz: S.biz, myPhone: S.myPhone, bizAddr: S.bizAddr, vendorList: S.vendorList, staff: S.staff, prices: S.prices, pay: S.pay, dishes: S.dishes, orders: S.orders }, null, 2)], { type: 'application/json' });
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: `abus-kitchen-backup-${new Date().toISOString().slice(0, 10)}.json` });
  a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  S.backupAt = Date.now(); save(); renderSafe();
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
  const str = v => typeof v === 'string';
  if (data.vendors && typeof data.vendors === 'object') merge(S.vendorList, vendorsFromOld(data.vendors)); // version 1 backups
  if (Array.isArray(data.vendorList)) merge(S.vendorList, data.vendorList.filter(v => v && str(v.id) && str(v.cat))
    .map(v => ({ id: v.id, cat: v.cat === STAFF_LEAD ? v.cat : catOf(v.cat), name: String(v.name || ''), phone: String(v.phone || ''), active: v.active !== false, isBackup: !!v.isBackup,
      ...(v.ratings && typeof v.ratings === 'object' && !Array.isArray(v.ratings) ? { ratings: Object.fromEntries(Object.entries(v.ratings).map(([k, r]) =>
        [k, { s: Math.min(5, Math.max(0, Math.round(+r?.s || 0))), c: String(r?.c || '').slice(0, 200), ev: String(r?.ev || ''), d: String(r?.d || '') }])) } : {}) })));
  if (Array.isArray(data.staff)) merge(S.staff, data.staff.filter(x => x && str(x.id))
    .map(x => ({ id: x.id, name: String(x.name || ''), phone: String(x.phone || ''), role: ROLES.includes(x.role) ? x.role : ROLES[0] })));
  if (str(data.myPhone) && !S.myPhone) S.myPhone = data.myPhone;
  if (str(data.bizAddr) && !S.bizAddr) S.bizAddr = data.bizAddr.slice(0, 200);
  migrate();
  if (data.prices && typeof data.prices === 'object') for (const [k, v] of Object.entries(data.prices)) if (+v > 0) S.prices[k] = +v;
  if (data.pay && typeof data.pay === 'object') for (const [k, v] of Object.entries(data.pay)) if (+v > 0) S.pay[k] = +v;
  save(); renderAll(); alert('Backup imported.');
}

/* ---- vendor quote screen (opened from a #quote= link on the vendor's phone) ---- */
function renderVendorQuote(req) {
  document.body.classList.add('vendor-mode');
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.id === 'tab-vendor'));
  $('#actionbar').hidden = true;
  const unit = b => PRICE_UNIT[b] || b;
  $('#tab-vendor').innerHTML = `<div class="page-head"><div><p class="eyebrow">${esc(t('Quote request'))}</p><h1>${esc(req.biz || 'Caterer')}</h1>
    <p class="muted small">${esc(req.ev || 'Event')} · ${esc(fmtDate(req.date))}${req.venue ? ' · ' + esc(req.venue) : ''} · <b>${esc(req.key)}</b></p></div></div>
    <div class="card"><label>${esc(t('Your name / shop'))}<input id="qBy" autocomplete="organization"></label>
    <label>${esc(t('Your phone'))}<input id="qPh" type="tel" inputmode="tel" autocomplete="tel" placeholder="98XXXXXXXX"></label>
    <p class="muted small mt">Enter your rate for each item. If you will send something else, choose <b>${esc(t('replaced'))}</b> and write what.</p>
    <div id="qRows">${req.items.map(([n, code, q, b], i) => `<div class="qrow st-matched" data-i="${i}">
      <div class="qname"><b>${esc(n)}${code ? ` <small>[${esc(code)}]</small>` : ''}</b><small>${fmt(q, b)}</small></div>
      <span class="pin">₹<input type="number" min="0" step="any" inputmode="decimal" data-q="rate" aria-label="${esc(n)} ${esc(t('Rate ₹'))} / ${unit(b)}">/${unit(b)}</span>
      <select data-q="st" aria-label="${esc(n)} status">${STATUSES.map(x => `<option value="${x}">${esc(cap(t(x)))}</option>`).join('')}</select>
      <b class="qsub">—</b>
      <input data-q="note" placeholder="${esc(t('Replacement note'))}" aria-label="${esc(n)} ${esc(t('Replacement note'))}" hidden></div>`).join('')}</div>
    <div class="res-total mt"><span>${esc(t('Total'))}</span><b id="qTotal">₹0</b></div>
    <button id="qSend" type="button" class="btn-cta mt">${esc(t('Send quote on WhatsApp'))}</button></div>`;
  const rows = () => [...document.querySelectorAll('.qrow')].map(el => {
    const [n, , q, b] = req.items[+el.dataset.i], v = f => el.querySelector(`[data-q=${f}]`).value;
    return { el, n, q, b, rate: +v('rate') || 0, st: v('st'), note: v('note') };
  });
  const sub = r => (r.st === 'unavailable' ? 0 : lineAmount(r.rate, r.q, r.b));
  const update = () => {
    const rs = rows();
    rs.forEach(r => {
      r.el.className = `qrow st-${r.st}`; r.el.querySelector('[data-q=note]').hidden = r.st === 'matched';
      r.el.querySelector('.qsub').textContent = r.st !== 'unavailable' && r.rate ? rupees(sub(r)) : '—';
    });
    $('#qTotal').textContent = rupees(rs.reduce((s, r) => s + sub(r), 0));
  };
  $('#qRows').addEventListener('input', update);
  $('#qRows').addEventListener('change', update);
  $('#qSend').onclick = () => {
    const rs = rows(), by = $('#qBy').value.trim(), ph = $('#qPh').value.trim();
    if (!by) { $('#qBy').focus(); return alert('Please enter your name or shop name.'); }
    if (!waPhone(ph)) { $('#qPh').focus(); return alert('Please enter your phone number.'); }
    if (rs.some(r => r.st !== 'unavailable' && !r.rate) && !confirm('Some items have no rate. Send anyway?')) return;
    const hash = `#reply=${b64e(quoteReply(req, by, rs, ph))}`, link = location.origin + location.pathname + hash;
    inboxPost(req, hash);
    const lines = [`*QUOTE - ${by}* (${ph})`, `For: ${req.biz || 'Caterer'} · ${req.ev || 'Event'} · ${fmtDate(req.date)}`, ''];
    rs.forEach(r => lines.push(r.st === 'unavailable' ? `• ${r.n}: NOT AVAILABLE`
      : `• ${r.n}: ₹${r.rate}/${unit(r.b)} = ${rupees(sub(r))}${r.st === 'replaced' ? ` (REPLACED: ${r.note || 'see note'})` : ''}`));
    lines.push('', `*Total: ${rupees(rs.reduce((s, r) => s + sub(r), 0))}*`, '', 'Tap to add this quote to the caterer\'s app:', link);
    openWa(req.ph, lines.join('\n'));
  };
}
// Applies a vendor's reply (link or whole pasted message) to the matching event on this phone.
function applyReplyText(text, auto = false) {
  const ask = m => auto || confirm(m), tell = m => (auto ? toast(m) : alert(m));
  const rep = parseLink(text);
  if (auto && !rep) return false;
  if (!rep || !['r', 'tr', 'wr'].includes(rep.t)) return alert('No reply link found. Paste the whole WhatsApp message from the vendor, head waiter or washer.');
  let targets = [S.cur, ...S.orders].filter(x => x.id === rep.id);
  // e.g. the request was sent from another device, or the order was started again with "New"
  if (!targets.length) {
    if (auto) return false;
    if (!confirm(`The event this reply was made for is not on this phone.\n\nAdd it to the order on screen ("${S.cur.event || 'Untitled'}") instead?`)) return;
    targets = [S.cur];
  }
  if (rep.t === 'wr') {
    if (!ask(`Add the return count from ${rep.by || 'the washer'} to "${targets[0].event || 'event'}"?\n${rep.items.length} items. This fills the Back column of the Return check.`)) return;
    const at = new Date().toTimeString().slice(0, 5);
    targets.forEach(o => applyWash(o, rep, at)); save(); renderAll();
    const miss = targets.includes(S.cur) ? reconcile(compute(S.cur, S.dishes).equip, S.cur.recon).missing : 0;
    return tell(`✓ Return count from ${rep.by || 'washer'}: ${rep.items.length} items${miss ? ` · ⚠ ${miss} missing` : ''}.${targets.includes(S.cur) ? '' : ' Open the order from Saved to see it.'}`);
  }
  if (rep.t === 'tr') {
    if (!ask(`Add the team from ${rep.by || 'the head waiter'} to "${targets[0].event || 'event'}"?\n${rep.people.length} people. This replaces any earlier team list for this event.`)) return;
    const at = new Date().toTimeString().slice(0, 5);
    const added = targets.reduce((n, o) => n + applyTeam(o, S.staff, rep, at, uid), 0);
    save(); renderAll();
    return tell(`✓ Team from ${rep.by || 'head waiter'}: ${rep.people.length} people${added ? `, ${added} new in your Staff Directory` : ''}.${targets.includes(S.cur) ? '' : ' Open the order from Saved to see it.'}`);
  }
  const bad = rep.items.filter(i => i[3] !== 'matched').length;
  if (!ask(`Add the quote from ${rep.by || 'the vendor'} to "${targets[0].event || 'event'}" (${rep.key})?\n${rep.items.length} items${bad ? `, ${bad} replaced or unavailable` : ''}.`)) return;
  const at = new Date().toTimeString().slice(0, 5);
  targets.forEach(o => applyReply(o, rep, at));
  save(); renderOrder(); renderOrders();
  if (auto) toast(`✓ Quote from ${rep.by || 'vendor'} added${targets.includes(S.cur) ? '' : ` to "${targets[0].event || 'saved order'}"`}${bad ? ` · ⚠ ${bad} replaced/unavailable` : ''}`);
  else if (!targets.includes(S.cur)) alert('Added to the saved order. Open it from Saved to see the new costing.');
  return true;
}
function toast(msg) {
  const el = document.createElement('div'); el.className = 'toast'; el.setAttribute('role', 'status'); el.textContent = msg;
  document.body.append(el); setTimeout(() => el.remove(), 6000);
}

/* ---- Login & sync: email + password (Firebase Auth), all data in one private record per account (users/<uid>, gzipped).
   Free on Firebase's Spark plan. The rules in firestore.rules let only the signed-in owner read or write their record. ---- */
const AUTH_KEY = 'caterprep.auth', FS_USERS = 'https://firestore.googleapis.com/v1/projects/abus-kitchen-bd56d/databases/(default)/documents/users/';
let auth = null; try { auth = JSON.parse(localStorage.getItem(AUTH_KEY)); } catch {}
// Which account the data on this phone belongs to, so logging in with another email never mixes (or uploads) the two.
const OWNER_KEY = 'caterprep.owner';
if (auth && !localStorage.getItem(OWNER_KEY)) localStorage.setItem(OWNER_KEY, JSON.stringify({ uid: auth.uid, email: auth.email }));
const keepAuth = () => auth ? localStorage.setItem(AUTH_KEY, JSON.stringify(auth)) : localStorage.removeItem(AUTH_KEY);
const AUTH_MSG = { EMAIL_EXISTS: 'This email already has an account. Tap Log in instead.', INVALID_LOGIN_CREDENTIALS: 'Wrong email or password.', INVALID_PASSWORD: 'Wrong email or password.',
  EMAIL_NOT_FOUND: 'No account with this email. Tap Create account.', INVALID_EMAIL: 'That email address is not valid.', MISSING_PASSWORD: 'Type a password.',
  OPERATION_NOT_ALLOWED: 'Login is not switched on yet: in Firebase → Authentication → Sign-in method, enable Email/Password.', TOO_MANY_ATTEMPTS_TRY_LATER: 'Too many tries. Wait a few minutes.' };
async function authCall(url, body, form) {
  const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': form ? 'application/x-www-form-urlencoded' : 'application/json' }, body: form ? body : JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) { const code = String(j.error?.message || r.status).split(' ')[0]; throw new Error(AUTH_MSG[code] || (code.startsWith('WEAK_PASSWORD') ? 'Use a password of at least 6 letters or numbers.' : code)); }
  return j;
}
async function idToken() {
  if (auth.id && auth.exp > Date.now() + 60e3) return auth.id;
  const j = await authCall(`https://securetoken.googleapis.com/v1/token?key=${FB_KEY}`, `grant_type=refresh_token&refresh_token=${encodeURIComponent(auth.refresh)}`, true);
  Object.assign(auth, { id: j.id_token, refresh: j.refresh_token, exp: Date.now() + j.expires_in * 1000 }); keepAuth();
  return auth.id;
}
async function signIn(create) {
  const email = $('#authEmail').value.trim(), password = $('#authPass').value;
  try {
    const j = await authCall(`https://identitytoolkit.googleapis.com/v1/accounts:${create ? 'signUp' : 'signInWithPassword'}?key=${FB_KEY}`, { email, password, returnSecureToken: true });
    let owner = null; try { owner = JSON.parse(localStorage.getItem(OWNER_KEY)); } catch {}
    if (owner ? owner.uid !== j.localId : S.syncAt) { // no owner saved + synced before = data of a login from before this check
      const unsynced = (S.editAt || 0) > (S.syncAt || 0);
      if (!confirm(`This phone has the orders, dishes and contacts of ${owner?.email || 'your earlier login'}. They stay safe in that account${unsynced ? ', except changes not synced yet (tap Cancel and Export a backup first)' : ''}.\n\nClear them from this phone and open ${j.email}?`)) return;
      S = freshState(); migrate(); storageAdapter.save(S); renderAll();
    }
    localStorage.setItem(OWNER_KEY, JSON.stringify({ uid: j.localId, email: j.email }));
    auth = { uid: j.localId, email: j.email, refresh: j.refreshToken, id: j.idToken, exp: Date.now() + j.expiresIn * 1000 }; keepAuth();
    $('#authPass').value = ''; S.syncAt = 0; await cloudSync(true);
  } catch (e) { syncNote(e.message, true); }
}
const toB64 = blob => new Promise(r => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(blob); });
const gzip = async str => toB64(await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).blob());
const gunzip = b64 => new Response(new Blob([Uint8Array.from(atob(b64), c => c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'))).text();
let syncing = false, syncTimer = 0;
const syncNote = (msg, bad) => { const el = $('#syncState'); if (el) { el.textContent = msg; el.classList.toggle('miss', !!bad); } };
// Pull the cloud copy, join it with this device, write the result back. Every save runs this a few seconds later.
async function cloudSync(loud) {
  if (!auth || syncing || !navigator.onLine) return;
  syncing = true; syncNote('Syncing…');
  const e0 = S.editAt || 0;
  try {
    const url = FS_USERS + auth.uid, h = { Authorization: 'Bearer ' + await idToken() };
    const r = await fetch(url, { headers: h });
    if (!r.ok && r.status !== 404) throw new Error(r.status === 403 ? 'Cloud refused: publish the new firestore.rules in Firebase.' : 'Cloud error ' + r.status);
    const doc = r.ok ? await r.json() : null, cloudAt = +doc?.fields?.at?.integerValue || 0;
    if (doc && cloudAt === S.syncAt && (S.editAt || 0) <= S.syncAt) return syncNote(`Up to date · ${new Date().toTimeString().slice(0, 5)}`);
    if (doc && cloudAt !== S.syncAt) {
      const m = syncMerge(S, { ...JSON.parse(await gunzip(doc.fields.d.bytesValue)), at: cloudAt });
      Object.assign(S, m); migrate(); renderAll(); // only redraw when another device changed something, so typing is not disturbed
    }
    const at = Date.now(), data = await gzip(JSON.stringify({ ...syncMerge(S, {}), at }));
    if (data.length > 1e6) throw new Error('Too much data for one cloud record. Delete old orders or export a backup.'); // shortcut: one record (1 MB, ~gzipped), split per order if it ever fills
    const w = await fetch(url, { method: 'PATCH', headers: { ...h, 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { d: { bytesValue: data }, at: { integerValue: String(at) } } }) });
    if (!w.ok) throw new Error(w.status === 403 ? 'Cloud refused: publish the new firestore.rules in Firebase.' : 'Cloud error ' + w.status);
    S.syncAt = at; S.editAt = (S.editAt || 0) > e0 ? at + 1 : at; // edited while syncing: stay marked for the next push
    storageAdapter.save(S);
    syncNote(`Synced · ${new Date().toTimeString().slice(0, 5)}`);
  } catch (e) { syncNote(e.message, true); if (loud) alert(e.message); }
  finally { syncing = false; renderAuth(); }
}
storageAdapter.cloud = { push: () => { if (auth) { clearTimeout(syncTimer); syncTimer = setTimeout(cloudSync, 3000); } } };
function renderAuth() {
  if (!$('#authBox')) return;
  $('#authOut').hidden = !!auth; $('#authIn').hidden = !auth;
  if (auth) $('#authWho').textContent = auth.email;
  $('#acctTxt').textContent = auth ? auth.email.split('@')[0] : t('Log in');
  $('#acctBtn').classList.toggle('on', !!auth);
}
const bury = id => { (S.gone ||= []).includes(id) || S.gone.push(id); }; // so a sync never brings a deleted item back

/* ---- Reply inbox: a vendor's / head waiter's Send also drops the reply in Firebase, and this app picks it up by itself.
   The WhatsApp link stays as the backup. Only the reply sits online, under a random 24-letter code, until it is picked up. ---- */
const FB = 'https://firestore.googleapis.com/v1/projects/abus-kitchen-bd56d/databases/(default)/documents/replies/';
const FB_KEY = 'AIzaSyA9OjHd3VeDkhs0TyY-saIdXDGOY3bcvFY'; // public by design: the Firestore rules decide what is allowed
const TOK = /^[A-Za-z0-9]{24}$/;
const newTok = () => Array.from(crypto.getRandomValues(new Uint8Array(24)), b => 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789'[b % 62]).join('');
function inboxAsk(order, req) { req.tok = newTok(); (order.inbox ||= []).push({ tok: req.tok, at: Date.now() }); save(); return req; }
function inboxPost(req, hash) {
  if (!TOK.test(req.tok || '')) return; // links sent before the inbox existed
  fetch(`${FB}?documentId=${req.tok}&key=${FB_KEY}`, { method: 'POST', keepalive: true, headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ fields: { p: { stringValue: hash } } }) }).catch(() => {});
}
// Short links: the long #quote=/#team= part is stored online under a 10-letter code, so WhatsApp shows a short link.
// If storing fails (offline, rules not published), the long link is sent as before.
const FB_LINKS = FB.replace('/replies/', '/links/'), SHORT = /^#l=([A-Za-z0-9]{10})$/;
async function shortLink(hash) {
  const code = newTok().slice(0, 10), long = location.origin + location.pathname + hash;
  try {
    const res = await fetch(`${FB_LINKS}?documentId=${code}&key=${FB_KEY}`, { method: 'POST', signal: AbortSignal.timeout(5000),
      headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ fields: { p: { stringValue: hash } } }) });
    return res.ok ? `${location.origin}${location.pathname}#l=${code}` : long;
  } catch { return long; }
}
async function longHash(h) {
  const m = h.match(SHORT); if (!m) return h;
  const res = await fetch(`${FB_LINKS}${m[1]}?key=${FB_KEY}`).catch(() => null);
  return (res?.ok && (await res.json()).fields?.p?.stringValue) || '';
}
let linkHash = ''; // the opened link, long form
let inboxBusy = false;
async function checkInbox() {
  if (inboxBusy || document.hidden || !navigator.onLine || document.body.classList.contains('vendor-mode')) return;
  const all = [S.cur, ...S.orders], toks = [...new Map(all.flatMap(o => o.inbox || []).map(x => [x.tok, x])).values()];
  if (!toks.length) return;
  inboxBusy = true;
  const done = new Set();
  try {
    for (const x of toks) {
      const res = await fetch(`${FB}${x.tok}?key=${FB_KEY}`).catch(() => null);
      if (res?.ok) {
        const p = (await res.json()).fields?.p?.stringValue;
        if (p) applyReplyText(p, true);
        fetch(`${FB}${x.tok}?key=${FB_KEY}`, { method: 'DELETE' }).catch(() => {});
        done.add(x.tok);
      } else if (res?.status === 404 && Date.now() - x.at > 30 * 864e5) done.add(x.tok); // nobody answered in 30 days
    }
  } finally { inboxBusy = false; }
  if (done.size) { all.forEach(o => { if (o.inbox) o.inbox = o.inbox.filter(x => !done.has(x.tok)); }); save(); }
}
function loadDemo() {
  if (!confirm('Load the sample wedding? It replaces the order on screen (your saved orders are kept).')) return;
  SAMPLE.forEach(d => { if (!dishById(d.id)) S.dishes.push(structuredClone(d)); });
  const day = new Date(Date.now() + 14 * 864e5).toISOString().slice(0, 10);
  S.cur = { ...blankOrder(), event: 'Fernandes Wedding (demo)', date: day, venue: 'Verna', time: '05:00', guests: 500, lastGuests: 500,
    deliverBy: '06:30', deliverTo: 'Prep kitchen, Margao', reportAt: '15:30', dress: 'Black trousers, white shirt', staffCost: 30000, otherCost: 8000, profit: 30,
    items: [['biryani', 500], ['xacuti', 500], ['chicken65', 500], ['gulabjamun', 500], ['hydgravy', 20]].map(([dishId, qty]) => ({ dishId, qty })),
    adjust: [{ role: 'Waiters', delta: 4, reason: 'Separate VIP counter', at: '' }] };
  save(); renderAll(); document.querySelector('[data-tab=order]').click();
}

/* ---- head waiter's team form (opened from a #team= link) ---- */
function renderTeamForm(req) {
  document.body.classList.add('vendor-mode');
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.id === 'tab-vendor'));
  $('#actionbar').hidden = true;
  const row = () => `<div class="trow"><input data-t="name" placeholder="${esc(t('Name'))}" aria-label="${esc(t('Name'))}" autocomplete="off">
    <input data-t="phone" type="tel" inputmode="tel" placeholder="Phone" aria-label="WhatsApp number" autocomplete="off"></div>`;
  $('#tab-vendor').innerHTML = `<div class="page-head"><div><p class="eyebrow">${esc(t('Team request'))}</p><h1>${esc(req.biz || 'Caterer')}</h1>
    <p class="muted small">${esc(req.ev || 'Event')} · ${esc(fmtDate(req.date))}${req.venue ? ' · ' + esc(req.venue) : ''}${req.rep ? ` · ⏰ ${esc(req.rep)}` : ''}${req.dress ? ` · 👔 ${esc(req.dress)}` : ''}</p></div></div>
    <div class="card"><label>${esc(t('Your name'))}<input id="tBy" autocomplete="name"></label>
    <p class="muted small mt">Write the name and WhatsApp number of each person coming. Leave a row empty if you have fewer people.</p>
    ${req.roles.map(([role, n]) => `<div class="tgroup" data-role="${esc(role)}"><p class="cat">${esc(role)}<span>need ${n}</span></p>
      <div class="trows">${Array.from({ length: Math.min(+n || 0, 80) }, row).join('')}</div>
      <button type="button" class="btn-ghost sm" data-add>+ ${esc(t('Add'))}</button></div>`).join('')}
    <button id="tSend" type="button" class="btn-cta mt">${esc(t('Send team on WhatsApp'))}</button></div>`;
  $('#tab-vendor').onclick = e => {
    const b = e.target.closest('[data-add]'); if (!b) return;
    b.previousElementSibling.insertAdjacentHTML('beforeend', row()); b.previousElementSibling.lastElementChild.querySelector('input').focus();
  };
  $('#tSend').onclick = () => {
    const by = $('#tBy').value.trim();
    if (!by) { $('#tBy').focus(); return alert('Please enter your name.'); }
    const groups = [...document.querySelectorAll('.tgroup')].map(g => ({ role: g.dataset.role, need: +req.roles.find(r => r[0] === g.dataset.role)?.[1] || 0,
      people: [...g.querySelectorAll('.trow')].map(r => ({ name: r.querySelector('[data-t=name]').value.trim(), phone: r.querySelector('[data-t=phone]').value.trim(), role: g.dataset.role })).filter(p => p.name) }));
    const people = groups.flatMap(g => g.people);
    if (!people.length) return alert('Please add at least one name.');
    const lines = [`*TEAM - ${by}*`, `For: ${req.biz || 'Caterer'} · ${req.ev || 'Event'} · ${fmtDate(req.date)}`];
    groups.forEach(g => { lines.push('', `*${g.role} (${g.people.length} of ${g.need}):*`, ...g.people.map((p, i) => `${i + 1}. ${p.name}${p.phone ? ` - ${p.phone}` : ''}`)); });
    const hash = `#crew=${b64e(teamReply(req, by, people))}`;
    inboxPost(req, hash);
    lines.push('', 'Tap to add this team to the caterer\'s app:', location.origin + location.pathname + hash);
    openWa(req.ph, lines.join('\n'));
  };
}

/* ---- Share a recipe: another caterer taps the link and the dish is added to their Dishes ---- */
async function shareDish(d) {
  const { id, name, cat, unit, baseQty, ings, equipmentBom } = d;
  const link = await shortLink(`#dish=${b64e({ t: 'd', id, by: S.biz || '', dish: { id, name, cat, unit, baseQty, ings, equipmentBom } })}`);
  openWa('', [`*RECIPE - ${name}*${S.biz ? ` from ${S.biz}` : ''}`, `${ings.length} ingredients for ${baseQty} ${unit}`, '', "Tap to add it to your Abu's Kitchen app:", link].join('\n'));
}
function addSharedDish(link) {
  const src = link.dish, same = S.dishes.find(x => x.name.trim().toLowerCase() === String(src.name).trim().toLowerCase());
  if (!confirm(`Add the recipe "${src.name}"${link.by ? ` from ${link.by}` : ''} to your Dishes?\n${src.ings.length} ingredients for ${src.baseQty} ${src.unit}.${same ? '\n\nYou already have a dish with this name. It will be added as a copy.' : ''}`)) return;
  const d = { ...structuredClone(src), id: uid(), name: same ? `${src.name} (${link.by || 'shared'})` : src.name };
  d.ings = d.ings.map(i => ({ ...i, cat: catOf(i.cat), itemCode: i.itemCode || '' })); d.equipmentBom = Array.isArray(d.equipmentBom) ? d.equipmentBom : [];
  S.dishes.push(d); save(); renderAll();
  document.querySelector('[data-tab=dishes]').click();
  toast(`✓ "${d.name}" added to your Dishes. Check the amounts for your kitchen.`);
}

/* ---- washer's return count (opened from a #wash= link) ---- */
function renderWashForm(req) {
  document.body.classList.add('vendor-mode');
  document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.id === 'tab-vendor'));
  $('#actionbar').hidden = true;
  $('#tab-vendor').innerHTML = `<div class="page-head"><div><p class="eyebrow">${esc(t('Return count'))}</p><h1>${esc(req.biz || 'Caterer')}</h1>
    <p class="muted small">${esc(req.ev || 'Event')} · ${esc(fmtDate(req.date))}</p></div></div>
    <div class="card"><label>${esc(t('Your name'))}<input id="wBy" autocomplete="name"></label>
    <p class="muted small mt">After washing, count each item and write how many came back.</p>
    <div class="rrow w3 rhead"><span>Item</span><span>Sent</span><span>Back</span></div>
    ${req.items.map(([, n, out], i) => `<div class="rrow w3"><span>${esc(n)}</span><span>${+out || 0}</span><input type="number" min="0" step="1" inputmode="numeric" data-w="${i}" aria-label="${esc(n)} came back"></div>`).join('')}
    <button id="wSend" type="button" class="btn-cta mt">${esc(t('Send count on WhatsApp'))}</button></div>`;
  $('#wSend').onclick = () => {
    const by = $('#wBy').value.trim();
    if (!by) { $('#wBy').focus(); return alert('Please enter your name.'); }
    const counts = req.items.map((_, i) => document.querySelector(`[data-w="${i}"]`).value.trim());
    if (counts.some(c => c === '') && !confirm('Some items have no count. Send anyway?')) return;
    const rep = washReply(req, by, counts), hash = `#back=${b64e(rep)}`;
    inboxPost(req, hash);
    const lines = [`*RETURN COUNT - ${by}*`, `For: ${req.biz || 'Caterer'} · ${req.ev || 'Event'} · ${fmtDate(req.date)}`, ''];
    req.items.forEach(([, n, out], i) => { if (counts[i] !== '') lines.push(`• ${n}: ${counts[i]} of ${+out || 0}${+counts[i] < +out ? ` (${+out - +counts[i]} missing)` : ''}`); });
    lines.push('', 'Tap to add this count to the caterer\'s app:', location.origin + location.pathname + hash);
    openWa(req.ph, lines.join('\n'));
  };
}

/* ---- wire up ---- */
function initUI() {
  load();
  try { lang = localStorage.getItem('ak.lang') || 'en'; } catch { lang = 'en'; }
  if (!LANGS.includes(lang)) lang = 'en';
  applyLang();
  $('#lang').addEventListener('change', e => {
    lang = e.target.value; try { localStorage.setItem('ak.lang', lang); } catch { /* language just won't be remembered */ }
    applyLang(); renderAll();
    const req = document.body.classList.contains('vendor-mode') && parseLink(linkHash);
    if (req?.t === 'q') renderVendorQuote(req); else if (req?.t === 't') renderTeamForm(req); else if (req?.t === 'w') renderWashForm(req);
  });
  document.querySelectorAll('.tabs button[data-tab]').forEach(b => b.onclick = () => {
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
  // prev = the numbers the dishes were last set for (lastGuests survives clearing the box while typing).
  const guestsNow = (o, f) => { const prev = { guests: o.lastGuests, veg: o.lastVeg, items: [...o.items] }; f(); if (+o.guests) { reflow(o, prev, S.dishes); o.lastGuests = +o.guests; o.lastVeg = +o.veg || 0; } save(); renderOrder(); };
  $('#oGuests').addEventListener('input', e => guestsNow(S.cur, () => { S.cur.guests = Math.max(0, Math.round(+e.target.value || 0)) || ''; }));
  $('#oVeg').addEventListener('input', e => guestsNow(S.cur, () => { S.cur.veg = Math.max(0, Math.round(+e.target.value || 0)) || ''; }));
  const rate = (el, f) => { const v = S.vendorList.find(x => x.id === el.closest('.rate')?.dataset.vid); if (!v) return;
    const r = ((v.ratings ||= {})[S.cur.id] ||= { s: 0, c: '' }); f(r); r.ev = S.cur.event || ''; r.d = S.cur.date || ''; save(); renderOps(); renderVendors(); };
  $('#dispatch').addEventListener('submit', e => {
    const f = e.target.closest('.vadd'); if (!f) return; e.preventDefault();
    const cats = f.dataset.cats.split('|'), n = f.n.value.trim().slice(0, 60), q = +f.q.value;
    if (!n || !(q > 0)) return alert('Type the item name and how much.');
    (S.cur.mktAdd ||= []).push({ id: uid(), n, q, u: UNITS.includes(f.u.value) ? f.u.value : 'kg', cat: f.c ? f.c.value : cats[0] });
    save(); renderOrder();
  });
  $('#dispatch').addEventListener('change', e => { if (e.target.matches('[data-rnote]')) rate(e.target, r => { r.c = e.target.value.trim().slice(0, 200); }); });
  $('#dispatch').addEventListener('click', async e => {
    const st = e.target.closest('[data-star]'); if (st) return rate(st, r => { r.s = +st.dataset.star; });
    const h = e.target.closest('[data-hk]');
    if (h) { S.cur.have ||= {}; h.dataset.unhave === '1' ? delete S.cur.have[h.dataset.hk] : (S.cur.have[h.dataset.hk] = 1); save(); return renderOrder(); }
    const qe = e.target.closest('[data-qe]'), qr = e.target.closest('[data-qr]'), xr = e.target.closest('[data-xrm]');
    if (qe) {
      const b = qe.dataset.b, [u, mul] = { g: ['kg', 1000], ml: ['L', 1000] }[b] || [b, 1];
      const txt = prompt(`How much to order, in ${u}? (0 = I have it all)`, +(+qe.dataset.q / mul).toFixed(2)); if (txt == null) return;
      const v = +String(txt).replace(',', '.'); if (!(v >= 0) || String(txt).trim() === '') return alert('Type a number, e.g. 12');
      const adj = (S.cur.mktAdj ||= {});
      if (v === 0) { (S.cur.have ||= {})[qe.dataset.qe] = 1; delete adj[qe.dataset.qe]; } else adj[qe.dataset.qe] = v * mul;
      save(); return renderOrder();
    }
    if (qr) { delete S.cur.mktAdj?.[qr.dataset.qr]; save(); return renderOrder(); }
    if (xr) { S.cur.mktAdd = (S.cur.mktAdd || []).filter(x => x.id !== xr.dataset.xrm); save(); return renderOrder(); }
    const b = e.target.closest('button[data-key]'); if (!b) return;
    if (b.dataset.act === 'view') { openV.has(b.dataset.key) ? openV.delete(b.dataset.key) : openV.add(b.dataset.key); return renderOps(); }
    const m = dispatchList(S.cur, S.dishes, S.vendorList, S.biz, S.staff).find(x => x.key === b.dataset.key); if (!m) return;
    if (b.dataset.act === 'copy') return copyText(m.text, b);
    if (b.dataset.act === 'team') {
      if (!waPhone(S.myPhone) && !confirm('Add your WhatsApp number in Settings so the team list comes straight back to you.\n\nSend the team link anyway?')) return;
      const o = S.cur, crew = crewCounts(staffPlan(o.guests, compute(o, S.dishes).parts, o.pkgWaiters), o.adjust);
      const link = await shortLink(`#team=${b64e(inboxAsk(o, teamRequest(o, crew, S.biz, S.myPhone)))}`);
      return openWa(m.phone, [`*TEAM REQUEST - ${String(S.biz || BIZ_FALLBACK).toUpperCase()}*`, `${o.event || 'Event'} · ${fmtDate(o.date)} · ${o.venue || '-'}`,
        ...crew.filter(c => c[1] > 0).map(([k, n]) => `• ${k}: ${n}`), '', 'Please open this link, write the name and number of everyone coming, and tap Send:', link].join('\n'));
    }
    if (b.dataset.act === 'quote') {
      if (!waPhone(S.myPhone) && !confirm('Add your WhatsApp number in Settings so the vendor\'s quote comes straight back to you.\n\nSend the quote link anyway?')) return;
      const link = await shortLink(`#quote=${b64e(inboxAsk(S.cur, quoteRequest(S.cur, m, S.biz, S.myPhone)))}`);
      return openWa(m.phone, [`*QUOTE REQUEST - ${String(S.biz || BIZ_FALLBACK).toUpperCase()}*`, `${S.cur.event || 'Event'} · ${fmtDate(S.cur.date)}`, `${m.count} items (${m.key})`, '',
        'Please open this link, fill in your rates and tap Send:', link].join('\n'));
    }
    const sent = (S.cur.sent ||= {});
    if (sent[m.key] && !confirm(`${m.key} was already sent at ${sent[m.key]}. Send again?`)) return;
    openWa(m.phone, m.text);
    sent[m.key] = new Date().toTimeString().slice(0, 5); save(); renderOps();
  });
  // Reads the copied WhatsApp reply straight from the clipboard; falls back to a paste box if the phone does not allow that.
  $('#pasteReply').onclick = async () => {
    try { const clip = await navigator.clipboard.readText(); if (parseLink(clip)) return applyReplyText(clip); } catch { /* no clipboard permission */ }
    const txt = prompt('In WhatsApp, long-press the reply message, tap Copy, then paste it here:'); if (txt) applyReplyText(txt);
  };
  $('#costInputs').addEventListener('input', e => { const k = e.target.dataset.c; if (k) { S.cur[k] = e.target.value; save(); renderCost(false); } });
  $('#payRates').addEventListener('input', e => {
    const k = e.target.dataset.pay; if (k == null) return;
    const v = +e.target.value; if (v > 0) S.pay[k] = v; else delete S.pay[k];
    save(); renderCost(false);
  });
  $('#ownerPdf').onclick = () => { const doc = buildOwnerPdf(); if (doc) doc.save(pdfName().replace(/^prep-/, 'owner-report-')); };
  $('#priceRows').addEventListener('input', e => {
    const k = e.target.dataset.pk; if (!k) return;
    const v = +e.target.value; if (v > 0) S.prices[k] = v; else delete S.prices[k];
    save(); renderCost(false);
  });
  // Settings: vendors (several per category, on/off, backup) and the staff directory
  const vendorOf = el => S.vendorList.find(v => v.id === el.closest('.vedit')?.dataset.id);
  $('#vendorFields').addEventListener('input', e => { const k = e.target.dataset.v, v = vendorOf(e.target); if (v && (k === 'name' || k === 'phone')) { v[k] = e.target.value; save(); renderOps(); } });
  $('#vendorFields').addEventListener('change', e => { const k = e.target.dataset.v, v = vendorOf(e.target); if (v && e.target.type === 'checkbox') { v[k] = e.target.checked; save(); renderVendors(); renderOps(); } });
  $('#vendorFields').addEventListener('click', e => {
    const add = e.target.closest('[data-add]');
    if (add) {
      const v = { id: uid(), cat: add.dataset.add, name: '', phone: '', active: true, isBackup: S.vendorList.some(x => x.cat === add.dataset.add) };
      S.vendorList.push(v); save(); renderVendors(); $(`#vendorFields [data-id="${v.id}"] input`).focus(); return;
    }
    if (e.target.closest('[data-act=rm]')) { const v = vendorOf(e.target); if (v && confirm(`Remove ${v.name || 'this vendor'}?`)) { bury(v.id); S.vendorList = S.vendorList.filter(x => x !== v); save(); renderVendors(); renderOps(); } }
  });
  const staffOf = el => S.staff.find(x => x.id === el.closest('.sedit')?.dataset.id);
  $('#staffDir').addEventListener('input', e => { const k = e.target.dataset.s, x = staffOf(e.target); if (x && k) { x[k] = e.target.value; save(); renderOps(); } });
  $('#staffDir').addEventListener('click', e => {
    if (!e.target.closest('[data-act=rm]')) return;
    const x = staffOf(e.target); if (x && confirm(`Remove ${x.name || 'this staff member'}?`)) { bury(x.id); S.staff = S.staff.filter(y => y !== x); save(); renderStaffDir(); renderOps(); }
  });
  $('#addStaff').onclick = () => { S.staff.push({ id: uid(), name: '', phone: '', role: ROLES[0] }); save(); renderStaffDir(); renderOps(); $('#staffDir .sedit:last-child input').focus(); };
  $('#myPhone').addEventListener('input', e => { S.myPhone = e.target.value.trim(); save(); });
  $('#bizAddr').addEventListener('input', e => { S.bizAddr = e.target.value; save(); });
  // Crew changes (logged with a reason) and duty assignments
  $('#adjAdd').onclick = () => {
    const delta = Math.round(+$('#adjDelta').value || 0); if (!delta) return alert('Enter how many to add (e.g. 5) or remove (e.g. -2).');
    (S.cur.adjust ||= []).push({ role: $('#adjRole').value, delta, reason: $('#adjReason').value.trim(), at: new Date().toTimeString().slice(0, 5) });
    $('#adjReason').value = ''; save(); renderOps();
  };
  $('#adjLog').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) { S.cur.adjust.splice(+b.dataset.i, 1); save(); renderOps(); } });
  $('#dutyPhase').onchange = () => { $('#dutyTask').value = ''; renderOps(); };
  $('#dutyAdd').onclick = () => {
    const name = $('#dutyStaff').value.trim(), phase = $('#dutyPhase').value;
    if (!name) return alert('Type the name of the person.');
    let x = S.staff.find(y => (y.name || '').trim().toLowerCase() === name.toLowerCase());
    if (!x) S.staff.push(x = { id: uid(), name, phone: '', role: PHASE_ROLE[phase] || ROLES[3] });
    (S.cur.duty ||= []).push({ staffId: x.id, phase, task: $('#dutyTask').value.trim() });
    $('#dutyStaff').value = $('#dutyTask').value = ''; save(); renderOps(); renderStaffDir();
  };
  $('#dutyList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.wa != null) {
      const d = S.cur.duty[+b.dataset.wa], x = S.staff.find(y => y.id === d.staffId), o = S.cur;
      const lines = [`Hi ${x.name}, your duty for *${o.event || 'the event'}*:`, `📅 ${fmtDate(o.date)}  📍 ${o.venue || '-'}`, `*${cap(d.phase)}*${d.task ? `: ${d.task}` : ''}`];
      if (o.reportAt) lines.push(`⏰ Reporting ${o.reportAt} sharp`);
      if (o.dress) lines.push(`👔 ${o.dress}`);
      return openWa(waPhone(x.phone), [...lines, '', '_Please reply OK to confirm._'].join('\n'));
    }
    S.cur.duty.splice(+b.dataset.i, 1); save(); renderOps();
  });
  // Equipment PDF and the post-event return check
  // Equipment for this order only: − / + on any line, extra items, back to the recipe count. Recipes are not touched.
  const eqDone = () => { save(); renderOps(); renderCost(); }; // renderOps redraws Send + equipment
  $('#equipBody').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const o = S.cur, adj = o.eqAdj ||= {};
    if (b.dataset.eqd) {
      const item = compute(o, S.dishes).equipAll.find(x => x.key === b.dataset.k); if (!item) return;
      adj[item.key] = Math.max(-item.auto, (adj[item.key] || 0) + +b.dataset.eqd); // never below 0 pieces
      if (!adj[item.key] && !item.extra) delete adj[item.key];
    } else if (b.dataset.eqr) delete adj[b.dataset.eqr];
    else if (b.dataset.eqc) { const c = o.eqCook ||= {}; if (c[b.dataset.eqc]) delete c[b.dataset.eqc]; else c[b.dataset.eqc] = true; }
    else if (b.dataset.eqx) { o.eqAdd = (o.eqAdd || []).filter(a => a.itemName.trim().toLowerCase() !== b.dataset.eqx); delete adj[b.dataset.eqx]; }
    else return;
    eqDone();
  });
  $('#equipBody').addEventListener('submit', e => {
    e.preventDefault();
    const name = $('#eqName').value.trim(), key = name.toLowerCase(), n = Math.max(1, Math.round(+$('#eqN').value || 1)), o = S.cur;
    if (!name) return;
    const have = compute(o, S.dishes).equipAll.find(x => x.key === key);
    o.eqAdj ||= {};
    if (have) o.eqAdj[key] = (o.eqAdj[key] || 0) + n; // already on the list: just add to its count
    else { (o.eqAdd ||= []).push({ itemName: name, category: $('#eqType').value }); o.eqAdj[key] = n; }
    eqDone(); $('#eqName').focus();
  });
  $('#equipPdf').onclick = () => { const doc = buildEquipPdf(); if (doc) doc.save(pdfName().replace(/^prep-/, 'equipment-')); };
  $('#washLink').onclick = async () => {
    const o = S.cur, rows = reconcile(compute(o, S.dishes).equip, o.recon).rows;
    if (!rows.length) return alert('No returnable utensils on this menu.');
    if (!waPhone(S.myPhone) && !confirm('Add your WhatsApp number in Settings so the count comes straight back to you.\n\nSend the link anyway?')) return;
    const link = await shortLink(`#wash=${b64e(inboxAsk(o, washRequest(o, rows, S.biz, S.myPhone)))}`);
    openWa('', [`*RETURN COUNT - ${String(S.biz || BIZ_FALLBACK).toUpperCase()}*`, `${o.event || 'Event'} · ${fmtDate(o.date)}`, `${rows.length} items to count`, '',
      'After washing, open this link, write how many of each came back and tap Send:', link].join('\n'));
  };
  $('#reconRows').addEventListener('input', e => {
    const f = e.target.dataset.r, k = e.target.closest('.rrow')?.dataset.k; if (!f || !k) return;
    ((S.cur.recon ||= {})[k] ||= {})[f] = e.target.value; save(); renderRecon(false);
  });
  $('#dishSearch').addEventListener('input', renderDishes);
  $('#demoBtn').onclick = loadDemo;
  document.addEventListener('click', e => { const a = e.target.closest('[data-goto]'); if (a) { e.preventDefault(); document.querySelector(`[data-tab=${a.dataset.goto}]`).click(); } });

  // Choosing a package first shows what is inside; Load puts it on the menu.
  $('#pkgPick').onchange = e => {
    const pkg = LIB.packages.find(p => p.id === e.target.value), box = $('#pkgInfo');
    box.hidden = !pkg; if (!pkg) return;
    const name = id => dishById(id)?.name, rows = pkg.items.map(([id, , alts = [id]]) => alts.map(name).filter(Boolean).join(' or ')).filter(Boolean);
    box.innerHTML = `<p><b>${esc(pkg.name)}</b> · ${esc(pkg.note)} · ${rows.length} dishes</p><ol>${rows.map(r => `<li>${esc(r)}</li>`).join('')}</ol>
      <div class="vbtns"><button type="button" class="btn-primary sm" data-pkg="${esc(pkg.id)}">${t('Load this menu')}</button><button type="button" class="btn-ghost sm" data-pkg="">${t('Cancel')}</button></div>`;
  };
  $('#pkgInfo').addEventListener('click', e => {
    const b = e.target.closest('[data-pkg]'); if (!b) return;
    const pkg = LIB.packages.find(p => p.id === b.dataset.pkg); $('#pkgInfo').hidden = true; $('#pkgPick').value = ''; if (!pkg) return;
    if (S.cur.items.length && !confirm(`Replace the ${S.cur.items.length} dishes on this menu with the ${pkg.name} package?`)) return;
    if (!+S.cur.guests) S.cur.guests = 600;
    S.cur.items = packageItems(pkg, S.cur.guests, S.dishes, S.cur.veg); S.cur.lastGuests = +S.cur.guests; S.cur.lastVeg = +S.cur.veg || 0;
    S.cur.pkgWaiters = +(pkg.note.match(/(\d+) waiters/) || [])[1] || 0; // the waiters this package promises
    save(); renderOrder(); renderResults();
    toast(`✓ ${pkg.name} loaded for ${S.cur.guests} guests (${pkg.note}${S.cur.pkgWaiters ? ', set on the Staff plan' : ''}). ${+S.cur.veg ? `Veg dishes are for the ${S.cur.veg} veg guests` : 'Veg mains are set to 10% of guests (enter Veg guests to set the real number)'}: change any quantity you need.${S.cur.items.some(it => it.alts) ? ' Pick the client\'s choice (e.g. dessert) on the dish card.' : ''}`);
  });
  $('#payInputs').addEventListener('input', e => { const k = e.target.dataset.p; if (k) { S.cur[k] = e.target.value; save(); renderPay(); renderCost(false); } });
  $('#oGuests').addEventListener('input', () => renderPay());
  $('#payAdd').onclick = () => {
    const amt = Math.round(+$('#payAmt').value || 0); if (amt <= 0) return alert('Enter the amount received.');
    (S.cur.payments ||= []).push({ amt, date: $('#payDate').value || new Date().toISOString().slice(0, 10), mode: $('#payMode').value });
    if (S.cur.status === 'inquiry' || S.cur.status === 'quoted') S.cur.status = ''; // money received = booked
    $('#payAmt').value = ''; save(); renderPay();
  };
  $('#payRows').addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b && confirm('Remove this payment?')) { S.cur.payments.splice(+b.dataset.i, 1); save(); renderPay(); } });
  $('#billPdf').onclick = () => shareBill();
  $('#quotePdf').onclick = () => shareBill(true);
  $('#payRemind').onclick = () => {
    const o = S.cur, p = payPlan(o);
    if (!p.total) return alert('Enter guests and the rate per plate first.');
    openWa(waPhone(o.clientPhone), [`Dear ${o.client || 'Sir/Madam'},`, `Thank you for booking ${S.biz || BIZ_FALLBACK} for ${o.event || 'your event'} on ${fmtDate(o.date)} (${Math.round(+o.guests)} guests).`,
      `Bill: ${rupees(p.total)}`, `Received: ${rupees(p.paid)}`, `*Balance: ${rupees(p.balance)}*`, p.next ? `Next payment: ${p.next.label} ${rupees(p.next.left)}` : 'Fully paid, thank you!',
      'GPay / PhonePe / Cash accepted.'].join('\n'));
  };
  $('#dishFind').addEventListener('input', fillDishPick);
  $('#dishFind').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); $('#addDish').click(); } });
  $('#addDish').onclick = () => {
    const d = dishById($('#dishPick').value);
    if (d && !S.cur.items.some(it => it.dishId === d.id)) guestsNow(S.cur, () => S.cur.items.push({ dishId: d.id, qty: d.unit === 'plates' && +S.cur.guests || d.baseQty }));
  };
  $('#items').addEventListener('input', e => {
    if (e.target.matches('[data-alt]')) { S.cur.items[+e.target.closest('.item').dataset.i].dishId = e.target.value; save(); renderOrder(); return; }
    S.cur.items[+e.target.closest('.item').dataset.i].qty = Math.max(0, +e.target.value || 0); save(); renderResults();
  });
  $('#items').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const i = +b.closest('.item').dataset.i;
    if (b.dataset.act === 'del') return guestsNow(S.cur, () => S.cur.items.splice(i, 1));
    else S.cur.items[i].qty = Math.max(0, +((+S.cur.items[i].qty || 0) + +b.dataset.n).toFixed(2));
    save(); renderOrder();
  });
  $('#pdfBtn').onclick = () => { const doc = buildPdf(); if (doc) doc.save(pdfName()); };
  $('#waBtn').onclick = sendWhatsApp;
  $('#leftRows').addEventListener('change', e => {
    const k = e.target.dataset.left; if (!k) return;
    const v = e.target.value.trim(), o = S.cur; o.left ||= {};
    if (v === '' || !(+v > 0)) delete o.left[k]; else o.left[k] = +v * +e.target.dataset.m;
    if (o.leftDone) delete o.leftDone[k];
    save(); renderOrder();
  });
  $('#leftRows').addEventListener('click', e => {
    const b = e.target.closest('[data-lf]'); if (!b) return;
    const pct = Math.round((1 - +b.dataset.f) * 100);
    if (!confirm(`Lower ${b.dataset.n} by ${pct}% in every recipe on this menu?\nNext time the app will buy that much less. You can change it later on the Dishes tab.`)) return;
    const n = applyLeftFix(S.dishes, S.cur.items, b.dataset.n, +b.dataset.f);
    (S.cur.leftDone ||= {})[b.dataset.lf] = pct; delete S.cur.left[b.dataset.lf]; save(); renderAll(); // left-over is used up: the new amount already allows for it
    toast(`✓ ${b.dataset.n} lowered in ${n} recipe${n === 1 ? '' : 's'}.`);
  });
  $('#results').addEventListener('change', e => {
    const k = e.target.dataset.have; if (k == null) return;
    S.cur.have ||= {}; e.target.checked ? (S.cur.have[k] = 1) : delete S.cur.have[k];
    save(); renderOrder();
  });
  $('#saveOrder').onclick = () => {
    if (S.gone?.includes(S.cur.id)) S.cur.id = uid(); // this order was deleted earlier: save it as a new one, or sync would drop it again
    const i =S.orders.findIndex(o => o.id === S.cur.id), copy = structuredClone(S.cur);
    i >= 0 ? (S.orders[i] = copy) : S.orders.unshift(copy);
    save(); renderOrders(); toast('✓ Order saved');
  };
  $('#newOrder').onclick = () => { if (confirm('Start a new order? Unsaved changes to this one will be lost.')) { S.cur = blankOrder(); save(); renderOrder(); } };

  $('#newDish').onclick = () => openDish(null);
  $('#dFrom').onchange = e => {
    const src = dishById(e.target.value);
    if (editing.ings.some(i => i.name.trim()) && !confirm(src ? `Replace the ingredients with the ones from "${src.name}"?` : 'Clear the ingredients?')) return;
    editing.name = $('#dName').value;
    src ? copyDish(src) : Object.assign(editing, { ings: [ing('', 'Produce', 1, 'kg')], equipmentBom: [] });
    dishFields();
  };
  $('#menuCheck').onclick = () => { menuList = menuNames($('#menuPaste').value); renderMenu(); if (!menuList.length) toast('Paste your dish names first, one per line.'); };
  $('#menuResult').addEventListener('click', e => {
    const b = e.target.closest('[data-mi]'); if (!b) return;
    const x = matchMenu(menuList, S.dishes)[+b.dataset.mi]; if (x) openDish(null, x.name, x.near);
  });
  $('#dishList').addEventListener('toggle', e => { if (!$('#dishSearch').value.trim()) openSec[e.target.open ? 'add' : 'delete'](e.target.dataset.sec); }, true);
  $('#dishList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const d = dishById(b.dataset.id);
    if (b.dataset.act === 'edit') return openDish(d);
    if (b.dataset.act === 'share') return shareDish(d);
    if (confirm(`Delete "${d.name}"? This cannot be undone (export a backup first if unsure).`)) {
      bury(d.id); S.dishes = S.dishes.filter(x => x !== d);
      S.cur.items = S.cur.items.filter(it => it.dishId !== d.id);
      save(); renderAll();
    }
  });
  $('#orderList').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    const o = S.orders.find(x => x.id === b.dataset.id);
    if (b.dataset.act === 'load') { S.cur = structuredClone(o); save(); renderOrder(); document.querySelector('[data-tab=order]').click(); }
    else if (b.dataset.act === 'cancel') {
      if (o.status !== 'cancelled' && !confirm(`Mark "${o.event || 'Untitled'}" as cancelled? It stays saved and you can restore it.`)) return;
      o.status = o.status === 'cancelled' ? '' : 'cancelled';
      if (S.cur.id === o.id) S.cur.status = o.status; // so a later Save of the open order keeps it
      save(); renderOrders();
    }
    else if (confirm(`Delete saved order "${o.event || 'Untitled'}"?`)) { bury(o.id); S.orders = S.orders.filter(x => x !== o); save(); renderOrders(); }
  });

  $('#ordFilter').onclick = e => { const b = e.target.closest('button'); if (b) { ordF = b.dataset.f; renderOrders(); } };
  $('#home').addEventListener('click', e => { const b = e.target.closest('[data-open]'); if (!b) return;
    S.cur = structuredClone(S.orders.find(x => x.id === b.dataset.open)); save(); renderOrder(); document.querySelector('[data-tab=order]').click(); });
  $('#homeNew').onclick = () => { document.querySelector('[data-tab=order]').click(); $('#newOrder').click(); };
  $('#cal').addEventListener('click', e => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.mv) calMonth = new Date(calMonth.getFullYear(), calMonth.getMonth() + +b.dataset.mv, 1);
    else if (b.dataset.day) calSel = calSel === b.dataset.day ? '' : b.dataset.day;
    else if (b.dataset.open) { S.cur = structuredClone(S.orders.find(x => x.id === b.dataset.open)); save(); renderOrder(); return document.querySelector('[data-tab=order]').click(); }
    renderCal();
  });
  // Order page sections: show one card group at a time so the phone needs less scrolling.
  const showSec = sec => {
    document.querySelectorAll('#osec button').forEach(b => b.classList.toggle('active', b.dataset.sec === sec));
    document.querySelectorAll('#tab-order .card[data-sec]').forEach(c => { c.hidden = sec !== 'all' && c.dataset.sec !== sec; });
    // steps before this one get a tick; the Next button leads to the following step (Simple mode skips the hidden ones)
    const steps = [...document.querySelectorAll('#osec button')].filter(b => b.dataset.sec !== 'all' && !(document.body.classList.contains('simple') && b.hasAttribute('data-adv')));
    const i = steps.findIndex(b => b.dataset.sec === sec), nx = i < 0 ? null : steps[i + 1];
    steps.forEach((b, j) => b.classList.toggle('done', j < i));
    const osec = $('#osec'), ab = steps[i]; if (ab) osec.scrollLeft = ab.offsetLeft - (osec.clientWidth - ab.offsetWidth) / 2; // keep the current step in view
    $('#secNext').hidden = !nx;
    if (nx) { $('#secNext').dataset.sec = nx.dataset.sec; $('#secNext').textContent = `${t('Next')}: ${nx.textContent.trim()} →`; }
  };
  $('#secNext').onclick = e => { showSec(e.currentTarget.dataset.sec); $('#osec').scrollIntoView({ block: 'start' }); };
  try { $('#welcome').hidden = !!localStorage.getItem('ak.welcome'); } catch { /* storage blocked: skip the guide */ }
  $('#welcomeOk').onclick = () => { try { localStorage.setItem('ak.welcome', '1'); } catch { /* shows again next time */ } $('#welcome').hidden = true; };
  $('#osec').onclick = e => { const b = e.target.closest('[data-sec]'); if (!b) return; showSec(b.dataset.sec);
    const c = $('#tab-order .card[data-sec]:not([hidden])'); // bring the section's top under the sticky buttons, only if it went above them
    if (c && c.getBoundingClientRect().top < $('#osec').getBoundingClientRect().bottom) c.scrollIntoView({ block: 'start' }); };
  showSec(matchMedia('(min-width: 980px)').matches ? 'all' : 'event');

  $('#ingRows').addEventListener('input', e => {
    const f = e.target.dataset.f; if (!f) return;
    editing.ings[+e.target.closest('.ingrow').dataset.i][f] = f === 'qty' ? +e.target.value || 0 : e.target.value;
  });
  $('#ingRows').addEventListener('click', e => {
    if (e.target.dataset.act !== 'rm') return;
    editing.ings.splice(+e.target.closest('.ingrow').dataset.i, 1); renderIngRows();
  });
  $('#addIng').onclick = () => { editing.ings.push(ing('', 'Produce', 1, 'kg')); renderIngRows(); $('#ingRows .ingrow:last-child input').focus(); };
  $('#eqRows').addEventListener('input', e => {
    const f = e.target.dataset.e; if (!f) return;
    editing.equipmentBom[+e.target.closest('.eqrow').dataset.i][f] = f === 'qtyPerBase' || f === 'backupCount' ? Math.max(0, +e.target.value || 0) : e.target.value;
  });
  $('#eqRows').addEventListener('click', e => {
    if (e.target.dataset.act !== 'rm') return;
    editing.equipmentBom.splice(+e.target.closest('.eqrow').dataset.i, 1); renderEqRows();
  });
  $('#addEq').onclick = () => { editing.equipmentBom.push(eq('', 'utensil', 1, 0)); renderEqRows(); $('#eqRows .eqrow:last-child input').focus(); };
  $('#cancelDish').onclick = () => $('#dishDlg').close();
  $('#dishForm').addEventListener('submit', e => {
    e.preventDefault();
    Object.assign(editing, { name: $('#dName').value.trim(), cat: $('#dCat').value, unit: $('#dUnit').value, baseQty: +$('#dBase').value });
    editing.ings = editing.ings.filter(i => i.name.trim());
    editing.equipmentBom = editing.equipmentBom.filter(x => String(x.itemName).trim());
    if (!editing.name || !(editing.baseQty > 0)) return alert('Enter a dish name and a base quantity above 0.');
    if (!editing.ings.length) return alert('Add at least one ingredient.');
    const i = S.dishes.findIndex(d => d.id === editing.id);
    i >= 0 ? (S.dishes[i] = editing) : S.dishes.push(editing);
    save(); renderAll(); $('#dishDlg').close();
  });

  $('#biz').addEventListener('input', e => { S.biz = e.target.value; save(); renderBrand(); });
  $('#bizSetup').onsubmit = e => { e.preventDefault(); const n = $('#bizFirst').value.trim().slice(0, 60); if (!n) return; S.biz = n; save(); renderAll(); toast(`✓ Saved: ${n}. Change it any time in Settings.`); };
  $('#exportBtn').onclick = exportBackup;
  $('#safeBox').onclick = e => {
    const b = e.target.closest('[data-safe]'); if (!b) return;
    if (b.dataset.safe === 'backup') return exportBackup();
    if (b.dataset.safe === 'later') { S.safeLater = Date.now(); save(); return renderSafe(); }
    $('#acctBtn').click();
  };
  $('#simpleMode').onchange = e => { S.simple = e.target.checked; save(); renderAll(); };
  // 4: problems come straight to the app's maker on WhatsApp, with the version and the screen they were on.
  $('#reportBtn').onclick = async () => {
    const v = (await caches?.keys().catch(() => []) || []).find(k => k.startsWith('abus-kitchen-')) || '';
    openWa(SUPPORT_PHONE, `*Abu's Kitchen - problem report* ${v.replace('abus-kitchen-', '')}\nPhone: ${navigator.userAgent.match(/\(([^)]+)\)/)?.[1] || '-'}\n\nWhat went wrong:\n`);
  };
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
    // An installed app left open in the background never reloads, so look for a new version each time it comes back.
    navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden && navigator.onLine) reg.update().catch(() => {}); }));
  }

  renderAll();
  if (S.orders.length && !location.hash) document.querySelector('[data-tab=home]').click(); // returning caterers land on Home; new ones on Order
  // Links opened from WhatsApp: a form for a vendor / head waiter, or a reply coming back to the caterer.
  const openLink = async () => {
    if (SHORT.test(location.hash)) { // hide the caterer screens while the short link is looked up
      document.body.classList.add('vendor-mode'); $('#actionbar').hidden = true;
      document.querySelectorAll('.tab').forEach(x => x.classList.toggle('active', x.id === 'tab-vendor'));
      $('#tab-vendor').innerHTML = '<div class="card"><p class="muted">Opening…</p></div>';
    }
    const h = linkHash = await longHash(location.hash);
    if (!h && SHORT.test(location.hash)) { $('#tab-vendor').innerHTML = '<div class="card"><p>This link could not be opened. Check your internet and tap the link again, or ask for a new link.</p></div>'; return; }
    const link = parseLink(h);
    if (link?.t === 'q') renderVendorQuote(link);
    else if (link?.t === 't') renderTeamForm(link);
    else if (link?.t === 'w') renderWashForm(link);
    else if (link?.t === 'd') { history.replaceState(null, '', location.pathname); setTimeout(() => addSharedDish(link), 0); }
    else if (['r', 'tr', 'wr'].includes(link?.t)) { history.replaceState(null, '', location.pathname); setTimeout(() => applyReplyText(h), 0); }
  };
  openLink();
  checkInbox(); setInterval(checkInbox, 20000);
  renderAuth(); cloudSync();
  document.addEventListener('visibilitychange', () => { if (!document.hidden) cloudSync(); }); addEventListener('online', () => cloudSync());
  setInterval(() => { if (!document.hidden) cloudSync(); }, 60000); // picks up deletes and saves from the other device while both are open
  // The app open in two windows (a WhatsApp link opens a new one): take the other window's save, so this one never writes over it with old data.
  addEventListener('storage', e => {
    if (e.key === KEY && e.newValue) { load(); renderAll(); }
    if (e.key === AUTH_KEY) { try { auth = JSON.parse(e.newValue); } catch { auth = null; } renderAuth(); }
  });
  $('#acctBtn').onclick = () => { document.querySelector('[data-tab=settings]').click(); $('main').scrollTo({ top: 0 }); (auth ? $('#authSync') : $('#authEmail')).focus(); };
  $('#authLogin').onclick = () => signIn(false); $('#authCreate').onclick = () => signIn(true);
  $('#authSync').onclick = () => cloudSync(true);
  $('#authLogout').onclick = () => { if (confirm('Log out? Your data stays on this device; it just stops syncing.')) { auth = null; keepAuth(); syncNote(''); renderAuth(); } };
  $('#authForgot').onclick = async () => {
    const email = $('#authEmail').value.trim(); if (!email) return alert('Type your email first.');
    try { await authCall(`https://identitytoolkit.googleapis.com/v1/accounts:sendOobCode?key=${FB_KEY}`, { requestType: 'PASSWORD_RESET', email }); alert('Password reset email sent. Check your inbox.'); }
    catch (e) { alert(e.message); }
  };
  document.addEventListener('visibilitychange', checkInbox); addEventListener('online', checkInbox);
  addEventListener('hashchange', openLink); // the app was already open: only the #part of the address changes, the page does not reload
}

if (typeof document !== 'undefined') initUI();
