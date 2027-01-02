// Run: node test.js  (checks scaling, unit conversion, consolidation)
const assert = require('assert');
const { fmt, compute, totalsLine, prepWeight, staffPlan, waPhone, dispatchList, costing, rupees, equipmentList, reconcile, crewCounts, pickVendor, catOf, quoteRequest, parseLink, quoteReply, applyReply, quoteState, teamRequest, teamReply, applyTeam, SAMPLE, LIB, CATS, ICATS, packageItems, payPlan, moneyReport, TRIP, stage } = require('./app.js');

assert.equal(fmt(1500, 'g'), '1.5 kg');
assert.equal(fmt(2000, 'ml'), '2 L');
assert.equal(fmt(250, 'g'), '250 g');
assert.equal(fmt(2.4, 'pcs'), '3 pcs');

// 100 plates biryani (2x) + 10 kg Hyderabadi gravy (2x)
const order = { items: [{ dishId: 'biryani', qty: 100 }, { dishId: 'hydgravy', qty: 10 }, { dishId: 'gone', qty: 5 }] };
const { parts, total } = compute(order, SAMPLE);
assert.equal(parts.length, 2, 'missing dishes are skipped');
const t = n => total.find(l => l.name === n);
assert.equal(fmt(t('Onions').q, t('Onions').b), '10 kg');          // 3*2 + 2*2
assert.equal(fmt(t('Refined Oil').q, t('Refined Oil').b), '2.5 L'); // 750ml*2 + 500ml*2
assert.equal(fmt(t('Curd').q, t('Curd').b), '4 kg');               // 1.5kg*2 + 500g*2 (kg + g merged)
assert.equal(total.filter(l => l.name === 'Onions').length, 1);
assert.equal(total[0].cat, 'Bhaji / Kachha Masala');
assert.equal(catOf('Grocery'), 'Ration'); assert.equal(catOf('Meat & Seafood'), 'Meat & Seafood');
assert.equal(totalsLine(parts), '100 portions + 10 kg');
assert.equal(prepWeight([{ q: 1500, b: 'g' }, { q: 500, b: 'g' }, { q: 750, b: 'ml' }, { q: 3, b: 'pcs' }]), '2 kg + 750 ml');
assert.equal(prepWeight([]), '—');

// Staff & logistics (600 guests, 4 dishes) match the blueprint's ratios
const four = [1, 2, 3, 4].map(() => ({ dish: { cat: 'Gravy', ings: [] } }));
const plan = staffPlan(600, four);
assert.deepEqual(Object.fromEntries(plan.staff), { 'Head cook': 1, Cooks: 3, 'Roti makers': 0, Waiters: 19, 'Drinks counter': 0, Frymen: 3, 'Kitchen helpers': 6, 'Washing (akkas)': 3 });
assert.deepEqual(Object.fromEntries(plan.logistics), { 'Tempo trips': 2 });
{ // per event: one chafing dish per menu item, a plate, spoon and gravy bowl per guest
  const eqs = Object.fromEntries(compute({ guests: 600, items: SAMPLE.map(d => ({ dishId: d.id, qty: 600 })) }, SAMPLE).equip.map(e => [e.itemName, e.total]));
  assert.equal(eqs['Chafing dishes'], SAMPLE.length); assert.equal(eqs.Plates, 600); assert.equal(eqs.Spoons, 600); assert.equal(eqs['Gravy bowls (vati)'], 600);
}
assert.deepEqual(Object.fromEntries(plan.supplies), { 'Drinking water': '900 L' });
assert.equal(Object.fromEntries(staffPlan(40).staff).Waiters, 6, 'minimum 6 waiters');
assert.equal(staffPlan(0, four), null);
{ // roti makers with breads, drinks counter with drinks, bottled water replaces drinking water, package waiters as a minimum
  const p = staffPlan(600, [{ dish: { cat: 'Breads', ings: [] } }, { dish: { cat: 'Drinks', ings: [{ name: 'Packaged Water (500 ml)' }] } }], 35), st = Object.fromEntries(p.staff);
  assert.deepEqual([st['Roti makers'], st['Drinks counter'], st.Waiters], [3, 2, 35]);
  assert.deepEqual(p.supplies, [], 'bottled water: nothing extra to buy');
  assert.equal(Object.fromEntries(staffPlan(1600, [], 35).staff).Waiters, 50, 'ratio wins when higher');
}

