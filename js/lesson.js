// Denní lekce: opakování, nová slova, obrázky, skládání vět, překlad a poslech vět.
import { LANGS, SENTENCES, GRAMMAR } from './data.js';
import { listen, canListen, normalize } from './speech.js';
import { schedule, isDue, today } from './srs.js';
import { store } from './store.js';
import { addXp, logHist } from './profile.js';
import { prog, startIdx, catIdx } from './program.js';
import { ICON_SPEAK } from './chat.js';
import { verbBox } from './verbs.js';
import { TENSES, TENSES_JA } from './tenses.js';
import { noteWeak, weakList, logMiss, weekMisses } from './weak.js';
import { fillParts } from './kanjiparts.js';
import { checkTyped, enAnswers, typePlaceholder, normEn, normJa } from './typing.js';

const PRAISE = ['Skvělé!', 'Jde ti to!', 'Výborně!', 'Paráda!', 'Krásně!', 'Super!', 'Přesně tak!', 'Tak se to dělá!'];
const PRAISE_JA = ['すごい！ (sugoi – úžasné)', 'いいね！ (ii ne – dobře!)', 'じょうず！ (džózu – šikula!)'];
const COMFORT = ['Skoro! Nevadí, chybami se učíme.', 'To nic, příště to dáš.', 'Nevadí – teď už to víš.', 'Klídek, tohle je těžší.', 'Dobrý pokus! Podívej se, jak to je.'];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];

let L = null; // stav probíhající lekce

export function lessonDoneToday() {
  return store.get('lesson', {}).day === today();
}

// Tempo: kolik nových slov přinese jedna lekce a kolik za den
// délka lekce: minimální počet úloh
export const LESSON_LEN = { short: { min: 15, name: 'Krátká – 5 nových slov (~7 min)' }, normal: { min: 30, name: 'Delší – 10 nových slov (~15 min)' }, long: { min: 45, name: 'Dlouhá – 15 nových slov (~25 min)' } };
export const PACE = { slow: { lesson: 3, day: 10 }, normal: { lesson: 5, day: 20 }, fast: { lesson: 8, day: 40 } };
// „Chci dnes ještě víc slov“ – navýšení jen pro dnešek
export function bonusToday(lang) { const b = store.get('bonus.' + lang, {}); return b.day === today() ? b.n || 0 : 0; }
export function addBonus(lang, n) { store.set('bonus.' + lang, { day: today(), n: bonusToday(lang) + n }); }

