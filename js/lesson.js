// Denní lekce: opakování, nová slova, obrázky, skládání vět, překlad a poslech vět.
import { LANGS, SENTENCES, GRAMMAR } from './data.js';
import { listen, canListen, normalize } from './speech.js';
import { schedule, isDue, today } from './srs.js';
import { store } from './store.js';
import { addXp } from './profile.js';
import { ICON_SPEAK } from './chat.js';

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
export const PACE = { slow: { lesson: 3, day: 10 }, normal: { lesson: 5, day: 20 }, fast: { lesson: 8, day: 40 } };
// „Chci dnes ještě víc slov“ – navýšení jen pro dnešek
export function bonusToday(lang) { const b = store.get('bonus.' + lang, {}); return b.day === today() ? b.n || 0 : 0; }
export function addBonus(lang, n) { store.set('bonus.' + lang, { day: today(), n: bonusToday(lang) + n }); }

export function startLesson(ctx) {
  const { lang, settings } = ctx;
  const words = LANGS[lang].words, data = store.get('srs.' + lang, {});
  const short = settings.lessonLen !== 'normal';
  const steps = [];

  shuffle(words.filter(w => isDue(data[w.id]))).slice(0, short ? 5 : 10).forEach(w => steps.push({ type: 'review', w }));

  // moje uložené věty z překladače – nejvýš 2 k opakování
  const psrs = store.get('phrSrs.' + lang, {});
  shuffle(store.get('phrases.' + lang, []).filter(p => p && p.t && (!psrs[p.t] || isDue(psrs[p.t])))).slice(0, 2).forEach(p => steps.push({ type: 'phr', p }));

  const newLeft = Math.max(0, settings.newPerDay + bonusToday(lang) - newToday(lang));
  // vybraná témata (Slovíčka → Co se chci učit); když jsou hotová, jde se dál podle kurzu
  const focus = store.get('focus.' + lang, []);
  let freshPool = words.filter(w => !data[w.id] && focus.includes(w.cat));
  if (!freshPool.length) freshPool = words.filter(w => !data[w.id]);
  const perLesson = PACE[settings.pace]?.lesson ?? 3;
  const fresh = freshPool.slice(0, Math.min(perLesson, newLeft));
  // rozjeté lekce kurzu = okruhy, ze kterých už něco umím (nebo se právě začínají)
  const started = new Set(words.filter(w => data[w.id]).map(w => w.cat));
  const shownGram = new Set();
  fresh.forEach(w => {
    if (!started.has(w.cat) && !shownGram.has(w.cat) && GRAMMAR[lang]?.[w.cat]) { shownGram.add(w.cat); steps.push({ type: 'gram', cat: w.cat }); }
    steps.push({ type: 'intro', w });
  });
  fresh.forEach(w => started.add(w.cat));
  const learned = words.filter(w => data[w.id]?.reps > 0);
  const picPool = [...fresh, ...shuffle(learned)].filter(w => w.pic).slice(0, short ? 3 : 5);
  shuffle(picPool).forEach(w => steps.push({ type: 'pic', w }));

  // věty jen takové, jejichž slova už znám (naučená + dnešní nová); jinak by skládání bylo hádání
  const known = knownTokens(lang, [...learned, ...fresh]);
  const nBuild = short ? 1 : 2;
  const okS = SENTENCES[lang].filter(s => coverage(s, known, lang) === 1);
  const freshCats = new Set(fresh.map(w => w.cat));
  const sents = [...shuffle(okS.filter(s => s.unit && freshCats.has(s.unit))), ...shuffle(okS.filter(s => !(s.unit && freshCats.has(s.unit))))];
  L_known = known;
  const kinds = ['build', ...(nBuild > 1 ? ['build'] : []), 'choose', 'hear', 'shadow'];
  kinds.slice(0, sents.length).forEach((type, k) => steps.push({ type, s: sents[k] }));

  L = { steps, i: 0, xp: 0, right: 0, answered: false, built: [], ctx };
  prepare();
  return L;
}