assert.equal(waPhone('98765 43210'), '919876543210');
assert.equal(waPhone('+91-98765-43210'), '919876543210');
assert.equal(waPhone('098765 43210'), '919876543210');
assert.equal(waPhone('123'), '');

// One message per vendor; Sukha Masala + Ration share a number -> one kirana message
const ev = { id: 'ev1', event: 'Fernandes Wedding', date: '2026-11-18', venue: 'Verna', deliverTo: 'Prep kitchen, Margao', deliverBy: '06:30', guests: 600, reportAt: '15:30', dress: 'White shirt',
  items: [{ dishId: 'biryani', qty: 600 }], adjust: [{ role: 'Waiters', delta: 5, reason: 'VIP section' }], duty: [{ staffId: 's1', phase: 'prep', task: 'Cut onions' }] };
const V = (cat, phone, extra = {}) => ({ id: cat + phone, cat, name: 'V', phone, active: true, isBackup: false, ...extra });
const vendors = [V('Bhaji / Kachha Masala', '9876543210'), V('Sukha Masala', '9000000001'), V('Ration', '9000000001'), V('Staff lead', '9111111111'),
  V('Meat & Seafood', '9222222222', { active: false }), V('Meat & Seafood', '9333333333', { isBackup: true, name: 'Backup butcher' })];
const msgs = dispatchList(ev, SAMPLE, vendors, "Abu's Kitchen", [{ id: 's1', name: 'Ramesh', role: 'Cook', phone: '' }]);
const by = k => msgs.find(m => m.key === k);
assert.deepEqual(msgs.map(m => m.key), ['Bhaji / Kachha Masala', 'Sukha Masala + Ration', 'Dairy', 'Meat & Seafood', 'Disposables & Utensils', 'Staff lead']);
assert.equal(by('Bhaji / Kachha Masala').phone, '919876543210');
assert.match(by('Bhaji / Kachha Masala').text, /• Onions: 36 kg/);                 // 3 kg per 50 plates x 12
assert.match(by('Bhaji / Kachha Masala').text, /Deliver by:\* 06:30 sharp/);
assert.doesNotMatch(by('Bhaji / Kachha Masala').text, /Chicken/);
assert.equal(by('Meat & Seafood').phone, '919333333333', 'main vendor switched off -> backup gets it');
assert.equal(by('Dairy').phone, '', 'no number saved -> choose contact');
assert.match(by('Sukha Masala + Ration').text, /\*SUKHA MASALA \(600 guests\):\*/);
assert.doesNotMatch(by('Disposables & Utensils').text, /Plate & cup sets/, 'own plates are equipment, not bought');
assert.match(by('Disposables & Utensils').text, /Foil containers: 65 pcs/);      // 5 per 50 plates x 12 + 5 backup
assert.match(by('Staff lead').text, /Waiters: 24/);                               // 19 + 5 adjustment
assert.match(by('Staff lead').text, /Prep: Ramesh \(Cook\) - Cut onions/);
assert.match(by('Staff lead').text, /Reporting:\* 15:30/);
assert.deepEqual(dispatchList({ items: [] }, SAMPLE), [], 'nothing to send for an empty order');
assert.ok(!dispatchList(ev, SAMPLE, vendors, '')[0].text.includes('ABU'), 'no business name set: never prints another caterer\'s name');
{ // ticked "in stock" items are left out of vendor orders and quote requests
  const all = msgs.flatMap(m => m.items), x = all[0], k = x.n.trim().toLowerCase() + '|' + x.b;
  const left = dispatchList({ ...ev, have: { [k]: 1 } }, SAMPLE, vendors).flatMap(m => m.items);
  assert.ok(!left.some(i => i.n === x.n && i.b === x.b), 'in-stock item not ordered');
  assert.equal(left.length, all.length - 1, 'everything else still ordered');
  // changed amount (base units) and an extra item reach the vendor message; the recipe amount is kept as "was"
  const ch = dispatchList({ ...ev, mktAdj: { [k]: 1500 }, mktAdd: [{ id: 'x1', n: 'Ice', q: 20, u: 'kg', cat: x.cat || ICATS[0] }] }, SAMPLE, vendors);
  const its = ch.flatMap(m => m.items), it = its.find(i => i.k === k);
  assert.equal(it.q, 1500); assert.equal(it.was, x.q);
  assert.ok(its.some(i => i.n === 'Ice' && i.q === 20000 && i.b === 'g' && i.xid === 'x1'), 'extra item ordered');
  assert.ok(ch.some(m => m.text.includes('Ice: 20 kg')), 'extra item in WhatsApp text');
}
assert.equal(pickVendor(vendors, 'Dairy'), null);

