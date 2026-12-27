// Run: node test.js  (checks scaling, unit conversion, consolidation)
const assert = require('assert');
const { fmt, compute, totalsLine, prepWeight, staffPlan, waPhone, dispatchList, costing, rupees, SAMPLE } = require('./app.js');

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
assert.equal(total[0].cat, 'Produce');
assert.equal(totalsLine(parts), '100 plates + 10 kg');
assert.equal(prepWeight([{ q: 1500, b: 'g' }, { q: 500, b: 'g' }, { q: 750, b: 'ml' }, { q: 3, b: 'pcs' }]), '2 kg + 750 ml');
assert.equal(prepWeight([]), '—');

// Staff & logistics (600 guests, 4 dishes) match the blueprint's ratios
const plan = staffPlan(600, 4);
assert.deepEqual(Object.fromEntries(plan.staff), { 'Head cook': 1, Waiters: 19, Frymen: 3, 'Kitchen helpers': 4, 'Washing (akkas)': 3 });
assert.deepEqual(Object.fromEntries(plan.logistics), { 'Tempo trips': 2, 'Chafing dishes': 6 });
assert.deepEqual(Object.fromEntries(plan.supplies), { 'Plate & cup sets': 690, 'Drinking water': '900 L' });
assert.equal(staffPlan(40, 1).staff[1][1], 6, 'minimum 6 waiters');
assert.equal(staffPlan(0, 3), null);

assert.equal(waPhone('98765 43210'), '919876543210');
assert.equal(waPhone('+91-98765-43210'), '919876543210');
assert.equal(waPhone('098765 43210'), '919876543210');
assert.equal(waPhone('123'), '');

// One message per vendor; Grocery + Spices share a number -> one kirana message
const ev = { date: '2026-11-18', venue: 'Verna', deliverTo: 'Prep kitchen, Margao', deliverBy: '06:30', guests: 600, reportAt: '15:30', dress: 'White shirt',
  items: [{ dishId: 'biryani', qty: 600 }] };
const msgs = dispatchList(ev, SAMPLE, { Produce: '9876543210', Grocery: '9000000001', Spices: '9000000001', Staff: '9111111111' }, "Abu's Kitchen");
const by = k => msgs.find(m => m.key === k);
assert.deepEqual(msgs.map(m => m.key), ['Produce', 'Meat & Seafood', 'Grocery + Spices & Masala', 'Dairy', 'Disposables', 'Staff lead']);
assert.equal(by('Produce').phone, '919876543210');
assert.match(by('Produce').text, /• Onions: 36 kg/);                 // 3 kg per 50 plates x 12
assert.match(by('Produce').text, /Deliver by:\* 06:30 sharp/);
assert.doesNotMatch(by('Produce').text, /Chicken/);
assert.equal(by('Meat & Seafood').phone, '', 'no number saved -> choose contact');
assert.match(by('Grocery + Spices & Masala').text, /\*SPICES & MASALA \(600 guests\):\*/);
assert.match(by('Disposables').text, /Plate & cup sets: 690/);
assert.match(by('Staff lead').text, /Waiters: 19/);
assert.match(by('Staff lead').text, /Reporting:\* 15:30/);
assert.deepEqual(dispatchList({ items: [] }, SAMPLE), [], 'nothing to send for an empty order');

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

console.log('all tests passed');