// slova, která uživatel zná; částice a malá slova se počítají jako známá
const FREE = {
  // částice, sponová slovesa a ukazovací slova – vysvětluje je gramatika, ne slovíčka
  ja: ('は が を に で と も の へ か ね よ や な より から まで です ですか でした でしょう ではない じゃない だ だよ ' +
    'ます ません ました ましょう います いません いました いる ある あります ありません ありました ない する します しません しました しましょう して した したい しない ' +
    'この その あの どの これ それ あれ どれ ここ そこ あそこ こと もの ' +
    'プラハ アンナ とうきょう ふじさん チェコ').split(' '),
  en: ("a an the is are am was were be been being i you he she it we they me him us them my your his her our their its to of and or but " +
    "in on at for with from by about this that these those there here not no do does did have has had will would shall should can could " +
    "let's some any more much many all very so too than what who how where when why which prague brno anna japan sparta").split(' '),
};
let L_known = null;
const FREE_SET = { ja: new Set(FREE.ja), en: new Set(FREE.en) };
const tnorm = (t, lang) => lang === 'en' ? t.toLowerCase().replace(/[.,!?;:"“”()]/g, '').replace(/’/g, "'") : t.replace(/[。、!?！？,.「」]/g, '');
// japonské časování: ze slovníkového tvaru udělá běžné tvary (のむ → のみます, のんで, のみたい, のまない…)
const IROW = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
const AROW = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
const TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
const MASU = ['ます', 'ません', 'ました', 'ましょう', 'ませんでした', 'たい', 'に', 'ながら'];
function conj(w, k) {
  const last = w.slice(-1);
  if (w.length >= 2 && last === 'い') { const s = w.slice(0, -1); ['く', 'くない', 'かった', 'くて', 'くなかった', 'そう'].forEach(x => k.add(s + x)); }
  if (w.length < 2 || !IROW[last]) return;
  const s = w.slice(0, -1);
  if (last === 'る') { MASU.forEach(x => k.add(s + x)); ['て', 'た', 'ない', 'なかった', 'られる'].forEach(x => k.add(s + x)); }
  const i = s + IROW[last], te = w === 'いく' ? 'いって' : s + TE[last];
  MASU.forEach(x => k.add(i + x)); k.add(te); k.add(te.slice(0, -1) + (te.endsWith('で') ? 'だ' : 'た'));
  k.add(s + AROW[last] + 'ない'); k.add(s + AROW[last] + 'なかった'); k.add(te + 'いる'); k.add(te + 'います');
}
function knownTokens(lang, ws) {
  const k = new Set(FREE[lang]);
  ws.forEach(w => (lang === 'ja' ? [w.t, ...(w.kana || '').split(' ')] : w.t.split(/[ /]+/)).forEach(t => {
    t = t && tnorm(t, lang); if (!t) return; k.add(t);
    if (lang === 'ja') { conj(t, k); if (t.endsWith('する')) conj(t, k), conj('する', k); }
  }));
  if (lang === 'ja') { conj('する', k); if (k.has('くる')) ['きます', 'きません', 'きました', 'きて', 'きた', 'こない', 'きたい'].forEach(x => k.add(x)); }
  return k;
}
const IRREG = { has: 'have', had: 'have', got: 'get', went: 'go', gone: 'go', came: 'come', saw: 'see', seen: 'see', ate: 'eat', drank: 'drink', bought: 'buy',
  told: 'tell', took: 'take', taken: 'take', gave: 'give', found: 'find', made: 'make', said: 'say', thought: 'think', left: 'leave', met: 'meet', won: 'win',
  lost: 'lose', felt: 'feel', paid: 'pay', sent: 'send', wrote: 'write', written: 'write', spoke: 'speak', broke: 'break', forgot: 'forget', knew: 'know',
  slept: 'sleep', bit: 'bite', better: 'good', best: 'good', worse: 'bad', worst: 'bad', children: 'child', people: 'person', men: 'man', women: 'woman' };
function enKnown(t, known) {
  if (known.has(t)) return true;
  if (t.includes("'")) { // I've, isn't, can't, Let's…
    const neg = { "can't": 'can', "won't": 'will', "don't": 'do', "doesn't": 'does', "didn't": 'did', "isn't": 'is', "aren't": 'are', "wasn't": 'was', "haven't": 'have' };
    return neg[t] ? true : enKnown(t.split("'")[0], known);
  }
  if (IRREG[t] && known.has(IRREG[t])) return true;
  const c = [t.replace(/s$/, ''), t.replace(/es$/, ''), t.replace(/ies$/, 'y'), t.replace(/ied$/, 'y'), t.replace(/ed$/, ''), t.replace(/d$/, ''), t.replace(/ing$/, ''),
    t.replace(/ing$/, 'e'), t.replace(/(.)\1ing$/, '$1'), t.replace(/(.)\1ed$/, '$1'), t.replace(/er$/, ''), t.replace(/est$/, ''), t.replace(/r$/, ''), t.replace(/st$/, ''),
    t.replace(/(.)\1er$/, '$1'), t.replace(/(.)\1est$/, '$1'), t.replace(/ier$/, 'y'), t.replace(/iest$/, 'y'), t.replace(/ly$/, ''), t.replace(/ily$/, 'y')];
  return c.some(x => x !== t && x.length > 2 && known.has(x) && !FREE_SET.en.has(x));
}
function tokKnown(t, known, lang) {
  t = tnorm(t, lang); if (!t || known.has(t)) return true;
  if (lang === 'en') return enKnown(t, known);
  if (/^[おご]/.test(t) && known.has(t.slice(1))) return true; // おなまえ, おしごと
  if (/[0-9０-９]/.test(t)) return true;
  return false;
}
// věta se hodí, když znám všechna slova a aspoň jedno z nich je opravdové slovíčko (ne jen gramatika)
function coverage(s, known, lang) { const t = s.tokens; if (t.every(x => FREE_SET[lang].has(tnorm(x, lang)))) return 0; return t.filter(x => tokKnown(x, known, lang)).length / t.length; }

function newToday(lang) {
  const n = store.get('new.' + lang, { day: 0, n: 0 });
  return n.day === today() ? n.n : 0;
}

function prepare() {
  const st = L.steps[L.i];
  if (!st) return;
  const lang = L.ctx.lang, words = LANGS[lang].words;
  L.answered = false; L.ok = null; L.flipped = false; L.built = []; L.msg = ''; L.listening = false;
  if (st.type === 'pic') {
    st.opts = shuffle([st.w, ...shuffle(words.filter(x => x.pic && x.id !== st.w.id && x.pic !== st.w.pic && x.cz !== st.w.cz)).slice(0, 3)]);
  }
  if (st.type === 'build') {
    // přidáme 1–2 slova navíc, ať to není úplně zadarmo
    const other = SENTENCES[lang].filter(s => s !== st.s).flatMap(s => s.tokens).filter(t => !st.s.tokens.includes(t));
    const extra = shuffle(L_known ? other.filter(t => tokKnown(t, L_known, lang)) : other).slice(0, 2);
    st.pool = shuffle([...st.s.tokens, ...extra].map((t, k) => ({ t, k })));
  }
  if (st.type === 'choose' || st.type === 'hear') {
    st.opts = shuffle([st.s, ...shuffle(SENTENCES[lang].filter(s => s !== st.s)).slice(0, 2)]);
  }
}

function award(n) { L.xp += n; addXp(L.ctx.lang, n); }

function feedback(ok) {
  L.answered = true; L.ok = ok;
  const cur = L.steps[L.i]; if (cur?.w) L.ctx.noteAnswer?.(cur.w.id, ok);
  if (ok) { L.right++; award(3); L.msg = L.ctx.lang === 'ja' && Math.random() < 0.35 ? pick(PRAISE_JA) : pick(PRAISE); }
  else { award(1); L.msg = pick(COMFORT); }
}

const sentText = s => s.t;
function sentFace(s, lang, romaji) {
  return `<div class="sent">${esc(s.t)}</div>${lang === 'ja' && romaji ? `<div class="ro">${esc(s.ro)}</div>` : ''}`;
}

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

  if (st.type === 'review') {
    body = `<p class="lesson-kind">Vzpomeneš si?</p>
      <div class="flash lesson-card ${L.flipped ? 'flipped' : ''}">
        <div class="pic">${st.w.pic}</div>${wordFace(st.w, true)}
        ${L.flipped ? `<div class="divider"></div><div class="answer">${esc(st.w.cz)}</div>${tipBox(st.w)}` : ''}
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
      </div>
      <button class="btn primary wide" data-l="learn">Zapamatuji si ho</button>`;
  } else if (st.type === 'gram') {
    body = `<p class="lesson-kind">Nová lekce 📘</p>
      <div class="gram-card"><h2>${esc(st.cat)}</h2><p>${esc(GRAMMAR[lang][st.cat])}</p></div>
      <button class="btn primary wide" data-l="next">Rozumím, jdeme na slovíčka</button>`;
  } else if (st.type === 'shadow') {
    body = `<p class="lesson-kind">Zopakuj nahlas 🗣️</p>
      <div class="quiz-card shadow-card"><button class="play" data-l="says" aria-label="Přehrát">${ICON_SPEAK}</button>
        ${sentFace(st.s, lang, settings.romaji)}<p class="muted">${esc(st.s.cz)}</p>
        <p class="muted small">Poslechni si větu a řekni ji po telefonu nahlas. Nikdo neposlouchá 🙂</p></div>
      ${L.msg ? `<div class="fb ${L.ok ? 'good' : 'soft'}">${esc(L.msg)}</div>` : ''}
      ${canListen() ? `<button class="btn soft wide" data-l="mic">🎤 ${L.listening ? 'Poslouchám…' : 'Zkusit s mikrofonem'}</button>` : ''}
      <button class="btn primary wide" data-l="shdone">Zopakováno ✓</button>`;
  } else if (st.type === 'pic') {
    body = `<p class="lesson-kind">Co je na obrázku?</p>
      <div class="quiz-card"><div class="bigpic">${st.w.pic}</div>${L.answered ? `<p class="muted">${esc(st.w.cz)}</p>` : ''}</div>
      <div class="opts">${st.opts.map(o => {
        const c = L.answered ? (o.id === st.w.id ? 'right' : (o.id === L.pickedId ? 'wrong' : '')) : '';
        return `<button class="opt ${c}" data-l="pick" data-id="${o.id}">${lang === 'ja' ? `<span class="oj">${esc(o.t)}</span><small>${esc(o.kana)}${settings.romaji ? ' · ' + esc(o.ro) : ''}</small>` : esc(o.t)}</button>`;
      }).join('')}</div>${fb}${L.answered ? next : ''}`;
  } else if (st.type === 'build') {
    const used = new Set(L.built.map(b => b.k));
    body = `<p class="lesson-kind">Slož větu</p>
      <div class="quiz-card"><p class="cz-sent">${esc(st.s.cz)}</p></div>
      <div class="slots ${L.answered ? (L.ok ? 'ok' : 'no') : ''}">${L.built.map(b => `<button class="tok on" data-l="unb" data-k="${b.k}">${esc(b.t)}</button>`).join('') || '<span class="muted small">Klepej na slova dole…</span>'}</div>
      ${L.answered ? `${!L.ok ? `<div class="solution">${sentFace(st.s, lang, settings.romaji)}</div>` : (lang === 'ja' && settings.romaji ? `<div class="ro center-text">${esc(st.s.ro)}</div>` : '')}${fb}${next}`
        : `<div class="pool">${st.pool.map(p => `<button class="tok ${used.has(p.k) ? 'used' : ''}" data-l="bld" data-k="${p.k}">${esc(p.t)}</button>`).join('')}</div>
           <button class="btn primary wide" data-l="check" ${L.built.length ? '' : 'disabled'}>Zkontrolovat</button>`}`;
  } else if (st.type === 'choose') {
    body = `<p class="lesson-kind">Jak se to řekne?</p>
      <div class="quiz-card"><p class="cz-sent">${esc(st.s.cz)}</p></div>
      <div class="opts">${st.opts.map((o, k) => {
        const c = L.answered ? (o === st.s ? 'right' : (k === L.pickedK ? 'wrong' : '')) : '';
        return `<button class="opt ${c}" data-l="ch" data-k="${k}">${esc(sentText(o))}${lang === 'ja' && settings.romaji ? `<small>${esc(o.ro)}</small>` : ''}</button>`;
      }).join('')}</div>${fb}${L.answered ? next : ''}`;
  } else if (st.type === 'hear') {
    body = `<p class="lesson-kind">Co zaznělo?</p>
      <div class="quiz-card"><button class="play" data-l="says" aria-label="Přehrát">${ICON_SPEAK}</button>
        ${L.answered ? sentFace(st.s, lang, settings.romaji) : '<p class="muted small">Klepni pro další přehrání</p>'}</div>
      <div class="opts">${st.opts.map((o, k) => {
        const c = L.answered ? (o === st.s ? 'right' : (k === L.pickedK ? 'wrong' : '')) : '';
        return `<button class="opt ${c}" data-l="ch" data-k="${k}">${esc(o.cz)}</button>`;
      }).join('')}</div>${fb}${L.answered ? next : ''}`;
  }
  view.innerHTML = `<section class="page lesson">${head}${body}</section>`;
  bind();
  if (!L.spoken) {
    L.spoken = true;
    if ((st.type === 'intro' || st.type === 'review') && settings.autoSpeak) sayWord(st.w);
    if (st.type === 'hear' || st.type === 'shadow') say(st.s.t);
  }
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
  const total = L.steps.filter(s => !['intro', 'review', 'gram', 'shadow'].includes(s.type)).length;
  const lines = ['Krásná práce! Každý den kousek a půjde to samo.', 'Hotovo! Mozek si teď nová slovíčka uloží.', 'Zvládnuto! Zítra to bude zase o kousek lehčí.', 'Super! Na pomalé tempo není nic špatného.'];
  view.innerHTML = `<section class="page center lesson-end">
    <div class="big-emoji">${lang === 'ja' ? '🌸' : '🌟'}</div>
    <h1>Lekce hotová${L.ctx.voc ? ', ' + esc(L.ctx.voc) : ''}!</h1>
    <p class="muted">${pick(lines)}</p>
    <div class="stats two-col">
      <div class="stat"><b>+${L.xp}</b><span>bodů</span></div>
      <div class="stat"><b>${L.right}/${total}</b><span>správně</span></div>
    </div>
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
      const g = +el.dataset.g, data = store.get('srs.' + lang, {});
      data[st.w.id] = schedule(data[st.w.id], g);
      store.set('srs.' + lang, data);
      award(g ? 2 : 1);
      L.i++; L.spoken = false; prepare(); return renderLesson();
    }
    if (a === 'learn') {
      const data = store.get('srs.' + lang, {});
      if (!data[st.w.id]) {
        data[st.w.id] = schedule(null, 2);
        store.set('srs.' + lang, data);
        store.set('new.' + lang, { day: today(), n: newToday(lang) + 1 });
      }
      award(3);
      L.i++; L.spoken = false; prepare(); return renderLesson();
    }
    if (a === 'shdone') { award(3); L.i++; L.spoken = false; prepare(); return renderLesson(); }
    if (a === 'mic') {
      if (L.listening) return;
      L.listening = true; L.msg = ''; renderLesson();
      const target = normalize(st.s.t), tag = lang === 'ja' ? 'ja-JP' : L.ctx.settings.enVoice;
      listen(tag).then(alts => {
        if (!L || L.steps[L.i] !== st) return;
        const ok = alts.some(a => normalize(a) === target);
        L.ok = ok;
        L.msg = ok ? pick(PRAISE) + ' Výslovnost sedí.' : `Telefon slyšel: „${alts[0] || '…'}“. Nevadí – rozpoznávání není dokonalé, hlavně že mluvíš.`;
      }).catch(() => { if (L) { L.ok = false; L.msg = 'Mikrofon teď nejde – nevadí, stačí to říct nahlas.'; } })
        .finally(() => { if (L && L.steps[L.i] === st) { L.listening = false; renderLesson(); } });
      return;
    }
    if (L.answered) return;
    if (a === 'pick') { L.pickedId = el.dataset.id; feedback(el.dataset.id === st.w.id); sayWord(st.w); return renderLesson(); }
    if (a === 'ch') { L.pickedK = +el.dataset.k; feedback(st.opts[L.pickedK] === st.s); if (st.type === 'choose') say(st.s.t); return renderLesson(); }
    if (a === 'bld') { const p = st.pool.find(x => x.k === +el.dataset.k); if (!L.built.includes(p)) L.built.push(p); return renderLesson(); }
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