// Equipment BOM scales per dish, adds backups, merges across dishes; returns reconcile
const eqp = compute({ items: [{ dishId: 'biryani', qty: 120 }, { dishId: 'xacuti', qty: 50 }] }, SAMPLE).equip;
const E = n => eqp.find(e => e.itemName === n);
assert.deepEqual([E('Biryani deg (handi)').need, E('Biryani deg (handi)').total], [2, 2]);   // 0.5 per 50 plates x 2.4 = 1.2 -> 2
assert.deepEqual([E('Serving ladle').need, E('Serving ladle').backup], [1 + 1, 1 + 1]);  // rounded up per dish
assert.equal(eqp[0].category, 'utensil');
{ // per-order changes: +/- on a recipe line, an extra item, a line taken down to 0 is not packed or ordered
  const o = { items: [{ dishId: 'biryani', qty: 120 }, { dishId: 'xacuti', qty: 50 }], eqAdd: [{ itemName: 'Gas cylinder', category: 'utensil' }],
    eqAdj: { 'biryani deg (handi)': 3, 'gas cylinder': 2, 'serving ladle': -4 } };
  const { equip, equipAll } = compute(o, SAMPLE), F = n => equip.find(e => e.itemName === n);
  assert.equal(F('Biryani deg (handi)').total, 5);
  assert.deepEqual([F('Gas cylinder').total, F('Gas cylinder').extra], [2, true]);
  assert.ok(!F('Serving ladle') && equipAll.find(e => e.itemName === 'Serving ladle').total === 0, 'ladle at 0: shown, not packed');
}
{ // per event: 1 golden table; a cap and gloves per waiter (+2 spare), following crew changes
  assert.equal(E('Golden table (menu)').total, 1);
  assert.ok(!E('Waiter caps'), 'no guests: no waiter count yet');
  const F = n => compute({ guests: 320, adjust: [{ role: 'Waiters', delta: 2 }], items: [{ dishId: 'biryani', qty: 320 }] }, SAMPLE).equip.find(e => e.itemName === n);
  assert.deepEqual([F('Waiter caps').total, F('Waiter gloves (pairs)').total, F('Golden table (menu)').total], [14, 14, 1]); // 10 + 2 waiters, +2 spare
  assert.ok(!compute({ guests: 320, items: [] }, SAMPLE).equip.length, 'no dishes: no equipment');
}
{ // the vendor's phone travels with the quote
  const o = {}; applyReply(o, quoteReply({ id: 'x', key: 'Produce' }, 'Ravi Veg', [], '98765 43210'));
  assert.equal(o.quotes.Produce.ph, '9876543210');
}
const rc = reconcile(eqp, { 'serving ladle': { back: 3, cost: 150 }, 'biryani deg (handi)': { out: 4, back: 4 } });
assert.equal(rc.rows.find(r => r.key === 'serving ladle').missingQty, 1);              // 4 sent, 3 back
assert.equal(rc.loss, 150);
assert.ok(!rc.rows.some(r => r.category === 'disposable'), 'disposables are not returned');

// Crew adjustments never go below zero
assert.deepEqual(crewCounts(staffPlan(100), [{ role: 'Frymen', delta: -5 }]).find(c => c[0] === 'Frymen'), ['Frymen', 0, -5]);