export function startLesson(ctx) {
  const { lang, settings } = ctx;
  const words = LANGS[lang].words, data = store.get('srs.' + lang, {});
  const short = settings.lessonLen === 'short';
  const steps = [];

  // Můj program: úroveň (odkud kurz začíná) a co chci cvičit
  const P = prog(lang), T = new Set(P.train), sIdx = startIdx(lang), tW = T.has('words');
  // lekce jen na slabá místa (ze stránky Slabá místa): slova ze sešitu chyb a věty, ve kterých se chybovalo
  if (ctx.weak) {
    Object.entries(store.get('mist.' + lang, {})).sort((a, b) => b[1] - a[1]).map(([id]) => words.find(w => w.id === id)).filter(Boolean)
      .slice(0, short ? 6 : 10).forEach(w => steps.push({ type: T.has('write') ? 'spell' : 'review', w, weak: true }));
    Object.entries(store.get('sentSrs.' + lang, {})).filter(([, v]) => v?.lapses > 0).sort((a, b) => b[1].lapses - a[1].lapses)
      .map(([t]) => SENTENCES[lang].find(x => x.t === t)).filter(Boolean).slice(0, short ? 4 : 6)
      .forEach((s, i) => steps.push({ type: i % 2 && T.has('write') ? 'write' : 'build', s, rev: true }));
    // znaky, které nejdou (psaní prstem / poznání kandži)
    if (lang === 'ja') weakKanji(lang, words).slice(0, short ? 2 : 3).forEach(w => steps.push({ type: 'draw', w, weak: true }));
    L_known = knownTokens(lang, words.filter(w => data[w.id]));
    if (steps.length) steps.unshift({ type: 'coach' });
    L = { steps, i: 0, xp: 0, right: 0, answered: false, built: [], ctx, miss: [], missS: [], hints: 0 };
    prepare();
    return L;
  }
  // 🔁 týdenní opakování chyb: jen slova a věty, ve kterých se tento týden chybovalo – zkoušené znovu (psaní, obrázek, skládání)
  if (ctx.weekly) {
    const ms = weekMisses(lang), WRw = T.has('write');
    const ws = ms.filter(x => x.k === 'w').map(x => words.find(w => w.id === x.id)).filter(Boolean).slice(0, short ? 10 : 18);
    ws.forEach((w, i) => steps.push({ type: w.pic && tW && i % 3 === 1 ? 'pic' : WRw || !w.pic ? 'spell' : 'pic', w, wk: true }));
    const ss = ms.filter(x => x.k === 's').map(x => SENTENCES[lang].find(s => s.t === x.id)).filter(Boolean).slice(0, short ? 6 : 10);
    ss.forEach((s, i) => steps.push({ type: [WRw ? 'write' : 'build', 'build', 'choose'][i % 3], s, wk: true }));
    L_known = knownTokens(lang, words.filter(w => data[w.id]));
    if (steps.length) steps.unshift({ type: 'coach' });
    L = { steps, i: 0, xp: 0, right: 0, answered: false, built: [], ctx, miss: [], missS: [], hints: 0 };
    prepare();
    return L;
  }
  // balíček z „Moje situace“: jeho slova a věty (pokrok se ukládá zvlášť – packSrs)
  if (ctx.pack) {
    const pk = ctx.pack, ps = store.get('packSrs.' + lang, {}), WRp = T.has('write');
    const newW = pk.words.filter(w => !ps[w.id]), oldW = pk.words.filter(w => ps[w.id]);
    newW.forEach(w => steps.push({ type: 'intro', w }));
    shuffle(oldW).forEach(w => steps.push({ type: 'review', w }));
    if (WRp) shuffle([...pk.words]).slice(0, short ? 3 : 6).forEach(w => steps.push({ type: 'spell', w }));
    const cycP = ['build', 'choose', T.has('listen') ? 'hear' : 'choose', WRp ? 'write' : 'build', T.has('speak') ? 'shadow' : 'choose'];
    if (P.sentMode === 'write') cycP[0] = 'write';
    pk.sents.forEach((s, i) => steps.push({ type: cycP[i % cycP.length], s }));
    L_known = knownTokens(lang, [...words.filter(w => data[w.id]), ...pk.words]);
    steps.unshift({ type: 'coach' });
    L = { steps, i: 0, xp: 0, right: 0, answered: false, built: [], ctx, miss: [], missS: [], hints: 0 };
    prepare();
    return L;
  }
  // ⚡ 5 minut: rychlá opakovací dávka – 5 slovíček k opakování, 3 věty (poslech, výběr, skládání/psaní), žádná nová látka
  if (ctx.quick) {
    const learnedQ = words.filter(w => data[w.id]);
    const dueW = shuffle(learnedQ.filter(w => isDue(data[w.id])));
    [...dueW, ...shuffle(learnedQ.filter(w => !dueW.includes(w)))].slice(0, 5).forEach(w => steps.push({ type: 'review', w }));
    const knownQ = knownTokens(lang, learnedQ), ssQ = store.get('sentSrs.' + lang, {});
    const okQ = SENTENCES[lang].filter(s => coverage(s, knownQ, lang) === 1);
    const sq = [...shuffle(okQ.filter(s => ssQ[s.t] && isDue(ssQ[s.t]))), ...shuffle(okQ)].filter((s, i, a) => a.indexOf(s) === i).slice(0, 3);
    ['hear', 'choose', P.sentMode === 'write' ? 'write' : 'build'].slice(0, sq.length).forEach((type, k) => steps.push({ type, s: sq[k], rev: !!ssQ[sq[k].t] }));
    if (steps.length >= 3) {
      L_known = knownQ;
      steps.unshift({ type: 'coach' });
      L = { steps, i: 0, xp: 0, right: 0, answered: false, built: [], ctx, miss: [], missS: [], hints: 0 };
      prepare();
      return L;
    }
    steps.length = 0; // ještě není co opakovat → normální lekce
  }
  // tematická lekce (situace z Můj program nebo lekce z cesty kurzu) = jen slova z toho tématu – žádná máma a táta v hotelu
  const focus = store.get('focus.' + lang, []);
  const theme = ctx.cat ? [ctx.cat] : focus;
  const inTheme = w => !theme.length || theme.includes(w.cat);
  shuffle(words.filter(w => isDue(data[w.id]) && inTheme(w))).slice(0, tW ? (short ? 5 : 10) : 3).forEach(w => steps.push({ type: 'review', w }));

  // slabá místa: slova ze sešitu chyb (nejvíc chyb) – lekce na ně sama cílí
  const mist = store.get('mist.' + lang, {});
  Object.entries(mist).sort((a, b) => b[1] - a[1]).map(([id]) => words.find(w => w.id === id))
    .filter(w => w && data[w.id] && inTheme(w) && !steps.some(s => s.w === w)).slice(0, short ? 2 : 3)
    .forEach(w => steps.push({ type: T.has('write') ? 'spell' : 'review', w, weak: true }));
  // moje uložené věty z překladače – nejvýš 2 k opakování
  const psrs = store.get('phrSrs.' + lang, {});
  shuffle(store.get('phrases.' + lang, []).filter(p => p && p.t && (!psrs[p.t] || isDue(psrs[p.t])))).slice(0, 2).forEach(p => steps.push({ type: 'phr', p }));

  // denní cíl je výzva, ne strop (Robert: klidně všechny lekce za den) – každá lekce přinese nová slova
  // nová slova v lekci: krátká 5, delší 10, dlouhá 15 (rychlé tempo může dát i víc)
  const perLesson = Math.max(PACE[settings.pace]?.lesson ?? 3, { short: 5, normal: 10, long: 15 }[settings.lessonLen] ?? 10);
  // vybrané situace / témata (Můj program, Slovíčka → Co se chci učit); když jsou hotová, opakuje se téma
  // lekce spuštěná z cesty kurzu = slova právě té lekce; hotová lekce se zopakuje
  if (ctx.cat && !words.some(w => w.cat === ctx.cat && !data[w.id])) shuffle(words.filter(w => w.cat === ctx.cat && !steps.some(s => s.w === w))).slice(0, short ? 6 : 10).forEach(w => steps.push({ type: 'review', w }));
  let freshPool = ctx.cat ? words.filter(w => !data[w.id] && w.cat === ctx.cat) : words.filter(w => !data[w.id] && focus.includes(w.cat));
  if (!freshPool.length && !ctx.cat && focus.length && !steps.some(s => s.type === 'review')) shuffle(words.filter(w => focus.includes(w.cat) && data[w.id])).slice(0, short ? 6 : 10).forEach(w => steps.push({ type: 'review', w }));
  if (!freshPool.length && !theme.length) freshPool = words.filter(w => !data[w.id] && catIdx(lang, w.cat) >= sIdx);
  if (!freshPool.length && !theme.length) freshPool = words.filter(w => !data[w.id]);
  const learned = words.filter(w => data[w.id]?.reps > 0);
  // slova nižších úrovní beru jako známá – pokročilý nemusí znovu přes pozdravy, aby mohl skládat věty
  const assumed = sIdx ? words.filter(w => catIdx(lang, w.cat) < sIdx) : [];
  let fresh = freshPool.slice(0, perLesson);
  if (!tW && !ctx.cat) { // jen věty: nová slova jen tehdy, když bez nich není z čeho skládat
    const k0 = knownTokens(lang, [...learned, ...assumed]);
    fresh = SENTENCES[lang].filter(s => coverage(s, k0, lang) === 1).length >= 6 ? [] : fresh.slice(0, 2);
  }
  // rozjeté lekce kurzu = okruhy, ze kterých už něco umím (nebo se právě začínají)
  const started = new Set(words.filter(w => data[w.id]).map(w => w.cat));
  const shownGram = new Set();
  fresh.forEach(w => {
    if (!started.has(w.cat) && !shownGram.has(w.cat) && GRAMMAR[lang]?.[w.cat]) { shownGram.add(w.cat); steps.push({ type: 'gram', cat: w.cat }); }
    steps.push({ type: 'intro', w });
  });
  fresh.forEach(w => started.add(w.cat));
  if (tW) shuffle([...fresh, ...shuffle(learned.filter(inTheme))].filter(w => w.pic).slice(0, short ? 3 : 5)).forEach(w => steps.push({ type: 'pic', w }));
  // psaní slovíček – nejdřív dnešní nová, jinak už naučená z tématu
  const WR = T.has('write');
  if (WR) shuffle(fresh.length ? [...fresh] : learned.filter(inTheme)).filter(w => !steps.some(s => s.type === 'spell' && s.w === w)).slice(0, short ? 2 : 3).forEach(w => steps.push({ type: 'spell', w }));
  // japonské písmo: poznat správné kandži ke slovu (kana + význam → znak)
  if (lang === 'ja' && tW) shuffle([...fresh, ...learned.filter(inTheme)].filter(w => KJ.test(w.t))).slice(0, short ? 1 : 2).forEach(w => steps.push({ type: 'kanji', w }));
  // japonské psaní rukou: celé slovo znak po znaku prstem (2–5 znaků, nejdřív dnešní nová)
  if (lang === 'ja' && WR) [...weakKanji(lang, words).slice(0, 1), ...shuffle([...fresh]), ...shuffle(learned.filter(inTheme))].filter(w => /^[぀-ヿ一-龯]{2,5}$/.test(w.t))
    .filter((w, i, a) => a.indexOf(w) === i).slice(0, short ? 1 : 2).forEach(w => steps.push({ type: 'draw', w }));

  // věty jen takové, jejichž slova už znám (naučená + dnešní nová + nižší úrovně); jinak by skládání bylo hádání
  const known = knownTokens(lang, [...learned, ...fresh, ...assumed]);
  const okS = SENTENCES[lang].filter(s => coverage(s, known, lang) === 1);
  const freshCats = new Set([...fresh.map(w => w.cat), ...(ctx.cat ? [ctx.cat] : []), ...focus]);
  // věty k opakování (opakování s rozestupy jako u slovíček) – přijdou hned po nových větách
  const ss = store.get('sentSrs.' + lang, {});
  const dueS = shuffle(okS.filter(s => isDue(ss[s.t]) && (!theme.length || theme.includes(s.unit)))).slice(0, short ? 2 : 3);
  const tier = s => s.unit && freshCats.has(s.unit) ? 0 : catIdx(lang, s.unit) >= sIdx - 8 ? 1 : 2; // nejdřív aktuální témata, pak věty mé úrovně
  let rest = shuffle(okS.filter(s => !dueS.includes(s))).sort((x, y) => tier(x) - tier(y));
  if (theme.length) rest = rest.filter(s => theme.includes(s.unit)); // jen věty k tématu – raději méně vět než věty mimo téma
  const B = T.has('build'), nB = B ? (tW ? (short ? 1 : 2) : (short ? 4 : 6)) : 0;
  const sents = [...rest.slice(0, nB), ...dueS, ...rest.slice(nB)];
  L_known = known;
  const kinds = [...Array(nB).fill('build'), ...dueS.map(() => B ? 'build' : T.has('listen') ? 'hear' : 'choose'),
    ...(B ? ['choose', ...(tW ? [] : ['choose'])] : []), ...(T.has('listen') ? ['hear', ...(tW ? [] : ['hear'])] : []), ...(T.has('speak') ? ['shadow', ...(tW ? [] : ['shadow'])] : [])];
  if (!B && !T.has('listen') && !T.has('speak')) kinds.length = 0;
  // Můj program → Jak chci věty: Psát celé = místo skládání z dílků psaní
  if (P.sentMode === 'write') kinds.forEach((k, i) => { if (k === 'build') kinds[i] = 'write'; });
  kinds.slice(0, sents.length).forEach((type, k) => steps.push({ type, s: sents[k], rev: dueS.includes(sents[k]) }));
  // psaní vět – kratší věty, které ještě v lekci nebyly
  if (WR) { const usedS = new Set(sents.slice(0, kinds.length)); const pool = [...dueS.filter(s => !usedS.has(s)), ...rest.filter(s => !usedS.has(s) && s.tokens.length <= 8)], nW = tW ? (short ? 1 : 2) : (short ? 3 : 5);
    pool.slice(0, nW).forEach(s => steps.push({ type: 'write', s, rev: dueS.includes(s) }));
    // diktát: věta jen zazní, napíšeš ji bez české předlohy
    if (T.has('listen')) pool.slice(nW).filter(s => s.tokens.length <= 7).slice(0, tW ? 1 : 2).forEach(s => steps.push({ type: 'dict', s })); }

  // lekce nesmí skončit po pár úlohách: doplníme do minima podle délky (krátká 12, delší 22, dlouhá 34 úloh)
  const MIN = LESSON_LEN[settings.lessonLen]?.min ?? 22;
  const exN = () => steps.filter(s => !['coach', 'gram', 'intro'].includes(s.type)).length;
  // 1) každé dnešní nové slovo si hned procvičíš
  fresh.forEach(w => { if (!steps.some(s => s.w === w && s.type !== 'intro')) steps.push({ type: w.pic && tW ? 'pic' : 'review', w }); });
  // 2) další věty ze slov, která znáš – střídají se způsoby
  const cyc = [B ? (P.sentMode === 'write' ? 'write' : 'build') : 'choose', T.has('listen') ? 'hear' : 'choose', 'choose', WR ? 'write' : B ? 'build' : 'choose', T.has('speak') ? 'shadow' : 'choose'];
  const moreS = (theme.length ? rest : [...rest]).filter(s => !steps.some(x => x.s === s));
  for (let k = 0; exN() < MIN && moreS.length && k < 60; k++) { const type = cyc[k % cyc.length], s = moreS.shift(); steps.push({ type, s }); }
  // 3) opakování naučených slov (nejdřív z tématu) – výběr, obrázek, psaní
  const moreW = [...shuffle(learned.filter(w => inTheme(w))), ...shuffle(learned.filter(w => !inTheme(w)))].filter(w => !steps.some(s => s.w === w));
  for (let k = 0; exN() < MIN && moreW.length && k < 60; k++) { const w = moreW.shift(); steps.push({ type: WR && k % 3 === 2 ? 'spell' : w.pic && tW && k % 3 === 1 ? 'pic' : 'review', w }); }

  // 4) začátečník, který ještě nemá z čeho: druhé a třetí kolo na dnešní nová slova (obrázek, výběr, psaní)
  const rounds = [tW ? 'pic' : 'review', WR ? 'spell' : 'review', 'review'];
  for (let r = 0; r < rounds.length && exN() < MIN; r++) for (const w of shuffle([...fresh])) { if (exN() >= MIN) break; steps.push({ type: rounds[r] === 'pic' && !w.pic ? 'review' : rounds[r], w, again: true }); }
  if (steps.length) steps.unshift({ type: 'coach' });
  L = { steps, i: 0, xp: 0, right: 0, answered: false, built: [], ctx, miss: [], missS: [], hints: 0 };
  prepare();
  return L;
}

