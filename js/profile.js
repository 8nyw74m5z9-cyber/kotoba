// Úroveň, body, motivy a sdílení výsledků.
import { LANGS, KANA } from './data.js';
import { store, profiles } from './store.js';
import { today } from './srs.js';

export const AVATARS = ['pom', '🦊', '🐼', '🐱', '🐰', '🐻', '🐨', '🦉', '🐧', '🐢', '🦄', '🌸', '🌻', '🍀', '⭐', '🌙', '🍓'];

// avatar „pom“ = vlastní obrázek pomeraniana; v textu (sdílení) jako 🐶
export const avHtml = a => a === 'pom' ? '<img class="avimg" src="icons/pom.svg" alt="pomeranian">' : String(a || '🙂').slice(0, 8).replace(/[&<>"']/g, '');
export const avText = a => a === 'pom' ? '🐶' : (a || '🙂');

// ---------- oslovení: 5. pád českého jména ----------
// Odhad podle koncovky; uživatel ho může v profilu opravit.
const SOFT = { d: 'ď', t: 'ť', n: 'ň' };
export function vocative(name, g = '') {
  const parts = String(name || '').trim().split(/\s+/);
  const w = parts[0];
  if (!w) return '';
  const lo = w.toLowerCase();
  const keep = rest => [rest, ...parts.slice(1)].join(' ');
  let v = w;
  if (/[^aeiouyáéíóúůýě]$/i.test(lo) && g === 'f') v = w;                   // Ester, Dagmar
  else if (/a$/.test(lo)) v = w.slice(0, -1) + 'o';                          // Jana → Jano, Šárka → Šárko
  else if (/[eiouyíéóúůý]$/.test(lo)) v = w;                                 // Marie, Jiří, Ivo
  else if (/ěk$/.test(lo)) { const c = w.at(-3); v = w.slice(0, -3) + (SOFT[c] || c) + 'ku'; } // Zdeněk → Zdeňku
  else if (/ek$/.test(lo)) v = w.slice(0, -2) + 'ku';                        // Marek → Marku, Vašek → Vašku
  else if (/^(pavel|karel|havel)$/.test(lo)) v = w.slice(0, -2) + 'le';     // Pavel → Pavle
  else if (/el$/.test(lo)) v = w + 'i';                                      // Daniel → Danieli
  else if (/(k|h|g|ch)$/.test(lo)) v = w + 'u';                              // Patrik → Patriku
  else if (/[bdgkpt]r$/.test(lo)) v = w.slice(0, -1) + 'ře';                 // Petr → Petře
  else if (/[šžčřcjsxz]$/.test(lo)) v = w + 'i';                             // Tomáš → Tomáši, Matěj → Matěji
  else v = w + 'e';                                                          // Robert → Roberte, Jan → Jane
  return keep(v);
}

// rodově správný tvar podle profilu: gx('Zvládl', 'Zvládla', 'Zvládl/a')
export function gx(m, f, n) {
  const g = profiles.current()?.g;
  return g === 'f' ? f : g === 'm' ? m : (n ?? m + '/' + f);
}
export const callName = p => (p && (p.voc || vocative(p.name, p.g))) || '';

export const THEMES = [
  { id: 'tyrkys', name: 'Tyrkysová', c: '#0fa3a3' },
  { id: 'modra', name: 'Modrá', c: '#3b7ddd' },
  { id: 'levandule', name: 'Levandulová', c: '#8b6cf0' },
  { id: 'ruzova', name: 'Růžová', c: '#e0559a' },
  { id: 'koral', name: 'Korálová', c: '#f0705a' },
  { id: 'zelena', name: 'Zelená', c: '#2a9d62' },
  { id: 'jantar', name: 'Jantarová', c: '#d98a0b' },
  { id: 'grafit', name: 'Grafitová', c: '#4b5563' },
];

export function applyTheme(settings) {
  const t = THEMES.find(x => x.id === settings.theme) || THEMES[0];
  const r = document.documentElement.style;
  r.setProperty('--accent', t.c);
  r.setProperty('--accent-ink', `color-mix(in srgb, ${t.c} 78%, #000)`);
  r.setProperty('--accent-soft', `color-mix(in srgb, ${t.c} 12%, #fff)`);
  document.body.classList.toggle('dark', !!settings.dark);
  document.body.classList.toggle('gentle', settings.gentle !== false);
  // barevné pozadí: podle denní doby / barvy motivu / jednoduché
  const h = new Date().getHours();
  const tod = h < 5 || h >= 21 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : 'evening';
  const b = document.body;
  b.classList.remove('bg-live', 'bg-theme', 'bg-plain', 'tod-morning', 'tod-day', 'tod-evening', 'tod-night');
  b.classList.remove('look-retro');
  if (settings.look === 'retro') b.classList.add('look-retro', 'tod-' + tod);
  else b.classList.add('bg-' + (settings.bg || 'live'), 'tod-' + tod);
  document.querySelector('meta[name=theme-color]')?.setAttribute('content', settings.dark ? '#111418' : '#ffffff');
}

// ---------- body (XP) ----------
let xpHook = null;
export const onXp = f => { xpHook = f; };
export function addXp(lang, n) {
  const xp = store.get('xp', { en: 0, ja: 0 });
  xp[lang] = (xp[lang] || 0) + n;
  store.set('xp', xp);
  logHist(lang, 'xp', n);
  xpHook?.(n);
}
// denní historie pro týdenní přehled: hist = { den: { en: { xp, nw, ok, bad }, ja: {…} } }, drží 70 dní
export function logHist(lang, k, n = 1) {
  const h = store.get('hist', {}), d = today(), r = ((h[d] ||= {})[lang] ||= {});
  r[k] = (r[k] || 0) + n;
  const cut = d - 70 * 864e5;
  for (const x of Object.keys(h)) if (+x < cut) delete h[x];
  store.set('hist', h);
}
const PLANTS = ['Semínko 🌱', 'Klíček 🌿', 'Lísteček 🍃', 'Poupě 🌷', 'Kvítek 🌸', 'Kytička 💐', 'Keřík 🌳', 'Strom 🌲', 'Sakura 🌸✨', 'Mistr 🏯'];
export function xpLevel(xp) {
  const lvl = Math.floor(Math.sqrt((xp || 0) / 30)) + 1;
  const from = 30 * (lvl - 1) ** 2, to = 30 * lvl ** 2;
  return { lvl, name: PLANTS[Math.min(lvl - 1, PLANTS.length - 1)], pct: Math.round(((xp || 0) - from) / (to - from) * 100), toNext: to - (xp || 0) };
}

// ---------- odhad úrovně jazyka (SERR) ----------
// Orientačně: A1 ≈ 500 aktivně známých slov, A2 ≈ 1000. Kana se u japonštiny započítává jako základ.
const CEFR = [
  { code: 'A0', name: 'První krůčky', min: 0 },
  { code: 'A0', name: 'Základy', min: 25 },
  { code: 'A0+', name: 'Pokročilý začátečník', min: 90 },
  { code: 'A1−', name: 'Skoro A1', min: 300 },
  { code: 'A1', name: 'Začínající uživatel', min: 500 },
  { code: 'A2', name: 'Mírně pokročilý', min: 1000 },
];

export function langStats(lang, id) {
  const get = (k, d) => id ? store.getFor(id, k, d) : store.get(k, d);
  const words = LANGS[lang].words, srs = get('srs.' + lang, {});
  const learned = words.filter(w => srs[w.id]?.reps > 0);
  const mastered = words.filter(w => srs[w.id]?.ivl >= 7);
  let kanaKnown = 0;
  if (lang === 'ja') {
    const ks = get('kana', {});
    kanaKnown = Object.values(ks).filter(t => t.ok >= 3 && t.ok > t.bad * 2).length;
  }
  const score = mastered.length + learned.length * 0.5 + kanaKnown * 0.5;
  let i = CEFR.length - 1;
  while (i > 0 && score < CEFR[i].min) i--;
  const next = CEFR[i + 1];
  const pct = next ? Math.round((score - CEFR[i].min) / (next.min - CEFR[i].min) * 100) : 100;
  const xp = get('xp', {})[lang] || 0;
  return {
    learned: learned.length, mastered: mastered.length, total: words.length, kanaKnown,
    kanaTotal: lang === 'ja' ? KANA.hira.length + KANA.kata.length : 0,
    learnedIds: learned.map(w => w.id),
    cefr: CEFR[i], next, pct, a1pct: Math.min(100, Math.round(score / 500 * 100)),
    xp, level: xpLevel(xp),
  };
}

export function activeDays(id) {
  return (id ? store.getFor(id, 'days', []) : store.get('days', [])).length;
}

// ---------- společný týdenní cíl ----------
export function weekStart() {
  const d = new Date(); d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - ((d.getDay() + 6) % 7)); // pondělí
  return d.getTime();
}
export function weekLessons(id) {
  const log = id ? store.getFor(id, 'lessonLog', {}) : store.get('lessonLog', {}), ws = weekStart();
  return Object.entries(log).reduce((n, [d, c]) => +d >= ws ? n + (+c || 0) : n, 0);
}

// ---------- sdílení ----------
function bits(ids, lang) {
  const set = new Set(ids), words = LANGS[lang].words;
  const bytes = new Uint8Array(Math.ceil(words.length / 8));
  words.forEach((w, i) => { if (set.has(w.id)) bytes[i >> 3] |= 1 << (i & 7); });
  return btoa(String.fromCharCode(...bytes));
}
export function unbits(b64, lang) {
  try {
    const bytes = atob(b64), words = LANGS[lang].words;
    return words.filter((w, i) => (bytes.charCodeAt(i >> 3) >> (i & 7)) & 1);
  } catch { return []; }
}

export function snapshot(id) {
  const p = profiles.list().find(x => x.id === id);
  const L = {};
  for (const lang of ['en', 'ja']) {
    const s = langStats(lang, id);
    L[lang] = { x: s.xp, l: s.learned, m: s.mastered, k: s.kanaKnown, b: bits(s.learnedIds, lang) };
  }
  const du = store.getFor(id, 'duel', null), dr = store.getFor(id, 'duelLast', null);
  return { v: 1, id: p.id, n: p.name, a: p.avatar, t: Date.now(), d: activeDays(id), wk: { s: weekStart(), n: weekLessons(id) }, L, ...(du ? { du } : {}), ...(dr ? { dr } : {}) };
}

const toB64url = s => btoa(unescape(encodeURIComponent(s))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const fromB64url = s => decodeURIComponent(escape(atob(s.replace(/-/g, '+').replace(/_/g, '/'))));

export function shareLink(id) {
  const base = location.origin + location.pathname;
  return base + '#s=' + toB64url(JSON.stringify(snapshot(id)));
}

export function importShared(text) {
  const m = String(text).match(/s=([A-Za-z0-9_-]+)/) || String(text).trim().match(/^([A-Za-z0-9_-]{20,})$/);
  if (!m) return null;
  try {
    const snap = cleanSnap(JSON.parse(fromB64url(m[1])));
    if (!snap) return null;
    if (profiles.list().some(p => p.id === snap.id)) return { own: true, snap };
    mergeSnap(snap);
    return { snap };
  } catch { return null; }
}

// Uložit snímek kamaráda, pokud je novější. Vrací true, když se něco změnilo.
const num = (v, max = 1e7) => Math.max(0, Math.min(max, Math.floor(+v) || 0));
const str = (v, n) => String(v ?? '').slice(0, n);
// Data od jiného telefonu nebo z odkazu jsou cizí – vezmou se jen známá pole ve správném tvaru
export function cleanSnap(snap) {
  if (!snap || typeof snap !== 'object' || snap.v !== 1 || !snap.L) return null;
  const id = str(snap.id, 20).replace(/[^a-z0-9]/gi, '');
  if (!id) return null;
  const L = {};
  for (const lang of ['en', 'ja']) {
    const x = (snap.L && snap.L[lang]) || {};
    L[lang] = { x: num(x.x), l: num(x.l), m: num(x.m), k: num(x.k), b: str(x.b, 4000).replace(/[^A-Za-z0-9+/=]/g, '') };
  }
  const wk = snap.wk && typeof snap.wk === 'object' ? { s: num(snap.wk.s, 1e14), n: num(snap.wk.n, 1000) } : { s: 0, n: 0 };
  const du = snap.du && typeof snap.du === 'object' ? { k: num(snap.du.k, 1e10), g: snap.du.g === 'ja' ? 'ja' : 'en', s: num(snap.du.s, 10), t: num(snap.du.t, Date.now() + 864e5) } : null;
  const dr = snap.dr && typeof snap.dr === 'object' ? { k: num(snap.dr.k, 1e10), s: num(snap.dr.s, 10) } : null;
  return { v: 1, id, n: str(snap.n, 40) || '?', a: str(snap.a, 8), t: num(snap.t, Date.now() + 864e5), d: num(snap.d, 1e5), wk, L, ...(du ? { du } : {}), ...(dr ? { dr } : {}) };
}

export function mergeSnap(raw) {
  const snap = cleanSnap(raw);
  if (!snap) return false;
  if (profiles.list().some(p => p.id === snap.id)) return false;
  const friends = store.get('friends', {});
  const old = friends[snap.id];
  if (old && old.t >= snap.t) return false;
  const body = x => JSON.stringify({ ...x, t: 0 });
  friends[snap.id] = snap;
  store.set('friends', friends);
  return !old || body(old) !== body(snap);
}

// Statistika kamaráda ze sdíleného snímku
export function friendStats(snap, lang) {
  const x = snap.L[lang] || {};
  const score = (x.m || 0) + (x.l || 0) * 0.5 + (x.k || 0) * 0.5;
  let i = CEFR.length - 1;
  while (i > 0 && score < CEFR[i].min) i--;
  return { learned: x.l || 0, mastered: x.m || 0, kanaKnown: x.k || 0, xp: x.x || 0, level: xpLevel(x.x || 0), cefr: CEFR[i], a1pct: Math.min(100, Math.round(score / 500 * 100)), words: unbits(x.b || '', lang) };
}