// Quote round trip: request link -> vendor reply link -> applied to the event estimate
const req = quoteRequest(ev, by('Bhaji / Kachha Masala'), "Abu's Kitchen", '98765 00000');
const reqBack = parseLink('Please fill rates: https://x.test/#quote=' + require('./app.js').b64e(req));
assert.equal(reqBack.ph, '919876500000'); assert.equal(reqBack.items[0][0], 'Coriander Leaves');
const rows = reqBack.items.map(([n, , q, b]) => ({ n, q, b, rate: n === 'Onions' ? 28 : 0, st: n === 'Mint Leaves' ? 'replaced' : n === 'Lemon' ? 'unavailable' : 'matched', note: n === 'Mint Leaves' ? 'Dry mint' : '' }));
const rep = parseLink('#reply=' + require('./app.js').b64e(quoteReply(reqBack, 'Ravi Veg', rows)));
const o2 = structuredClone(ev); applyReply(o2, rep, '10:00');
const qs = quoteState(o2);
assert.equal(qs.rates['onions|g'], 28);
assert.deepEqual(qs.issues.map(i => [i.n, i.st]), [['Lemon', 'unavailable'], ['Mint Leaves', 'replaced']]);
assert.equal(parseLink('no link here'), null);
assert.equal(parseLink('#reply=%%%'), null);
assert.equal(parseLink('#quote=' + require('./app.js').b64e(quoteReply(reqBack, 'x', []))), null, 'a reply is not a quote request');

// Costing: ₹/kg on weight items, ₹/pc on pieces, staff + other added, profit on top of cost
const lst = [{ name: 'Onions', b: 'g', q: 36000 }, { name: 'Oil', b: 'ml', q: 2500 }, { name: 'Eggs', b: 'pcs', q: 29.2 }, { name: 'Salt', b: 'g', q: 500 }];
const c = costing(lst, { 'onions|g': 30, 'oil|ml': 160, 'eggs|pcs': 7 }, { staff: 5000, other: '1000', profit: 25, plates: 100 });
assert.equal(c.food, 36 * 30 + 2.5 * 160 + 30 * 7);   // 1080 + 400 + 210 (29.2 eggs -> 30)
assert.equal(c.missing, 1, 'salt has no price');
assert.equal(c.cost, 1690 + 6000);
assert.equal(c.quote, 7690 * 1.25);
assert.equal(c.perPlate, 76.9);
assert.equal(+c.pricePerPlate.toFixed(3), 96.125);
assert.equal(costing([], {}, {}).perPlate, 0, 'no plates -> no per-plate figure');
assert.equal(rupees(123456.6), '₹1,23,457');
const cq = costing(lst, { 'onions|g': 30 }, { quoted: { 'onions|g': 25 } });
assert.equal(cq.lines[0].amount, 900); assert.equal(cq.lines[0].src, 'quote');            // vendor quote beats saved price
assert.equal(costing(lst, {}, { foodOverride: '5000', profit: 10 }).quote, 5500);       // manual ingredient total
assert.equal(costing(lst, {}, { foodOverride: '' }).missing, 4);
{ // Goa guide: fills unpriced items, never beats your price or a quote, and flags rates more than 3x off
  const { GOA_GUIDE } = require('./app.js');
  assert.deepEqual(GOA_GUIDE['curd|g'], [60, 90]); assert.deepEqual(GOA_GUIDE['lemon|pcs'], [3, 6]);
  const items = [{ name: 'Curd', b: 'g', q: 10000 }, { name: 'Lemon', b: 'pcs', q: 100 }, { name: 'Ghee', b: 'g', q: 1000 }, { name: 'Mystery Item', b: 'g', q: 1000 }];
  const g = costing(items, { 'ghee|g': 100 }, { quoted: { 'curd|g': 1000 }, guide: GOA_GUIDE });
  const L = n => g.lines.find(l => l.name === n);
  assert.equal(L('Curd').src, 'quote'); assert.equal(L('Curd').amount, 10000); assert.ok(L('Curd').warn, 'curd at 1000/kg is flagged');
  assert.equal(L('Lemon').src, 'guide'); assert.equal(L('Lemon').rate, 4.5); assert.ok(!L('Lemon').warn);
  assert.ok(L('Ghee').warn, 'ghee at 100/kg is flagged as too low'); assert.equal(L('Ghee').src, '');
  assert.equal(g.missing, 1); assert.equal(g.guessed, 1); assert.deepEqual(g.warned.map(l => l.name), ['Curd', 'Ghee']);
}