// slova, která uživatel zná; částice a malá slova se počítají jako známá
const FREE = {
  // částice, sponová slovesa a ukazovací slova – vysvětluje je gramatika, ne slovíčka
  ja: ('は が を に で と も の へ か ね よ や な より から まで です ですか でした でしょう ではない じゃない だ だよ ' +
    'ます ません ました ましょう います いません いました いる ある あります ありません ありました ない する します しません しました しましょう して した したい しない ' +
    'この その あの どの これ それ あれ どれ ここ そこ あそこ こと もの ' +
    'では には とは でも も じゃ る ねえ よると によると ' +
    'ふつか みっか よっか むいか なのか ようか ここのか とおか ' +
    'プラハ アンナ とうきょう ふじさん チェコ ブルノ なごや なごや たなか きょうと おおさか なら ノヴァーコヴァー インスタ エス エム エル').split(' '),
  en: ("a an the is are am was were be been being i you he she it we they me him us them my your his her our their its to of and or but " +
    "in on at for with from by about this that these those there here not no do does did have has had will would shall should can could " +
    "let's some any more much many all very so too than what who how where when why which doing going " +
    "prague brno anna japan sparta novák instagram olomouc tom mr smith").split(' '),
};
let L_known = null;
const FREE_SET = { ja: new Set(FREE.ja), en: new Set(FREE.en) };
const KJ = /[\u4e00-\u9faf]/;
const tnorm = (t, lang) => lang === 'en' ? t.toLowerCase().replace(/[.,!?;:"“”()]/g, '').replace(/’/g, "'") : t.replace(/[。、!?！？,.「」]/g, '');
// japonské časování: ze slovníkového tvaru udělá běžné tvary (のむ → のみます, のんで, のみたい, のまない…)
const IROW = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
const AROW = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
const MASU = ['', 'ます', 'ません', 'ました', 'ましょう', 'ませんでした', 'たい', 'に', 'ながら'];
const EROW = { う: 'え', く: 'け', ぐ: 'げ', す: 'せ', つ: 'て', ぬ: 'ね', ぶ: 'べ', む: 'め', る: 'れ' };
function conj(w, k) {
  const last = w.slice(-1);
  if (w.length >= 2 && last === 'い') { const s = w.slice(0, -1); ['く', 'くない', 'かった', 'くて', 'くなかった', 'そう', 'すぎます', 'すぎる', 'ければ'].forEach(x => k.add(s + x)); }
  if (w.length < 2 || !IROW[last]) return;
  const s = w.slice(0, -1);
  if (last === 'る') { MASU.slice(1).forEach(x => k.add(s + x)); ['て', 'た', 'たら', 'ない', 'なかった', 'ないで', 'なければ', 'られる', 'られます', 'られました', 'れば', 'よう'].forEach(x => k.add(s + x)); }
  const i = s + IROW[last], te = w === 'いく' ? 'いって' : s + TE[last];
  MASU.forEach(x => k.add(i + x)); k.add(te); k.add(te.slice(0, -1) + (te.endsWith('で') ? 'だ' : 'た'));
  ['ない', 'なかった', 'ないで', 'なければ'].forEach(x => k.add(s + AROW[last] + x));
  ['る', 'ます', 'ません', 'ば'].forEach(x => k.add(s + EROW[last] + x)); // はらえます, おりれば
  ['れる', 'れます', 'れました', 'れて'].forEach(x => k.add(s + AROW[last] + x)); // ぬすまれました (trpný rod)
  k.add(te.slice(0, -1) + (te.endsWith('で') ? 'だら' : 'たら')); // まちがえたら k.add(te + 'いる'); k.add(te + 'います');
}
function knownTokens(lang, ws) {
  const k = new Set(FREE[lang]);
  ws.forEach(w => (lang === 'ja' ? [w.t, ...(w.kana || '').split(' ')] : w.t.split(/[ /]+/)).forEach(t => {
    t = t && tnorm(t, lang); if (!t) return; k.add(t);
    if (lang === 'ja') { conj(t, k); if (t.endsWith('する') && t.length > 2) k.add(t.slice(0, -2)); }
  }));
  if (lang === 'ja') { conj('する', k); ['しなければ', 'しても'].forEach(x => k.add(x)); if (k.has('くる')) ['きます', 'きません', 'きました', 'きて', 'きた', 'こない', 'きたい'].forEach(x => k.add(x)); }
  return k;
}
const IRREG = { has: 'have', had: 'have', got: 'get', went: 'go', gone: 'go', came: 'come', saw: 'see', seen: 'see', ate: 'eat', drank: 'drink', bought: 'buy',
  told: 'tell', took: 'take', taken: 'take', gave: 'give', found: 'find', made: 'make', said: 'say', thought: 'think', left: 'leave', met: 'meet', won: 'win',
  lost: 'lose', felt: 'feel', paid: 'pay', sent: 'send', wrote: 'write', written: 'write', spoke: 'speak', broke: 'break', forgot: 'forget', knew: 'know',
  slept: 'sleep', bit: 'bite', eaten: 'eat', caught: 'catch', stolen: 'steal', stole: 'steal', caught: 'catch', forgotten: 'forget', fallen: 'fall', fell: 'fall', lay: 'lie', better: 'good', best: 'good', worse: 'bad', worst: 'bad', children: 'child', people: 'person', men: 'man', women: 'woman' };
function enKnown(t, known) {
  if (known.has(t)) return true;
  if (t.includes("'")) { // I've, isn't, can't, Let's…
    const neg = { "can't": 'can', "won't": 'will', "don't": 'do', "doesn't": 'does', "didn't": 'did', "isn't": 'is', "aren't": 'are', "wasn't": 'was', "haven't": 'have', "hasn't": 'has', "weren't": 'were', "shouldn't": 'should', "couldn't": 'could', "wouldn't": 'would' };
    return neg[t] ? true : enKnown(t.split("'")[0], known);
  }
  if (IRREG[t] && known.has(IRREG[t])) return true;
  const c = [t.replace(/s$/, ''), t.replace(/es$/, ''), t.replace(/ies$/, 'y'), t.replace(/ied$/, 'y'), t.replace(/ed$/, ''), t.replace(/d$/, ''), t.replace(/ing$/, ''),
    t.replace(/ing$/, 'e'), t.replace(/(.)\1ing$/, '$1'), t.replace(/(.)\1ed$/, '$1'), t.replace(/er$/, ''), t.replace(/est$/, ''), t.replace(/r$/, ''), t.replace(/st$/, ''),
    t.replace(/(.)\1er$/, '$1'), t.replace(/(.)\1est$/, '$1'), t.replace(/ier$/, 'y'), t.replace(/iest$/, 'y'), t.replace(/ly$/, ''), t.replace(/ily$/, 'y')];
  return c.some(x => x !== t && x.length > 1 && known.has(x) && !FREE_SET.en.has(x));
}
// číslovky s počítadly: さんじ, にまい, じゅっぷん, にじゅうごさい… – naučené s lekcí Čísla
const NUM = '(?:いち|いっ|に|さん|よん|よ|し|ご|ろく|ろっ|なな|しち|はち|はっ|きゅう|く|じゅう|じゅっ|ひゃく|びゃく|ぴゃく|せん|ぜん|まん)';
const CNT = '(?:じ|ふん|ぷん|さい|かい|がい|まい|ほん|ぼん|ぽん|ひき|びき|ぴき|ねん|じかん|えん|ど|にち|じょう|ばん|こ|にん|がつ|ばい|かげつ|しゅうかん)?';
const NUM_RE = new RegExp('^' + NUM + '+' + CNT + '$');
function tokKnown(t, known, lang) {
  if (lang === 'ja' && /[、,。]/.test(t)) return t.split(/[、,。]/).filter(Boolean).every(x => tokKnown(x, known, lang));
  if (lang === 'en' && /^[a-z]+-[a-z]+$/i.test(t.replace(/[.,!?]/g, '')) && !known.has(tnorm(t, lang))) return tnorm(t, lang).split('-').every(x => tokKnown(x, known, lang));
  if (/^["“„「].*["”」]$/.test(t.replace(/[.,!?]$/, ''))) return true; // citované slovo („pes“, 「dog」)
  t = tnorm(t, lang); if (!t || known.has(t)) return true;
  if (lang === 'en') return /^[0-9]+$/.test(t) || enKnown(t, known);
  if (/^[おご]/.test(t) && known.has(t.slice(1))) return true; // おなまえ, おしごと
  if (/[0-9０-９]/.test(t)) return true;
  if (NUM_RE.test(t) && known.has('いち')) return true;
  return false;
}
// věta se hodí, když znám všechna slova a aspoň jedno z nich je opravdové slovíčko (ne jen gramatika)
function coverage(s, known, lang) { const t = s.tokens; if (t.every(x => FREE_SET[lang].has(tnorm(x, lang)))) return 0; return t.filter(x => tokKnown(x, known, lang)).length / t.length; }


// =====================================================================
// INSTRUKTOR – provází lekcí: na začátku řekne plán, u vět dá nápovědu a rozbor
// (co které slovo znamená, k čemu je částice), na konci shrne chyby.
// =====================================================================
const PART = {
  ja: { は: 'téma věty – o čem mluvím (čte se „wa“)', が: 'podmět – kdo/co (u すき, ある, いる)', を: 'předmět – co dělám (čte se „o“)', に: 'kam / kdy / komu',
    で: 'kde se to děje / čím', と: 'a; s (kým)', も: 'také', の: 'přivlastnění – můj, něčí (わたし の = můj)', へ: 'směr – kam (čte se „e“)', か: 'otazník – dělá z věty otázku',
    ね: '„že?“ – hledám souhlas', よ: 'důraz – „říkám ti“', や: 'a (výčet, ne úplný)', より: 'než (při srovnání)', から: 'od; protože', まで: 'až do',
    です: 'je / jsem / jsou (zdvořile)', ですか: 'je …? (otázka)', でした: 'byl/a (minulý čas od です)', ます: 'zdvořilé zakončení slovesa', ません: 'zápor: ne(dělám)',
    ました: 'minulý čas: (u)dělal jsem', ましょう: 'pojďme …', たい: 'chci (dělat)', ない: 'ne (zápor)', この: 'tento (+ věc)', その: 'ten (u tebe)', あの: 'tamten',
    どの: 'který', これ: 'tohle', それ: 'tohle u tebe / to', あれ: 'tamto', ここ: 'tady', そこ: 'tam (u tebe)', あそこ: 'tamhle', では: 'v (+ důraz)', には: 'v/na (+ důraz)',
    います: 'je / mám (živé: lidé, zvířata)', いません: 'není (živé)', ありません: 'není / nemám (věci); u です: není', ではありません: 'není', あります: 'je / mám (neživé věci)', します: 'dělám (する)', して: 'tvar -te: dělej / a potom', じゃ: 'ne (じゃ ない = není)', こと: 'věc, to že…' },
  en: { the: 'člen určitý – ten konkrétní', a: 'člen neurčitý – nějaký, jeden', an: 'člen neurčitý (před samohláskou)', is: 'je', are: 'jsou / jsi', am: 'jsem',
    was: 'byl/a', were: 'byli / byl jsi', do: 'pomocné sloveso pro otázku a zápor', does: 'pomocné sloveso (on/ona) pro otázku a zápor', did: 'pomocné sloveso v minulém čase',
    to: 'k, do; před slovesem = „(aby) dělat“', of: 'z, od (český 2. pád)', in: 'v', on: 'na', at: 'u, v (místo, čas)', for: 'pro, na', with: 's', from: 'z, od',
    i: 'já', you: 'ty / vy', he: 'on', she: 'ona', it: 'to', we: 'my', they: 'oni', my: 'můj', your: 'tvůj / váš', can: 'umím, můžu', will: 'budu (budoucnost)',
    not: 'ne', this: 'tento, tohle', that: 'ten, tamto', there: 'tam; there is = je tam', what: 'co', where: 'kde', how: 'jak', who: 'kdo', have: 'mám', has: 'má (on/ona)' },
};
const GLOSS = { ja: null, en: null };
function glossIndex(lang) {
  if (GLOSS[lang]) return GLOSS[lang];
  const m = new Map();
  for (const w of LANGS[lang].words) {
    const forms = knownTokens(lang, [w]);
    for (const f of forms) if (!FREE_SET[lang].has(f) && !m.has(f)) m.set(f, w);
  }
  return (GLOSS[lang] = m);
}
// co token znamená: částice / slovíčko (i v jiném tvaru)
function glossOf(tok, lang) {
  const t = tnorm(tok, lang);
  if (PART[lang][t]) return { t: tok, cz: PART[lang][t], part: true };
  const m = glossIndex(lang);
  let w = m.get(t);
  if (!w && lang === 'ja' && /^[おご]/.test(t)) w = m.get(t.slice(1));
  if (!w && lang === 'en') { for (const [f, ww] of m) if (enKnown(t, new Set([f])) && !FREE_SET.en.has(f)) { w = ww; break; } }
  if (!w && lang === 'ja' && NUM_RE.test(t)) return { t: tok, cz: 'číslo + počítadlo', part: true };
  return w ? { t: tok, cz: w.cz + (tnorm(w.t, lang) !== t && (lang === 'en' || (w.kana || '').replace(/ /g, '') !== t) ? ` (z „${lang === 'ja' ? (w.kana || w.t) : w.t}“)` : '') } : { t: tok, cz: '' };
}
function glossHtml(tokens, lang) {
  return `<div class="gloss">${tokens.map(x => { const g = glossOf(x, lang); return `<span class="gl ${g.part ? 'part' : ''}"><b>${esc(x)}</b><small>${esc(g.cz || '—')}</small></span>`; }).join('')}</div>`;
}
function coachBubble(html, ctx) {
  const a = ctx.coach || { icon: '🧑‍🏫', name: 'Instruktor' };
  return `<div class="coach"><span class="asst-av coach-av">${a.icon}</span><div class="coach-say"><small>${esc(a.name)}</small>${html}</div></div>`;
}
function coachIntro() {
  const S = L.steps, n = t => S.filter(s => s.type === t).length;
  const fresh = S.filter(s => s.type === 'intro').map(s => s.w), cats = [...new Set(fresh.map(w => w.cat))];
  const sents = S.filter(s => ['build', 'choose', 'hear', 'shadow', 'write', 'dict'].includes(s.type)).length;
  const parts = [];
  if (n('review')) parts.push(`zopakujeme <b>${n('review')}</b> ${n('review') === 1 ? 'slovíčko' : n('review') < 5 ? 'slovíčka' : 'slovíček'}`);
  if (fresh.length) parts.push(`naučíš se <b>${fresh.length}</b> ${fresh.length < 5 ? 'nová slova' : 'nových slov'}${cats.length ? ` z lekce <b>${esc(cats.join(', '))}</b>` : ''}`);
  const rv = S.filter(s => s.rev).length;
  if (rv) parts.push(`vrátíme se k <b>${rv}</b> ${rv === 1 ? 'větě' : 'větám'} z minula`);
  const wk = S.filter(s => s.weak).length;
  if (wk) parts.push(`vrátíme se k <b>${wk}</b> ${wk === 1 ? 'slovu' : 'slovům'}, která ti nejdou`);
  if (n('draw')) parts.push(`napíšeš prstem <b>${n('draw')}</b> ${n('draw') === 1 ? 'slovo' : 'slova'} znak po znaku`);
  if (n('spell')) parts.push(`napíšeš <b>${n('spell')}</b> ${n('spell') === 1 ? 'slovíčko' : n('spell') < 5 ? 'slovíčka' : 'slovíček'} na klávesnici`);
  if (sents) parts.push(`procvičíš <b>${sents}</b> ${sents < 5 ? 'věty' : 'vět'} – jen ze slov, která už znáš`);
  const tip = !sents && fresh.length ? 'Věty přijdou, až budeš mít pár slov. Teď si hlavně poslechni výslovnost a zkus slova říct nahlas.'
    : 'Když si nebudeš jistý/á, ťukni na 💡 – ukážu ti, co které slovo znamená.';
  return coachBubble(`<p>${parts.length ? 'Plán na dnes: ' + parts.join(', ') : 'Dnes si jen zopakujeme, co umíš'}.</p><p class="muted small">${tip}</p>`, L.ctx);
}
function sentNote(s, lang) {
  // jedna gramatická poznámka – první částice ve větě, kterou má smysl vysvětlit
  const tok = s.tokens.map(t => tnorm(t, lang)).find(t => PART[lang][t] && !['です', 'the', 'a', 'is', 'i', 'you'].includes(t));
  return tok ? `<p class="small"><b>${esc(tok)}</b> = ${esc(PART[lang][tok])}</p>` : '';
}
function coachEnd() {
  const miss = [...new Map((L.miss || []).map(w => [w.id, w])).values()], ms = L.missS || [];
  const lang = L.ctx.lang;
  let html;
  if (!miss.length && !ms.length) html = '<p>Bez jediné chyby. Klobouk dolů! Zítra přidám o něco víc.</p>';
  else html = `<p>Tohle ještě chce čas – zítra se k tomu vrátíme:</p>
    ${miss.length ? `<div class="chips">${miss.map(w => `<span class="chip">${esc(lang === 'ja' ? (w.kana || w.t) : w.t)} = ${esc(w.cz)}</span>`).join('')}</div>` : ''}
    ${ms.map(s => `<p class="small">„${esc(s.cz)}“ → <b>${esc(s.t)}</b></p>`).join('')}
    <p class="muted small">Tip: chyby se ukládají do Her → Chyby, můžeš je projet ještě dnes.</p>`;
  return coachBubble(html, L.ctx);
}

function newToday(lang) {
  const n = store.get('new.' + lang, { day: 0, n: 0 });
  return n.day === today() ? n.n : 0;
}

function prepare() {
  const st = L.steps[L.i];
  if (!st) return;
  const lang = L.ctx.lang, words = LANGS[lang].words;
  L.answered = false; L.ok = null; L.flipped = false; L.built = []; L.msg = ''; L.listening = false; L.typed = ''; L.draft = ''; L.typo = false; L.wdiff = null;
  if (st.type === 'pic') {
    st.opts = shuffle([st.w, ...shuffle(words.filter(x => x.pic && x.id !== st.w.id && x.pic !== st.w.pic && x.cz !== st.w.cz)).slice(0, 3)]);
  }
  if (st.type === 'build') {
    // přidáme 1–2 slova navíc, ať to není úplně zadarmo
    const other = SENTENCES[lang].filter(s => s !== st.s).flatMap(s => s.tokens).filter(t => !st.s.tokens.includes(t));
    const extra = shuffle(L_known ? other.filter(t => tokKnown(t, L_known, lang)) : other).slice(0, 2);
    st.pool = shuffle([...st.s.tokens, ...extra].map((t, k) => ({ t, k })));
  }
  if (st.type === 'kanji') {
    const n = st.w.t.length, others = words.filter(x => x.id !== st.w.id && KJ.test(x.t) && x.t !== st.w.t);
    const near = others.filter(x => Math.abs(x.t.length - n) <= 1 && x.cz !== st.w.cz);
    st.opts = shuffle([st.w, ...shuffle(near.length >= 3 ? near : others).slice(0, 3)]);
  }
  if (st.type === 'choose' || st.type === 'hear') {
    st.opts = shuffle([st.s, ...shuffle(SENTENCES[lang].filter(s => s !== st.s)).slice(0, 2)]);
  }
}

// plocha na psaní prstem (stejná jako v „Psaní“ – obtažený znak se nevyhodnocuje, porovnáš ho s předlohou)
// slova se znaky, které nejdou (chyby při psaní prstem a poznávání kandži), od nejhoršího
function weakKanji(lang, words) { return weakList(lang, 'kanji').map(([id]) => words.find(w => w.id === id)).filter(w => w && /^[぀-ヿ一-龯]{1,5}$/.test(w.t)); }
// porovnání slovo po slově (nejdelší společná posloupnost): které části sedí
function lcsMark(a, b) {
  const n = a.length, m = b.length, d = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) d[i][j] = a[i] === b[j] ? d[i + 1][j + 1] + 1 : Math.max(d[i + 1][j], d[i][j + 1]);
  const okA = new Array(n).fill(false), okB = new Array(m).fill(false);
  for (let i = 0, j = 0; i < n && j < m;) { if (a[i] === b[j]) { okA[i] = okB[j] = true; i++; j++; } else if (d[i + 1][j] >= d[i][j + 1]) i++; else j++; }
  return { okA, okB };
}
const enW = s => normEn(s).split(' ').filter(Boolean);
// opakování nahlas: kolik slov věty rozpoznávání slyšelo (japonsky po znacích, i proti verzi s kandži)
export function shadowCheck(s, alts, lang) {
  let best = null;
  for (const heard of alts.slice(0, 5)) {
    let words, pct;
    if (lang === 'ja') {
      const kj = s.tokens.map(tk => { const f = furigana(tk); return f ? f.kj + f.rest : tk; }).join('');
      const h = normJa(heard), cands = [normJa(s.tokens.join('')), normJa(kj)];
      let top = null;
      for (const c of cands) { const { okA } = lcsMark([...c], [...h]); const p = Math.round(okA.filter(Boolean).length / c.length * 100); if (!top || p > top.p) top = { p, c, okA }; }
      pct = top.p;
      // po tokenech: token sedí, když v kana verzi sedí všechny jeho znaky
      const kana = normJa(s.tokens.join('')), { okA } = lcsMark([...kana], [...h]); let pos = 0;
      words = s.tokens.map(tk => { const n = [...normJa(tk)].length, ok = pct === 100 || okA.slice(pos, pos + n).every(Boolean); pos += n; return { t: tk, ok }; });
    } else {
      const tw = s.tokens, tn = tw.map(t => enW(t).join(' ')), hn = enW(heard);
      const { okA } = lcsMark(tn, hn);
      words = tw.map((t, i) => ({ t, ok: okA[i] || !tn[i] }));
      pct = Math.round(words.filter(x => x.ok).length / words.length * 100);
    }
    if (!best || pct > best.pct) best = { pct, words, heard, miss: words.filter(x => !x.ok).map(x => x.t) };
  }
  return best || { pct: 0, words: s.tokens.map(t => ({ t, ok: false })), heard: '', miss: [...s.tokens] };
}
// psaní věty: označí v tvém textu, co nesedí (správnou větu neprozradí)
function typedDiff(val, s, lang) {
  if (lang === 'ja') {
    if (/[a-z]/i.test(val)) return { html: `<span class="sh-no">${esc(val)}</span>`, miss: 0, close: false };
    const u = [...normJa(val)], t = [...normJa(s.tokens.join(''))], { okA, okB } = lcsMark(u, t);
    const ok = okA.filter(Boolean).length;
    return { html: u.map((c, i) => `<span class="${okA[i] ? 'sh-ok' : 'sh-no'}">${esc(c)}</span>`).join(''), miss: 0, close: ok >= t.length - 2 && okB.filter(x => !x).length <= 2 };
  }
  const raw = val.trim().split(/\s+/), u = raw.map(x => enW(x).join(' ')), t = s.tokens.map(x => enW(x).join(' ')).filter(Boolean);
  const { okA, okB } = lcsMark(u, t), miss = okB.filter(x => !x).length, bad = okA.filter(x => !x).length;
  return { html: raw.map((x, i) => `<span class="${okA[i] ? 'sh-ok' : 'sh-no'}">${esc(x)}</span>`).join(' '), miss: Math.max(0, miss - bad), close: bad + Math.max(0, miss - bad) <= 2 };
}
function drawPad(cv) {
  if (!cv) return;
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(8, r.width / 22);
  g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0fa3a3';
  let on = false, last = null;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { on = true; last = pt(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!on) return; const p = pt(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; };
  cv.onpointerup = cv.onpointercancel = () => { on = false; };
}
const SK = () => (L?.ctx.pack ? 'packSrs.' : 'srs.') + L.ctx.lang;
function award(n) { L.xp += n; addXp(L.ctx.lang, n); }

function feedback(ok) {
  L.answered = true; L.ok = ok;
  const cur = L.steps[L.i]; if (cur?.w) L.ctx.noteAnswer?.(cur.w.id, ok);
  if (cur?.s && ['build', 'choose', 'hear', 'write', 'dict', 'shadow'].includes(cur.type)) noteSent(cur.s, ok && !cur.hint && !cur.tries);
  if (cur?.s && !cur.w) logHist(L.ctx.lang, ok ? 'ok' : 'bad');
  if (cur?.s && !cur.w && !ok && cur.s.unit !== 'Moje situace') logMiss(L.ctx.lang, 's', cur.s.t);
  if (L.ctx.weekly && (cur?.w || cur?.s)) (L.wk ||= {})[cur.w ? 'w\u0001' + cur.w.id : 's\u0001' + cur.s.t] = ok;
  if (ok) { L.right++; award(3); L.msg = L.ctx.lang === 'ja' && Math.random() < 0.35 ? pick(PRAISE_JA) : pick(PRAISE); }
  else { award(1); L.msg = pick(COMFORT); if (cur?.w) L.miss.push(cur.w); if (cur?.s) L.missS.push(cur.s); }
}

// opakování vět: správně → interval roste, chyba (nebo 💡) → zítra znovu
function noteSent(s, ok) {
  const k = 'sentSrs.' + L.ctx.lang, d = store.get(k, {}), prev = d[s.t];
  d[s.t] = ok ? schedule(prev, 2) : { ...schedule(null, 1), lapses: (prev?.lapses || 0) + 1 };
  store.set(k, d);
}
export function dueSentences(lang) { const d = store.get('sentSrs.' + lang, {}); return Object.values(d).filter(isDue).length; }

const sentText = s => s.t;
function sentFace(s, lang, romaji) {
  return `<div class="sent">${esc(s.t)}</div>${lang === 'ja' && romaji ? `<div class="ro">${esc(s.ro)}</div>` : ''}`;
}

// co se má napsat: věta, nebo slovo (anglicky bez „to“, japonsky v kaně)
function typedTarget(st, lang) { return st.type !== 'spell' ? st.s.t : lang === 'ja' ? (st.w.kana || st.w.t).replace(/ /g, '') : st.w.t.replace(/^to /, ''); }
const hintText = t => t;

export function renderLesson() {
  const { view, lang, settings, wordFace, tipBox, sayWord, say } = L.ctx;
  const st = L.steps[L.i];
  if (!st) return finish();
  const pct = Math.round(L.i / L.steps.length * 100);
  const head = `<div class="lesson-head"><button class="x" data-l="quit" aria-label="Ukončit">✕</button>
    <div class="progress grow"><i style="width:${pct}%"></i></div><span class="xp-chip">+${L.xp}</span></div>`;
  const next = `<button class="btn primary wide" data-l="next">Pokračovat</button>`;
  const fb = L.answered ? `<div class="fb ${L.ok ? 'good' : 'soft'}">${esc(L.msg)}</div>` : '';
  let body = '';

  if (st.type === 'coach') {
    body = L.ctx.weekly ? `<p class="lesson-kind">Týdenní opakování chyb 🔁</p>${coachBubble(`<p>Tento týden ti nešlo <b>${L.steps.filter(s => s.wk).length}</b> věcí. Zkusíme je znovu – na konci uvidíš, co už jde a co ještě ne.</p>`, L.ctx)}<button class="btn primary wide" data-l="next">Jdeme na to</button>`
      : `<p class="lesson-kind">Dnešní lekce</p>${coachIntro()}<button class="btn primary wide" data-l="next">Jdeme na to</button>`;
  } else if (st.type === 'review') {
    body = `<p class="lesson-kind">${st.weak ? 'Slabé místo 🎯 – vzpomeneš si?' : 'Vzpomeneš si?'}</p>
      <div class="flash lesson-card ${L.flipped ? 'flipped' : ''}">
        <div class="pic">${st.w.pic}</div>${wordFace(st.w, true)}
        ${L.flipped ? `<div class="divider"></div><div class="answer">${esc(st.w.cz)}</div>${tipBox(st.w)}${verbBox(st.w, lang)}` : ''}
        <button class="icon-btn" data-l="sayw" aria-label="Přehrát">${ICON_SPEAK}</button>
      </div>
      ${L.flipped ? `<div class="two"><button class="btn soft" data-l="rev" data-g="0">Ještě nevím 🤔</button><button class="btn primary" data-l="rev" data-g="2">Vím 😊</button></div>`
        : `<button class="btn primary wide" data-l="flip">Ukázat význam</button>`}`;
  } else if (st.type === 'phr') {
    const p = st.p;
    body = `<p class="lesson-kind">Tvoje uložená věta 💬</p>
      <div class="flash lesson-card ${L.flipped ? 'flipped' : ''}">
        <p class="muted small">Jak se řekne:</p><div class="answer">${esc(p.cz || '')}</div>
        ${L.flipped ? `<div class="divider"></div><div class="sent">${esc(p.t)}</div>${lang === 'ja' && p.kana && p.kana !== p.t ? `<div class="ro">${esc(p.kana)}</div>` : ''}${lang === 'ja' && settings.romaji && p.ro ? `<div class="ro">${esc(p.ro)}</div>` : ''}
          <button class="icon-btn" data-l="sayp" aria-label="Přehrát">${ICON_SPEAK}</button>` : ''}
      </div>
      ${L.flipped ? `<div class="two"><button class="btn soft" data-l="phr" data-g="0">Ještě nevím 🤔</button><button class="btn primary" data-l="phr" data-g="2">Vím 😊</button></div>`
        : `<button class="btn primary wide" data-l="flip">Ukázat větu</button>`}`;
  } else if (st.type === 'intro') {
    body = `<p class="lesson-kind">Nové slovíčko ✨</p>
      <div class="flash lesson-card flipped">
        <div class="pic">${st.w.pic}</div>${wordFace(st.w, true)}
        <div class="divider"></div><div class="answer">${esc(st.w.cz)}</div>${tipBox(st.w)}
        <button class="icon-btn" data-l="sayw" aria-label="Přehrát">${ICON_SPEAK}</button>
      </div>${verbBox(st.w, lang)}
      <button class="btn primary wide" data-l="learn">Zapamatuji si ho</button>`;
  } else if (st.type === 'gram') {
    body = `<p class="lesson-kind">Nová lekce 📘</p>
      <div class="gram-card"><h2>${esc(st.cat)}</h2><p>${esc(GRAMMAR[lang][st.cat])}</p></div>
      <button class="btn primary wide" data-l="next">Rozumím, jdeme na slovíčka</button>`;
  } else if (st.type === 'shadow') {
    const can = canListen(), sh = st.sh;
    body = `<p class="lesson-kind">Zopakuj nahlas 🗣️${st.tries ? ` · pokus ${st.tries + (L.answered ? 0 : 1)}` : ''}</p>
      <div class="quiz-card shadow-card"><button class="play" data-l="says" aria-label="Přehrát">${ICON_SPEAK}</button>
        ${sh ? `<div class="sent sh-words">${sh.words.map(x => `<span class="${x.ok ? 'sh-ok' : 'sh-no'}">${esc(x.t)}</span>`).join(lang === 'ja' ? '' : ' ')}</div>${lang === 'ja' && settings.romaji ? `<div class="ro">${esc(st.s.ro)}</div>` : ''}` : sentFace(st.s, lang, settings.romaji)}
        <p class="muted">${esc(st.s.cz)}</p>
        ${!sh ? `<p class="muted small">${can ? 'Poslechni si větu, ťukni na mikrofon a řekni ji celou nahlas. Pustím tě dál, až to bude přesně.' : 'Poslechni si větu a řekni ji nahlas.'}</p>` : ''}</div>
      ${sh ? `<div class="fb ${sh.pct === 100 ? 'good' : 'soft'}"><b>${sh.pct === 100 ? 'Výborně – přesně!' : `Shoda ${sh.pct} %`}</b>${sh.pct < 100 ? `<br><small>Slyšel jsem: „${esc(sh.heard || '…')}“. ${sh.miss.length ? `Nesedí: <b>${esc(sh.miss.join(', '))}</b> – poslechni si vzor a zkus znovu, pomaleji a zřetelně.` : ''}</small>` : ''}</div>` : L.msg ? `<div class="fb soft">${esc(L.msg)}</div>` : ''}
      ${L.answered ? next : can ? `<button class="btn ${sh ? 'primary' : 'primary'} wide" data-l="mic">🎤 ${L.listening ? 'Poslouchám…' : sh ? 'Zkusit znovu' : 'Říct do mikrofonu'}</button>
        <button class="btn ghost small wide" data-l="shskip">${st.tries >= 2 ? 'Teď to nejde – pokračovat (věta se vrátí)' : 'Nemůžu teď mluvit – přeskočit'}</button>`
        : `<button class="btn primary wide" data-l="shdone">Zopakováno ✓</button>`}`;
  } else if (st.type === 'pic') {
    body = `<p class="lesson-kind">Co je na obrázku?</p>
      <div class="quiz-card"><div class="bigpic">${st.w.pic}</div>${L.answered ? `<p class="muted">${esc(st.w.cz)}</p>` : ''}</div>
      <div class="opts">${st.opts.map(o => {
        const c = L.answered ? (o.id === st.w.id ? 'right' : (o.id === L.pickedId ? 'wrong' : '')) : '';
        return `<button class="opt ${c}" data-l="pick" data-id="${o.id}">${lang === 'ja' ? `<span class="oj">${esc(o.t)}</span><small>${esc(o.kana)}${settings.romaji ? ' · ' + esc(o.ro) : ''}</small>` : esc(o.t)}</button>`;
      }).join('')}</div>${fb}${L.answered ? next : ''}`;
  } else if (st.type === 'build') {
    const used = new Set(L.built.map(b => b.k));
    body = `<p class="lesson-kind">${st.rev ? 'Věta z minula 🔁' : 'Slož větu'}</p>
      <div class="quiz-card"><p class="cz-sent">${esc(st.s.cz)}</p></div>
      <div class="slots ${L.answered ? (L.ok ? 'ok' : 'no') : ''}">${L.built.map(b => `<button class="tok on" data-l="unb" data-k="${b.k}">${esc(b.t)}</button>`).join('') || '<span class="muted small">Klepej na slova dole…</span>'}</div>
      ${L.answered ? `${!L.ok ? `<div class="solution">${sentFace(st.s, lang, settings.romaji)}</div>` : (lang === 'ja' && settings.romaji ? `<div class="ro center-text">${esc(st.s.ro)}</div>` : '')}${fb}
          ${coachBubble(`<p class="small">${L.ok ? 'Rozbor věty:' : 'Podívej, jak je věta poskládaná:'}</p>${glossHtml(st.s.tokens, lang)}${sentNote(st.s, lang)}`, L.ctx)}${next}`
        : `<div class="pool">${st.pool.map(p => `<button class="tok ${used.has(p.k) ? 'used' : ''}" data-l="bld" data-k="${p.k}">${esc(p.t)}${st.hint ? `<small>${esc(glossOf(p.t, lang).cz || '')}</small>` : ''}</button>`).join('')}</div>
           ${st.hint >= 1 ? coachBubble(`<p class="small">${st.hint === 1 ? 'Pod slovy máš jejich význam. Začni slovem, které odpovídá začátku české věty.' : (L.ctx.coach?.g === 'm' ? 'Dal' : 'Dala') + ' jsem ti další slovo na správné místo.'}${lang === 'ja' ? ' V japonštině jde sloveso až na konec.' : ''}</p>`, L.ctx) : ''}
           <div class="two"><button class="btn soft" data-l="hint">💡 Nápověda</button><button class="btn primary" data-l="check" ${L.built.length ? '' : 'disabled'}>Zkontrolovat</button></div>`}`;
  } else if (st.type === 'kanji') {
    const kj = st.w.t.replace(/[\u3040-\u309f]+$/, ''), oku = st.w.t.slice(kj.length);
    body = `<p class="lesson-kind">Které je to kandži? 漢字</p>
      <div class="quiz-card">${st.w.pic ? `<div class="pic">${st.w.pic}</div>` : ''}<div class="sent">${esc(st.w.kana)}</div>${settings.romaji ? `<div class="ro">${esc(st.w.ro)}</div>` : ''}<p class="muted">${esc(st.w.cz)}</p></div>
      <div class="opts">${st.opts.map(o => { const c = L.answered ? (o.id === st.w.id ? 'right' : (o.id === L.pickedId ? 'wrong' : '')) : '';
        return `<button class="opt kj ${c}" data-l="kpick" data-id="${o.id}"><span class="oj">${esc(o.t)}</span>${L.answered && o.id !== st.w.id ? `<small>${esc(o.kana)} · ${esc(o.cz)}</small>` : ''}</button>`; }).join('')}</div>
      ${fb}${L.answered ? coachBubble(`<p class="small">Kandži nese <b>význam</b>, hiragana <b>výslovnost a koncovku</b>.${oku ? ` Tady je znak <b>${esc(kj)}</b> a za ním hiragana <b>${esc(oku)}</b> – ta se při časování mění, znak zůstává.` : ` Celé slovo <b>${esc(kj)}</b> se čte ${esc(st.w.kana)}.`}</p><div data-kp="${esc(st.w.id)}"></div>`, L.ctx) + next : ''}`;
  } else if (st.type === 'draw') {
    const ch = [...st.w.t], i = st.ci || 0, all = i >= ch.length;
    body = `<p class="lesson-kind">${st.weak ? 'Znak, který ti nejde 🎯 – napiš ho prstem' : 'Napiš slovo prstem, znak po znaku 🖌️'}</p>
      <div class="quiz-card draw-q">${st.w.pic ? `<div class="pic">${st.w.pic}</div>` : ''}<p class="cz-sent">${esc(st.w.cz)}</p><div class="ro">${esc(st.w.kana)}${settings.romaji ? ' · ' + esc(st.w.ro) : ''}</div>
        <div class="dchars">${ch.map((c, k) => `<span class="${k < i || L.answered ? 'done' : k === i ? 'cur' : ''}">${k < i || L.answered ? esc(c) : k === i ? '?' : '·'}</span>`).join('')}</div></div>
      ${!all ? `<div class="wbox"><div class="wghost ${st.peek || st.shown ? '' : 'hid'}" id="wGhost"><span>${esc(ch[i])}</span></div><canvas id="wCanvas"></canvas></div>
        ${st.shown ? `<p class="muted center-text small">Porovnej svůj znak s předlohou${st.peek ? '' : ' – psal/a jsi zpaměti'}.</p><button class="btn primary wide" data-l="dnext">${i + 1 < ch.length ? 'Další znak ➜' : 'Hotovo ➜'}</button>`
          : `<p class="muted center-text small">${i === 0 ? 'Zkus znak napsat zpaměti. Když nevíš, ťukni na Předlohu a obtáhni ho.' : `Znak ${i + 1} z ${ch.length}.`}</p>
            <div class="two"><button class="btn soft" data-l="dpeek">👁️ Předloha</button><button class="btn soft" data-l="dclear">Smazat</button></div>
            <button class="btn primary wide" data-l="dshow">Porovnat s předlohou</button>`}`
      : !L.answered ? `<p class="center-text">Celé slovo: <b class="jp big-w">${esc(st.w.t)}</b></p><p class="center-text muted small">Odpověz si poctivě – ${st.used ? 's předlohou se počítá jako procvičení' : 'psal/a jsi zpaměti'}:</p>
        <div class="two"><button class="btn soft" data-l="dgrade" data-v="0">Spletl/a jsem se</button><button class="btn primary" data-l="dgrade" data-v="1">Napsal/a jsem to</button></div>`
      : fb + (KJ.test(st.w.t) ? `<div data-kp="${esc(st.w.id)}"></div>` : '') + tipBox(st.w) + next}`;
  } else if (st.type === 'spell' || st.type === 'write' || st.type === 'dict') {
    const sent = st.type !== 'spell', dict = st.type === 'dict', tgt = typedTarget(st, lang);
    const hintTxt = !st.hint ? '' : sent ? st.s.tokens.slice(0, st.hint).join(' ') + ' …' : [...tgt].slice(0, st.hint).join('') + ' …';
    body = `<p class="lesson-kind">${dict ? 'Diktát 🎧 – napiš, co slyšíš' : sent ? (st.rev ? 'Věta z minula – napiš ji 🔁' : 'Napiš větu ✍️') : st.weak ? 'Slabé místo 🎯 – napiš slovíčko' : 'Napiš slovíčko ✍️'}</p>
      <div class="quiz-card">${dict ? `<button class="play" data-l="says" aria-label="Přehrát">${ICON_SPEAK}</button>${L.answered ? `<p class="cz-sent">${esc(st.s.cz)}</p>` : '<p class="muted small">Klepni pro další přehrání</p>'}` : `${!sent && st.w.pic ? `<div class="pic">${st.w.pic}</div>` : ''}<p class="cz-sent">${esc(sent ? st.s.cz : st.w.cz)}</p>`}</div>
      ${L.answered ? `${L.typed ? `<div class="typed ${L.ok ? 'ok' : 'no'}"><small>Napsal/a jsi</small>${esc(L.typed)}</div>` : ''}
        <div class="solution">${sent ? sentFace(st.s, lang, settings.romaji) : wordFace(st.w, true)}</div>${fb}
        ${sent ? coachBubble(`<p class="small">Rozbor věty:</p>${glossHtml(st.s.tokens, lang)}${sentNote(st.s, lang)}`, L.ctx) : tipBox(st.w) + verbBox(st.w, lang, true)}${next}`
      : `<input id="wIn" class="type-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="${lang === 'ja' ? 'ja' : 'en'}" placeholder="${esc(typePlaceholder(lang, sent))}">
        ${hintTxt ? `<p class="muted center-text">Začíná: <b>${esc(hintText(hintTxt))}</b></p>` : ''}
        ${sent && st.hint >= 2 ? `<div class="pool hint-pool">${(st.hp ||= shuffle([...st.s.tokens])).map(t => `<span class="tok">${esc(t)}</span>`).join('')}</div><p class="muted small center-text">Dílky věty – poskládej je v hlavě a napiš.</p>` : ''}
        ${sent && L.wdiff ? `<div class="fb soft wdiff"><b>${L.wdiff.close ? 'Skoro! ' : 'Ještě ne. '}Oprav označená místa</b> (pokus ${st.tries}):<div class="wd">${L.wdiff.html}</div>${L.wdiff.miss ? `<small>Chybí ještě ${L.wdiff.miss} ${L.wdiff.miss === 1 ? 'slovo' : L.wdiff.miss < 5 ? 'slova' : 'slov'}.</small>` : ''}</div>` : ''}
        <div class="two"><button class="btn soft" data-l="whint">💡 Nápověda</button><button class="btn primary" data-l="wcheck">Zkontrolovat</button></div>
        <button class="btn ghost small wide" data-l="wskip">Nevím – ukaž mi to</button>`}`;
  } else if (st.type === 'choose') {
    body = `<p class="lesson-kind">Jak se to řekne?</p>
      <div class="quiz-card"><p class="cz-sent">${esc(st.s.cz)}</p></div>
      <div class="opts">${st.opts.map((o, k) => {
        const c = L.answered ? (o === st.s ? 'right' : (k === L.pickedK ? 'wrong' : '')) : '';
        return `<button class="opt ${c}" data-l="ch" data-k="${k}">${esc(sentText(o))}${lang === 'ja' && settings.romaji ? `<small>${esc(o.ro)}</small>` : ''}</button>`;
      }).join('')}</div>${fb}${L.answered ? (L.ok ? '' : coachBubble(`<p class="small">Správně je:</p>${glossHtml(st.s.tokens, lang)}${sentNote(st.s, lang)}`, L.ctx)) + next : ''}`;
  } else if (st.type === 'hear') {
    body = `<p class="lesson-kind">Co zaznělo?</p>
      <div class="quiz-card"><button class="play" data-l="says" aria-label="Přehrát">${ICON_SPEAK}</button>
        ${L.answered ? sentFace(st.s, lang, settings.romaji) : '<p class="muted small">Klepni pro další přehrání</p>'}</div>
      <div class="opts">${st.opts.map((o, k) => {
        const c = L.answered ? (o === st.s ? 'right' : (k === L.pickedK ? 'wrong' : '')) : '';
        return `<button class="opt ${c}" data-l="ch" data-k="${k}">${esc(o.cz)}</button>`;
      }).join('')}</div>${fb}${L.answered ? coachBubble(`<p class="small">${L.ok ? 'Přesně. Slovo od slova:' : 'Zaznělo tohle – slovo od slova:'}</p>${glossHtml(st.s.tokens, lang)}`, L.ctx) + next : ''}`;
  }
  view.innerHTML = `<section class="page lesson">${head}${body}</section>`;
  bind();
  bindTyping();
  if (st.type === 'draw') drawPad(view.querySelector('#wCanvas'));
  fillParts(view, id => st.w?.id === id ? st.w : null);
  if (!L.spoken) {
    L.spoken = true;
    if ((st.type === 'intro' || st.type === 'review') && settings.autoSpeak) sayWord(st.w);
    if (st.type === 'hear' || st.type === 'shadow' || st.type === 'dict') say(st.s.t);
  }
}

function gramLabel(id, lang) {
  const [k, ...r] = id.split(':'), v = r.join(':');
  if (k === 'kanji') return 'Znak: ' + (LANGS[lang].words.find(w => w.id === v)?.t || v);
  if (k === 'tense') return 'Čas/tvar: ' + ((lang === 'ja' ? TENSES_JA : TENSES).find(t => t.id === v)?.name || v);
  return ({ conj: 'Časování ', part: 'Částice ', irr: 'Nepravidelné sloveso ', fill: 'Malé slovo ', kanji: 'Znak ' }[k] || '') + v;
}
// výsledek týdenního opakování: co už jde, co ještě ne (+ gramatika z týdne)
function weeklyEnd(lang) {
  const r = L.wk || {}, items = Object.entries(r).map(([k, ok]) => { const [t, id] = k.split('\u0001'); const w = t === 'w' ? LANGS[lang].words.find(x => x.id === id) : null; return { ok, label: w ? `${w.t}${lang === 'ja' && w.kana !== w.t ? ' (' + w.kana + ')' : ''} – ${w.cz}` : id }; });
  const good = items.filter(x => x.ok), bad = items.filter(x => !x.ok);
  if (!L.wkSaved) { L.wkSaved = true; store.set('wkReview.' + lang, { d: Date.now(), ok: good.length, bad: bad.length }); }
  const gram = weekMisses(lang).filter(x => x.k === 'g').slice(0, 5);
  const list = (a, cls) => `<ul class="wk-res ${cls}">${a.slice(0, 12).map(x => `<li>${esc(x.label)}</li>`).join('')}${a.length > 12 ? `<li>… a ${a.length - 12} dalších</li>` : ''}</ul>`;
  return `<div class="card wk-end"><p><b>Už jde ✓ ${good.length}</b> · <b>Ještě ne ✗ ${bad.length}</b></p>
    ${good.length ? `<h3>Už jde</h3>${list(good, 'ok')}` : ''}${bad.length ? `<h3>Ještě ne – vrátí se v lekcích</h3>${list(bad, 'no')}` : ''}
    ${gram.length ? `<h3>Gramatika, kde se tento týden chybovalo</h3><ul class="wk-res">${gram.map(g => `<li>${esc(gramLabel(g.id, lang))} (${g.n}×)</li>`).join('')}</ul><p class="muted small">Natrénuješ ve Slabých místech → Gramatika.</p>` : ''}</div>`;
}
function finish() {
  const { view, confetti, markActive, lang } = L.ctx;
  if (!L.finished) {
    L.finished = true;
    award(15);
    const ls = store.get('lesson', {});
    store.set('lesson', { day: today(), count: (ls.count || 0) + 1 });
    const log = store.get('lessonLog', {}); log[today()] = (log[today()] || 0) + 1;
    store.set('lessonLog', Object.fromEntries(Object.entries(log).filter(([d]) => +d > Date.now() - 60 * 864e5)));
    markActive();
    setTimeout(confetti, 80);
  }
  const total = L.steps.filter(s => !['coach', 'intro', 'review', 'gram', 'shadow'].includes(s.type)).length;
  const lines = ['Krásná práce! Každý den kousek a půjde to samo.', 'Hotovo! Mozek si teď nová slovíčka uloží.', 'Zvládnuto! Zítra to bude zase o kousek lehčí.', 'Super! Na pomalé tempo není nic špatného.'];
  view.innerHTML = `<section class="page center lesson-end">
    <div class="big-emoji">${lang === 'ja' ? '🌸' : '🌟'}</div>
    <h1>Lekce hotová${L.ctx.voc ? ', ' + esc(L.ctx.voc) : ''}!</h1>
    <p class="muted">${pick(lines)}</p>
    <div class="stats two-col">
      <div class="stat"><b>+${L.xp}</b><span>bodů</span></div>
      <div class="stat"><b>${L.right}/${total}</b><span>správně</span></div>
    </div>
    ${L.ctx.weekly ? weeklyEnd(lang) : coachEnd()}
    <button class="btn primary wide" data-l="quit">Hotovo</button></section>`;
  bind();
}

function bind() {
  const { onExit, sayWord, say, lang } = L.ctx;
  L.ctx.view.querySelectorAll('[data-l]').forEach(el => el.onclick = () => {
    const st = L.steps[L.i], a = el.dataset.l;
    if (a === 'quit') { L = null; onExit(); return; }
    if (a === 'next') { L.i++; L.spoken = false; prepare(); return renderLesson(); }
    if (a === 'sayw') return sayWord(st.w);
    if (a === 'sayp') return say(st.p.t);
    if (a === 'phr') {
      const g = +el.dataset.g, ps = store.get('phrSrs.' + lang, {});
      ps[st.p.t] = schedule(ps[st.p.t], g); store.set('phrSrs.' + lang, ps);
      award(g ? 2 : 1);
      L.i++; L.spoken = false; prepare(); return renderLesson();
    }
    if (a === 'says') return say(st.s.t);
    if (a === 'flip') { L.flipped = true; if (st.type === 'phr' && L.ctx.settings.autoSpeak) say(st.p.t); return renderLesson(); }
    if (a === 'rev') {
      const g = +el.dataset.g, data = store.get(SK(), {});
      if (!g) L.miss.push(st.w);
      data[st.w.id] = schedule(data[st.w.id], g);
      store.set(SK(), data);
      award(g ? 2 : 1);
      L.i++; L.spoken = false; prepare(); return renderLesson();
    }
    if (a === 'learn') {
      const data = store.get(SK(), {});
      if (!data[st.w.id]) {
        data[st.w.id] = schedule(null, 2);
        store.set(SK(), data);
        store.set('new.' + lang, { day: today(), n: newToday(lang) + 1 });
        logHist(lang, 'nw');
      }
      award(3);
      L.i++; L.spoken = false; prepare(); return renderLesson();
    }
    if (a === 'shskip') { if (L.answered) return; feedback(false); L.msg = 'Nevadí – věta se ti brzy vrátí a zkusíme to znovu.'; return renderLesson(); }
    if (a === 'shdone') { award(3); L.i++; L.spoken = false; prepare(); return renderLesson(); }
    if (a === 'mic') {
      if (L.listening) return;
      L.listening = true; L.msg = ''; renderLesson();
      const tag = lang === 'ja' ? 'ja-JP' : L.ctx.settings.enVoice;
      listen(tag).then(alts => {
        if (!L || L.steps[L.i] !== st) return;
        st.tries = (st.tries || 0) + 1;
        st.sh = shadowCheck(st.s, alts, lang);
        if (st.sh.pct === 100) { feedback(st.tries === 1); if (st.tries > 1) L.msg = `Napoprvé to nesedělo, na ${st.tries}. pokus přesně ✓ Věta se ti vrátí k opakování.`; }
      }).catch(() => { if (L) { L.msg = 'Mikrofon teď nejde – zkus to znovu, nebo větu přeskoč.'; } })
        .finally(() => { if (L && L.steps[L.i] === st) { L.listening = false; renderLesson(); } });
      return;
    }
    if (L.answered) return;
    if (a === 'whint') { st.hint = (st.hint || 0) + 1; L.hints++; return renderLesson(); }
    if (a === 'wcheck' || a === 'wskip') {
      const val = a === 'wskip' ? '' : (L.ctx.view.querySelector('#wIn')?.value || '').trim();
      if (a === 'wcheck' && !val) return;
      const sent = st.type !== 'spell', w = st.w;
      const answers = sent ? [st.s.t, st.s.tokens.join('')] : lang === 'ja' ? [w.kana, w.t] : enAnswers(w);
      const r = a === 'wskip' ? { ok: false } : checkTyped(val, answers, lang, { ro: sent ? st.s.ro : w.ro });
      // věty přísně: překlep ani chyba neprojde – ukážu, která slova nesedí, a necháš si to opravit
      if (sent && a === 'wcheck' && !(r.ok && !r.typo)) {
        st.tries = (st.tries || 0) + 1; L.draft = val;
        L.wdiff = typedDiff(val, st.s, lang);
        return renderLesson();
      }
      if (sent && st.tries) { L.typed = val; feedback(false); L.msg = `Teď přesně ✓ (na ${st.tries + 1}. pokus) – věta se ti vrátí k opakování.`; L.wdiff = null; say(st.s.t); return renderLesson(); }
      L.wdiff = null;
      L.typed = val; feedback(r.ok);
      if (r.typo) { L.typo = true; L.msg = 'Uznávám – jen drobný překlep. Podívej se na přesný tvar.'; }
      if (!sent && !r.ok) { const data = store.get(SK(), {}); data[w.id] = schedule(data[w.id], 0); store.set(SK(), data); }
      if (sent) say(st.s.t); else sayWord(w);
      return renderLesson();
    }
    if (a === 'dpeek') { st.peek = st.used = true; return renderLesson(); }
    if (a === 'dclear') { const cv = L.ctx.view.querySelector('#wCanvas'); cv?.getContext('2d').clearRect(0, 0, cv.width, cv.height); return; }
    if (a === 'dshow') { st.shown = true; L.ctx.view.querySelector('#wGhost')?.classList.remove('hid'); const b = el; b.outerHTML = `<button class="btn primary wide" data-l="dnext">${(st.ci || 0) + 1 < [...st.w.t].length ? 'Další znak ➜' : 'Hotovo ➜'}</button>`; bind(); return; }
    if (a === 'dnext') { st.ci = (st.ci || 0) + 1; st.shown = st.peek = false; if (st.ci >= [...st.w.t].length) sayWord(st.w); return renderLesson(); }
    if (a === 'dgrade') { const ok = el.dataset.v === '1'; feedback(ok); if (KJ.test(st.w.t) || st.weak) noteWeak(lang, 'kanji', st.w.id, ok && !st.used); if (ok && st.used) L.msg = 'Dobře – příště to zkus bez předlohy.'; if (!ok) { const data = store.get(SK(), {}); data[st.w.id] = schedule(data[st.w.id], 0); store.set(SK(), data); } return renderLesson(); }
    if (a === 'kpick') { L.pickedId = el.dataset.id; feedback(el.dataset.id === st.w.id); noteWeak(lang, 'kanji', st.w.id, el.dataset.id === st.w.id); sayWord(st.w); return renderLesson(); }
    if (a === 'pick') { L.pickedId = el.dataset.id; feedback(el.dataset.id === st.w.id); sayWord(st.w); return renderLesson(); }
    if (a === 'ch') { L.pickedK = +el.dataset.k; feedback(st.opts[L.pickedK] === st.s); if (st.type === 'choose') say(st.s.t); return renderLesson(); }
    if (a === 'bld') { const p = st.pool.find(x => x.k === +el.dataset.k); if (!L.built.includes(p)) L.built.push(p); return renderLesson(); }
    if (a === 'hint') {
      st.hint = (st.hint || 0) + 1; L.hints++;
      if (st.hint >= 2) { // položit další správné slovo
        const norm = t => t.toLowerCase().replace(/[.,!?。、？！]/g, '');
        const ok = []; for (let i = 0; i < L.built.length && norm(L.built[i].t) === norm(st.s.tokens[i]); i++) ok.push(L.built[i]);
        const want = st.s.tokens[ok.length], p = want && st.pool.find(x => norm(x.t) === norm(want) && !ok.includes(x));
        if (p) L.built = [...ok, p];
      }
      return renderLesson();
    }
    if (a === 'unb') { L.built = L.built.filter(b => b.k !== +el.dataset.k); return renderLesson(); }
    if (a === 'check') {
      const norm = t => t.toLowerCase().replace(/[.,!?。、？！]/g, '');
      feedback(L.built.map(b => norm(b.t)).join(' ') === st.s.tokens.map(norm).join(' '));
      say(st.s.t);
      return renderLesson();
    }
  });
}

export function lessonActive() { return !!L; }
// psací pole: zachovat rozepsaný text, Enter = zkontrolovat
function bindTyping() {
  const inp = L?.ctx.view.querySelector('#wIn'); if (!inp) return;
  inp.value = L.draft || '';
  inp.oninput = () => { L.draft = inp.value; };
  inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); L.ctx.view.querySelector('[data-l="wcheck"]')?.click(); } };
  setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch { } }, 60);
}
// slovíčko, ze kterého token pochází (i v jiném tvaru) – pro čtení a furiganu
export function wordOf(tok, lang) { const t = tnorm(tok, lang), m = glossIndex(lang); return m.get(t) || (lang === 'ja' && /^[おご]/.test(t) ? m.get(t.slice(1)) : null) || null; }
// japonský token s kandži a furiganou (<ruby>), když to jde bezpečně odvodit ze slovíčka
export function furigana(tok) {
  if (tok.length < 2) return null; // jednoslabičné (ご = „po“, ne 五) raději bez kandži
  const w = wordOf(tok, 'ja'); if (!w || !KJ.test(w.t)) return null;
  const kana = (w.kana || '').replace(/ /g, ''), oku = (w.t.match(/[぀-ゟ]+$/) || [''])[0], kj = w.t.slice(0, w.t.length - oku.length);
  if (/[぀-ヿ]/.test(kj)) return null; // kandži s kanou uprostřed (歯を磨く) – raději nechat kanou
  const read = kana.slice(0, kana.length - oku.length);
  if (!read || !tok.startsWith(read)) return null;
  return { kj, read, rest: tok.slice(read.length) };
}
export { knownTokens, coverage, PART, glossHtml, tnorm, FREE_SET, glossOf };
