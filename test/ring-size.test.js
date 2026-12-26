import test from 'node:test';
import assert from 'node:assert/strict';
import { convertSize, convertList, toCsv, usToUk, ukToUs } from '../lib/ring-size.js';
const pick = (r) => [r.us, r.uk, r.eu, r.jp];

test('US 7 is UK N, EU 54, Japan 14', () => assert.deepEqual(pick(convertSize('7')), [7, 'N', 54, 14]));
test('every system leads back to US 7', () => {
  for (const s of ['US 7', 'UK N', 'n', '54 EU', 'JP 14', '17.3mm', '17,3 mm', '54.4 mm']) assert.equal(convertSize(s).us, 7, s);
});
test('half and quarter sizes', () => {
  assert.equal(convertSize('6 1/2').us, 6.5);
  assert.equal(convertSize('6½').us, 6.5);
  assert.equal(convertSize('N 1/2').us, 7.25);
  assert.equal(convertSize('7.25').uk, 'N½');
});
test('UK letters round trip', () => {
  for (let us = 0.5; us <= 16; us += 0.25) assert.equal(ukToUs(usToUk(us)), us);
});
test('unreadable or impossible sizes give null', () => {
  for (const s of ['', 'size', '99', '32mm', '-3', 'A+1', 'US']) assert.equal(convertSize(s), null, s);
});
test('lists keep labels and mix systems', () => {
  const rows = convertList('Order 12,7\nAsha\tUK P\n\n54 EU\n1;6,5mm');
  assert.deepEqual(rows.map((r) => r.label), ['Order 12', 'Asha', '', '1']);
  assert.deepEqual(rows.slice(0, 3).map((r) => r.result.us), [7, 8, 7]);
  assert.equal(convertList('17,3', 'diameter')[0].result.us, 7);
});
test('CSV output is quoted and cannot run formulas', () => {
  const csv = toCsv(convertList('=HYPERLINK("x")\t7'));
  assert.ok(csv.includes(`"'=HYPERLINK(""x"")",7,7,7,N,54,14`));
});