// Team link round trip: request -> head waiter fills names -> applied to the event and the staff directory
const { b64e } = require('./app.js');
const treq = parseLink('#team=' + b64e(teamRequest(ev, crewCounts(staffPlan(600), ev.adjust), "Abu's Kitchen", '98765 00000')));
assert.deepEqual(treq.roles.find(r => r[0] === 'Waiters'), ['Waiters', 24]);
const dir = [{ id: 's1', name: 'Ramesh', phone: '98888 77777', role: 'Cook' }];
const trep = parseLink('#crew=' + b64e(teamReply(treq, 'Joseph', [
  { name: 'Ramesh K', phone: '+91 98888 77777', role: 'Head cook' },   // same number -> existing person
  { name: 'Anil', phone: '9000011111', role: 'Waiters' }, { name: '  ', phone: '', role: 'Waiters' }, { name: 'Sunita', phone: '', role: 'Washing (akkas)' }])));
const o3 = structuredClone(ev), n = applyTeam(o3, dir, trep, '09:00');
assert.equal(n, 2, 'two new people, blank row ignored');
assert.equal(o3.team.members.length, 3); assert.equal(o3.team.members[0].staffId, 's1');
assert.equal(dir.find(x => x.name === 'Sunita').role, 'Washer');
assert.equal(applyTeam(o3, dir, trep, '09:05'), 0, 'applying again adds nobody twice');
assert.match(dispatchList(o3, SAMPLE, [], 'X', dir).find(m => m.key === 'Staff lead').text, /• Waiters: Anil \(9000011111\)/);
assert.equal(parseLink('#team=' + b64e(trep)), null, 'a team reply is not a team request');

// Dish library: every recipe parses, has a known category, no ingredient twice; every package dish exists.
const all = [...SAMPLE, ...LIB.dishes];
assert.ok(LIB.dishes.length > 300);
assert.equal(new Set(all.map(d => d.name.toLowerCase())).size, all.length, 'unique dish names');
assert.equal(new Set(all.map(d => d.id)).size, all.length, 'unique dish ids');
for (const d of LIB.dishes) {
  assert.ok(CATS.includes(d.cat), d.name + ' category');
  const n = d.ings.map(i => i.name.toLowerCase());
  assert.equal(new Set(n).size, n.length, d.name + ' repeats an ingredient');
  d.ings.forEach(i => assert.ok(ICATS.includes(i.cat) && i.qty > 0, d.name + ': ' + i.name));
}
const p2 = LIB.packages.find(p => p.id === 'std2'), it2 = packageItems(p2, 600, all);
assert.equal(it2.length, p2.items.length, 'every package dish exists');
LIB.packages.forEach(p => p.items.forEach(([id, , alts = [id]]) => alts.forEach(a => assert.ok(all.some(d => d.id === a), p.id + ' has ' + a))));
const s1 = packageItems(LIB.packages.find(p => p.id === 'std1'), 600, all);
assert.ok(s1.some(i => i.dishId === 'm_chicken_gravy'), 'Standard 1 is Chicken Gravy as on the menu card');
assert.deepEqual(s1.find(i => i.alts).alts, ['gulabjamun', 'm_shahi_kheer'], 'dessert: Gulab Jamun / Kheer, first one loaded');
assert.deepEqual(packageItems(LIB.packages.find(p => p.id === 'std1'), 600, all.filter(d => d.id !== 'gulabjamun')).find(i => i.dishId === 'm_shahi_kheer').alts, undefined, 'deleted choice falls back to the other');
assert.equal(it2.find(i => i.dishId === 'biryani').qty, 600);
assert.equal(it2.find(i => i.dishId === 'm_veg_pulao').qty, 60, 'veg main is 10%');
const big = compute({ items: it2 }, all).total.find(l => l.name === 'Basmati Rice');
assert.equal(fmt(big.q, big.b), '64.8 kg'); // biryani 5 kg/50 x 600 = 60 + veg pulao 8 kg/100 x 60 = 4.8
// Client payments: Rs 10,000 booking, up to 90% a month before, the rest after the event
const bill = payPlan({ guests: 600, rate: 400, date: '2026-05-07', payments: [{ amt: 168000 }] });
assert.deepEqual([bill.total, bill.paid, bill.balance], [240000, 168000, 72000]);
assert.deepEqual(bill.sched.map(s => [s.due, s.done]), [[10000, true], [206000, false], [24000, false]]);
assert.deepEqual(bill.sched.map(s => s.by), ['', '2026-04-07', '2026-05-07']);
assert.equal(bill.next.left, 48000, 'only what is still owed for that step');
assert.equal(payPlan({ guests: 500, rate: 450, payments: [{ amt: 189000 }] }).next.left, 13500);
// Order stage: old orders (no status) are booked, money received books an inquiry, past date = done.
const T = '2027-01-05';
assert.equal(stage({ date: '2027-02-01' }, T), 'booked');
assert.equal(stage({ status: 'inquiry', date: '2027-02-01' }, T), 'inquiry');
assert.equal(stage({ status: 'quoted', date: '2027-02-01', guests: 100, rate: 300, payments: [{ amt: 5000 }] }, T), 'booked');
assert.equal(stage({ date: '2027-01-01' }, T), 'done');
assert.equal(stage({ status: 'cancelled', date: '2027-01-01' }, T), 'cancelled');
assert.equal(bill.next.label, 'A month before the event');
const own = payPlan({ guests: 100, rate: 500, booking: '5000', prePct: '85' });
assert.deepEqual(own.sched.map(s => s.due), [5000, 37500, 7500], 'booking and % can be changed per order');
assert.deepEqual(payPlan({ guests: 10, rate: 500 }).sched.map(s => s.due), [5000], 'bill under the booking amount: one step');
assert.equal(payPlan({ guests: 600 }).total, 0);

