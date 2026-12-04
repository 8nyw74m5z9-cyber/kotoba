// Hry → „Na cesty“ (poslech do sluchátek: slovo → pauza → překlad) a „Gramatika“ (trenažér časování,
// částic, nepravidelných sloves a malých slov). Obojí bere hlavně to, co už uživatel umí.
import { SENTENCES } from './data.js';
import { TENSES, TENSES_JA } from './tenses.js';
import { explainHTML } from './grammarinfo.js';
import { knownTokens, coverage, PART, glossHtml, tnorm } from './lesson.js';

let C = null;
export function initPractice(ctx) { C = ctx; }
export const PRACTICE_MODES = [['walk', 'Na cesty'], ['gram', 'Gramatika']];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const sleep = ms => new Promise(r => setTimeout(r, ms));
const learned = () => { const d = C.srs(); return C.L().words.filter(w => d[w.id]?.reps > 0); };
const rerender = () => { if (C.S.tab === 'listen') C.renderListen(); else if (C.S.tab === 'cards') C.renderCards(); };

// =====================================================================
// NA CESTY – poslech bez koukání: cizí slovo, pauza, česky, ještě jednou cizí
// =====================================================================
const W = { kind: 'words', quiz: false, run: false, i: 0, list: [], cur: null, lang: null, token: 0, lock: null };

function walkList() {
  const lang = C.S.lang;
  if (W.kind === 'sents') {
    const k = knownTokens(lang, learned());
    let l = SENTENCES[lang].filter(s => coverage(s, k, lang) === 1);
    if (l.length < 8) l = [...new Set([...l, ...SENTENCES[lang].slice(0, 20)])]; // začátečník: věty z prvních lekcí
    return shuffle(l).slice(0, 30).map(s => ({ t: s.t, read: s.t, cz: s.cz, sub: lang === 'ja' ? s.ro : '' }));
  }
  let ws = learned();
  const d = C.srs();
  if (ws.length < 5) ws = [...ws, ...C.L().words.filter(w => !d[w.id]).slice(0, 15)]; // začátečník: slova z nejbližších lekcí
  return shuffle(ws).slice(0, 40).map(w => ({ t: w.t, read: lang === 'ja' ? w.kana : w.t, cz: w.cz, sub: lang === 'ja' ? (w.kana !== w.t ? w.kana + ' · ' : '') + (w.ro || '') : '' }));
}

export function renderWalk() {
  if (W.lang !== C.S.lang) { stopWalk(); W.list = []; W.lang = C.S.lang; }
  const it = W.cur;
  const seg = `<div class="seg">${[['words', 'Slovíčka'], ['sents', 'Věty']].map(([v, n]) => `<button class="${W.kind === v ? 'on' : ''}" data-p="wkind" data-v="${v}">${n}</button>`).join('')}</div>`;
  const body = `<p class="muted center-text">Nasaď sluchátka a jdi. Aplikace řekne ${C.S.lang === 'ja' ? 'japonsky' : 'anglicky'}, nechá chvilku na zopakování a pak řekne česky.</p>
    ${seg}
    <label class="check-row"><input type="checkbox" data-p="wquiz" ${W.quiz ? 'checked' : ''}> Zkoušej mě – nejdřív česky, pak čas si vzpomenout</label>
    <div class="quiz-card walk-card" id="walkCard">
      ${it ? `<div class="sent big">${esc(it.t)}</div>${it.sub ? `<div class="ro">${esc(it.sub)}</div>` : ''}<p class="muted">${esc(it.cz)}</p><p class="small muted">${W.i} / ${W.list.length}</p>`
        : `<div class="big-emoji">🎧</div><p class="muted">${W.list.length ? 'Pozastaveno' : 'Připraveno'}</p>`}
    </div>
    <div class="two"><button class="btn primary" data-p="${W.run ? 'wpause' : 'wplay'}">${W.run ? '⏸ Pauza' : '▶ Spustit'}</button><button class="btn soft" data-p="wnext" ${W.run ? '' : 'disabled'}>⏭ Další</button></div>
    <p class="muted small center-text">Displej nech zapnutý – iPhone při zamčení poslech zastaví. Aplikace se ho snaží držet rozsvícený.</p>`;
  return { title: 'Na cesty', body };
}

