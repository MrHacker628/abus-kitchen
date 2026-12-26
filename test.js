// Run: node test.js  (checks scaling, unit conversion, consolidation)
const assert = require('assert');
const { fmt, compute, totalsLine, prepWeight, SAMPLE } = require('./app.js');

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
console.log('all tests passed');