// Owner report: staff from role rates, tempo trips, utensil loss, profit against the client bill
{
  const bir = SAMPLE[0], o = { guests: 600, rate: 400, payments: [{ amt: 100000 }], items: [{ dishId: bir.id, qty: 600 }], otherCost: 5000, recon: {} };
  const pay = { Waiters: 500, 'Head cook': 3000, [TRIP]: 2000 };
  const r = moneyReport(o, SAMPLE, {}, pay);
  const w = r.staffRows.find(x => x.role === 'Waiters');
  assert.deepEqual([w.n, w.amt], [19, 9500], '600/32 rounds up to 19 waiters');
  assert.equal(r.staffAuto, 9500 + 3000, 'roles without a rate add nothing');
  assert.deepEqual([r.trips, r.transport], [2, 4000]);
  assert.equal(r.c.cost, r.c.food + 12500 + 5000 + 4000);
  assert.deepEqual([r.bill, r.profit], [240000, 240000 - r.c.cost]);
  const hand = moneyReport({ ...o, staffCost: '20000' }, SAMPLE, {}, pay);
  assert.equal(hand.c.cost, r.c.cost - 12500 + 20000, 'hand-entered wages win');
  assert.equal(moneyReport({ ...o, rate: '' }, SAMPLE, {}, pay).bill, r.c.quote, 'no rate: the bill is the quote');
  // Disposables are bought too: foil containers are priced and counted in the cost; no plate sets are bought
  assert.ok(!r.c.lines.some(l => l.name === 'Plate & cup sets'));
  const priced = moneyReport(o, SAMPLE, { 'foil containers|pcs': 10 }, pay);
  assert.equal(priced.c.cost, r.c.cost + 650);
  // Money per vendor: every priced line lands with exactly one vendor
  const vp = moneyReport(o, SAMPLE, { 'foil containers|pcs': 10 }, pay, [{ cat: ICATS[5], name: 'Disp Co', phone: '9800000001' }]).vendorPay;
  assert.equal(vp.reduce((s, m) => s + m.amount, 0), priced.c.food);
  // More plates served than booked: the extra are billed
  assert.deepEqual([payPlan({ guests: 500, rate: 450, served: 560 }).total, payPlan({ guests: 500, rate: 450, served: 480 }).total], [252000, 225000]);
}
console.log('all tests passed');