async function keepAwake(on) {
  try {
    if (on && 'wakeLock' in navigator && !W.lock) { W.lock = await navigator.wakeLock.request('screen'); W.lock.addEventListener?.('release', () => { W.lock = null; }); }
    if (!on && W.lock) { await W.lock.release(); W.lock = null; }
  } catch { W.lock = null; }
}
function stopWalk() { W.run = false; W.token++; try { speechSynthesis.cancel(); } catch { } keepAwake(false); }
const alive = tok => W.run && W.token === tok && document.getElementById('walkCard');

async function walkLoop(tok) {
  while (alive(tok)) {
    if (W.i >= W.list.length) { W.list = walkList(); W.i = 0; if (!W.list.length) { stopWalk(); C.toast('Zatím nemáš co poslouchat – udělej pár lekcí.'); return rerender(); } }
    const it = W.list[W.i++]; W.cur = it; rerender();
    const target = () => C.say(it.read), czech = () => C.speakCz(it.cz);
    const gap = W.kind === 'sents' ? 2600 : 1800;
    if (W.quiz) {
      await czech(); if (!alive(tok)) return; await sleep(gap + 1200); if (!alive(tok)) return;
      await target(); if (!alive(tok)) return; await sleep(1200); if (!alive(tok)) return; await target();
    } else {
      await target(); if (!alive(tok)) return; await sleep(gap); if (!alive(tok)) return;
      await czech(); if (!alive(tok)) return; await sleep(900); if (!alive(tok)) return; await target();
    }
    if (!alive(tok)) return;
    C.xp(1); await sleep(1600);
  }
  if (!document.getElementById('walkCard')) stopWalk();
}

function walkAct(a, el) {
  if (a === 'wkind') { stopWalk(); W.kind = el.dataset.v; W.list = []; W.cur = null; return rerender(); }
  if (a === 'wquiz') { W.quiz = el.checked; return; }
  if (a === 'wplay') {
    if (!W.list.length || W.i >= W.list.length) { W.list = walkList(); W.i = 0; }
    if (!W.list.length) return C.toast(W.kind === 'sents' ? 'Věty přijdou, až budeš mít naučená slova.' : 'Zatím tu nic není.');
    W.run = true; const tok = ++W.token; keepAwake(true); C.markActive();
    // iOS: první promluva musí zaznít přímo v ťuknutí – proto první slovo spouštíme hned
    walkLoop(tok); return;
  }
  if (a === 'wpause') { stopWalk(); return rerender(); }
  if (a === 'wnext') { const run = W.run; stopWalk(); if (run) { W.run = true; const tok = ++W.token; keepAwake(true); walkLoop(tok); } return; }
}

// =====================================================================
// GRAMATIKA – trenažér
// =====================================================================
const G = { mode: null, q: null, score: [0, 0], lang: null };
const U_I = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
const U_A = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
const U_TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
const EI = new Set('えけげせぜてでねへべぺめれいきぎしじちぢにひびぴみり');
// slovesa na -iru/-eru, která se přesto časují jako „u-slovesa“
const GODAN_RU = /^(帰る|入る|知る|切る|走る|要る|喋る|減る|蹴る|滑る|参る|限る|散る|握る|焦る|茂る|湿る|混じる|交じる|かえる|はいる|しる|はしる)$/;
const FORMS = [['ます', 'zdvořile (přítomný čas)'], ['ません', 'zápor, zdvořile'], ['ました', 'minulý čas, zdvořile'], ['て', 'tvar -te (a… / prosím…)'], ['たい', 'chci (dělat)'], ['ない', 'zápor, hovorově']];

