// Psaní na klávesnici: porovnání odpovědi se správným tvarem.
// Angličtina: nezáleží na velkých písmenech, interpunkci ani na zkratkách (I'm = I am). Malý překlep se uzná s upozorněním.
// Japonština: hiragana, katakana, kandži i romaji; mezery a interpunkce se ignorují.

const CONTR = [[/\bi'm\b/g, 'i am'], [/\bcan't\b/g, 'can not'], [/\bcannot\b/g, 'can not'], [/\bwon't\b/g, 'will not'], [/\bshan't\b/g, 'shall not'],
  [/n't\b/g, ' not'], [/'re\b/g, ' are'], [/'ve\b/g, ' have'], [/'ll\b/g, ' will'], [/'d\b/g, ' would'], [/\b(it|he|she|that|what|where|who|how|there|here)'s\b/g, '$1 is'], [/\blet's\b/g, 'let us']];
export function normEn(s) {
  let t = String(s).toLowerCase().replace(/[’‘`´]/g, "'").replace(/[.,!?;:"“”„()]/g, ' ').replace(/\s+/g, ' ').trim();
  for (const [re, r] of CONTR) t = t.replace(re, r);
  return t.replace(/^to /, '').replace(/\s+/g, ' ').trim();
}
const kata2hira = s => s.replace(/[ァ-ヶ]/g, c => String.fromCharCode(c.charCodeAt(0) - 0x60));
export function normJa(s) { return kata2hira(String(s).normalize('NFKC')).replace(/[\s、。,.!?！？「」『』・ー〜~]/g, ''); }
export function normRo(s) {
  return String(s).normalize('NFD').replace(/[̀-ͯ]/g, m => m === '̄' ? ':' : '').toLowerCase()
    .replace(/([aeiou]):/g, '$1').replace(/[^a-z]/g, '').replace(/ou/g, 'o').replace(/oo/g, 'o').replace(/uu/g, 'u').replace(/aa/g, 'a').replace(/ii/g, 'i').replace(/ee/g, 'e')
    .replace(/n(?=[^aeiouy]|$)/g, 'n').replace(/wo/g, 'o').replace(/tsu/g, 'tu').replace(/shi/g, 'si').replace(/chi/g, 'ti').replace(/ji/g, 'zi').replace(/fu/g, 'hu').replace(/sh/g, 'sy').replace(/ch/g, 'ty').replace(/j/g, 'zy');
}
function lev(a, b) {
  if (Math.abs(a.length - b.length) > 3) return 9;
  const d = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let prev = d[0]; d[0] = i;
    for (let j = 1; j <= b.length; j++) { const t = d[j]; d[j] = Math.min(d[j] + 1, d[j - 1] + 1, prev + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = t; }
  }
  return d[b.length];
}
// tolerance překlepů podle délky
const tol = n => n <= 4 ? 0 : n <= 10 ? 1 : n <= 25 ? 2 : 3;

// alternativy anglického slovíčka: „was / were“, „Americky gas“ v poznámce
export function enAnswers(w) {
  const alts = String(w.t).split(/\s*\/\s*/);
  const m = (w.note || '').match(/Americky ([a-z' -]+)/i); if (m) alts.push(m[1].trim());
  return alts;
}

// vrací { ok: true|false, typo: bool }
export function checkTyped(input, answers, lang, extra = {}) {
  const raw = String(input || '').trim(); if (!raw) return { ok: false, empty: true };
  if (lang === 'en') {
    const u = normEn(raw);
    let best = 9, bestLen = 0;
    for (const a of answers) { const n = normEn(a); if (n === u) return { ok: true }; const d = lev(u, n); if (d < best) { best = d; bestLen = n.length; } }
    return best <= tol(bestLen) ? { ok: true, typo: true } : { ok: false };
  }
  const u = normJa(raw), ur = normRo(raw);
  for (const a of answers) if (normJa(a) === u) return { ok: true };
  if (/[a-z]/i.test(raw) && extra.ro && normRo(extra.ro) === ur) return { ok: true };
  if (/[a-z]/i.test(raw) && extra.ro && lev(ur, normRo(extra.ro)) <= tol(ur.length)) return { ok: true, typo: true };
  for (const a of answers) { const n = normJa(a); if (n.length >= 6 && lev(u, n) <= 1) return { ok: true, typo: true }; }
  return { ok: false };
}

export function typePlaceholder(lang, sent) {
  return lang === 'ja' ? `Napiš ${sent ? 'větu' : 'slovo'} hiraganou (nebo v romaji)…` : `Napiš ${sent ? 'větu' : 'slovo'} anglicky…`;
}