// Login sync: newer side wins on the same id, both sides' new items are kept, deletions stick
{
  const { syncMerge } = require('./app.js');
  const L = { editAt: 200, orders: [{ id: 'a', v: 'phone' }, { id: 'p', v: 'phone only' }], dishes: [], staff: [{ id: 's1' }], vendorList: [], prices: { 'onion|g': 30 }, gone: ['x'] };
  const C = { at: 100, orders: [{ id: 'a', v: 'laptop' }, { id: 'l', v: 'laptop only' }, { id: 'x' }], dishes: [], staff: [{ id: 's1' }], vendorList: [], prices: { 'onion|g': 25, 'rice|g': 60 }, gone: ['s1'] };
  const m = syncMerge(L, C);
  assert.equal(m.orders.find(o => o.id === 'a').v, 'phone', 'phone edited last');
  assert.ok(m.orders.find(o => o.id === 'l') && m.orders.find(o => o.id === 'p'), 'both new orders kept');
  assert.ok(!m.orders.find(o => o.id === 'x') && !m.staff.length, 'deleted on either side stays deleted');
  assert.deepEqual(m.prices, { 'onion|g': 30, 'rice|g': 60 });
  assert.equal(syncMerge({ ...L, editAt: 50 }, C).orders.find(o => o.id === 'a').v, 'laptop', 'laptop edited last');
  console.log('sync tests passed');
}
{ // Washer link: request -> washer fills counts -> reply fills the Back column; cook's own items stay out of the return check
  const { washRequest, washReply, applyWash } = require('./app.js');
  const o = { id: 'w1', event: 'Wash test', guests: 100, items: [{ dishId: SAMPLE[0].id, qty: 100 }], eqCook: { 'serving ladle': true } };
  const eqs = compute(o, SAMPLE).equip, rows = reconcile(eqs, {}).rows;
  assert.ok(eqs.find(e => e.key === 'serving ladle').cook && !rows.some(r => r.key === 'serving ladle'), 'cook brings it: not in the return check');
  const req = parseLink('#wash=' + b64e(washRequest(o, rows, 'Biz', '9876543210')));
  assert.equal(req.t, 'w'); assert.equal(req.items.length, rows.length);
  const pi = req.items.findIndex(x => x[0] === 'plates'), counts = req.items.map((x, i) => i === pi ? String(x[2] - 3) : i === (pi ? 0 : 1) ? '' : String(x[2])); // 3 plates missing, one item not counted
  const rep = parseLink('Count ... #back=' + b64e(washReply(req, 'Akka', counts)));
  assert.equal(rep.t, 'wr'); assert.equal(rep.items.length, rows.length - 1, 'blank counts are skipped');
  applyWash(o, rep, '22:10');
  const rc = reconcile(compute(o, SAMPLE).equip, o.recon);
  assert.equal(rc.missing, 3); assert.deepEqual(o.washBy, { by: 'Akka', at: '22:10' });
}
console.log('wash tests passed');
{ // After the event: left-overs lower the recipes on the menu; too-high amounts per guest are flagged
  const { tooHigh, leftFix, applyLeftFix } = require('./app.js');
  assert.ok(tooHigh({ q: 2113, b: 'pcs' }, 600) && !tooHigh({ q: 300, b: 'pcs' }, 500) && !tooHigh({ q: 900, b: 'g' }, 0));
  const d = structuredClone(SAMPLE), o = { guests: 100, items: [{ dishId: d[0].id, qty: 100 }] };
  const ing0 = d[0].ings[0], l = compute(o, d).total.find(x => x.name === ing0.name);
  const fx = leftFix([l], { [l.name.toLowerCase() + '|' + l.b]: l.q / 4 });
  assert.equal(fx.length, 1); assert.ok(Math.abs(fx[0].f - 0.75) < 1e-9);
  const before = ing0.qty; assert.ok(applyLeftFix(d, o.items, ing0.name, fx[0].f) >= 1);
  assert.equal(d[0].ings[0].qty, +(before * 0.75).toFixed(3));
  assert.deepEqual(leftFix([l], {}), [], 'nothing written, nothing to fix');
}
console.log('left-over tests passed');
{ // Share recipe link round trip; a broken dish in a link is refused
  const d = SAMPLE[0], l = parseLink('Recipe ... #dish=' + b64e({ t: 'd', id: d.id, by: 'X', dish: d }));
  assert.equal(l.t, 'd'); assert.equal(l.dish.ings.length, d.ings.length);
  assert.equal(parseLink('#dish=' + b64e({ t: 'd', id: 'a', dish: { id: 'a', name: 'Bad', baseQty: 0, ings: [] } })), null);
}
console.log('share tests passed');