function verbInfo(w) {
  const kana = (w.kana || '').replace(/ /g, ''), cz = w.cz.split(/[,(;]/)[0].trim().replace(/ s[ei]$/, '');
  // české infinitivy končí na -t (dělat, jít); vyřadit čísla a podstatná jména na -ost
  if (!/[うくぐすつぬぶむる]$/.test(kana) || /(です|ます|ょう|ゅう|ゃう)$/.test(kana) || kana.length < 2) return null;
  if (!/t$/.test(cz) || /ost$/.test(cz) || /^(pět|šest|devět|deset|dvacet|třicet|čtyřicet|padesát|šedesát|sedmdesát|osmdesát|devadesát)/.test(cz)) return null;
  if (/[^aeiouyáéíóúůýě]st$/.test(cz) === false && /st$/.test(cz) && !/(jíst|číst|růst|krást|vést|plést|kvést|příst|sníst|přečíst|vyrůst)$/.test(cz)) return null;
  if (/する$/.test(kana)) return { w, kana, type: 'suru', stem: kana.slice(0, -2) };
  if (/(^|[^ら])くる$/.test(kana) && /来る$/.test(w.t)) return { w, kana, type: 'kuru', stem: kana.slice(0, -2) };
  const last = kana.slice(-1);
  if (last === 'る' && EI.has(kana.slice(-2, -1)) && !GODAN_RU.test(w.t) && !GODAN_RU.test(kana)) return { w, kana, type: 'ichidan', stem: kana.slice(0, -1) };
  return { w, kana, type: 'godan', stem: kana.slice(0, -1), last };
}
function conjugate(v, f, as = v.type) {
  const s = v.stem;
  if (as === 'suru') return s + { ます: 'します', ません: 'しません', ました: 'しました', て: 'して', たい: 'したい', ない: 'しない' }[f];
  if (as === 'kuru') return s + { ます: 'きます', ません: 'きません', ました: 'きました', て: 'きて', たい: 'きたい', ない: 'こない' }[f];
  if (as === 'ichidan') return s + { ます: 'ます', ません: 'ません', ました: 'ました', て: 'て', たい: 'たい', ない: 'ない' }[f];
  const last = v.last || v.kana.slice(-1);
  if (f === 'て') return /いく$/.test(v.kana) ? s.slice(0, -1) + 'いって' : s + U_TE[last];
  if (f === 'ない') return /^ある$/.test(v.kana) ? 'ない' : s + U_A[last] + 'ない';
  return s + U_I[last] + f;
}
function ruleText(v, f) {
  if (v.type === 'suru') return 'する je nepravidelné: します, しません, しました, して, したい, しない.';
  if (v.type === 'kuru') return 'くる je nepravidelné: きます, きません, きました, きて, きたい, こない.';
  if (v.type === 'ichidan') return `Sloveso na -iru/-eru: koncové る pryč a přidej ${f === 'て' ? 'て' : f} (たべる → たべ${f}).`;
  if (f === 'て') return { う: 'う/つ/る → って (かう → かって)', つ: 'う/つ/る → って (まつ → まって)', る: 'う/つ/る → って (かえる → かえって)', む: 'む/ぶ/ぬ → んで (のむ → のんで)', ぶ: 'む/ぶ/ぬ → んで (あそぶ → あそんで)', ぬ: 'む/ぶ/ぬ → んで (しぬ → しんで)', く: 'く → いて (かく → かいて); výjimka いく → いって', ぐ: 'ぐ → いで (およぐ → およいで)', す: 'す → して (はなす → はなして)' }[v.last] || '';
  if (f === 'ない') return 'Koncové -u se změní na -a + ない (のむ → のまない); u う je わ (かう → かわない).';
  return `Koncové -u se změní na -i a přidá se ${f} (のむ → のみ${f}).`;
}
function verbPool() {
  const all = C.L().words.map(verbInfo).filter(Boolean);
  const d = C.srs(), known = all.filter(v => d[v.w.id]?.reps > 0);
  return known.length >= 4 ? { pool: known, note: '' } : { pool: all.slice(0, 30), note: 'Zatím máš málo naučených sloves – beru slovesa z prvních lekcí.' };
}
function conjQ() {
  const { pool, note } = verbPool(), v = pick(pool), [f, label] = pick(FORMS);
  const right = conjugate(v, f);
  const alt = new Set([right]);
  // nejzrádnější chyba: časovat sloveso podle špatné skupiny (たべる → たべります)
  const wrongClass = ['godan', 'ichidan'].filter(t => t !== v.type && (v.type === 'godan' || v.type === 'ichidan'))
    .map(t => conjugate({ ...v, last: v.kana.slice(-1), stem: v.kana.slice(0, -1) }, f, t));
  for (const c of [...wrongClass, ...shuffle(FORMS.filter(x => x[0] !== f).map(x => conjugate(v, x[0])))]) if (c && !alt.has(c) && alt.size < 4) alt.add(c);
  return { kind: 'conj', v, f, label, right, opts: shuffle([...alt]), note, ans: null };
}
const PARTS_JA = ['は', 'が', 'を', 'に', 'で', 'の', 'へ', 'と', 'も', 'か'];
function sentPool(lang, filter) {
  const k = knownTokens(lang, learned());
  const ok = SENTENCES[lang].filter(s => filter(s) && coverage(s, k, lang) === 1);
  return ok.length >= 3 ? ok : SENTENCES[lang].filter(filter).slice(0, 60);
}
function partQ() {
  const s = pick(sentPool('ja', s => s.tokens.some(t => PARTS_JA.includes(t))));
  const idx = shuffle(s.tokens.map((t, i) => i).filter(i => PARTS_JA.includes(s.tokens[i])))[0], right = s.tokens[idx];
  const opts = shuffle([right, ...shuffle(PARTS_JA.filter(p => p !== right)).slice(0, 3)]);
  return { kind: 'part', s, idx, right, opts, ans: null };
}
const IRR = [['be', 'was / were', 'been', 'být'], ['go', 'went', 'gone', 'jít, jet'], ['have', 'had', 'had', 'mít'], ['do', 'did', 'done', 'dělat'], ['make', 'made', 'made', 'udělat, vyrobit'],
  ['eat', 'ate', 'eaten', 'jíst'], ['drink', 'drank', 'drunk', 'pít'], ['see', 'saw', 'seen', 'vidět'], ['come', 'came', 'come', 'přijít'], ['take', 'took', 'taken', 'vzít'],
  ['give', 'gave', 'given', 'dát'], ['get', 'got', 'got', 'dostat'], ['buy', 'bought', 'bought', 'koupit'], ['bring', 'brought', 'brought', 'přinést'], ['think', 'thought', 'thought', 'myslet'],
  ['say', 'said', 'said', 'říct'], ['tell', 'told', 'told', 'říct (někomu)'], ['know', 'knew', 'known', 'vědět, znát'], ['find', 'found', 'found', 'najít'], ['write', 'wrote', 'written', 'psát'],
  ['read', 'read', 'read', 'číst'], ['speak', 'spoke', 'spoken', 'mluvit'], ['sleep', 'slept', 'slept', 'spát'], ['meet', 'met', 'met', 'potkat'], ['leave', 'left', 'left', 'odejít'],
  ['pay', 'paid', 'paid', 'platit'], ['send', 'sent', 'sent', 'poslat'], ['forget', 'forgot', 'forgotten', 'zapomenout'], ['lose', 'lost', 'lost', 'ztratit'], ['win', 'won', 'won', 'vyhrát'],
  ['swim', 'swam', 'swum', 'plavat'], ['sing', 'sang', 'sung', 'zpívat'], ['run', 'ran', 'run', 'běžet'], ['begin', 'began', 'begun', 'začít'], ['break', 'broke', 'broken', 'rozbít'],
  ['choose', 'chose', 'chosen', 'vybrat'], ['fall', 'fell', 'fallen', 'spadnout'], ['feel', 'felt', 'felt', 'cítit'], ['fly', 'flew', 'flown', 'letět'], ['understand', 'understood', 'understood', 'rozumět'],
  ['teach', 'taught', 'taught', 'učit'], ['catch', 'caught', 'caught', 'chytit, stihnout'], ['sit', 'sat', 'sat', 'sedět'], ['stand', 'stood', 'stood', 'stát'], ['wear', 'wore', 'worn', 'nosit (oblečení)']];
function irrQ() {
  const [b, p, pp, cz] = pick(IRR), past = Math.random() < 0.6;
  const right = past ? p : pp, wrong = [b + (b.endsWith('e') ? 'd' : 'ed'), past ? pp : p, b + 's', b + 'ing'].filter(x => x !== right);
  return { kind: 'irr', b, cz, past, right, row: [b, p, pp], opts: shuffle([right, ...shuffle([...new Set(wrong)]).slice(0, 3)]), ans: null };
}
const GROUPS = [['a', 'an', 'the'], ['in', 'on', 'at', 'to', 'for', 'with', 'from'], ['is', 'are', 'am', 'was', 'were'], ['do', 'does', 'did', 'can', 'will']];
function fillQ() {
  const all = GROUPS.flat();
  const s = pick(sentPool('en', s => s.tokens.some(t => all.includes(tnorm(t, 'en')))));
  const idx = shuffle(s.tokens.map((t, i) => i).filter(i => all.includes(tnorm(s.tokens[i], 'en'))))[0];
  const right = tnorm(s.tokens[idx], 'en'), grp = GROUPS.find(g => g.includes(right));
  const opts = shuffle([right, ...shuffle(grp.filter(x => x !== right)).slice(0, 3)]);
  return { kind: 'fill', s, idx, right, opts, ans: null };
}
// ČASY – skládání vět v daném anglickém čase (tenses.js)
const tnormT = t => t.toLowerCase().replace(/[.,!?]/g, '');
function tenseQ() {
  const list = C.S.lang === 'ja' ? TENSES_JA : TENSES;
  const t = list.find(x => x.id === G.tense) || pick(list);
  let pair = pick(t.sents); if (pair === G.lastT && t.sents.length > 1) pair = t.sents.find(x => x !== pair);
  G.lastT = pair;
  const [cz, en, ro, wr] = pair.split('|'), toks = en.split(' '), have = new Set(toks.map(tnormT));
  const extra = shuffle((wr ? wr.split(',') : t.wrong).filter(w => !have.has(tnormT(w)))).slice(0, 2);
  return { kind: 'tense', t, cz, en, ro: ro || '', toks, pool: shuffle([...toks, ...extra].map((x, k) => ({ t: x, k }))), built: [], hint: false, ans: null };
}
const newQ = () => ({ conj: conjQ, part: partQ, irr: irrQ, fill: fillQ, tense: tenseQ }[G.mode]());

export function renderGram() {
  const lang = C.S.lang;
  if (G.lang !== lang) { G.lang = lang; G.mode = 'tense'; G.tense = 'mix'; G.q = null; G.score = [0, 0]; }
  if (!G.q) G.q = newQ();
  const q = G.q, modes = lang === 'ja' ? [['tense', 'Časy a tvary'], ['conj', 'Časování sloves'], ['part', 'Částice']] : [['tense', 'Časy'], ['irr', 'Nepravidelná slovesa'], ['fill', 'Doplň slovo']];
  const seg = `<div class="seg">${modes.map(([v, n]) => `<button class="${G.mode === v ? 'on' : ''}" data-p="gmode" data-v="${v}">${n}</button>`).join('')}</div>`;
  let card = '', expl = '';
  if (q.kind === 'tense') return renderTense(seg, q);
  if (q.kind === 'conj') {
    card = `<p class="small muted">${esc(q.v.w.cz)}</p><div class="sent big">${esc(q.v.kana)}</div><p class="gram-ask">→ <b>${esc(q.label)}</b></p>${q.note ? `<p class="small muted">${esc(q.note)}</p>` : ''}`;
    expl = `<p class="small"><b>${esc(q.v.kana)} → ${esc(q.right)}</b></p><p class="small">${esc(ruleText(q.v, q.f))}</p>`;
  } else if (q.kind === 'part') {
    const shown = q.s.tokens.map((t, i) => i === q.idx ? (q.ans ? `<u>${esc(q.right)}</u>` : '＿＿') : esc(t)).join(' ');
    card = `<p class="cz-sent">${esc(q.s.cz)}</p><div class="sent">${shown}</div>`;
    expl = `<p class="small"><b>${esc(q.right)}</b> = ${esc(PART.ja[q.right] || '')}</p>${glossHtml(q.s.tokens, 'ja')}`;
  } else if (q.kind === 'irr') {
    card = `<p class="small muted">${esc(q.cz)}</p><div class="sent big">${esc(q.b)}</div><p class="gram-ask">→ <b>${q.past ? 'minulý čas (včera jsem…)' : '3. tvar (I have …)'}</b></p>`;
    expl = `<p class="small"><b>${esc(q.row.join(' – '))}</b></p><p class="small">${q.past ? 'Minulý čas: Yesterday I ' + esc(q.row[1].split(' / ')[0]) + '…' : 'Předpřítomný čas: I have ' + esc(q.row[2]) + '…'}</p>`;
  } else {
    const shown = q.s.tokens.map((t, i) => i === q.idx ? (q.ans ? `<u>${esc(t)}</u>` : '＿＿') : esc(t)).join(' ');
    card = `<p class="cz-sent">${esc(q.s.cz)}</p><div class="sent">${shown}</div>`;
    expl = `<p class="small"><b>${esc(q.right)}</b> = ${esc(PART.en[q.right] || '')}</p>`;
  }
  const opts = q.opts.map(o => { const c = q.ans ? (o === q.right ? 'right' : o === q.ans ? 'wrong' : '') : ''; return `<button class="opt ${c}" data-p="gans" data-v="${esc(o)}">${esc(o)}</button>`; }).join('');
  const body = `${seg}<p class="muted center-text">${G.score[0]} / ${G.score[1]} správně</p>
    <div class="quiz-card gram-q">${card}</div><div class="opts four">${opts}</div>
    ${q.ans ? `<div class="coach"><span class="asst-av coach-av">${C.coach().icon}</span><div class="coach-say"><small>${esc(C.coach().name)}</small>${q.ans === q.right ? '<p>Přesně tak!</p>' : '<p>Skoro. Takhle to funguje:</p>'}${expl}</div></div>
      <button class="btn primary wide" data-p="gnext">Další</button>` : ''}`;
  return { title: 'Gramatika', body };
}
function renderTense(seg, q) {
  const chips = `<div class="chips tense-chips">${[['mix', 'Mix všech'], ...(C.S.lang === 'ja' ? TENSES_JA : TENSES).map(t => [t.id, t.name])].map(([v, n]) => `<button class="chip ${(G.tense || 'mix') === v ? 'on' : ''}" data-p="gtense" data-v="${v}">${esc(n)}</button>`).join('')}</div>`;
  const used = new Set(q.built.map(b => b.k)), ok = q.ans === 'ok';
  const rule = `<p class="small"><b>${esc(q.t.name)} – ${esc(q.t.en)}</b></p><p class="small">Tvoření: ${esc(q.t.form)}</p><p class="small">Kdy: ${esc(q.t.use)}</p><p class="small muted">Signální slova: ${esc(q.t.signal)}</p>`;
  const body = `${seg}${chips}<p class="muted center-text">${G.score[0]} / ${G.score[1]} správně</p>
    <div class="quiz-card gram-q"><p class="gram-ask">${C.S.lang === 'ja' ? 'Tvar' : 'Čas'}: <b>${esc(q.t.name)}</b> <small class="muted">(${esc(q.t.en)})</small></p><p class="cz-sent">${esc(q.cz)}</p></div>
    <div class="slots ${q.ans ? (ok ? 'ok' : 'no') : ''}">${q.built.map(b => `<button class="tok on" data-p="gunb" data-k="${b.k}">${esc(b.t)}</button>`).join('') || '<span class="muted small">Klepej na slova dole…</span>'}</div>
    ${q.ans ? `${ok ? '' : `<div class="solution"><div class="sent">${esc(q.en)}</div></div>`}${q.ro ? `<div class="ro center-text">${esc(q.ro)}</div>` : ''}
      <div class="coach"><span class="asst-av coach-av">${C.coach().icon}</span><div class="coach-say"><small>${esc(C.coach().name)}</small><p>${ok ? 'Přesně tak!' : 'Skoro. Správně je: <b>' + esc(q.en) + '</b>'}</p>${rule}</div></div>
      <details class="row-d ex-d" ${q.why ? 'open' : ''}><summary><b>📖 Proč to tak je a kdy se to používá</b><span class="chev">›</span></summary>${explainHTML(C.S.lang, q.t.id)}</details>
      <button class="btn primary wide" data-p="gnext">Další</button>`
    : `<div class="pool">${q.pool.map(p => `<button class="tok ${used.has(p.k) ? 'used' : ''}" data-p="gtok" data-k="${p.k}">${esc(p.t)}</button>`).join('')}</div>
      ${q.why ? `<div class="card ex-card">${explainHTML(C.S.lang, q.t.id)}</div>` : ''}
      ${q.hint ? `<div class="coach"><span class="asst-av coach-av">${C.coach().icon}</span><div class="coach-say"><small>${esc(C.coach().name)}</small>${rule}</div></div>` : ''}
      <div class="two"><button class="btn soft" data-p="ghint">💡 Jak se tvoří</button><button class="btn soft" data-p="gwhy">📖 Proč a kdy</button><button class="btn primary" data-p="gcheck" ${q.built.length ? '' : 'disabled'}>Zkontrolovat</button></div>`}`;
  return { title: 'Gramatika', body };
}
function gramAct(a, el) {
  const q = G.q;
  if (a === 'gtense') { G.tense = el.dataset.v; G.q = null; return rerender(); }
  if (a === 'gtok') { if (q.ans) return; const p = q.pool.find(x => x.k === +el.dataset.k); if (p && !q.built.includes(p)) q.built.push(p); return rerender(); }
  if (a === 'gunb') { if (q.ans) return; q.built = q.built.filter(x => x.k !== +el.dataset.k); return rerender(); }
  if (a === 'ghint') { q.hint = !q.hint; return rerender(); }
  if (a === 'gwhy') { q.why = !q.why; return rerender(); }
  if (a === 'gcheck') {
    const ok = q.built.map(b => b.t).join(' ') === q.en;
    q.ans = ok ? 'ok' : 'no'; G.score[1]++; if (ok) G.score[0]++; C.xp(ok ? (q.hint ? 2 : 3) : 0); C.markActive(); C.say(q.en);
    return rerender();
  }
  if (a === 'gmode') { G.mode = el.dataset.v; G.q = null; return rerender(); }
  if (a === 'gnext') { G.q = newQ(); return rerender(); }
  if (a === 'gans') {
    const q = G.q; if (q.ans) return; q.ans = el.dataset.v; const ok = q.ans === q.right;
    G.score[1]++; if (ok) G.score[0]++; C.xp(ok ? 2 : 0); C.markActive();
    if (q.kind === 'conj') C.say(q.right); else if (q.kind === 'irr') C.say(q.right.split(' / ')[0]); else C.say(q.s.t);
    return rerender();
  }
}

export function renderPractice(mode) { return mode === 'walk' ? renderWalk() : renderGram(); }
export function practiceAct(a, el) { return a.startsWith('w') ? walkAct(a, el) : gramAct(a, el); }
export function stopPractice() { if (W.run) stopWalk(); }
