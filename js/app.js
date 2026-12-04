import { LANGS, CATS, KANA, KANA_GRID, GRAMMAR, SENTENCES } from './data.js';
import { schedule, intervalLabel, isDue, today } from './srs.js';
import { speak, canListen, listen, normalize, voicesFor, voiceGender, voicesReady } from './speech.js';
import { renderChat, ICON_SPEAK, translate, assistant } from './chat.js';
import { store, profiles } from './store.js';
import { startSync, pairWith, listenForPair, stopPairing, myCode, pairs, unpair, online, pushNow } from './sync.js';
import { logHist } from './profile.js';
import { AVATARS, avHtml, avText, vocative, gx, callName, THEMES, applyTheme, addXp, onXp, langStats, activeDays, shareLink, importShared, friendStats, cleanSnap, weekStart, weekLessons } from './profile.js';
import { startLesson, renderLesson, lessonDoneToday, lessonActive, PACE, LESSON_LEN, bonusToday, addBonus, dueSentences } from './lesson.js';
import { initGarden, gardenCard, renderGarden, addDrops, buy as gardenBuy, openGift } from './garden.js';
import { renderSounds, soundsAct } from './sounds.js';
import { recBar, recAct, clearRec } from './recorder.js';
import { renderProgram, programAct, prog, startIdx } from './program.js';
import { renderGram, initPractice, renderPractice, practiceAct, PRACTICE_MODES, stopPractice, focusTense } from './practice.js';
import { weakList, weakWords, weakSentences, weekMisses, weeklyDue } from './weak.js';
import { renderWeek, weekCardHtml, setWeekGoal } from './week.js';
import { renderPacks } from './packs.js';
import { renderPlacement, placementDue } from './placement.js';
import { explainHTML, basicsList } from './grammarinfo.js';
import { verbBox } from './verbs.js';
import { checkTyped, enAnswers, typePlaceholder } from './typing.js';
import { TENSES, TENSES_JA } from './tenses.js';
import { initExtra, renderExtra, act as extraAct, EXTRA_MODES, noteAnswer, pronScore, badgesHtml, checkBadges, reminderHtml } from './extra.js';

export const VERSION = '4. 12. – 58';

const DEFAULTS = { newPerDay: 10, dir: 'mix', romaji: true, enVoice: 'en-GB', rate: 0.9, apiKey: '', model: 'claude-opus-5-5', autoSpeak: true, theme: 'tyrkys', dark: false, gentle: true, lessonLen: 'normal', pace: 'slow', asstGender: 'f', asstName: '', voiceG: 'f', hero: 'paper', why: '', bg: 'live', look: 'glass' };
const S = {
  lang: store.get('lang', 'en'),
  tab: 'home',
  settings: { ...DEFAULTS, ...store.get('settings', {}) },
  sess: null,
  kana: { set: 'hira', mode: 'table', dak: false, rev: false, q: null, score: [0, 0] },
  lis: { mode: 'pic', q: null, score: [0, 0], streak: 0 },
  memo: null,
};

const $ = s => document.querySelector(s);
const view = $('#view');
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];

const L = () => LANGS[S.lang];
const tts = () => S.lang === 'ja' ? 'ja-JP' : S.settings.enVoice;
// konkrétní hlas jen když sedí se zvoleným pohlavím (dřív uložený mužský hlas přebíjel volbu „Ženský“)
const vname = () => { const n = S.settings['voice_' + tts()] || '', g = S.settings.voiceG; return n && g && voiceGender(n) && voiceGender(n) !== g ? '' : n; };
// bez vybraného konkrétního hlasu rozhoduje nastavené pohlaví (výchozí ženský)
const say = (text, g) => speak(text, tts(), S.settings.rate, g || S.settings.voiceG || '', g ? '' : vname());
const SAMPLE = () => S.lang === 'ja' ? 'こんにちは。お元気ですか？' : 'Hello! How are you today?';
const sayWord = w => say(S.lang === 'ja' ? w.kana : w.t);
const srs = () => store.get('srs.' + S.lang, {});
const saveSrs = d => store.set('srs.' + S.lang, d);

function newToday() {
  const n = store.get('new.' + S.lang, { day: 0, n: 0 });
  return n.day === today() ? n.n : 0;
}
function addNewToday() { store.set('new.' + S.lang, { day: today(), n: newToday() + 1 }); logHist(S.lang, 'nw'); }

function markActive() {
  const days = store.get('days', []);
  if (days.at(-1) !== today()) { days.push(today()); store.set('days', days.slice(-400)); }
}
function streak() {
  const days = new Set(store.get('days', []));
  let d = today(), n = 0;
  if (!days.has(d)) d -= 86400000;
  while (days.has(d)) { n++; d -= 86400000; }
  return n;
}

// ---------- hlavička a navigace ----------
const TABS = [
  ['home', 'Přehled', '<path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v10h13V10"/>'],
  ['cards', 'Učivo', '<rect x="3.5" y="6" width="13" height="14" rx="2.5"/><path d="M8 3.5h10a2.5 2.5 0 0 1 2.5 2.5v11"/>'],
  ['kana', 'Písmo', '<path d="M5 7h10M10 4v4c0 5-2 9-5 11M8 12c2 3 6 6 11 7M16 10c1 1.5 2.5 3 4 3.5"/>'],
  ['sounds', 'Výslovnost', '<path d="M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2"/>'],
  ['listen', 'Hry', '<rect x="2.5" y="7" width="19" height="11" rx="5"/><path d="M7.5 10.5v4M5.5 12.5h4"/><circle cx="15.5" cy="11.5" r="1" fill="currentColor"/><circle cx="17.5" cy="13.8" r="1" fill="currentColor"/>'],
  ['chat', 'Rozhovor', '<path d="M20 12a8 8 0 0 1-11.6 7.1L4 20l1-4A8 8 0 1 1 20 12z"/>'],
];

function renderChrome() {
  document.body.dataset.lang = S.lang;
  $('#langSwitch').innerHTML = Object.values(LANGS).map(l =>
    `<button class="${l.code === S.lang ? 'on' : ''}" data-lang="${l.code}">${l.short}</button>`).join('');
  $('#tabs').innerHTML = TABS.filter(t => (t[0] !== 'kana' || S.lang === 'ja') && (t[0] !== 'sounds' || S.lang === 'en')).map(([id, name, icon]) =>
    `<button class="${S.tab === id ? 'on' : ''}" data-tab="${id}"><svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${icon}</svg><span>${name}</span></button>`).join('');
}

function go(tab) {
  if (tab === 'kana' && S.lang !== 'ja') tab = 'sounds';
  else if (tab === 'sounds' && S.lang !== 'en') tab = 'kana';
  S.tab = tab;
  if (tab !== 'cards') S.sess = null;
  renderChrome();
  render();
  view.classList.add('enter');
  window.scrollTo(0, 0);
}

function render() {
  view.className = 'view tab-' + S.tab;
  document.body.classList.toggle('focus', S.tab === 'lesson' || S.tab === 'welcome');
  ({ home: renderHome, cards: renderCards, kana: renderKana, listen: renderListen, sounds: () => renderSounds(soundsCtx()), garden: renderGarden, chat: () => renderChat(chatCtx()), settings: renderSettings, profile: renderProfile, lesson: renderLesson, program: () => renderProgram(view, S.lang), week: () => renderWeek(view, S.lang), placement: () => renderPlacement(view, S.lang, { go, toast }), welcome: () => { renderWelcome(); bindWelcome(); }, translate: renderTranslate })[S.tab]();
}

function toast(text) {
  const t = document.createElement('div');
  t.className = 'toast';
  t.textContent = text;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), 2600);
}

const xp = n => addXp(S.lang, n);

function lessonCtx() {
  return {
    view, lang: S.lang, settings: S.settings, wordFace, tipBox, confetti, markActive, sayWord, say, voc: callName(profiles.current()), noteAnswer,
    coach: (a => ({ icon: a.icon, g: a.g, name: a.name + ' · instruktor' }))(assistant(S.settings, S.lang)),
    onExit: () => { go('home'); checkBadges(); },
  };
}

// klidnější úvodní dlaždice (Robert: modrá ruší) – jednou převést starý výchozí „sky“ na „paper“
function migrateSettings() {
  // 4. 12.: lekce byly moc krátké – krátkou jednou přepnout na delší (pak už platí volba v Nastavení)
  if (!S.settings.lenV2) { S.settings.lenV2 = 1; if (S.settings.lessonLen === 'short') S.settings.lessonLen = 'normal'; store.set('settings', S.settings); }
  if (!S.settings.heroV) { S.settings.heroV = 2; if (S.settings.hero === 'sky') S.settings.hero = 'paper'; store.set('settings', S.settings); } }
// po přepnutí profilu načíst jeho nastavení a jazyk
function loadProfile() {
  S.lang = store.get('lang', 'en');
  S.settings = { ...DEFAULTS, ...store.get('settings', {}) };
  migrateSettings();
  S.sess = null; S.lis.q = null; S.lis.score = [0, 0]; S.lis.streak = 0; S.memo = null; S.kana.q = null; S.kana.score = [0, 0];
  applyTheme(S.settings);
  const p = profiles.current();
  $('#me').innerHTML = avHtml(p?.avatar);
}

const chatCtx = () => {
  const p = profiles.current();
  return { view, lang: S.lang, store, settings: S.settings, speak: (t, l, g) => speak(t, l, S.settings.rate, g, g ? '' : vname()), ttsLang: tts(), who: { name: p?.name || '', voc: callName(p), g: p?.g || '' } };
};