{ // Paste your menu
  const { menuNames, matchMenu } = require('./app.js');
  const all = [...SAMPLE, ...LIB.dishes];
  assert.deepEqual(menuNames('1. Chicken Biryani - Rs 250\n• Murgh Lazeez\n\nBUTTER CHICKEN / Dal Tadka, Paneer Tikka 180\nchicken biryani\n12'),
    ['Chicken Biryani', 'Murgh Lazeez', 'BUTTER CHICKEN', 'Dal Tadka', 'Paneer Tikka']);
  const r = matchMenu(['Chicken Biryani', 'Murg Kebabs', 'Biryani Chicken', 'Paneer Butter Masala', 'Mutton Lazeez', 'Xyz Qqq', 'Panner Butter Masala'], all);
  assert.equal(r[0].dish.name, 'Chicken Biryani');
  assert.equal(r[1].dish.name, 'Chicken Kabab', 'spelling and plurals do not matter');
  assert.equal(r[2].dish.name, 'Chicken Biryani', 'word order does not matter');
  assert.equal(r[3].dish.name, 'Paneer Butter Masala');
  assert.ok(!r[4].dish && /^Mutton/.test(r[4].near.name), 'not ready: closest mutton dish');
  assert.ok(!r[5].dish && !r[5].near);
  assert.equal(r[6].dish.name, 'Paneer Butter Masala');
}
{ // Veg / non-veg guests, 3+ starters, packages
  const { autoQty, reflow } = require('./app.js');
  const all = [...SAMPLE, ...LIB.dishes];
  const o = { guests: 600, veg: 0, items: ['biryani', 'm_veg_pulao', 'gulabjamun'].map(dishId => ({ dishId, qty: 600 })) };
  const prev = { ...o, items: [...o.items] }; o.veg = 50; reflow(o, prev, all);
  assert.deepEqual(o.items.map(i => i.qty), [550, 50, 600], 'non-veg 550, veg 50, dessert all');
  o.items[2].qty = 580; const p2 = { ...o, items: [...o.items] }; o.guests = 700; reflow(o, p2, all);
  assert.deepEqual(o.items.map(i => i.qty), [650, 50, 580], 'hand-changed quantity is kept');
  const p3 = { ...o, items: [...o.items] }; ['chicken65', 'm_chicken_satay', 'm_chicken_pakoda'].forEach(dishId => o.items.push({ dishId, qty: 700 })); reflow(o, p3, all);
  assert.deepEqual(o.items.slice(3).map(i => i.qty), [325, 325, 325], '3 starters: half each');
  const p4 = { ...o, items: [...o.items] }; o.items.pop(); reflow(o, p4, all);
  assert.deepEqual(o.items.slice(3).map(i => i.qty), [650, 650], 'back to 2 starters: full');
  const pk = packageItems(LIB.packages.find(p => p.id === 'std2'), 600, all, 50);
  assert.equal(pk.find(i => i.dishId === 'm_veg_pulao').qty, 50, 'package veg main uses the veg count');
  assert.equal(pk.find(i => i.dishId === 'biryani').qty, 550);
  assert.equal(autoQty({ dishId: 'biryani' }, { guests: 100, veg: 500, items: [] }, all), 1, 'veg more than guests: no negative plates');
}
console.log('menu tests passed');
