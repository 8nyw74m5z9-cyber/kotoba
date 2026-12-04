// Slabá místa: kde uživatel chybuje – slova (mist.*), věty (sentSrs lapses), časy, částice, skupiny sloves.
// Gramatické chyby se ukládají sem (weak.<lang> = { druh: { klíč: [správně, špatně] } }).
import { store } from './store.js';

// deník chyb s datem – podklad pro týdenní (nedělní) opakování: w = slovo, s = věta, g = gramatika
const DAY = 864e5;
export function logMiss(lang, kind, id) {
  if (!id || !lang || lang === 'pk') return;
  const k = 'wkmist.' + lang, now = Date.now();
  store.set(k, [...store.get(k, []), { k: kind, id, d: now }].filter(x => now - x.d < 14 * DAY).slice(-500));
}
// chyby za posledních 7 dní: [{k, id, n}] od nejčastější
export function weekMisses(lang) {
  const since = Date.now() - 7 * DAY, m = new Map();
  for (const x of store.get('wkmist.' + lang, [])) if (x.d >= since) { const key = x.k + '\u0001' + x.id; m.set(key, (m.get(key) || 0) + 1); }
  return [...m].map(([key, n]) => { const [k, id] = key.split('\u0001'); return { k, id, n }; }).sort((a, b) => b.n - a.n);
}
// je čas na nedělní opakování? (neděle, nebo pondělí když se v neděli nestihlo; aspoň 3 chyby; letos tento týden ještě ne)
export function weeklyDue(lang) {
  const now = new Date(), dow = now.getDay(); if (dow !== 0 && dow !== 1) return 0;
  const last = store.get('wkReview.' + lang, null); if (last && Date.now() - last.d < 2 * DAY) return 0;
  const n = weekMisses(lang).filter(x => x.k !== 'g').length;
  return n >= 3 ? n : 0;
}

export function noteWeak(lang, kind, key, ok) {
  if (!key) return;
  if (!ok) logMiss(lang, 'g', kind + ':' + key);
  const k = 'weak.' + lang, d = store.get(k, {}), g = d[kind] || (d[kind] = {}), r = g[key] || (g[key] = [0, 0]);
  r[ok ? 0 : 1]++;
  // starší chyby postupně slábnou – ať se přehled hýbe, když se zlepšíš
  if (r[0] + r[1] > 30) { r[0] = Math.round(r[0] * 0.7); r[1] = Math.round(r[1] * 0.7); }
  store.set(k, d);
}

// seznam [klíč, chybovost 0–1, počet chyb] seřazený od nejhoršího (jen kde už je aspoň 1 chyba)
export function weakList(lang, kind) {
  const g = store.get('weak.' + lang, {})[kind] || {};
  return Object.entries(g).filter(([, r]) => r[1] > 0).map(([k, r]) => [k, r[1] / (r[0] + r[1]), r[1]]).sort((a, b) => b[1] - a[1] || b[2] - a[2]);
}

// nejproblematičtější slova (id) podle sešitu chyb
export function weakWords(lang, n = 10) {
  return Object.entries(store.get('mist.' + lang, {})).sort((a, b) => b[1] - a[1]).slice(0, n);
}

// věty, ve kterých se chybovalo (z opakování vět)
export function weakSentences(lang, n = 8) {
  return Object.entries(store.get('sentSrs.' + lang, {})).filter(([, v]) => v?.lapses > 0).sort((a, b) => b[1].lapses - a[1].lapses).slice(0, n);
}
