// Rebuilds data/ from lib/ring-size.js
import { writeFileSync } from 'node:fs';
import { convertSize } from '../lib/ring-size.js';
const save = (name, rows) => {
  const keys = Object.keys(rows[0]);
  const dir = new URL('../data/', import.meta.url);
  writeFileSync(new URL(`${name}.csv`, dir), [keys, ...rows.map((r) => keys.map((k) => r[k]))].map((r) => r.join(',')).join('\n') + '\n');
  writeFileSync(new URL(`${name}.json`, dir), JSON.stringify(rows, null, 1) + '\n');
  console.log(name, rows.length);
};
const inch = (mm) => Number((mm / 25.4).toFixed(3));
const sizes = [];
for (let us = 3; us <= 16; us += 0.5) {
  const r = convertSize(us);
  sizes.push({ us, uk: r.uk, eu: r.eu, japan: r.jp, diameter_mm: r.diameterMm, circumference_mm: r.circumferenceMm, diameter_in: inch(r.diameterMm), circumference_in: inch(r.circumferenceMm) });
}
save('ring-sizes', sizes);
const mm = [];
for (let t = 141; t <= 246; t++) {
  const r = convertSize(t / 10, 'diameter');
  mm.push({ diameter_mm: t / 10, circumference_mm: r.circumferenceMm, us_exact: r.usExact, us_nearest_half: r.us, uk_nearest: r.uk, eu: r.eu, japan: r.jp });
}
save('diameter-to-ring-size', mm);