// ---------- Přehled ----------
function renderHome() {
  const words = L().words, data = srs();
  const due = words.filter(w => isDue(data[w.id])).length;
  const learned = words.filter(w => data[w.id]?.reps > 0).length;
  const h = new Date().getHours();
  const greet = S.lang === 'ja'
    ? (h < 11 ? 'おはよう' : h < 18 ? 'こんにちは' : 'こんばんは')
    : (h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening');
  const newLeft = Math.max(0, S.settings.newPerDay + bonusToday(S.lang) - newToday());
  const st = langStats(S.lang);
  const me = profiles.current();
  const done = lessonDoneToday();
  const days = activeDays();
  const voc = esc(callName(me)), n = streak();
  const tod = h < 5 || h >= 21 ? 'night' : h < 11 ? 'morning' : h < 17 ? 'day' : 'evening';
  // denní výzva = počet nových slov za den; je to cíl, ne strop – lekcí se dá udělat kolik chceš
  const goal = Math.max(1, S.settings.newPerDay), learnedToday = newToday(), goalDone = learnedToday >= goal;
  const ringP = Math.min(100, Math.round(learnedToday / goal * 100));
  const ringTxt = goalDone ? '✓' : `${learnedToday}/${goal}`;
  const cats = CATS[S.lang], unitPct = c => { const ws = words.filter(w => w.cat === c); return ws.filter(w => data[w.id]?.reps > 0).length / ws.length; };
  const sI = startIdx(S.lang), curI = Math.max(0, cats.findIndex((c, i) => i >= sI && unitPct(c) < 1));
  const cheer = goalDone ? `Denní výzva splněna${voc ? ', ' + voc : ''}! Můžeš se učit dál – každá další lekce přinese nová slova.`
    : days === 0 ? `Vítej${voc ? ', ' + voc : ''}! Začneme úplně v klidu – jen pár slovíček.`
    : n >= 2 ? `${voc ? voc + ', už' : 'Už'} ${n} ${n <= 4 ? 'dny' : 'dní'} v řadě – to je krása.` : `Pár minut denně stačí${voc ? ', ' + voc : ''}. Do toho!`;
  view.innerHTML = `<section class="page">
    <div class="hero hero-${S.settings.hero || 'sky'} tod-${tod}" data-glyph="${S.lang === 'ja' ? '言' : 'Aa'}">
      <div class="hero-top">${me ? `<span class="hero-av">${avHtml(me.avatar)}</span>` : ''}<span class="hero-lang">${L().name}</span>${n ? `<span class="flame" title="dní v řadě">🔥 ${n}</span>` : ''}</div>
      <h1 class="greet">${greet}${me ? `, ${esc(me.name)}` : ''}</h1>
      <p class="hero-cheer">${S.settings.why ? `<span class="why">„${esc(S.settings.why)}“</span>` : cheer}</p>
      <div class="hero-bottom">
        <span class="ring-wrap"><span class="ring" style="--p:${ringP}"><b>${ringTxt}</b></span><small>Denní výzva</small></span>
        <button class="hero-go ${done ? 'done' : ''}" data-a="lesson">${done ? 'Další lekce' : 'Začít lekci'}<small>${focus().length ? esc(focus().join(', ')) : `${curI + 1}. ${esc(cats[curI] || '')}`} · ${S.settings.lessonLen === 'long' ? '~20 min' : S.settings.lessonLen === 'short' ? '~5 min' : '~10 min'}</small></button>
      </div>
    </div>
    <button class="prog-card" data-a="go" data-t="program"><span class="pc-lv">${prog(S.lang).level}</span><span><b>Můj program</b><small>${focus().length ? 'Situace: ' + esc(focus().slice(0, 3).join(', ')) + (focus().length > 3 ? '…' : '') : 'Úroveň, co cvičit, situace (hotel, město…)'}</small></span><span class="chev">›</span></button>
    <button class="prog-card quick-card" data-a="quick"><span class="pc-lv">⚡</span><span><b>5 minut opakování</b><small>Jen to, co už umíš: 5 slovíček a 3 věty – do tramvaje i do fronty</small></span><span class="chev">›</span></button>
    ${(n => n ? `<button class="prog-card weekly-card" data-a="weekly"><span class="pc-lv">🔁</span><span><b>Nedělní opakování chyb</b><small>${n} věcí, které ti tento týden nešly – zkus je znovu</small></span><span class="chev">›</span></button>` : '')(weeklyDue(S.lang))}
    ${weekCardHtml(S.lang)}
    ${placementDue(S.lang, Object.keys(srs()).length) ? `<button class="prog-card" data-a="go" data-t="placement"><span class="pc-lv">📝</span><span><b>Čas na test úrovně</b><small>Uplynul měsíc – zjisti, jak ses posunul/a</small></span><span class="chev">›</span></button>` : ''}
    <div class="course-strip-head"><b>Lekce kurzu</b><button class="link" data-a="allunits">Všechny lekce ›</button></div>
    <div class="course-strip">${cats.slice(Math.max(0, curI - 1), curI + 6).map(c => { const i = cats.indexOf(c), p = Math.round(unitPct(c) * 100), ws = words.filter(w => w.cat === c);
      return `<button class="cs ${i === curI ? 'cur' : p >= 100 ? 'full' : ''}" data-a="lesson" data-cat="${esc(c)}"><span class="cs-ic">${esc(ws.find(w => w.pic)?.pic || '★')}</span><b>${i + 1}. ${esc(c)}</b><span class="bar"><i style="width:${p}%"></i></span><small>${i === curI ? 'Tady jsi · ' : ''}${p} %</small></button>`; }).join('')}</div>
    ${gardenCard()}
    ${wodHtml()}
    ${goalHtml()}
    <div class="levels">
      <button class="lv" data-a="go" data-t="profile">
        <small>Úroveň jazyka</small><b>${st.cefr.code} · ${st.cefr.name}</b>
        <span class="bar"><i style="width:${st.pct}%"></i></span>
        <small>${st.next ? `k „${st.next.name}“: ${st.pct} %` : 'skvělé!'}</small>
      </button>
      <button class="lv" data-a="go" data-t="profile">
        <small>Moje body</small><b>${st.level.name}</b>
        <span class="bar"><i style="width:${st.level.pct}%"></i></span>
        <small>${st.xp} b. · další za ${st.level.toNext}</small>
      </button>
    </div>
    <div class="stats">
      <div class="stat"><b>${due}</b><span>k opakování${dueSentences(S.lang) ? ` + ${dueSentences(S.lang)} vět` : ''}</span></div>
      <div class="stat"><b>${learnedToday}</b><span>nových dnes</span></div>
      <div class="stat"><b>${streak()}</b><span>${streak() === 1 ? 'den v řadě' : 'dní v řadě'}</span></div>
    </div>
    <div class="quick">
      <button class="btn soft" data-a="start" data-cat="">${due ? 'Opakovat' : 'Kartičky'}</button>
      <button class="btn soft" data-a="game" data-v="memo">Pexeso</button>
      ${S.lang === 'ja' ? `<button class="btn soft" data-a="go" data-t="kana">Písmo</button>` : `<button class="btn soft" data-a="game" data-v="pic">Obrázky</button>`}
    </div>
    <h3 class="section" id="all-units">Všechny lekce kurzu <small>${learned} / ${words.length} slov</small></h3>
    <div class="path">${(() => { let cur = -1; return CATS[S.lang].map((c, i) => {
      const ws = words.filter(w => w.cat === c), k = ws.filter(w => data[w.id]?.reps > 0).length, pct = Math.round(k / ws.length * 100);
      const state = pct >= 100 ? 'full' : (cur < 0 && (cur = i, true)) ? 'cur' : k ? 'part' : 'todo';
      return `<button class="node ${state}" style="--x:${Math.round(Math.sin(i * 0.9) * 34)}%;--p:${pct}" data-a="lesson" data-cat="${esc(c)}">
        <span class="nb"><span class="ni">${esc(ws.find(w => w.pic)?.pic || '★')}</span></span>${state === 'cur' ? '<span class="here">Tady jsi</span>' : ''}
        <span class="nl"><b>${i + 1}. ${esc(c)}</b><small>${k} / ${ws.length}</small></span></button>`;
    }).join(''); })()}</div>
    <p class="foot">Kotoba · verze ${VERSION}</p>
  </section>`;
}

// ---------- Kartičky ----------
function buildQueue(cat) {
  const data = srs();
  const pool = L().words.filter(w => !cat || w.cat === cat);
  const due = shuffle(pool.filter(w => isDue(data[w.id])));
  // denní cíl je výzva, ne strop – po jeho splnění přinese každé kolo dalších 10 nových slov
  const left = S.settings.newPerDay - newToday();
  const fresh = pool.filter(w => !data[w.id]).slice(0, left > 0 ? left : 10);
  return [...due, ...fresh].map(w => w.id);
}

function startSession(cat) {
  const queue = buildQueue(cat);
  S.sess = { cat, queue, flipped: false, done: 0, again: 0, total: queue.length, dir: null };
  S.tab = 'cards';
  renderChrome();
  nextDir();
  render();
}
function nextDir() {
  const d = S.settings.dir;
  S.sess.dir = d === 'mix' ? (Math.random() < 0.5 ? 'fw' : 'bw') : d;
}

const tipBox = w => w.tip ? `<div class="tip"><span>💡</span><p>${esc(w.tip)}</p></div>` : '';

function confetti() {
  const box = document.createElement('div');
  box.className = 'confetti';
  const colors = ['#0fa3a3', '#ffc93c', '#ff6f91', '#6c8cff', '#1fa971'];
  box.innerHTML = Array.from({ length: 40 }, () =>
    `<i style="left:${Math.random() * 100}%;background:${pick(colors)};animation-delay:${Math.random() * .4}s;transform:rotate(${Math.random() * 360}deg)"></i>`).join('');
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 2200);
}

function wordFace(w, big) {
  if (S.lang === 'en') return `<div class="${big ? 'word' : 'word sm'}">${esc(w.t)}</div>`;
  const kanjiDiff = w.t !== w.kana.replace(/ /g, '');
  return `<div class="${big ? 'word jp' : 'word jp sm'}">${esc(w.t)}</div>
    ${kanjiDiff ? `<div class="kana">${esc(w.kana)}</div>` : ''}
    ${S.settings.romaji ? `<div class="ro">${esc(w.ro)}</div>` : ''}`;
}

// hledání bez ohledu na diakritiku, velikost písmen a délky v romaji
const fold = t => String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const focus = () => store.get('focus.' + S.lang, []);

