// Slabá místa: kde uživatel chybuje – slova (mist.*), věty (sentSrs lapses), časy, částice, skupiny sloves.
// Gramatické chyby se ukládají sem (weak.<lang> = { druh: { klíč: [správně, špatně] } }).
import { store } from './store.js';

export function noteWeak(lang, kind, key, ok) {
  if (!key) return;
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
