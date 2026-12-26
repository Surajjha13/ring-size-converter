/**
 * Ring size conversion. No dependencies; works in browsers and Node 18+.
 *
 * US and Canada:  inside diameter in mm = 11.63 + 0.8128 x size
 * EU (ISO 8653):  inside circumference in mm, rounded
 * Japan:          inside circumference in mm minus 40, rounded
 * UK, Australia:  one letter per US half size, with US 3 = F
 */
export const usToDiameter = (us) => 11.63 + 0.8128 * us;
export const diameterToUs = (mm) => (mm - 11.63) / 0.8128;
const circumferenceToUs = (mm) => diameterToUs(mm / Math.PI);
const roundTo = (x, parts) => Math.round(x * parts) / parts;

/** UK letter for a US size, to the nearest half letter: 7 -> "N", 7.25 -> "N½", 13.5 -> "Z+1". */
export function usToUk(us) {
  const halves = Math.round((us - 3) * 4) + 10;
  if (halves < 0) return null;
  const i = Math.floor(halves / 2);
  return (i <= 25 ? String.fromCharCode(65 + i) : `Z+${i - 25}`) + (halves % 2 ? '½' : '');
}

/** US size for a UK letter such as "N", "N½", "N 1/2" or "Z+2". Null when it is not one. */
export function ukToUs(text) {
  const m = String(text).toUpperCase().replace(/\s+/g, '').match(/^([A-Z])(?:\+(\d))?(½|1\/2|\.5)?$/);
  if (!m || (m[2] && m[1] !== 'Z')) return null;
  const i = m[1].charCodeAt(0) - 65 + Number(m[2] || 0);
  return (i - 5) / 2 + 3 + (m[3] ? 0.25 : 0);
}

function number(text) {
  const s = text.trim().replace(',', '.');
  const m = s.match(/^(\d+)?\s*(½|¼|¾|1\/2|1\/4|3\/4)$/);
  if (m) return Number(m[1] || 0) + { '½': 0.5, '1/2': 0.5, '¼': 0.25, '1/4': 0.25, '¾': 0.75, '3/4': 0.75 }[m[2]];
  return /^\d+(\.\d+)?$/.test(s) ? Number(s) : null;
}

const NAMES = { US: 'us', USA: 'us', CA: 'us', UK: 'uk', AU: 'uk', EU: 'eu', ISO: 'eu', JP: 'jp', JAPAN: 'jp' };

/**
 * Read one size. A system written next to it ("UK N", "54 EU", "17.3 mm") wins over `from`;
 * a letter on its own is always UK. A bare "mm" value under 30 is a diameter, 35 or more a circumference.
 * from: 'us' | 'uk' | 'eu' | 'jp' | 'diameter' | 'circumference'
 */
export function convertSize(input, from = 'us') {
  let text = String(input).trim();
  let system = from;
  const named = text.match(/^(USA|US|CA|UK|AU|EU|ISO|JP|JAPAN)\b[\s:.-]*(.+)$/i) || text.match(/^(.+?)\s*(USA|US|CA|UK|AU|EU|ISO|JP|JAPAN)$/i);
  if (named) {
    const first = NAMES[named[1].toUpperCase()];
    system = first || NAMES[named[2].toUpperCase()];
    text = (first ? named[2] : named[1]).trim();
  } else if (/mm$/i.test(text)) {
    text = text.slice(0, -2).trim();
    const n = number(text);
    if (n === null || (n >= 30 && n < 35)) return null;
    system = n < 30 ? 'diameter' : 'circumference';
  } else if (/^[a-z]/i.test(text)) {
    system = 'uk';
  }

  let us;
  if (system === 'uk') us = ukToUs(text);
  else {
    const n = number(text);
    if (n === null) return null;
    us = { us: () => n, eu: () => circumferenceToUs(n), jp: () => circumferenceToUs(n + 40), diameter: () => diameterToUs(n), circumference: () => circumferenceToUs(n) }[system]();
  }
  if (us === null || us < 0 || us > 20) return null;

  const diameter = usToDiameter(us);
  const circumference = Math.PI * diameter;
  // US and UK inputs keep their quarter sizes; measurements and whole-number systems go to the nearest half size.
  const nearest = roundTo(us, system === 'us' || system === 'uk' ? 4 : 2);
  return {
    us: nearest,
    usExact: roundTo(us, 100),
    uk: usToUk(nearest),
    eu: Math.round(circumference),
    jp: Math.round(circumference - 40),
    diameterMm: roundTo(diameter, 100),
    circumferenceMm: roundTo(circumference, 100),
  };
}

/** Convert a pasted list. Each line is a size, or a label then a size, separated by a tab, comma or semicolon. */
export function convertList(text, from = 'us') {
  const metric = from === 'diameter' || from === 'circumference';
  return String(text).split(/\r?\n/).filter((l) => l.trim()).map((line) => {
    const decimalComma = /^\s*\d+,\d+\s*mm\s*$/i.test(line) || (metric && /^\s*\d+,\d+\s*$/.test(line));
    const sep = line.includes('\t') ? '\t' : line.includes(';') ? ';' : ',';
    const cells = decimalComma ? [line] : line.split(sep);
    const input = cells.pop().trim();
    return { label: cells.join(sep).trim(), input, result: convertSize(input, from) };
  });
}

const HEAD = ['label', 'input', 'us', 'us_exact', 'uk', 'eu', 'japan', 'diameter_mm', 'circumference_mm'];
// A leading =, +, - or @ would run as a formula when the file is opened in a spreadsheet.
const cell = (v) => { let s = String(v ?? ''); if (/^[=+\-@]/.test(s)) s = `'${s}`; return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
export const toCsv = (rows) => [HEAD, ...rows.map(({ label, input, result: r }) => [label, input, ...(r ? [r.us, r.usExact, r.uk, r.eu, r.jp, r.diameterMm, r.circumferenceMm] : Array(7).fill(''))])]
  .map((row) => row.map(cell).join(',')).join('\r\n') + '\r\n';