// Učivo = Slovíčka | Gramatika (Robert: gramatiku do spodní lišty, společný název)
const subSeg = () => `<div class="seg learn-seg">${[['words', 'Slovíčka'], ['gram', 'Gramatika'], ['weak', 'Slabá místa'], ['pack', 'Situace']].map(([v, n]) => `<button class="${(S.cardsSub || 'words') === v ? 'on' : ''}" data-a="csub" data-v="${v}">${n}</button>`).join('')}</div>`;
function renderGrammarPage() {
  const g = renderGram();
  view.innerHTML = `<section class="page">
    <p class="eyebrow">Učivo</p><h1>Gramatika</h1>${subSeg()}
    <h3 class="section">Jak se skládá věta</h3>
    <div class="list gram">${basicsList(S.lang).map(([h, t]) => `<details class="row-d"><summary><b>${esc(h)}</b><span class="chev">›</span></summary><p>${esc(t)}</p></details>`).join('')}</div>
    <h3 class="section">Trenažér</h3>${g.body}
    <h3 class="section">${S.lang === 'ja' ? 'Slovesné tvary' : 'Časy'} – proč a kdy</h3>
    <div class="list gram">${(S.lang === 'ja' ? TENSES_JA : TENSES).map(t => `<details class="row-d"><summary><b>${esc(t.name)}</b> <small class="muted">${esc(t.en)}</small><span class="chev">›</span></summary>${explainHTML(S.lang, t.id)}</details>`).join('')}</div>
    <h3 class="section">Gramatika k lekcím</h3>
    <div class="list gram">${CATS[S.lang].filter(c => GRAMMAR[S.lang][c]).map(c => `<details class="row-d"><summary><b>${CATS[S.lang].indexOf(c) + 1}. ${esc(c)}</b><span class="chev">›</span></summary><p>${esc(GRAMMAR[S.lang][c])}</p></details>`).join('')}</div>
  </section>`;
}
// Slabá místa: kde chybuješ nejčastěji – slova, věty, časy, částice, slovesa
function renderWeakPage() {
  const lang = S.lang, words = L().words, ww = weakWords(lang).map(([id, n]) => [words.find(w => w.id === id), n]).filter(x => x[0]);
  const ws = weakSentences(lang).map(([t, v]) => [SENTENCES[lang].find(x => x.t === t), v.lapses]).filter(x => x[0]);
  const TN = Object.fromEntries((lang === 'ja' ? TENSES_JA : TENSES).map(t => [t.id, t.name]));
  const CONJ = { godan: 'skupina 1', ichidan: 'skupina 2', suru: 'する', kuru: 'くる' }, FORM = { ます: '〜ます', ません: '〜ません', ました: '〜ました', て: 'tvar -te', たい: '〜たい', ない: '〜ない' };
  const bar = r => `<span class="wbar"><i style="width:${Math.round(r * 100)}%"></i></span>`;
  const gram = [
    ...weakList(lang, 'tense').map(([k, r, n]) => [`${lang === 'ja' ? 'Tvar' : 'Čas'}: ${TN[k] || k}`, r, n, `<button class="btn soft small" data-a="wtense" data-v="${esc(k)}">Trénovat</button>`]),
    ...weakList(lang, 'part').map(([k, r, n]) => [`Částice ${k}`, r, n, '']),
    ...weakList(lang, 'conj').map(([k, r, n]) => { const [t, f] = k.split(':'); return [`Časování: ${CONJ[t] || t}, ${FORM[f] || f}`, r, n, '']; }),
    ...weakList(lang, 'irr').map(([k, r, n]) => [`Nepravidelné sloveso ${k}`, r, n, '']),
    ...weakList(lang, 'fill').map(([k, r, n]) => [`Malé slovo „${k}“`, r, n, '']),
  ].sort((a, b) => b[1] - a[1]).slice(0, 12);
  const fixes = store.get('fixes.' + lang, []).slice(0, 10);
  const wk = lang === 'ja' ? weakList(lang, 'kanji').map(([id, r, n]) => [words.find(w => w.id === id), r, n]).filter(x => x[0]).slice(0, 10) : [];
  const empty = !ww.length && !ws.length && !gram.length && !fixes.length && !wk.length;
  view.innerHTML = `<section class="page weak-page">
    <p class="eyebrow">Učivo</p><h1>Slabá místa</h1>${subSeg()}
    <p class="muted">Co ti zatím nejde. Denní lekce sem sama sahá – slabá slova do ní přidávám a správnou odpovědí z přehledu mizí.</p>
    ${empty ? `<div class="card center-card"><div class="big-emoji">🎯</div><h2>Zatím nic</h2><p class="muted">Jakmile v lekcích, kartičkách nebo gramatice chybuješ, ukážu ti tady, na co se zaměřit.</p></div>` : `
    ${(n => n ? `<button class="btn soft wide" data-a="weekly">🔁 Týdenní opakování chyb (${n})</button>` : '')(weekMisses(lang).filter(x => x.k !== 'g').length)}
    ${ww.length || ws.length || wk.length ? `<button class="btn primary wide" data-a="weaklesson">Lekce jen na slabá místa ➜</button>` : ''}
    ${ww.length ? `<h3 class="section">Slovíčka</h3><div class="list">${ww.map(([w, n]) => `<button class="row" data-a="sayid" data-id="${w.id}"><span class="dpic">${w.pic || ''}</span><span class="dmain"><b>${esc(w.t)}</b>${lang === 'ja' ? `<small>${esc(w.kana)} · ${esc(w.ro)}</small>` : ''}</span><span class="cz">${esc(w.cz)} <i class="miss">${'●'.repeat(n)}</i></span></button>`).join('')}</div>` : ''}
    ${wk.length ? `<h3 class="section">Znaky, které ti nejdou</h3><div class="list">${wk.map(([w, r, n]) => `<button class="row" data-a="sayid" data-id="${w.id}"><span class="dmain"><b class="jp">${esc(w.t)}</b><small>${esc(w.kana)} · ${esc(w.cz)}</small>${bar(r)}</span><span class="cz"><i class="miss">${'●'.repeat(Math.min(5, n))}</i></span></button>`).join('')}</div>` : ''}
    ${ws.length ? `<h3 class="section">Věty</h3><div class="list">${ws.map(([x, n]) => `<div class="row static"><span class="dmain"><b>${esc(x.t)}</b><small>${esc(x.cz)}</small></span><span class="cz"><i class="miss">${'●'.repeat(Math.min(5, n))}</i></span></div>`).join('')}</div>` : ''}
    ${fixes.length ? `<h3 class="section">Opravy z rozhovorů</h3><div class="list">${fixes.map(f => `<div class="row static"><span class="dmain"><small>Napsal/a jsi: ${esc(f.said)}</small><b>${esc(f.fix)}</b></span></div>`).join('')}</div>` : ''}
    ${gram.length ? `<h3 class="section">Gramatika</h3><div class="list">${gram.map(([n, r, c, b]) => `<div class="row static wrow"><span class="dmain"><b>${esc(n)}</b><small>${Math.round(r * 100)} % chyb · ${c}× špatně</small>${bar(r)}</span>${b}</div>`).join('')}</div>` : ''}`}
  </section>`;
}
function renderCards() {
  const s = S.sess;
  if (!s && S.cardsSub === 'gram') return renderGrammarPage();
  if (!s && S.cardsSub === 'weak') return renderWeakPage();
  if (!s && S.cardsSub === 'pack') return renderPacks(view, S.lang, { settings: S.settings, subSeg, toast, say, go, isHere: () => S.tab === 'cards' && S.cardsSub === 'pack', startPack: p => { startLesson({ ...lessonCtx(), pack: p }); go('lesson'); } });
  if (!s) {
    const data = srs();
    view.innerHTML = `<section class="page">
      <p class="eyebrow">Učivo</p><h1>Slovíčka</h1>${subSeg()}
      <div class="seg card-mode">${[['flip', '🃏 Kartičky'], ['write', '✍️ Psaní']].map(([v, n]) => `<button class="${cardMode() === v ? 'on' : ''}" data-a="cmode" data-v="${v}">${n}</button>`).join('')}</div>
      <p class="muted small">${cardMode() === 'write' ? 'Uvidíš česky a slovo napíšeš na klávesnici. U sloves ukážu časování a proč se tak tvoří.' : 'Kartičky si otáčíš a hodnotíš sám/sama.'} Kol můžeš udělat, kolik chceš – po splnění denního cíle přinese každé kolo 10 nových slov.</p>
      <div class="two tools"><button class="btn soft" data-a="go" data-t="translate">🔁 Překladač vět</button><button class="btn soft" data-a="dictgo">🔎 Slovník</button></div>
      <div class="list">
        <button class="row" data-a="start" data-cat=""><span><b>Všechny okruhy</b><small>${buildQueue('').length} karet připraveno</small></span><span class="chev">›</span></button>
        ${CATS[S.lang].map(c => `<button class="row" data-a="start" data-cat="${esc(c)}"><span><b>${CATS[S.lang].indexOf(c) + 1}. ${esc(c)}</b><small>${buildQueue(c).length} karet připraveno</small></span><span class="chev">›</span></button>`).join('')}
      </div>
      <h3 class="section">Co se chci učit v denní lekci</h3>
      <button class="btn soft wide" data-a="go" data-t="program">🎯 Můj program – úroveň, co cvičit, situace</button>
      <p class="muted small">Vyber témata – nová slovíčka v denní lekci pak budou jen z nich. Když nic nevybereš, jde se postupně podle kurzu.</p>
      <div class="chips focus">${CATS[S.lang].map(c => `<button class="chip ${focus().includes(c) ? 'on' : ''}" data-a="focus" data-cat="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      <h3 class="section" id="dict">Slovník <small>${L().words.length} slov</small></h3>
      <input id="dictQ" class="search" type="search" autocomplete="off" placeholder="${S.lang === 'ja' ? 'Hledej česky, japonsky nebo v romaji…' : 'Hledej česky nebo anglicky…'}">
      <div class="list dict">${L().words.map(w => `<button class="row" data-a="sayid" data-id="${w.id}" data-q="${esc(fold([w.cz, w.t, w.kana, w.ro].join(' ')))}">
        <span class="dpic">${w.pic || ''}</span>
        <span class="dmain"><b>${esc(w.t)}</b>${S.lang === 'ja' ? `<small>${esc(w.kana)} · ${esc(w.ro)}</small>` : ''}</span>
        <span class="cz">${esc(w.cz)}${data[w.id]?.reps ? ' <i class="ok">●</i>' : ''}</span></button>`).join('')}</div>
      <div id="dictNone" class="card note" hidden><p>Tohle slovo v kurzu zatím není.</p><button class="btn soft" data-a="trq">Přeložit překladačem</button></div>
    </section>`;
    const q = $('#dictQ'), rows = [...view.querySelectorAll('.dict .row')];
    q.oninput = () => {
      const t = fold(q.value.trim());
      let n = 0;
      rows.forEach(r => { const hit = !t || r.dataset.q.includes(t); r.hidden = !hit; n += hit; });
      $('#dictNone').hidden = !!n;
    };
    return;
  }
  if (!s.queue.length) {
    markActive();
    if (s.total && !s.cheered) { s.cheered = true; setTimeout(confetti, 50); }
    view.innerHTML = `<section class="page center">
      <p class="eyebrow">Hotovo</p><h1>${s.total ? 'Výborně.' : 'Pro dnešek nic dalšího.'}</h1>
      <p class="muted">${s.total ? `Hotovo: ${s.total} karet${s.again ? `, ${s.again}× bylo potřeba zopakovat` : ''}.` : 'Všechna slova z tohohle okruhu už znáš a žádné teď není na řadě k opakování.'}</p>
      ${buildQueue(s.cat).length ? `<button class="btn primary wide" data-a="start" data-cat="${esc(s.cat || '')}">Ještě jedno kolo ➜</button>` : ''}
      <button class="btn soft wide" data-a="go" data-t="home">Zpět na přehled</button></section>`;
    return;
  }
  const w = L().words.find(x => x.id === s.queue[0]);
  if (cardMode() === 'write') return renderWriteCard(w, s);
  const st = srs()[w.id];
  const fw = s.dir === 'fw';
  const front = `<div class="pic">${w.pic || ''}</div>` + (fw ? wordFace(w, true) : `<div class="word cz">${esc(w.cz)}</div>`);
  const back = (fw ? `<div class="answer">${esc(w.cz)}</div>` : `<div class="answer">${wordFace(w, true)}</div>`) + tipBox(w) + verbBox(w, S.lang);
  const pct = Math.round(s.done / Math.max(1, s.done + s.queue.length) * 100);
  view.innerHTML = `<section class="page study">
    <div class="progress"><i style="width:${pct}%"></i></div>
    <div class="study-meta"><span>${esc(w.cat)}${!st ? ' · <em>nové</em>' : ''}</span><span>${s.queue.length} zbývá</span></div>
    <div class="flash ${s.flipped ? 'flipped' : ''}" data-a="flip">
      <p class="prompt">${fw ? 'Co to znamená?' : (S.lang === 'ja' ? 'Jak se to řekne japonsky?' : 'Jak se to řekne anglicky?')}</p>
      ${front}
      ${s.flipped ? `<div class="divider"></div>${back}` : `<p class="tap">Klepni pro odpověď</p>`}
      ${fw || s.flipped ? `<button class="icon-btn" data-a="sayid" data-id="${w.id}" aria-label="Přehrát">${ICON_SPEAK}</button>` : ''}
    </div>
    <div class="grades ${s.flipped ? '' : 'hidden'}">
      ${['Znovu', 'Těžké', 'Dobré', 'Snadné'].map((n, g) => `<button class="g g${g}" data-a="grade" data-g="${g}"><b>${n}</b><small>${intervalLabel(st, g)}</small></button>`).join('')}
    </div>
    <button class="btn ghost small end" data-a="endsess">Ukončit</button>
  </section>`;
  if (fw && !s.flipped && S.settings.autoSpeak) sayWord(w);
}

const cardMode = () => store.get('cardMode', 'flip');
// psaní slovíček v kartičkách: česky → napsat; vyhodnocení rovnou nastaví opakování
function renderWriteCard(w, s) {
  const r = s.wr, pct = Math.round(s.done / Math.max(1, s.done + s.queue.length) * 100), isNew = !srs()[w.id];
  view.innerHTML = `<section class="page study">
    <div class="progress"><i style="width:${pct}%"></i></div>
    <div class="study-meta"><span>${esc(w.cat)}${isNew ? ' · <em>nové</em>' : ''}</span><span>${s.queue.length} zbývá</span></div>
    <div class="flash write-card ${r ? 'flipped' : ''}">
      <p class="prompt">${S.lang === 'ja' ? 'Napiš japonsky' : 'Napiš anglicky'}</p>
      <div class="pic">${w.pic || ''}</div><div class="word cz">${esc(w.cz)}</div>
      ${r ? `<div class="divider"></div>${r.val ? `<div class="typed ${r.ok ? 'ok' : 'no'}"><small>Napsal/a jsi</small>${esc(r.val)}</div>` : ''}
        <div class="answer">${wordFace(w, true)}</div>${r.typo ? '<p class="small muted">Drobný překlep – uznáno.</p>' : ''}${tipBox(w)}
        <button class="icon-btn" data-a="sayid" data-id="${w.id}" aria-label="Přehrát">${ICON_SPEAK}</button>` : isNew ? `<p class="muted small">Nové slovo – zkus odhadnout, nebo ťukni na Nevím.</p>` : ''}
    </div>
    ${r ? `${verbBox(w, S.lang, true)}<p class="fb ${r.ok ? 'good' : 'soft'}">${r.ok ? 'Správně!' : 'Tohle si zopakujeme za chvilku.'}</p>
      <button class="btn primary wide" data-a="wrgrade" data-g="${r.ok ? 2 : 0}">Pokračovat</button>`
    : `<input id="cIn" class="type-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="${S.lang === 'ja' ? 'ja' : 'en'}" placeholder="${esc(typePlaceholder(S.lang, false))}">
      <div class="two"><button class="btn soft" data-a="wrskip">Nevím</button><button class="btn primary" data-a="wrcheck">Zkontrolovat</button></div>`}
    <button class="btn ghost small end" data-a="endsess">Ukončit</button>
  </section>`;
  const inp = $('#cIn');
  if (inp) { inp.onkeydown = e => { if (e.key === 'Enter') { e.preventDefault(); wrCheck(false); } }; setTimeout(() => { try { inp.focus({ preventScroll: true }); } catch { } }, 60); }
}
function wrCheck(skip) {
  const s = S.sess, w = L().words.find(x => x.id === s.queue[0]); if (!w || s.wr) return;
  const val = skip ? '' : ($('#cIn')?.value || '').trim();
  if (!skip && !val) return;
  const r = skip ? { ok: false } : checkTyped(val, S.lang === 'ja' ? [w.kana, w.t] : enAnswers(w), S.lang, { ro: w.ro });
  s.wr = { val, ok: r.ok, typo: !!r.typo };
  sayWord(w); render();
}

function grade(g) {
  const s = S.sess, id = s.queue.shift(), data = srs();
  s.wr = null;
  if (!data[id]) addNewToday();
  data[id] = schedule(data[id], g);
  noteAnswer(id, g > 0);
  xp(g === 0 ? 1 : 2);
  saveSrs(data);
  if (g === 0) { s.queue.splice(Math.min(3, s.queue.length), 0, id); s.again++; }
  else s.done++;
  s.flipped = false;
  nextDir();
  markActive();
  render();
}

// ---------- Písmo ----------
function kanaPool() { return KANA[S.kana.set].filter(k => S.kana.dak || !k.dak); }

function nextKanaQ() {
  const stats = store.get('kana', {});
  const pool = kanaPool();
  const weights = pool.map(k => { const t = stats[k.c]; return t ? Math.max(0.3, 1 + t.bad * 2 - t.ok * 0.3) : 2; });
  let r = Math.random() * weights.reduce((a, b) => a + b, 0), item = pool[0];
  for (let i = 0; i < pool.length; i++) { r -= weights[i]; if (r <= 0) { item = pool[i]; break; } }
  const others = shuffle(pool.filter(k => k.r !== item.r)).filter((k, i, a) => a.findIndex(x => x.r === k.r) === i).slice(0, 3);
  S.kana.q = { item, opts: shuffle([item, ...others]), answered: null };
}

function renderKana() {
  const k = S.kana;
  const seg = (name, val, opts) => `<div class="seg">${opts.map(([v, l]) => `<button class="${k[name] === v ? 'on' : ''}" data-a="kset" data-k="${name}" data-v="${v}">${l}</button>`).join('')}</div>`;
  let body = '';
  if (k.mode === 'table') {
    const list = KANA[k.set], stats = store.get('kana', {});
    const cell = i => i == null ? '<span class="kc empty"></span>' : (() => {
      const it = list[i], t = stats[it.c], cls = t && t.ok >= 3 && t.ok > t.bad * 2 ? ' known' : '';
      return `<button class="kc${cls}" data-a="saykana" data-c="${it.c}"><b>${it.c}</b><small>${it.r}</small></button>`;
    })();
    const dak = list.filter(x => x.dak);
    body = `<div class="kgrid">${KANA_GRID.map(row => row.map(cell).join('')).join('')}</div>
      <h3 class="section">S čárkami a kroužkem</h3>
      <div class="kgrid">${dak.map(it => `<button class="kc" data-a="saykana" data-c="${it.c}"><b>${it.c}</b><small>${it.r}</small></button>`).join('')}</div>`;
  } else {
    if (!k.q) nextKanaQ();
    const q = k.q;
    body = `<div class="quiz-opts">
        ${seg('dak', k.dak, [[false, 'Základní'], [true, '+ čárky']])}
        ${seg('rev', k.rev, [[false, 'znak → čtení'], [true, 'čtení → znak']])}
      </div>
      <div class="quiz-card"><div class="big ${k.rev ? 'latin' : ''}">${k.rev ? q.item.r : q.item.c}</div>
        <p class="score">${k.score[0]} / ${k.score[1]} správně</p></div>
      <div class="opts four">${q.opts.map(o => {
        const st = q.answered ? (o.r === q.item.r ? 'right' : (o === q.answered ? 'wrong' : '')) : '';
        return `<button class="opt ${st} ${k.rev ? 'jpopt' : ''}" data-a="kans" data-r="${o.r}">${k.rev ? o.c : o.r}</button>`;
      }).join('')}</div>`;
  }
  view.innerHTML = `<section class="page">
    <p class="eyebrow">Písmo</p><h1>${k.set === 'hira' ? 'Hiragana' : 'Katakana'}</h1>
    ${seg('set', k.set, [['hira', 'ひらがな'], ['kata', 'カタカナ']])}
    ${seg('mode', k.mode, [['table', 'Tabulka'], ['quiz', 'Kvíz']])}
    ${body}</section>`;
}

function kanaAnswer(r) {
  const q = S.kana.q;
  if (q.answered) return;
  q.answered = q.opts.find(o => o.r === r);
  const ok = r === q.item.r;
  const stats = store.get('kana', {});
  const t = stats[q.item.c] || { ok: 0, bad: 0 };
  ok ? t.ok++ : t.bad++;
  xp(ok ? 1 : 0);
  stats[q.item.c] = t;
  store.set('kana', stats);
  S.kana.score[1]++;
  if (ok) S.kana.score[0]++;
  say(q.item.c);
  markActive();
  renderKana();
  setTimeout(() => { if (S.tab === 'kana' && S.kana.q === q) { nextKanaQ(); renderKana(); } }, ok ? 700 : 1600);
}

// ---------- Hry: obrázky, pexeso, poslech, výslovnost ----------
const GAMES = [['pic', 'Obrázky'], ['memo', 'Pexeso'], ['hear', 'Poslech'], ['say', 'Mluvení'], ...PRACTICE_MODES, ...EXTRA_MODES];

function nextListenQ() {
  const data = srs(), words = S.lis.mode === 'pic' ? L().words.filter(w => w.pic) : L().words;
  const known = words.filter(w => data[w.id]?.reps > 0);
  const pool = known.length >= 8 ? known : words;
  const w = pick(pool);
  const others = shuffle(words.filter(x => x.cz !== w.cz && x.pic !== w.pic)).slice(0, 3);
  S.lis.q = { w, opts: shuffle([w, ...others]), answered: null, heard: null, ok: null };
}

function optLabel(o) {
  if (S.lang === 'en') return esc(o.t);
  return `<span class="oj">${esc(o.t)}</span>${o.t !== o.kana.replace(/ /g, '') || S.settings.romaji ? `<small>${o.t !== o.kana.replace(/ /g, '') ? esc(o.kana) + ' · ' : ''}${S.settings.romaji ? esc(o.ro) : ''}</small>` : ''}`;
}

function newMemo() {
  const words = L().words.filter(w => w.pic), data = srs();
  const known = words.filter(w => data[w.id]?.reps > 0);
  const seen = new Set(), picks = [];
  for (const w of shuffle([...(known.length >= 6 ? known : words)])) {
    if (seen.has(w.pic) || seen.has(w.cz)) continue;
    seen.add(w.pic); seen.add(w.cz); picks.push(w);
    if (picks.length === 6) break;
  }
  S.memo = { tiles: shuffle(picks.flatMap(w => [{ w, kind: 'pic' }, { w, kind: 'word' }])), open: [], done: new Set(), moves: 0, lock: false };
}

function renderListen() {
  const l = S.lis;
  const seg = `<div class="seg games">${GAMES.map(([v, n]) => `<button class="${l.mode === v ? 'on' : ''}" data-a="lmode" data-v="${v}">${n}</button>`).join('')}</div>`;
  let body, title;
  if (PRACTICE_MODES.some(m => m[0] === l.mode)) {
    ({ title, body } = renderPractice(l.mode));
  } else if (EXTRA_MODES.some(m => m[0] === l.mode)) {
    ({ title, body } = renderExtra(l.mode));
  } else if (l.mode === 'memo') {
    if (!S.memo) newMemo();
    const m = S.memo, fin = m.done.size === 6;
    const best = store.get('memo.best.' + S.lang, null);
    title = 'Pexeso';
    body = `<p class="muted center-text">Najdi dvojice obrázek + slovo · tahů: <b>${m.moves}</b>${best ? ` · rekord ${best}` : ''}</p>
      <div class="memo">${m.tiles.map((t, i) => {
        const up = m.open.includes(i) || m.done.has(t.w.id);
        const face = t.kind === 'pic' ? `<span class="mpic">${t.w.pic}</span>`
          : `<span class="mword">${esc(S.lang === 'ja' ? t.w.kana : t.w.t)}</span>${S.lang === 'ja' && S.settings.romaji ? `<small>${esc(t.w.ro)}</small>` : ''}`;
        return `<button class="mt ${up ? 'up' : ''} ${m.done.has(t.w.id) ? 'ok' : ''}" data-a="mflip" data-i="${i}">${up ? face : '<span class="mback">?</span>'}</button>`;
      }).join('')}</div>
      ${fin ? `<div class="result good"><b>Hotovo za ${m.moves} tahů!</b><small>${best === m.moves ? 'Nový rekord 🎉' : 'Zkus to na méně tahů.'}</small></div>` : ''}
      <button class="btn ${fin ? 'primary' : 'soft'} wide" data-a="mnew">Nová hra</button>`;
  } else {
    if (!l.q) nextListenQ();
    const q = l.q, w = q.w;
    if (l.mode === 'pic') {
      title = 'Co je na obrázku?';
      body = `<div class="quiz-card"><div class="bigpic">${w.pic}</div>
          ${q.answered ? `<div class="reveal">${wordFace(w, false)}<p class="muted">${esc(w.cz)}</p></div>${tipBox(w)}` : ''}
          <p class="score">${l.score[0]} / ${l.score[1]} správně${l.streak > 1 ? ` · 🔥 ${l.streak} v řadě` : ''}</p></div>
        <div class="opts">${q.opts.map(o => {
          const st = q.answered ? (o.id === w.id ? 'right' : (o.id === q.answered ? 'wrong' : '')) : '';
          return `<button class="opt ${st}" data-a="lans" data-id="${o.id}">${optLabel(o)}</button>`;
        }).join('')}</div>
        ${q.answered ? `<button class="btn primary wide" data-a="lnext">Další</button>` : ''}`;
    } else if (l.mode === 'hear') {
      title = 'Poslouchej';
      body = `<div class="quiz-card">
          <button class="play" data-a="lplay" aria-label="Přehrát znovu">${ICON_SPEAK}</button>
          ${q.answered ? `<div class="reveal"><div class="pic">${w.pic}</div>${wordFace(w, false)}</div>${tipBox(w)}` : '<p class="muted">Co zaznělo?</p>'}
          <p class="score">${l.score[0]} / ${l.score[1]} správně${l.streak > 1 ? ` · 🔥 ${l.streak} v řadě` : ''}</p></div>
        <div class="opts">${q.opts.map(o => {
          const st = q.answered ? (o.id === w.id ? 'right' : (o.id === q.answered ? 'wrong' : '')) : '';
          return `<button class="opt ${st}" data-a="lans" data-id="${o.id}">${esc(o.cz)}</button>`;
        }).join('')}</div>
        ${q.answered ? `<button class="btn primary wide" data-a="lnext">Další</button>` : ''}`;
    } else {
      title = 'Řekni to nahlas';
      const can = canListen();
      body = `<div class="quiz-card"><div class="pic">${w.pic}</div>${wordFace(w, true)}<p class="muted">${esc(w.cz)}</p>
          <button class="icon-btn" data-a="lplay" aria-label="Přehrát">${ICON_SPEAK}</button></div>
        ${can ? `<button class="mic ${l.rec ? 'rec' : ''}" data-a="lrec"><svg viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg><span>${l.rec ? 'Poslouchám…' : 'Klepni a řekni to'}</span></button>`
          : `<p class="note card">Tento prohlížeč neumí rozpoznávat řeč. Na iPhonu zapni Diktování (Nastavení → Obecné → Klávesnice).</p>`}
        ${q.heard != null ? `<div class="result ${q.ok ? 'good' : 'bad'}"><b>${q.ok ? 'Správně!' : 'Ještě jednou'}${q.score != null ? ` · výslovnost ${q.score} %` : ''}</b>${q.score != null ? `<span class="stars">${'★'.repeat(Math.round(q.score / 20))}${'☆'.repeat(5 - Math.round(q.score / 20))}</span>` : ''}<small>Slyšel jsem: ${esc(q.heard || '—')}${!q.ok && q.score >= 60 ? ' – skoro, zkus pomaleji a zřetelněji' : ''}</small></div>` : ''}
        ${recBar('a', 'w:' + w.id)}
        <button class="btn soft wide" data-a="lnext">Další slovo</button>`;
    }
  }
  view.innerHTML = `<section class="page"><p class="eyebrow">Hry</p><h1>${title}</h1>${seg}${body}</section>`;
}

function memoFlip(i) {
  const m = S.memo;
  if (m.lock || m.open.includes(i) || m.done.has(m.tiles[i].w.id)) return;
  m.open.push(i);
  const t = m.tiles[i];
  if (t.kind === 'word') sayWord(t.w);
  if (m.open.length === 2) {
    m.moves++;
    const [a, b] = m.open.map(j => m.tiles[j]);
    if (a.w.id === b.w.id) {
      m.done.add(a.w.id); m.open = [];
      if (t.kind === 'pic') sayWord(t.w);
      if (m.done.size === 6) {
        const best = store.get('memo.best.' + S.lang, null);
        if (!best || m.moves < best) store.set('memo.best.' + S.lang, m.moves);
        xp(10);
        markActive(); setTimeout(confetti, 150);
      }
    } else {
      m.lock = true;
      setTimeout(() => { m.open = []; m.lock = false; if (S.tab === 'listen' && S.memo === m) renderListen(); }, 1000);
    }
  }
  renderListen();
}

async function listenRec() {
  const q = S.lis.q;
  S.lis.rec = true; renderListen();
  try {
    const alts = await listen(tts());
    const w = q.w;
    const targets = (S.lang === 'ja' ? [w.t, w.kana, w.ro] : [w.t, w.t.replace(/^to /, '')]).map(normalize);
    q.score = pronScore(alts.map(normalize), targets);
    q.ok = alts.some(a => targets.includes(normalize(a))) || q.score >= 85;
    if (q.ok) q.score = Math.max(q.score, 90);
    q.heard = alts[0] || '';
    noteAnswer(w.id, q.ok);
    if (q.ok) { markActive(); xp(2); }
  } catch (e) {
    q.heard = e.message === 'not-allowed' ? '(mikrofon nemá povolení)' : '(nic jsem nezachytil)';
    q.ok = false;
  }
  S.lis.rec = false;
  if (S.tab === 'listen') renderListen();
}

// ---------- Nastavení ----------
function renderSettings() {
  const st = S.settings;
  const opt = (k, list) => list.map(([v, n]) => `<option value="${v}" ${st[k] === v ? 'selected' : ''}>${n}</option>`).join('');
  view.innerHTML = `<section class="page">
    <p class="eyebrow">Kotoba</p><h1>Nastavení</h1>
    <h3 class="section">Vzhled</h3>
    <div class="form">
      <div class="swatches">${THEMES.map(t => `<button class="sw ${st.theme === t.id ? 'on' : ''}" data-a="theme" data-v="${t.id}" style="--c:${t.c}" aria-label="${t.name}"></button>`).join('')}</div>
      <label class="check">Tmavé pozadí<input type="checkbox" data-s="dark" ${st.dark ? 'checked' : ''}></label>
      <label>Styl<select data-s="look">${opt('look', [['glass', 'Liquid Glass (dnešní iPhone)'], ['retro', 'Rok 2010 (iPhone 4)']])}</select></label>
      <label>Pozadí<select data-s="bg">${opt('bg', [['live', 'Barevné podle denní doby'], ['theme', 'Barevné podle motivu'], ['plain', 'Jednoduché']])}</select></label>
      <label>Úvodní karta<select data-s="hero">${opt('hero', [['sky', 'Podle denní doby'], ['color', 'V barvě motivu'], ['paper', 'Papír a inkoust']])}</select></label>
      <label>Proč se učím<input data-s="why" maxlength="40" value="${esc(st.why || '')}" placeholder="třeba: výlet do Tokia"></label>
    </div>
    <h3 class="section">Učení</h3>
    <div class="form">
      <label>Délka denní lekce<select data-s="lessonLen">${opt('lessonLen', Object.entries(LESSON_LEN).map(([k, v]) => [k, v.name]))}</select></label>
      <label>Tempo učení<select data-s="pace">${opt('pace', [['slow', 'V klidu – 3 nová slova v lekci'], ['normal', 'Normálně – 5 nových slov'], ['fast', 'Rychle – 8 nových slov']])}</select></label>
      <label>Nových slov denně<input type="number" min="0" max="50" data-s="newPerDay" value="${st.newPerDay}"></label>
      <label>Směr kartiček<select data-s="dir">${opt('dir', [['mix', 'Střídat'], ['fw', 'Cizí jazyk → čeština'], ['bw', 'Čeština → cizí jazyk']])}</select></label>
      <label class="check">Jemné hodnocení chyb<input type="checkbox" data-s="gentle" ${st.gentle !== false ? 'checked' : ''}></label>
      <label class="check">Ukazovat romaji u japonštiny<input type="checkbox" data-s="romaji" ${st.romaji ? 'checked' : ''}></label>
      <label class="check">Automaticky předčítat<input type="checkbox" data-s="autoSpeak" ${st.autoSpeak ? 'checked' : ''}></label>
      ${S.lang === 'en' ? `<label>Výslovnost angličtiny<select data-s="enVoice">${opt('enVoice', [['en-GB', 'Britská'], ['en-US', 'Americká']])}</select></label>` : ''}
      ${voiceHtml(st)}
      <label>Rychlost řeči<input type="range" min="0.5" max="1.2" step="0.05" data-s="rate" value="${st.rate}"></label>
    </div>
    <h3 class="section">Připomínka</h3>
    <div class="form">${reminderHtml()}</div>
    <h3 class="section">Asistent pro rozhovory</h3>
    <div class="form">
      <label>Asistent<select data-s="asstGender">${opt('asstGender', [['f', 'Žena (ženský hlas)'], ['m', 'Muž (mužský hlas)']])}</select></label>
      <label>Jméno asistenta<input data-s="asstName" maxlength="20" value="${esc(st.asstName)}" placeholder="${esc(assistant({ ...st, asstName: '' }, S.lang).name)}"></label>
      <p class="muted small">Hlas se vybírá z hlasů telefonu. Na iPhonu jsou lepší hlasy v Nastavení → Zpřístupnění → Předčítaný obsah → Hlasy.</p>
    </div>
    <h3 class="section">Rozhovor s AI</h3>
    <div class="form">
      <label>API klíč Anthropic<input type="password" autocomplete="off" data-s="apiKey" value="${esc(st.apiKey)}" placeholder="sk-ant-…"></label>
      <label>Model<select data-s="model">${opt('model', [['claude-opus-5-5', 'Claude Opus 5.5 – nejlepší'], ['claude-haiku-5-5', 'Claude Haiku 5.5 – nejlevnější']])}</select></label>
      <p class="muted small">Klíč se ukládá jen v tomto zařízení a posílá se pouze na api.anthropic.com.</p>
    </div>
    <h3 class="section">Data</h3>
    <p class="muted small">Pokrok je uložený jen v tomhle telefonu. Záloha se hodí při výměně telefonu nebo když aplikaci smažeš z plochy. API klíč se do zálohy neukládá.</p>
    <div class="two"><button class="btn soft" data-a="backup">💾 Uložit zálohu</button><button class="btn soft" data-a="restore">📂 Obnovit</button></div>
    <input type="file" id="restoreIn" accept=".json,application/json" hidden>
    <button class="btn danger wide" data-a="reset">Smazat postup – ${L().name.toLowerCase()}</button>
    <p class="foot">Kotoba · verze ${VERSION}</p>
  </section>`;
  view.querySelectorAll('[data-s]').forEach(el => el.onchange = () => {
    const k = el.dataset.s;
    let v = el.type === 'checkbox' ? el.checked : el.value;
    if (k === 'newPerDay') v = Math.max(0, Math.min(50, parseInt(v) || 0));
    if (k === 'rate') v = parseFloat(v);
    if (k === 'apiKey' || k === 'asstName' || k === 'why') v = v.trim();
    S.settings[k] = v;
    store.set('settings', S.settings);
    if (k === 'asstGender') say(S.lang === 'ja' ? 'こんにちは' : 'Hello there', v);
    if (k === 'voiceG') { S.settings['voice_' + tts()] = ''; store.set('settings', S.settings); }
    if (k === 'rate' || k.startsWith('voice_') || k === 'enVoice' || k === 'voiceG') say(SAMPLE());
    if (k === 'enVoice' || k === 'voiceG') renderSettings();
    if (k === 'dark' || k === 'gentle' || k === 'bg' || k === 'look') applyTheme(S.settings);
    if (k === 'asstGender') renderSettings();
    if (k === 'pace') { S.settings.newPerDay = PACE[v].day; store.set('settings', S.settings); renderSettings(); toast(`Teď až ${PACE[v].lesson} nových slov v lekci, ${PACE[v].day} za den.`); }
  });
}

// ---------- Slovo dne ----------
function wodHtml() {
  const ws = L().words; if (!ws.length) return '';
  const d = Math.floor(Date.now() / 864e5) + (profiles.current()?.name || '').length * 7;
  const w = ws[(d * 2654435761 >>> 0) % ws.length];
  const main = w.t;
  return `<button class="wod" data-a="saykana" data-c="${esc(S.lang === 'ja' ? w.kana : w.t)}">
    <span class="wod-pic${w.pic ? "" : " letter"}">${esc(w.pic || [...w.t][0].toUpperCase())}</span>
    <span class="wod-main"><small>Slovo dne</small><b ${S.lang === 'ja' ? 'class="jp"' : ''}>${esc(main)}</b><em>${S.lang === 'ja' && w.kana !== w.t ? esc(w.kana + ' · ') : ''}${esc(w.cz)}</em></span>
    <span class="wod-say">🔊</span></button>`;
}

// ---------- Výběr hlasu ----------
let voicesWaited = false;
function voiceHtml(st) {
  const lang = tts(), list = voicesFor(lang), key = 'voice_' + lang;
  if (!list.length && !voicesWaited) { voicesWaited = true; voicesReady().then(() => { if (S.tab === 'settings') renderSettings(); }); }
  const who = lang === 'ja-JP' ? 'japonský' : lang === 'en-GB' ? 'britský' : 'americký';
  const gSel = `<label>Hlas<select data-s="voiceG">${[['f', 'Ženský'], ['m', 'Mužský'], ['', 'Je mi to jedno']].map(([v, n]) => `<option value="${v}" ${(st.voiceG || '') === v ? 'selected' : ''}>${n}</option>`).join('')}</select></label>`;
  if (!list.length) return gSel + `<p class="muted small">Telefon nemá ${who} hlas. Přidej ho: Nastavení → Zpřístupnění → Předčítaný obsah → Hlasy → ${lang === 'ja-JP' ? 'Japonština (Kyoko / Otoya)' : 'Angličtina (' + (lang === 'en-GB' ? 'Daniel, Kate' : 'Samantha, Ava') + ')'} – stáhni verzi „Vylepšený“. Pak aplikaci zavři a otevři.</p>`;
  const sym = n => ({ f: ' ♀', m: ' ♂' }[voiceGender(n)] || '');
  const g = st.voiceG || '', has = gg => list.some(v => voiceGender(v.name) === gg);
  const gName = g === 'm' ? 'mužský' : 'ženský';
  const opts = [['', `Automaticky – ${g === 'm' ? 'mužský' : g === 'f' ? 'ženský' : 'nejlepší'}`], ...list.map(v => [v.name, v.name.replace(/\s*\(.*\)$/, '') + sym(v.name)])];
  return `${gSel}
      ${g && !has(g) && !st[key] ? `<p class="muted small">Telefon nemá ${gName} ${who} hlas, zatím čte jiný s upravenou výškou. Stáhni ho: Nastavení → Zpřístupnění → Předčítaný obsah → Hlasy → ${lang === 'ja-JP' ? 'Japonština → ' + (g === 'f' ? 'Kyoko' : 'Otoya') : 'Angličtina → ' + (g === 'f' ? (lang === 'en-GB' ? 'Kate, Serena nebo Stephanie' : 'Samantha nebo Ava') : (lang === 'en-GB' ? 'Daniel nebo Arthur' : 'Tom nebo Evan'))} (verze „Vylepšený“), pak aplikaci zavři a otevři.</p>` : ''}
      <label>Konkrétní hlas (${who})<select data-s="${key}">${opts.map(([v, n]) => `<option value="${esc(v)}" ${(st[key] || '') === v ? 'selected' : ''}>${esc(n)}</option>`).join('')}</select></label>
      <button class="btn soft" data-a="voicetest">▶ Poslechnout hlas</button>
      <p class="muted small">Zní hlas roboticky? Na iPhonu stáhni lepší: Nastavení → Zpřístupnění → Předčítaný obsah → Hlasy → ${lang === 'ja-JP' ? 'Japonština' : 'Angličtina'} → „Vylepšený“.</p>`;
}

// ---------- Společný týdenní cíl ----------
function goalHtml() {
  const me = profiles.current(), ws = weekStart();
  if (!me) return '';
  const people = [{ n: me.name, a: me.avatar, k: weekLessons(), me: true },
    ...profiles.list().filter(p => p.id !== me.id).map(p => ({ n: p.name, a: p.avatar, k: weekLessons(p.id) })),
    ...Object.values(store.get('friends', {})).map(f => ({ n: f.n, a: f.a, k: f.wk?.s === ws ? f.wk.n : 0 }))];
  if (people.length < 2) return '';
  const goal = store.get('weekGoal', 10), sum = people.reduce((n, p) => n + p.k, 0), pct = Math.min(100, Math.round(sum / goal * 100));
  const msg = sum >= goal ? 'Cíl splněný – jste skvělí! 🎉' : sum === 0 ? 'Nový týden, nový začátek. Každá lekce se počítá.' : `Ještě ${goal - sum} ${goal - sum === 1 ? 'lekce' : goal - sum <= 4 ? 'lekce' : 'lekcí'} a máte to.`;
  return `<button class="card goal" data-a="goal">
    <div class="goal-head"><b>Společný cíl týdne</b><span>${sum} / ${goal} lekcí</span></div>
    <span class="bar"><i style="width:${pct}%"></i></span>
    <div class="goal-ppl">${people.map(p => `<span>${avHtml(p.a)} ${esc(p.n)} <b>${p.k}</b></span>`).join('')}</div>
    <small class="muted">${msg}</small></button>`;
}

// ---------- Záloha a obnova ----------
async function backup() {
  const data = {};
  for (const k of Object.keys(localStorage)) {
    if (!k.startsWith('kotoba.')) continue;
    let v = localStorage.getItem(k);
    if (/\.settings$/.test(k)) { try { const o = JSON.parse(v); delete o.apiKey; v = JSON.stringify(o); } catch { } }
    data[k] = v;
  }
  const json = JSON.stringify({ app: 'kotoba', v: 1, t: Date.now(), data });
  const name = `kotoba-zaloha-${new Date().toISOString().slice(0, 10)}.json`;
  const file = new File([json], name, { type: 'application/json' });
  if (navigator.canShare?.({ files: [file] })) {
    try { await navigator.share({ files: [file], title: 'Záloha Kotoby' }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  const a = document.createElement('a'); a.href = URL.createObjectURL(file); a.download = name; a.click();
  setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  toast('Záloha uložena – najdeš ji ve Stažených / Souborech.');
}
function restore() {
  const inp = $('#restoreIn');
  inp.onchange = async () => {
    const f = inp.files[0]; inp.value = ''; if (!f) return;
    try {
      const o = JSON.parse(await f.text());
      if (o.app !== 'kotoba' || !o.data || typeof o.data !== 'object') throw 0;
      const keys = Object.keys(o.data).filter(k => /^kotoba\.[\w.:-]+$/.test(k) && typeof o.data[k] === 'string');
      if (!keys.length) throw 0;
      if (!confirm(`Obnovit zálohu z ${new Date(o.t).toLocaleDateString('cs-CZ')}? Nahradí současný pokrok v tomto telefonu (API klíč zůstane).`)) return;
      const key = S.settings.apiKey;
      for (const k of Object.keys(localStorage)) if (k.startsWith('kotoba.')) localStorage.removeItem(k);
      for (const k of keys) localStorage.setItem(k, o.data[k]);
      if (key) { // klíč nechat u obnoveného aktuálního profilu
        try { const id = JSON.parse(localStorage.getItem('kotoba.profile')); const sk = `kotoba.p.${id}.settings`; const st = JSON.parse(localStorage.getItem(sk) || '{}'); st.apiKey = key; localStorage.setItem(sk, JSON.stringify(st)); } catch { }
      }
      location.reload();
    } catch { toast('Tohle není záloha Kotoby.'); }
  };
  inp.click();
}

// ---------- Překladač vět a moje věty ----------
const TR = { text: '', res: null, busy: false, err: '' };
const phrases = () => store.get('phrases.' + S.lang, []);

function renderTranslate() {
  const r = TR.res, list = phrases();
  const saved = r && list.some(p => p.t === r.t);
  view.innerHTML = `<section class="page">
    <p class="eyebrow">Překladač · ${L().name}</p><h1>Přelož větu</h1>
    ${S.settings.apiKey ? `
    <textarea id="trIn" class="tr-in" rows="3" maxlength="400" placeholder="${S.lang === 'ja' ? 'Napiš česky nebo japonsky…' : 'Napiš česky nebo anglicky…'}">${esc(TR.text)}</textarea>
    <button class="btn primary wide" data-a="trgo" ${TR.busy ? 'disabled' : ''}>${TR.busy ? 'Překládám…' : 'Přeložit'}</button>
    ${TR.err ? `<div class="msg err">${esc(TR.err)}</div>` : ''}
    ${r ? `<div class="card tr-res">
      <div class="sent">${esc(r.t)}</div>
      ${r.kana && r.kana.replace(/ /g, '') !== r.t ? `<div class="kana">${esc(r.kana)}</div>` : ''}
      ${r.ro && S.settings.romaji ? `<div class="ro">${esc(r.ro)}</div>` : ''}
      <div class="divider"></div><p class="cz-sent">${esc(r.cz)}</p>
      ${r.note ? `<div class="tip"><span>💡</span><p>${esc(r.note)}</p></div>` : ''}
      <div class="two"><button class="btn soft" data-a="trsay">${ICON_SPEAK} Přehrát</button><button class="btn ${saved ? 'ghost' : 'primary'}" data-a="trsave" ${saved ? 'disabled' : ''}>${saved ? 'Uloženo ✓' : 'Uložit do mých vět'}</button></div>
    </div>` : '<p class="muted small">Překládá Claude – česky i z cizího jazyka do češtiny, s krátkou poznámkou ke gramatice.</p>'}`
    : `<div class="card note"><p>Překladač vět používá AI a potřebuje API klíč (stejný jako rozhovor).</p><button class="btn primary" data-a="go" data-t="settings">Zadat klíč v Nastavení</button></div>`}
    <h3 class="section">Moje věty <small>${list.length}</small></h3>
    <div class="list">${list.map((p, i) => `<div class="row phrase"><button class="icon-btn small" data-a="phsay" data-i="${i}" aria-label="Přehrát">${ICON_SPEAK}</button>
      <span class="dmain"><b>${esc(p.t)}</b><small>${S.lang === 'ja' && S.settings.romaji && p.ro ? esc(p.ro) + ' · ' : ''}${esc(p.cz)}</small></span>
      <button class="x" data-a="phdel" data-i="${i}" aria-label="Smazat">✕</button></div>`).join('') || '<p class="muted small pad">Sem si ukládej věty, které se ti hodí.</p>'}</div>
    <button class="btn ghost small end" data-a="go" data-t="cards">Zpět na slovíčka</button>
  </section>`;
  const ta = $('#trIn');
  if (ta) ta.oninput = () => { TR.text = ta.value; };
}

async function doTranslate() {
  const text = ($('#trIn')?.value || '').trim();
  if (!text || TR.busy) return;
  TR.text = text; TR.busy = true; TR.err = ''; TR.res = null; renderTranslate();
  try { TR.res = await translate(S.settings, S.lang, text); markActive(); xp(1); }
  catch (e) { TR.err = e.message; }
  TR.busy = false;
  if (S.tab === 'translate') renderTranslate();
}

// ---------- Profil, přehled a sdílení ----------
function personCard(name, avatar, statsFor, sub, isMe) {
  const langs = ['en', 'ja'].map(l => {
    const s = statsFor(l);
    return `<div class="pl">
      <div class="pl-head"><b>${LANGS[l].name}</b><span class="badge">${s.cefr.code}</span></div>
      <small class="muted">${s.cefr.name} · cesta k A1: ${s.a1pct} %</small>
      <span class="bar"><i style="width:${s.a1pct}%"></i></span>
      <div class="pl-nums"><span><b>${s.learned}</b> slov</span><span><b>${s.mastered}</b> pevně</span>${l === 'ja' ? `<span><b>${s.kanaKnown}</b> znaků</span>` : ''}<span>${s.level.name}</span></div>
    </div>`;
  }).join('');
  return `<div class="person ${isMe ? 'mine' : ''}"><div class="ph"><span class="av">${avHtml(avatar)}</span><div><b>${esc(name)}</b><small class="muted">${sub}</small></div></div>${langs}</div>`;
}

const dni = n => n === 1 ? '1 den učení' : n >= 2 && n <= 4 ? `${n} dny učení` : `${n} dní učení`;

function ago(t) {
  const m = Math.round((Date.now() - t) / 60000);
  if (m < 2) return 'právě teď';
  if (m < 60) return `před ${m} min`;
  const h = Math.round(m / 60);
  if (h < 24) return `před ${h} h`;
  const d = Math.round(h / 24);
  return d === 1 ? 'včera' : `před ${d} dny`;
}

function renderProfile() {
  const me = profiles.current();
  const others = profiles.list().filter(p => p.id !== me.id);
  const friends = Object.values(store.get('friends', {})).sort((a, b) => b.t - a.t);
  const mine = langStats(S.lang);
  const learnedWords = L().words.filter(w => mine.learnedIds.includes(w.id));
  view.innerHTML = `<section class="page">
    <p class="eyebrow">Profil</p><h1>${avHtml(me.avatar)} ${esc(me.name)}</h1>
    ${personCard(me.name, me.avatar, l => langStats(l), dni(activeDays()), true)}
    <h3 class="section">Odznaky</h3>
    ${badgesHtml()}
    ${pairHtml()}
    <details class="gram"><summary>Sdílet odkazem (bez propojení)</summary>
      <button class="btn soft wide" data-a="share">Poslat moje výsledky odkazem</button>
      <button class="btn ghost wide" data-a="addcode">Vložit odkaz od někoho</button>
    </details>
    <h3 class="section">Co umím – ${L().name.toLowerCase()} <small>${learnedWords.length}</small></h3>
    <div class="chips">${learnedWords.map(w => `<button class="chip" data-a="sayid" data-id="${w.id}">${w.pic} ${esc(S.lang === 'ja' ? w.t : w.t)}</button>`).join('') || '<p class="muted small">Zatím nic – první slovíčka přinese denní lekce.</p>'}</div>
    ${others.length || friends.length ? `<h3 class="section">Jak jsme na tom</h3>` : ''}
    ${others.map(p => personCard(p.name, p.avatar, l => langStats(l, p.id), `v tomto telefonu · ${dni(activeDays(p.id))}`)).join('')}
    ${friends.map(f => {
      const fs = l => friendStats(f, l);
      const words = fs(S.lang).words;
      return personCard(f.n, f.a, fs, `sdíleno ${ago(f.t)} · ${dni(f.d || 0)}`) +
        `<details class="fwords"><summary>Co umí ${esc(f.n)} (${words.length})</summary><div class="chips">${words.map(w => `<span class="chip">${w.pic} ${esc(w.t)}</span>`).join('')}</div></details>`;
    }).join('')}
    <h3 class="section">Profily v tomto telefonu</h3>
    <div class="list">
      ${profiles.list().map(p => `<button class="row" data-a="useprof" data-id="${p.id}"><span class="dpic">${avHtml(p.avatar)}</span><span class="dmain"><b>${esc(p.name)}</b></span>${p.id === me.id ? '<span class="badge">teď</span>' : '<span class="chev">›</span>'}</button>`).join('')}
      <button class="row" data-a="newprof"><span class="dpic">＋</span><span class="dmain"><b>Přidat profil</b></span></button>
    </div>
    <button class="btn ghost small end" data-a="renameprof">Změnit jméno nebo obrázek</button>
  </section>`;
}

// ---------- Propojené telefony (výsledky se vyměňují samy) ----------
const PAIR = { open: false, busy: false, err: '' };
function pairHtml() {
  const l = pairs();
  const rows = l.map(p => `<div class="row pair"><span class="dpic">📱</span><span class="dmain"><b>${esc(p.name || 'Telefon ' + p.code)}</b><small>${online.has(p.code) ? '<span class="dot on"></span> propojeno teď' : `naposledy ${ago(p.t)}`}</small></span><button class="btn ghost small" data-a="unpair" data-code="${p.code}">Odpojit</button></div>`).join('');
  return `<h3 class="section">Propojené telefony</h3>
    <p class="muted small">${l.length ? 'Výsledky se vymění samy, kdykoli máte Kotobu otevřenou oba zároveň.' : 'Propoj svůj telefon s telefonem kamaráda a uvidíte navzájem, jak vám to jde. Stačí jednou.'}</p>
    ${rows ? `<div class="list">${rows}</div>` : ''}
    ${PAIR.open ? `<div class="card pad pairbox">
      <p class="small">Kód tohoto telefonu:</p><p class="paircode">${myCode()}</p>
      <p class="muted small">Na druhém telefonu otevři Profil → Propojit telefon a napiš tenhle kód. Nebo naopak napiš sem kód z druhého telefonu:</p>
      <input id="pairIn" class="search" maxlength="7" autocapitalize="characters" autocomplete="off" placeholder="např. K7M2QX">
      ${PAIR.err ? `<p class="err small">${esc(PAIR.err)}</p>` : ''}
      <button class="btn primary wide" data-a="pairgo" ${PAIR.busy ? 'disabled' : ''}>${PAIR.busy ? 'Hledám druhý telefon…' : 'Propojit'}</button>
      <button class="btn ghost wide" data-a="pairclose">Zavřít</button></div>`
    : `<button class="btn ${l.length ? 'soft' : 'primary'} wide" data-a="pairopen">${l.length ? 'Propojit další telefon' : 'Propojit telefon'}</button>`}`;
}
function syncChanged(info) {
  if (info && info.paired) { stopPairing(); PAIR.open = false; PAIR.busy = false; PAIR.err = ''; toast(`Propojeno: ${info.names || 'druhý telefon'} 🎉`); startSync(); }
  else if (info && info.updated) toast(`Nové výsledky: ${info.names}`);
  if (S.tab === 'profile') render();
}
async function pairGo() {
  const code = $('#pairIn').value;
  PAIR.busy = true; PAIR.err = ''; render();
  try { await pairWith(code); }
  catch (e) { PAIR.busy = false; PAIR.err = e.message || String(e); render(); }
}

async function shareResults() {
  const me = profiles.current();
  const url = shareLink(me.id);
  const s = langStats(S.lang);
  const text = `${avText(me.avatar)} ${me.name} v Kotobě: ${L().name.toLowerCase()} ${s.cefr.code}, ${s.learned} slov. Otevři Kotobu → Profil → Vložit výsledek a vlož tento odkaz:`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Moje výsledky v Kotobě', text, url }); return; } catch (e) { if (e.name === 'AbortError') return; }
  }
  try { await navigator.clipboard.writeText(text + ' ' + url); toast('Odkaz je zkopírovaný – pošli ho zprávou.'); }
  catch { prompt('Zkopíruj a pošli:', url); }
}

function addCode() {
  const t = prompt('Vlož odkaz nebo kód s výsledky:');
  if (!t) return;
  const r = importShared(t);
  if (!r) return toast('Tohle nevypadá jako odkaz z Kotoby.');
  if (r.own) return toast('To jsou výsledky profilu z tohoto telefonu.');
  toast(`Přidáno: ${avText(r.snap.a)} ${r.snap.n}`);
  render();
}

// ---------- První spuštění / nový profil ----------
let welcome = { avatar: AVATARS[0], edit: false, g: '' };
function renderWelcome() {
  const p = welcome.edit ? profiles.current() : null;
  const first = !profiles.list().length;
  view.innerHTML = `<section class="page welcome">
    <div class="big-emoji">${avHtml(welcome.avatar)}</div>
    <h1>${first ? 'Vítej v Kotobě' : p ? 'Upravit profil' : 'Nový profil'}</h1>
    <p class="muted">${first ? 'Angličtina a japonština v klidu, po malých krůčcích. Jak ti máme říkat?' : 'Jméno a obrázek, který tě bude zastupovat.'}</p>
    <input id="wname" class="big-input" maxlength="20" placeholder="Jméno" value="${p ? esc(p.name) : ''}" autocomplete="off">
    <div class="wrow"><span class="muted small">Jsem</span><div class="seg">${[['f', 'žena'], ['m', 'muž'], ['', 'neuvádím']].map(([v, n]) => `<button class="${welcome.g === v ? 'on' : ''}" data-a="pickg" data-v="${v}">${n}</button>`).join('')}</div></div>
    <label class="wrow"><span class="muted small">Oslovení (5. pád)</span><input id="wvoc" class="voc-input" maxlength="24" placeholder="např. Roberte" value="${p?.voc ? esc(p.voc) : ''}" autocomplete="off"></label>
    <p class="muted small voc-hint">Takhle tě budu oslovovat. Doplní se samo, když je potřeba, oprav ho.</p>
    <div class="avatars">${AVATARS.map(a => `<button class="${a === welcome.avatar ? 'on' : ''}" data-a="pickav" data-v="${a}">${avHtml(a)}</button>`).join('')}</div>
    <button class="btn primary wide" data-a="saveprof">${first ? 'Začít' : 'Uložit'}</button>
    ${first ? '' : '<button class="btn ghost wide" data-a="go" data-t="profile">Zpět</button>'}
  </section>`;
}

// překreslit uvítání a nezahodit rozepsané jméno a oslovení
function keepWelcome(fn) {
  const n = $('#wname').value, v = $('#wvoc').value, auto = $('#wvoc').dataset.auto;
  fn();
  $('#wname').value = n;
  $('#wvoc').value = auto === '1' || !v ? vocative(n, welcome.g) : v;
  $('#wvoc').dataset.auto = auto || '';
  bindWelcome();
}
function bindWelcome() {
  const nm = $('#wname'), vc = $('#wvoc');
  if (!nm || !vc) return;
  if (!vc.value && nm.value) { vc.value = vocative(nm.value, welcome.g); vc.dataset.auto = '1'; }
  nm.oninput = () => { if (!vc.value || vc.dataset.auto === '1') { vc.value = vocative(nm.value, welcome.g); vc.dataset.auto = '1'; } };
  vc.oninput = () => { vc.dataset.auto = ''; };
}

function saveProfile() {
  const name = $('#wname').value.trim();
  if (!name) { $('#wname').focus(); return toast('Napiš prosím jméno.'); }
  const voc = $('#wvoc').value.trim() || vocative(name, welcome.g);
  if (!welcome.edit) profiles.create(name, welcome.avatar);
  profiles.update(profiles.current().id, { name, avatar: welcome.avatar, g: welcome.g, voc });
  loadProfile();
  go(welcome.edit ? 'profile' : 'home');
}

// ---------- události ----------
const ACTIONS = {
  gift: () => openGift(),
  buy: el => gardenBuy(el.dataset.id),
  go: el => go(el.dataset.t),
  start: el => startSession(el.dataset.cat),
  lesson: el => { startLesson({ ...lessonCtx(), cat: el?.dataset?.cat || '' }); go('lesson'); },
  weekly: () => { if (!weekMisses(S.lang).some(x => x.k !== 'g')) return toast('Tento týden žádné chyby – výborně!'); startLesson({ ...lessonCtx(), weekly: true }); go('lesson'); },
  quick: () => { if (Object.keys(store.get('srs.' + S.lang, {})).length < 3) toast('Na opakování je zatím málo slov – začnu normální lekci'); startLesson({ ...lessonCtx(), quick: true }); go('lesson'); },
  wgoal: el => { setWeekGoal(S.lang, +el.dataset.v); render(); },
  prlevel: el => { programAct('prlevel', el, S.lang); renderProgram(view, S.lang); toast('Úroveň ' + el.dataset.v + ' – lekce se přizpůsobí'); },
  prtrain: el => { if (!programAct('prtrain', el, S.lang)) return toast('Aspoň jedna věc musí zůstat zapnutá'); renderProgram(view, S.lang); },
  prsit: el => { programAct('prsit', el, S.lang); renderProgram(view, S.lang); },
  prsm: el => { programAct('prsm', el, S.lang); renderProgram(view, S.lang); },
  weakgo: () => { S.cardsSub = 'weak'; go('cards'); },
  prclear: el => { programAct('prclear', el, S.lang); renderProgram(view, S.lang); },
  csub: el => { S.cardsSub = el.dataset.v; renderCards(); },
  allunits: () => document.getElementById('all-units')?.scrollIntoView({ behavior: 'smooth' }),
  game: el => { S.lis.mode = el.dataset.v; S.lis.q = null; go('listen'); },
  flip: () => { if (!S.sess.flipped) { S.sess.flipped = true; render(); if (S.sess.dir === 'bw' && S.settings.autoSpeak) sayWord(L().words.find(w => w.id === S.sess.queue[0])); } },
  grade: el => grade(+el.dataset.g),
  wrgrade: el => grade(+el.dataset.g),
  wrcheck: () => wrCheck(false),
  wrskip: () => wrCheck(true),
  wtense: el => { focusTense(S.lang, el.dataset.v); S.cardsSub = 'gram'; renderCards(); window.scrollTo(0, 0); },
  weaklesson: () => { startLesson({ ...lessonCtx(), weak: true }); go('lesson'); },
  cmode: el => { store.set('cardMode', el.dataset.v); renderCards(); },
  endsess: () => { S.sess = null; go('home'); },
  sayid: el => sayWord(L().words.find(w => w.id === el.dataset.id)),
  saykana: el => say(el.dataset.c),
  voicetest: () => say(SAMPLE()),
  kset: el => { const v = el.dataset.v; S.kana[el.dataset.k] = v === 'true' ? true : v === 'false' ? false : v; S.kana.q = null; renderKana(); },
  kans: el => kanaAnswer(el.dataset.r),
  lmode: el => { stopPractice(); S.lis.mode = el.dataset.v; S.lis.q = null; S.lis.streak = 0; renderListen(); if (S.lis.mode === 'hear') sayWord(S.lis.q.w); },
  lplay: () => sayWord(S.lis.q.w),
  lans: el => {
    const q = S.lis.q; if (q.answered) return;
    q.answered = el.dataset.id; S.lis.score[1]++;
    noteAnswer(q.w.id, q.answered === q.w.id);
    if (q.answered === q.w.id) {
      S.lis.score[0]++; S.lis.streak = (S.lis.streak || 0) + 1; xp(2);
      if (S.lis.streak % 5 === 0) confetti();
    } else { S.lis.streak = 0; xp(1); }
    if (S.lis.mode === 'pic') sayWord(q.w);
    markActive(); renderListen();
  },
  mflip: el => memoFlip(+el.dataset.i),
  mnew: () => { newMemo(); renderListen(); },
  recgo: () => recAct('recgo', 'w:' + S.lis.q.w.id, () => sayWord(S.lis.q.w), renderListen),
  recmine: () => recAct('recmine', 'w:' + S.lis.q.w.id, () => sayWord(S.lis.q.w), renderListen),
  recboth: () => recAct('recboth', 'w:' + S.lis.q.w.id, () => sayWord(S.lis.q.w), renderListen),
  lnext: () => { clearRec(); nextListenQ(); renderListen(); if (S.lis.mode === 'hear') sayWord(S.lis.q.w); },
  lrec: () => { if (!S.lis.rec) listenRec(); },
  theme: el => { S.settings.theme = el.dataset.v; store.set('settings', S.settings); applyTheme(S.settings); renderSettings(); },
  share: () => shareResults(),
  dictgo: () => { const d = $('#dictQ'); d.scrollIntoView({ behavior: 'smooth', block: 'start' }); d.focus({ preventScroll: true }); },
  trq: () => { TR.text = $('#dictQ').value.trim(); TR.res = null; TR.err = ''; go('translate'); },
  trgo: () => doTranslate(),
  trsay: () => say(TR.res.t),
  trsave: () => { const l = phrases(); l.unshift({ t: TR.res.t, kana: TR.res.kana, ro: TR.res.ro, cz: TR.res.cz }); store.set('phrases.' + S.lang, l.slice(0, 300)); toast('Uloženo do mých vět'); renderTranslate(); },
  phsay: el => say(phrases()[+el.dataset.i].t),
  phdel: el => { const l = phrases(); l.splice(+el.dataset.i, 1); store.set('phrases.' + S.lang, l); renderTranslate(); },
  focus: el => {
    const c = el.dataset.cat, f = focus();
    store.set('focus.' + S.lang, f.includes(c) ? f.filter(x => x !== c) : [...f, c]);
    el.classList.toggle('on');
  },
  addcode: () => addCode(),
  backup: () => backup(),
  goal: () => {
    const v = prompt('Kolik lekcí chcete tento týden dát spolu? (třeba 5, 10, 15)', store.get('weekGoal', 10));
    const n = parseInt(v); if (n > 0 && n <= 200) { store.set('weekGoal', n); render(); }
  },
  restore: () => restore(),
  morewords: () => { addBonus(S.lang, 5); toast('Přidáno 5 slov – pusť se do lekce 🙂'); render(); },
  pairopen: () => { PAIR.open = true; PAIR.err = ''; render(); listenForPair().catch(e => { PAIR.err = e.message || String(e); render(); }); },
  pairclose: () => { PAIR.open = false; stopPairing(); render(); },
  pairgo: () => pairGo(),
  unpair: el => { if (confirm('Odpojit tento telefon? Jeho výsledky u tebe zůstanou.')) { unpair(el.dataset.code); render(); } },
  useprof: el => { profiles.use(el.dataset.id); loadProfile(); go('home'); },
  newprof: () => { welcome = { avatar: pick(AVATARS), edit: false, g: '' }; go('welcome'); },
  renameprof: () => { const p = profiles.current(); welcome = { avatar: p.avatar, edit: true, g: p.g || '' }; go('welcome'); },
  pickav: el => { welcome.avatar = el.dataset.v; keepWelcome(renderWelcome); },
  pickg: el => { welcome.g = el.dataset.v; keepWelcome(renderWelcome); },
  saveprof: () => saveProfile(),
  reset: () => {
    if (!confirm(`Opravdu smazat veškerý postup – ${L().name.toLowerCase()}? Nelze vrátit.`)) return;
    ['srs.', 'sentSrs.', 'new.', 'chat.', 'memo.best.', 'focus.'].forEach(k => store.remove(k + S.lang));
    const x = store.get('xp', {}); x[S.lang] = 0; store.set('xp', x);
    if (S.lang === 'ja') store.remove('kana');
    go('home');
  },
};

view.addEventListener('click', e => {
  const sn = e.target.closest('[data-snd]');
  if (sn && view.contains(sn)) { e.stopPropagation(); soundsAct(sn.dataset.snd, sn, soundsCtx()); return; }
  const pr = e.target.closest('[data-p]');
  if (pr && view.contains(pr)) { e.stopPropagation(); practiceAct(pr.dataset.p, pr); return; }
  const x = e.target.closest('[data-x]');
  if (x && view.contains(x)) { e.stopPropagation(); extraAct(x.dataset.x, x); return; }
  const el = e.target.closest('[data-a]');
  if (!el || !view.contains(el)) return;
  if (el.dataset.a !== 'flip') e.stopPropagation();
  ACTIONS[el.dataset.a]?.(el);
});
$('#tabs').addEventListener('click', e => {
  const b = e.target.closest('[data-tab]');
  if (!b) return;
  go(b.dataset.tab);
  if (b.dataset.tab === 'listen' && S.lis.mode === 'hear' && S.lis.q && !S.lis.q.answered) sayWord(S.lis.q.w);
});
$('#langSwitch').addEventListener('click', e => {
  const b = e.target.closest('[data-lang]');
  if (!b || b.dataset.lang === S.lang || S.tab === 'welcome') return;
  S.lang = b.dataset.lang; store.set('lang', S.lang);
  S.sess = null; S.lis.q = null; S.lis.score = [0, 0]; S.lis.streak = 0; S.memo = null;
  go(S.tab === 'lesson' ? 'home' : S.tab);
});
$('#gear').onclick = () => { if (profiles.current()) go(S.tab === 'settings' ? 'home' : 'settings'); };
$('#me').onclick = () => { if (profiles.current()) go(S.tab === 'profile' ? 'home' : 'profile'); };

// ---------- start ----------
function checkSharedLink() {
  if (!location.hash.startsWith('#s=')) return;
  const r = importShared(location.hash);
  history.replaceState(null, '', location.pathname + location.search);
  if (r && !r.own) setTimeout(() => toast(`Přidány výsledky: ${avText(r.snap.a)} ${r.snap.n}`), 300);
}

loadProfile();
{ // výsledky kamarádů (třeba z obnovené zálohy) vždy jen v čistém tvaru
  const fr = store.get('friends', {}), clean = {};
  for (const f of Object.values(fr)) { const c = cleanSnap(f); if (c) clean[c.id] = c; }
  store.set('friends', clean);
}
if (!profiles.current()) { welcome = { avatar: AVATARS[0], edit: false, g: '' }; S.tab = 'welcome'; }
checkSharedLink();
renderChrome();
render();
startSync(syncChanged);

if ('serviceWorker' in navigator && location.protocol !== 'file:') {
  // iPhone drží aplikaci otevřenou v paměti – při návratu do ní zkontrolovat novou verzi a načíst ji (ne uprostřed lekce)
  navigator.serviceWorker.register('sw.js').then(reg => document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); }));
  let reloaded = !navigator.serviceWorker.controller; // první instalace – nic nepřenačítat
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (reloaded) return;
    const reloadNow = () => { if (!reloaded && !document.querySelector('.lesson-kind')) { reloaded = true; location.reload(); } };
    reloadNow(); if (!reloaded) document.addEventListener('visibilitychange', reloadNow);
  });
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) applyTheme(S.settings); });
// výslovnost: pomaleji (0.7) a volitelně druhým přízvukem – u minimálních dvojic je rozdíl líp slyšet
function soundsCtx() { return { view, store, say, xp, markActive, ICON_SPEAK, slow: (t, alt) => alt ? speak(t, S.settings.enVoice === 'en-GB' ? 'en-US' : 'en-GB', 0.7, S.settings.voiceG || '') : speak(t, tts(), 0.7, S.settings.voiceG || '', vname()) }; }
migrateSettings();
initGarden({ store, toast, confetti, view, today, streak, lessonDoneToday });
onXp(addDrops);
initPractice({ S, L, srs, say, speakCz: t => speak(t, 'cs-CZ', S.settings.rate), xp, markActive, toast, renderListen, renderCards,
  coach: () => { const a = assistant(S.settings, S.lang); return { icon: a.icon, name: a.name + ' · instruktor' }; } });
initExtra({ S, L, LANGS, store, srs, say, sayWord, speak: (t, g) => speak(t, tts(), S.settings.rate, g), speakR: (t, g, r) => speak(t, tts(), r, g), wordFace, tipBox, xp, markActive, toast, confetti, ICON_SPEAK, renderListen, avHtml, langStats, streak, pushNow });
