// Další části Kotoby: sešit chyb, scénky, čtení, psaní, souboj, odznaky, připomínka.
import { SCENES, STORIES } from './scenes.js';
import { KANA } from './data.js';
import { checkTyped, enAnswers } from './typing.js';
import { logHist } from './profile.js';
import { TEXTS } from './texts.js';
import { logMiss } from './weak.js';
import { DIALOGS } from './dialogs.js';
import { fillParts } from './kanjiparts.js';
import { glossOf, furigana } from './lesson.js';

let C = null;              // kontext z app.js
const X = { scene: null, story: null, mist: null, write: null, duel: null };
export function initExtra(ctx) { C = ctx; }

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const done = (kind) => C.store.get(`done.${kind}.${C.S.lang}`, []);
const markDone = (kind, id) => { const d = done(kind); if (!d.includes(id)) { d.push(id); C.store.set(`done.${kind}.${C.S.lang}`, d); } };

// ================= Sešit chyb =================
export function noteAnswer(id, ok) {
  if (!id || !C) return;
  const lang = id.split(':')[0], key = 'mist.' + lang, m = C.store.get(key, {});
  logHist(lang, ok ? 'ok' : 'bad');
  if (!ok) { m[id] = Math.min(5, (m[id] || 0) + 1); logMiss(lang, 'w', id); }
  else if (m[id]) { m[id]--; if (!m[id]) delete m[id]; }
  else return;
  C.store.set(key, m);
}
const mistakes = () => C.store.get('mist.' + C.S.lang, {});

function mistQ() {
  const m = mistakes(), words = C.L().words, ids = Object.keys(m).filter(id => words.some(w => w.id === id));
  if (!ids.length) return null;
  const weighted = ids.flatMap(id => Array(m[id]).fill(id));
  const w = words.find(x => x.id === weighted[Math.random() * weighted.length | 0]);
  const others = shuffle(words.filter(x => x.cz !== w.cz)).slice(0, 3);
  return { w, opts: shuffle([w, ...others]), answered: null };
}

function renderMist() {
  const n = Object.keys(mistakes()).length;
  if (!X.mist || (!X.mist.answered && !mistakes()[X.mist.w.id])) X.mist = mistQ();
  const q = X.mist;
  if (!q) return { title: 'Sešit chyb', body: `<div class="card center-card"><div class="big-emoji">🎉</div><h2>Žádné chyby</h2><p class="muted">Slova, která ti nepůjdou v lekcích, kartičkách a hrách, se sem sama uloží. Tady je pak v klidu doopakuješ.</p></div>` };
  const ja = C.S.lang === 'ja';
  return { title: 'Sešit chyb', body: `<p class="muted center-text">V sešitu: <b>${n}</b> ${n === 1 ? 'slovo' : n < 5 ? 'slova' : 'slov'} · správnou odpovědí ubývají</p>
    <div class="quiz-card"><div class="pic">${q.w.pic || ''}</div>${C.wordFace(q.w, true)}
      <button class="icon-btn" data-x="sayw" aria-label="Přehrát">${C.ICON_SPEAK}</button></div>
    <div class="opts">${q.opts.map(o => {
      const st = q.answered ? (o.id === q.w.id ? 'right' : o.id === q.answered ? 'wrong' : '') : '';
      return `<button class="opt ${st}" data-x="mans" data-id="${o.id}">${esc(o.cz)}</button>`;
    }).join('')}</div>
    ${q.answered ? `${C.tipBox(q.w)}<button class="btn primary wide" data-x="mnext">Další</button>` : ''}` };
}

// ================= Poslechové scénky =================
function renderScene() {
  const list = SCENES[C.S.lang], d = done('scene');
  if (!X.scene) return { title: 'Scénky', body: `<p class="muted center-text">Poslechni si krátký rozhovor a odpověz na otázky.</p>
    <div class="list">${list.map(s => `<button class="row" data-x="scopen" data-id="${s.id}"><span class="dpic">${s.pic}</span><span class="dmain"><b>${esc(s.title)}</b><small>${s.lines.length} vět · ${s.qs.length} otázky</small></span>${d.includes(s.id) ? '<span class="badge">✓</span>' : '<span class="chev">›</span>'}</button>`).join('')}</div>` };
  const sc = X.scene, s = list.find(x => x.id === sc.id), ja = C.S.lang === 'ja';
  const lines = s.lines.map((l, i) => `<div class="sline ${l[0]} ${sc.playing === i ? 'now' : ''}">
      <span class="who">${l[0] === 'a' ? 'A' : 'B'}</span>
      <span class="stext">${sc.text ? `<b ${ja ? 'class="jp"' : ''}>${esc(l[1])}</b>${ja && C.S.settings.romaji ? `<small class="ro">${esc(l[3])}</small>` : ''}${sc.cz ? `<small>${esc(l[2])}</small>` : ''}` : '<i class="hid">· · ·</i>'}</span>
      <button class="icon-btn small" data-x="scline" data-i="${i}" aria-label="Přehrát">${C.ICON_SPEAK}</button></div>`).join('');
  const qs = s.qs.map((q, i) => `<div class="sq"><p><b>${i + 1}.</b> ${esc(q[0])}</p><div class="chips">${q[1].map((o, k) => {
    const a = sc.ans[i]; const st = a == null ? '' : k === q[2] ? 'ok' : k === a ? 'no' : '';
    return `<button class="chip ${st}" data-x="scans" data-q="${i}" data-k="${k}">${esc(o)}</button>`;
  }).join('')}</div></div>`).join('');
  const right = s.qs.filter((q, i) => sc.ans[i] === q[2]).length, all = s.qs.every((q, i) => sc.ans[i] != null);
  return { title: s.pic + ' ' + s.title, body: `
    <button class="btn primary wide" data-x="scplay">${sc.playing != null ? '⏸ Zastavit' : '▶ Přehrát celý rozhovor'}</button>
    <div class="two"><button class="btn soft" data-x="sctext">${sc.text ? 'Skrýt text' : 'Ukázat text'}</button><button class="btn soft" data-x="sccz">${sc.cz ? 'Skrýt překlad' : 'Překlad'}</button></div>
    <div class="card scene">${lines}</div>
    <h3 class="section">Otázky</h3>${qs}
    ${all ? `<div class="result ${right === s.qs.length ? 'good' : 'bad'}"><b>${right} z ${s.qs.length} správně</b><small>${right === s.qs.length ? 'Výborně, rozuměl/a jsi všemu.' : 'Pusť si to ještě jednou a zkus to znovu.'}</small></div>` : ''}
    <button class="btn ghost wide" data-x="scback">← Zpět na scénky</button>` };
}

async function playScene() {
  const sc = X.scene, s = SCENES[C.S.lang].find(x => x.id === sc.id);
  if (sc.playing != null) { sc.stop = true; speechSynthesis.cancel(); sc.playing = null; return rerender(); }
  sc.stop = false;
  for (let i = 0; i < s.lines.length && !sc.stop; i++) {
    sc.playing = i; rerender();
    await C.speak(s.lines[i][1], s.lines[i][0] === 'a' ? 'f' : 'm');
    await new Promise(r => setTimeout(r, 350));
  }
  sc.playing = null; rerender();
}

// ================= Čtení =================
function renderText() {
  const lang = C.S.lang, ja = lang === 'ja', st = X.text, t = TEXTS[lang].find(x => x.id === st.id);
  const tokOf = s => s.split('|')[1].split(' ');
  const face = tk => { if (ja && st.kj) { const f = furigana(tk); if (f) return `<ruby>${esc(f.kj)}<rt>${esc(f.read)}</rt></ruby>${esc(f.rest)}`; } return esc(tk); };
  const sents = t.sents.map((x, i) => { const [cz, , ro] = x.split('|');
    return `<p class="rs ${ja ? 'jp' : ''}">${tokOf(x).map((w, k) => `<button class="rw ${st.sel === i + ':' + k ? 'on' : ''}" data-x="tword" data-s="${i}" data-k="${k}">${face(w)}</button>`).join(ja ? '' : ' ')}
      <button class="icon-btn small" data-x="tsay" data-s="${i}" aria-label="Přehrát">${C.ICON_SPEAK}</button>
      ${ja && C.S.settings.romaji && !st.kj ? `<small class="ro">${esc(ro)}</small>` : ''}${st.cz ? `<small class="tcz">${esc(cz)}</small>` : ''}</p>`; }).join('');
  let gloss = '';
  if (st.sel) { const [i, k] = st.sel.split(':').map(Number), tk = tokOf(t.sents[i])[k], g = glossOf(tk, lang); gloss = `<div class="gloss read-gloss"><b>${esc(tk)}</b> = ${esc(g.cz || 'není ve slovníku kurzu')}</div>`; }
  return { title: t.pic + ' ' + t.title, body: `<div class="chips">${ja ? `<button class="chip ${st.kj ? 'on' : ''}" data-x="tkj">漢字 Kandži s furiganou</button>` : ''}<button class="chip ${st.cz ? 'on' : ''}" data-x="tcz">Překlad vět</button></div>
    <div class="card story">${sents}</div>${gloss}
    <button class="btn primary wide" data-x="tall">▶ Přečíst celý text</button>
    <button class="btn ghost wide" data-x="tback">← Zpět na čtení</button>` };
}
function renderRead() {
  const list = STORIES[C.S.lang], d = done('story'), ja = C.S.lang === 'ja';
  if (X.text) return renderText();
  if (!X.story) return { title: 'Čtení', body: `<p class="muted center-text">Ťukni na slovo a uvidíš, co znamená.</p>
    <h3 class="section">Tematické texty</h3>
    <div class="list">${TEXTS[C.S.lang].map(t => `<button class="row" data-x="topen" data-id="${t.id}"><span class="dpic">${t.pic}</span><span class="dmain"><b>${esc(t.title)}</b><small>${t.sents.length} vět${ja ? ' · i s kandži a furiganou' : ''}</small></span>${d.includes('t:' + t.id) ? '<span class="badge">✓</span>' : '<span class="chev">›</span>'}</button>`).join('')}</div>
    <h3 class="section">Příběhy</h3>
    <div class="list">${list.map(s => `<button class="row" data-x="stopen" data-id="${s.id}"><span class="dpic">${s.pic}</span><span class="dmain"><b>${esc(s.title)}</b><small>${s.sents.length} vět</small></span>${d.includes(s.id) ? '<span class="badge">✓</span>' : '<span class="chev">›</span>'}</button>`).join('')}</div>` };
  const st = X.story, s = list.find(x => x.id === st.id);
  const sents = s.sents.map((x, i) => {
    const ws = ja ? x.w : x;
    return `<p class="rs ${ja ? 'jp' : ''}">${ws.map((w, k) => `<button class="rw ${st.sel === i + ':' + k ? 'on' : ''}" data-x="rword" data-s="${i}" data-k="${k}">${esc(w[0])}</button>`).join(ja ? '' : ' ')}
      <button class="icon-btn small" data-x="rsay" data-s="${i}" aria-label="Přehrát">${C.ICON_SPEAK}</button>
      ${ja && C.S.settings.romaji ? `<small class="ro">${esc(x.ro)}</small>` : ''}</p>`;
  }).join('');
  let gloss = '';
  if (st.sel) { const [i, k] = st.sel.split(':').map(Number); const w = (ja ? s.sents[i].w : s.sents[i])[k]; gloss = `<div class="gloss"><b>${esc(w[0])}</b> = ${esc(w[1])}</div>`; }
  return { title: s.pic + ' ' + s.title, body: `<div class="card story">${sents}</div>${gloss}
    <button class="btn primary wide" data-x="rall">▶ Přečíst celý příběh</button>
    <button class="btn ghost wide" data-x="stback">← Zpět na příběhy</button>` };
}

// ================= Dialogy: poslech s porozuměním + tempo =================
const RATES = [[0.75, '🐢 Pomalu'], [0.95, 'Normálně'], [1.2, '⚡ Rychle']];
function dlgLine(l, ja) { const p = l.split('|'); return ja ? { who: p[0], t: p[1], ro: p[2], cz: p[3] } : { who: p[0], t: p[1], cz: p[2] }; }
function renderDial() {
  const lang = C.S.lang, ja = lang === 'ja', d = done('dial');
  if (!X.dial) return { title: 'Dialogy', body: `<p class="muted center-text">Poslechni si rozhovor (dva hlasy) a odpověz na otázky. Text si můžeš ukázat až potom.</p>
    <div class="list">${DIALOGS[lang].map(g => `<button class="row" data-x="dopen" data-id="${g.id}"><span class="dpic">${g.pic}</span><span class="dmain"><b>${esc(g.title)}</b><small>${g.lines.length} replik · ${g.qs.length} otázky</small></span>${d.includes(g.id) ? '<span class="badge">✓</span>' : '<span class="chev">›</span>'}</button>`).join('')}</div>` };
  const st = X.dial, g = DIALOGS[lang].find(x => x.id === st.id), lines = g.lines.map(l => dlgLine(l, ja));
  const qs = st.qs || (st.qs = g.qs.map(q => { const [ask, ...o] = q.split('|'), opts = shuffle(o.map((t, k) => ({ t, ok: !k }))); return { ask, opts }; }));
  const allAns = qs.every((q, k) => st.ans[k] != null), right = qs.filter((q, k) => q.opts[st.ans[k]]?.ok).length;
  return { title: g.pic + ' ' + g.title, body: `
    <div class="seg small-seg">${RATES.map(([r, n]) => `<button class="${st.rate === r ? 'on' : ''}" data-x="drate" data-v="${r}">${n}</button>`).join('')}</div>
    <div class="two"><button class="btn primary" data-x="dplayall">▶ Přehrát rozhovor</button><button class="btn soft" data-x="dramp">🚀 Postupně zrychlit</button></div>
    <p class="muted small center-text" id="dStatus">${st.ramp ? '' : 'Tip: nejdřív normálně, pak „Postupně zrychlit“ – uslyšíš to 3× čím dál rychleji, jako mluví rodilí mluvčí.'}</p>
    <div class="card dlg ${st.show ? '' : 'hidden-text'}">${lines.map((l, i) => `<div class="dl ${l.who === 'A' ? 'a' : 'b'}" id="dl${i}"><button class="icon-btn small" data-x="dline" data-i="${i}" aria-label="Přehrát repliku">${C.ICON_SPEAK}</button>
      <span class="dl-t">${st.show ? `<b class="${ja ? 'jp' : ''}">${esc(l.t)}</b>${ja && C.S.settings.romaji ? `<small class="ro">${esc(l.ro)}</small>` : ''}${st.cz ? `<small class="tcz">${esc(l.cz)}</small>` : ''}` : `<i class="muted">replika ${i + 1} – ${l.who === 'A' ? 'první hlas' : 'druhý hlas'}</i>`}</span></div>`).join('')}</div>
    <div class="chips"><button class="chip ${st.show ? 'on' : ''}" data-x="dshow">Ukázat text</button>${st.show ? `<button class="chip ${st.cz ? 'on' : ''}" data-x="dcz">Překlad</button>` : ''}</div>
    <h3 class="section">Otázky</h3>
    ${qs.map((q, k) => `<div class="dq"><p><b>${k + 1}.</b> ${esc(q.ask)}</p><div class="opts">${q.opts.map((o, j) => { const a = st.ans[k]; const c = a == null ? '' : o.ok ? 'right' : j === a ? 'wrong' : '';
      return `<button class="opt ${c}" data-x="dans" data-k="${k}" data-j="${j}">${esc(o.t)}</button>`; }).join('')}</div></div>`).join('')}
    ${allAns ? `<div class="result ${right === qs.length ? 'good' : 'bad'}"><b>${right} z ${qs.length} správně</b><small>${right === qs.length ? 'Výborně – rozumíš i bez textu.' : 'Pusť si rozhovor znovu s textem a najdi, kde to bylo.'}</small></div>` : ''}
    <button class="btn ghost wide" data-x="dback">← Zpět na dialogy</button>` };
}
let dlgRun = 0;
async function playDialog(rates) {
  const lang = C.S.lang, ja = lang === 'ja', g = DIALOGS[lang].find(x => x.id === X.dial.id), lines = g.lines.map(l => dlgLine(l, ja)), run = ++dlgRun;
  const gA = C.S.settings.voiceG === 'm' ? 'm' : 'f', gB = gA === 'f' ? 'm' : 'f';
  for (const r of rates) {
    const s = document.getElementById('dStatus'); if (s && rates.length > 1) s.textContent = `Tempo ${Math.round(r * 100)} %`;
    for (let i = 0; i < lines.length; i++) {
      if (run !== dlgRun || !document.getElementById('dl' + i)) return;
      document.querySelectorAll('.dl.now').forEach(e => e.classList.remove('now')); document.getElementById('dl' + i)?.classList.add('now');
      await C.speakR(lines[i].t, lines[i].who === 'A' ? gA : gB, r);
      await new Promise(res => setTimeout(res, 250 / r));
    }
    await new Promise(res => setTimeout(res, 700));
  }
  document.querySelectorAll('.dl.now').forEach(e => e.classList.remove('now'));
  const s = document.getElementById('dStatus'); if (s && rates.length > 1) s.textContent = 'Hotovo – zvládl/a jsi i rychlé tempo?';
}

// ================= Psaní =================
// JA: obtahování znaků prstem + pořadí tahů (KanjiVG, CC BY-SA). EN: diktát – slyšíš slovo a napíšeš ho.
const KVG = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/r20260714/kanji/';
function writeQ() {
  if (C.S.lang === 'ja') {
    const learned = C.L().words.filter(w => C.srs()[w.id]?.reps > 0);
    const kanji = [...new Set(learned.flatMap(w => [...w.t].filter(ch => /[一-龯]/.test(ch))))];
    const set = X.write?.set || 'hira';
    const pool = set === 'kanji' ? kanji : KANA[set].map(k => k.c);
    if (!pool.length) return { set, empty: true };
    const ch = pool[Math.random() * pool.length | 0];
    return { set, ch, ex: set === 'kanji' ? learned.find(w => w.t.includes(ch)) : null };
  }
  const learned = C.L().words.filter(w => C.srs()[w.id]?.reps > 0 && /^[a-z' -]+$/i.test(w.t));
  const pool = learned.length >= 5 ? learned : C.L().words.filter(w => /^[a-z' -]+$/i.test(w.t)).slice(0, 60);
  return { w: pool[Math.random() * pool.length | 0], typed: '', checked: false };
}

function renderWrite() {
  if (!X.write) X.write = writeQ();
  const q = X.write;
  if (C.S.lang === 'en') {
    const ok = q.checked && checkTyped(q.typed, enAnswers(q.w), 'en').ok;
    return { title: 'Diktát', body: `<p class="muted center-text">Poslechni si slovo a napiš ho anglicky.</p>
      <div class="quiz-card"><button class="play" data-x="wsay" aria-label="Přehrát">${C.ICON_SPEAK}</button><p class="muted">${esc(q.w.cz)}</p></div>
      <input class="big-input" id="dictIn" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="napiš slovo…" value="${esc(q.typed)}">
      ${q.checked ? `<div class="result ${ok ? 'good' : 'bad'}"><b>${ok ? 'Správně!' : 'Správně je: ' + esc(q.w.t)}</b>${ok ? '' : `<small>Napsal/a jsi: ${esc(q.typed || '—')}</small>`}</div>
        <button class="btn primary wide" data-x="wnext">Další slovo</button>` : `<button class="btn primary wide" data-x="wcheck">Zkontrolovat</button>`}` };
  }
  const seg = `<div class="seg">${[['hira', 'ひらがな'], ['kata', 'カタカナ'], ['kanji', 'Kanji']].map(([v, n]) => `<button class="${q.set === v ? 'on' : ''}" data-x="wset" data-v="${v}">${n}</button>`).join('')}</div>`;
  if (q.empty) return { title: 'Psaní', body: seg + `<p class="hint">Kanji se tu objeví, až se v lekcích naučíš první slova psaná kanji.</p>` };
  return { title: 'Psaní', body: `${seg}<p class="muted center-text">Obtáhni znak prstem. Pořadí tahů ukáže tlačítko níže.</p>
    <div class="wbox"><div class="wghost" id="wGhost"><span>${esc(q.ch)}</span></div><canvas id="wCanvas"></canvas></div>
    <div class="two"><button class="btn soft" data-x="wshow">Pořadí tahů</button><button class="btn soft" data-x="wclear">Smazat</button></div>
    <div class="two"><button class="btn soft" data-x="wsayc">🔊 Výslovnost</button><button class="btn primary" data-x="wnext">Další znak</button></div>
    ${q.ex ? `<p class="center-text">Ve slově <b class="jp">${esc(q.ex.t)}</b> (${esc(q.ex.kana)}) – ${esc(q.ex.cz)}</p><div data-kp="ex"></div>` : ''}` };
}

function setupCanvas() {
  const cv = document.getElementById('wCanvas'); if (!cv) return;
  const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
  cv.width = r.width * dpr; cv.height = r.height * dpr;
  const g = cv.getContext('2d'); g.scale(dpr, dpr);
  g.lineCap = g.lineJoin = 'round'; g.lineWidth = Math.max(8, r.width / 22);
  g.strokeStyle = getComputedStyle(document.documentElement).getPropertyValue('--accent').trim() || '#0fa3a3';
  let drawing = false, last = null;
  const pt = e => { const b = cv.getBoundingClientRect(); return [e.clientX - b.left, e.clientY - b.top]; };
  cv.onpointerdown = e => { drawing = true; last = pt(e); cv.setPointerCapture(e.pointerId); };
  cv.onpointermove = e => { if (!drawing) return; const p = pt(e); g.beginPath(); g.moveTo(...last); g.lineTo(...p); g.stroke(); last = p; };
  cv.onpointerup = cv.onpointercancel = () => { drawing = false; };
}

async function showStrokes() {
  const box = document.getElementById('wGhost'); if (!box || !X.write?.ch) return;
  const code = X.write.ch.codePointAt(0).toString(16).padStart(5, '0');
  try {
    const txt = await (await fetch(KVG + code + '.svg')).text();
    const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
    const paths = [...doc.querySelectorAll('path')].map(p => p.getAttribute('d')).filter(Boolean);
    if (!paths.length) throw 0;
    box.innerHTML = `<svg viewBox="0 0 109 109">${paths.map((d, i) => `<path d="${d}" class="stroke" style="animation-delay:${i * 0.7}s"/><text class="snum" x="0" y="0"></text>`).join('')}</svg>`;
    box.querySelectorAll('path.stroke').forEach(p => { const L = p.getTotalLength(); p.style.strokeDasharray = L; p.style.strokeDashoffset = L; });
  } catch { C.toast('Pořadí tahů se nepodařilo načíst (chce to internet).'); }
}

// ================= Souboj ve dvou =================
// Výzva = 10 otázek ze stejného „semínka“. Kamarád přes propojené telefony uvidí tvoje skóre a zahraje stejnou výzvu.
function rng(seed) { return () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; }; }
function duelQs(seed, lang) {
  const r = rng(seed), words = C.LANGS[lang].words.slice(0, 500), qs = [];
  const pickR = a => a[Math.floor(r() * a.length)];
  while (qs.length < 10) {
    const w = pickR(words); if (qs.some(q => q.w.id === w.id)) continue;
    const opts = [w]; while (opts.length < 4) { const o = pickR(words); if (!opts.some(x => x.cz === o.cz)) opts.push(o); }
    for (let i = 3; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [opts[i], opts[j]] = [opts[j], opts[i]]; }
    qs.push({ w, opts });
  }
  return qs;
}
const myDuel = () => C.store.get('duel', null);
const myAnswers = () => C.store.get('duelAns', {});

function renderDuel() {
  const d = X.duel;
  if (d && d.i < 10) {
    const q = d.qs[d.i];
    return { title: `Souboj · ${d.i + 1}/10`, body: `<div class="progress"><i style="width:${d.i * 10}%"></i></div>
      <div class="quiz-card"><div class="pic">${q.w.pic || ''}</div>${C.wordFace(q.w, true)}<p class="score">Body: ${d.score}</p></div>
      <div class="opts">${q.opts.map(o => { const st = d.ans == null ? '' : o.id === q.w.id ? 'right' : o.id === d.ans ? 'wrong' : ''; return `<button class="opt ${st}" data-x="dans" data-id="${o.id}">${esc(o.cz)}</button>`; }).join('')}</div>` };
  }
  if (d && d.i >= 10) {
    const vs = d.vs ? `<p>${esc(d.vs.n)}: <b>${d.vs.s}</b> / 10 · ty: <b>${d.score}</b> / 10</p><h2>${d.score > d.vs.s ? 'Vyhrál/a jsi! 🏆' : d.score === d.vs.s ? 'Remíza 🤝' : 'Tentokrát vyhrál/a ' + esc(d.vs.n) + ' 💪'}</h2>` : `<h2>${d.score} / 10</h2><p class="muted">Výzva je odeslaná – až se telefony spojí, uvidí ji ve hře Souboj.</p>`;
    return { title: 'Souboj', body: `<div class="card center-card"><div class="big-emoji">⚔️</div>${vs}</div><button class="btn primary wide" data-x="dback">Hotovo</button>` };
  }
  const me = myDuel(), ans = myAnswers(), friends = Object.values(C.store.get('friends', {}));
  const incoming = friends.filter(f => f.du && f.du.k && f.du.g === C.S.lang);
  const rows = incoming.map(f => {
    const mine = ans[f.du.k];
    return `<div class="row duel-row"><span class="dpic">${C.avHtml(f.a)}</span><span class="dmain"><b>${esc(f.n)}</b><small>${f.du.s} / 10 bodů${mine != null ? ` · ty ${mine} / 10` : ''}</small></span>
      ${mine != null ? `<span class="badge">${mine > f.du.s ? 'výhra' : mine === f.du.s ? 'remíza' : 'prohra'}</span>` : `<button class="btn primary small" data-x="dplay" data-k="${f.du.k}" data-id="${esc(f.id)}">Přijmout</button>`}</div>`;
  }).join('');
  const back = me && me.g === C.S.lang ? friends.filter(f => f.dr && f.dr.k === me.k).map(f => `<p class="small">${esc(f.n)} na tvou výzvu: <b>${f.dr.s} / 10</b> (ty ${me.s})</p>`).join('') : '';
  return { title: 'Souboj', body: `<p class="muted center-text">10 slovíček, stejné otázky pro oba. Funguje přes propojené telefony (Profil → Propojit).</p>
    <button class="btn primary wide" data-x="dnew">⚔️ Vyzvat – nová výzva</button>
    ${me && me.g === C.S.lang ? `<div class="card"><p class="small muted">Tvoje poslední výzva: <b>${me.s} / 10</b></p>${back || '<p class="small muted">Zatím ji nikdo nehrál.</p>'}</div>` : ''}
    <h3 class="section">Výzvy pro tebe</h3>
    ${rows ? `<div class="list">${rows}</div>` : '<p class="hint">Zatím žádné. Až tě někdo vyzve, objeví se tady.</p>'}` };
}

// ================= Odznaky =================
const BADGES = [
  ['streak3', '🔥', '3 dny v řadě', c => c.streak >= 3], ['streak7', '🌟', 'Týden v řadě', c => c.streak >= 7], ['streak30', '👑', 'Měsíc v řadě', c => c.streak >= 30],
  ['w10', '🌱', '10 slov', c => c.words >= 10], ['w50', '🌿', '50 slov', c => c.words >= 50], ['w100', '🌳', '100 slov', c => c.words >= 100],
  ['w300', '🏔️', '300 slov', c => c.words >= 300], ['w1000', '🚀', '1000 slov', c => c.words >= 1000],
  ['scene', '🎧', 'První scénka', c => c.scenes >= 1], ['sceneAll', '🎬', 'Všechny scénky', c => c.scenes >= c.scenesAll],
  ['story', '📖', 'První příběh', c => c.stories >= 1], ['mist0', '🧹', 'Prázdný sešit chyb', c => c.mistClean],
  ['duel', '⚔️', 'První souboj', c => c.duels >= 1], ['kana', '✍️', 'Celá hiragana', c => c.kana >= 46],
];
function badgeCtx() {
  const lang = C.S.lang, st = C.langStats(lang);
  return { streak: C.streak(), words: st.learnedIds.length, scenes: done('scene').length, scenesAll: SCENES[lang].length,
    stories: done('story').length, mistClean: st.learnedIds.length >= 20 && !Object.keys(mistakes()).length,
    duels: Object.keys(myAnswers()).length + (myDuel() ? 1 : 0), kana: lang === 'ja' ? Object.values(C.store.get('kana', {})).filter(t => t.ok >= 3).length : 0 };
}
export function badgesHtml() {
  const c = badgeCtx(), got = C.store.get('badges.' + C.S.lang, []);
  const list = BADGES.filter(b => !(b[0] === 'kana' && C.S.lang !== 'ja'));
  return `<div class="badges">${list.map(b => { const on = got.includes(b[0]) || b[3](c); return `<div class="bdg ${on ? 'on' : ''}"><span class="bi">${b[1]}</span><small>${b[2]}</small></div>`; }).join('')}</div>`;
}
export function checkBadges() {
  if (!C) return;
  const c = badgeCtx(), key = 'badges.' + C.S.lang, got = C.store.get(key, []);
  const fresh = BADGES.filter(b => !got.includes(b[0]) && !(b[0] === 'kana' && C.S.lang !== 'ja') && b[3](c));
  if (!fresh.length) return;
  C.store.set(key, [...got, ...fresh.map(b => b[0])]);
  C.toast(`Nový odznak: ${fresh[0][1]} ${fresh[0][2]}`); C.confetti();
}

// ================= Připomínka (kalendář iPhonu) =================
export function reminderHtml() {
  const t = C.store.get('remind', '19:00');
  return `<label>Čas připomínky<input type="time" id="remindT" value="${esc(t)}"></label>
    <button class="btn soft wide" data-x="remind">📅 Přidat denní připomínku do kalendáře</button>
    <p class="muted small">Webová aplikace na iPhonu sama upozornění posílat neumí, proto připomínku přidáš do Kalendáře – každý den v nastavený čas zazvoní.</p>`;
}
function makeIcs() {
  const t = (document.getElementById('remindT')?.value || '19:00').replace(':', '');
  C.store.set('remind', t.slice(0, 2) + ':' + t.slice(2));
  const d = new Date(), ymd = `${d.getFullYear()}${String(d.getMonth() + 1).padStart(2, '0')}${String(d.getDate()).padStart(2, '0')}`;
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Kotoba//CS', 'BEGIN:VEVENT', `UID:kotoba-${Date.now()}@kotoba`, `DTSTAMP:${ymd}T000000Z`,
    `DTSTART:${ymd}T${t}00`, 'DURATION:PT10M', 'RRULE:FREQ=DAILY', 'SUMMARY:Kotoba – dnešní lekce 🌸', 'DESCRIPTION:Pár minut slovíček: https://8nyw74m5z9-cyber.github.io/kotoba/',
    'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:Kotoba – čas na lekci', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = 'data:text/calendar;charset=utf-8,' + encodeURIComponent(ics);
  a.download = 'kotoba-pripominka.ics';
  document.body.appendChild(a); a.click(); a.remove();
  C.toast('Otevři soubor a dej „Přidat vše“ do Kalendáře.');
}

// ================= Vykreslení a akce =================
export const EXTRA_MODES = [['dial', 'Dialogy'], ['scene', 'Scénky'], ['read', 'Čtení'], ['write', 'Psaní'], ['mist', 'Chyby'], ['duel', 'Souboj']];
export function renderExtra(mode) {
  if (X.lang !== C.S.lang) { X.scene = X.story = X.mist = X.write = X.duel = X.text = X.dial = null; X.lang = C.S.lang; }
  const r = mode === 'dial' ? renderDial() : mode === 'mist' ? renderMist() : mode === 'scene' ? renderScene() : mode === 'read' ? renderRead() : mode === 'write' ? renderWrite() : renderDuel();
  if (mode === 'write' && C.S.lang === 'ja') { setTimeout(setupCanvas, 0); const ex = X.write?.ex; if (ex) setTimeout(() => fillParts(document, () => ({ t: X.write.ch, cz: ex.cz })), 0); }
  if (mode === 'write' && C.S.lang === 'en' && !X.write?.checked) setTimeout(() => { const i = document.getElementById('dictIn'); if (i) { i.oninput = () => { X.write.typed = i.value; }; i.onkeydown = e => { if (e.key === 'Enter') act('wcheck'); }; } }, 0);
  return r;
}
function rerender() { if (C.S.tab === 'listen') C.renderListen(); }

export function act(a, el) {
  const lang = C.S.lang;
  switch (a) {
    case 'sayw': return C.sayWord(X.mist.w);
    case 'mans': { const q = X.mist; if (q.answered) return; q.answered = el.dataset.id; const ok = q.answered === q.w.id; noteAnswer(q.w.id, ok); C.xp(ok ? 2 : 0); C.sayWord(q.w); C.markActive(); rerender(); if (!Object.keys(mistakes()).length) checkBadges(); return; }
    case 'mnext': X.mist = mistQ(); return rerender();
    case 'scopen': X.scene = { id: el.dataset.id, text: false, cz: false, ans: {}, playing: null }; rerender(); return playScene();
    case 'scplay': return playScene();
    case 'scline': { const s = SCENES[lang].find(x => x.id === X.scene.id), l = s.lines[+el.dataset.i]; return C.speak(l[1], l[0] === 'a' ? 'f' : 'm'); }
    case 'sctext': X.scene.text = !X.scene.text; return rerender();
    case 'sccz': X.scene.cz = !X.scene.cz; if (X.scene.cz) X.scene.text = true; return rerender();
    case 'scans': { const sc = X.scene, i = +el.dataset.q; if (sc.ans[i] != null) return; sc.ans[i] = +el.dataset.k;
      const s = SCENES[lang].find(x => x.id === sc.id);
      if (s.qs.every((q, k) => sc.ans[k] != null)) { const right = s.qs.filter((q, k) => sc.ans[k] === q[2]).length; C.xp(right * 2); C.markActive(); if (right === s.qs.length) { markDone('scene', s.id); C.confetti(); checkBadges(); } }
      return rerender(); }
    case 'scback': if (X.scene) { X.scene.stop = true; speechSynthesis.cancel(); } X.scene = null; return rerender();
    case 'stopen': X.story = { id: el.dataset.id, sel: null }; markDone('story', el.dataset.id); C.markActive(); C.xp(3); checkBadges(); return rerender();
    case 'stback': X.story = null; return rerender();
    case 'dopen': X.dial = { id: el.dataset.id, ans: {}, rate: 0.95, show: false, cz: false }; rerender(); return playDialog([0.95]);
    case 'dback': dlgRun++; X.dial = null; return rerender();
    case 'drate': X.dial.rate = +el.dataset.v; rerender(); return playDialog([X.dial.rate]);
    case 'dplayall': return playDialog([X.dial.rate]);
    case 'dramp': return playDialog([0.85, 1.05, 1.25]);
    case 'dline': { dlgRun++; const g = DIALOGS[lang].find(x => x.id === X.dial.id), l = dlgLine(g.lines[+el.dataset.i], lang === 'ja'); const gA = C.S.settings.voiceG === 'm' ? 'm' : 'f'; return C.speakR(l.t, l.who === 'A' ? gA : (gA === 'f' ? 'm' : 'f'), X.dial.rate); }
    case 'dshow': X.dial.show = !X.dial.show; return rerender();
    case 'dcz': X.dial.cz = !X.dial.cz; return rerender();
    case 'dans': { const st = X.dial, k = +el.dataset.k; if (st.ans[k] != null) return; st.ans[k] = +el.dataset.j; const ok = st.qs[k].opts[st.ans[k]].ok; logHist(lang, ok ? 'ok' : 'bad'); C.xp(ok ? 2 : 0); C.markActive();
      if (st.qs.every((q, j) => st.ans[j] != null) && st.qs.every((q, j) => q.opts[st.ans[j]].ok)) { markDone('dial', st.id); C.confetti(); }
      return rerender(); }
    case 'topen': X.text = { id: el.dataset.id, sel: null, kj: false, cz: false }; markDone('story', 't:' + el.dataset.id); C.markActive(); C.xp(3); return rerender();
    case 'tback': X.text = null; return rerender();
    case 'tkj': X.text.kj = !X.text.kj; return rerender();
    case 'tcz': X.text.cz = !X.text.cz; return rerender();
    case 'tword': { X.text.sel = el.dataset.s + ':' + el.dataset.k; const t = TEXTS[lang].find(x => x.id === X.text.id); C.say(t.sents[+el.dataset.s].split('|')[1].split(' ')[+el.dataset.k]); return rerender(); }
    case 'tsay': { const t = TEXTS[lang].find(x => x.id === X.text.id); return C.say(t.sents[+el.dataset.s].split('|')[1]); }
    case 'tall': { const t = TEXTS[lang].find(x => x.id === X.text.id); return C.say(t.sents.map(x => x.split('|')[1]).join(lang === 'ja' ? '。' : ' ')); }
    case 'rword': { const s = STORIES[lang].find(x => x.id === X.story.id), i = +el.dataset.s, k = +el.dataset.k; X.story.sel = i + ':' + k;
      const w = (lang === 'ja' ? s.sents[i].w : s.sents[i])[k]; C.say(w[0].replace(/[.,!?。、]/g, '')); return rerender(); }
    case 'rsay': { const s = STORIES[lang].find(x => x.id === X.story.id), x = s.sents[+el.dataset.s]; return C.say((lang === 'ja' ? x.w : x).map(w => w[0]).join(lang === 'ja' ? '' : ' ')); }
    case 'rall': { const s = STORIES[lang].find(x => x.id === X.story.id); return C.say(s.sents.map(x => (lang === 'ja' ? x.w : x).map(w => w[0]).join(lang === 'ja' ? '' : ' ')).join(lang === 'ja' ? '' : ' ')); }
    case 'wset': X.write = { set: el.dataset.v }; X.write = { ...writeQ(), set: el.dataset.v }; return rerender();
    case 'wnext': { const set = X.write?.set; X.write = set ? { set } : null; X.write = { ...writeQ() }; if (lang === 'ja') C.xp(1); C.markActive(); rerender(); if (lang === 'en') C.sayWord(X.write.w); return; }
    case 'wclear': { const cv = document.getElementById('wCanvas'); cv?.getContext('2d').clearRect(0, 0, cv.width, cv.height); return; }
    case 'wshow': return showStrokes();
    case 'wsayc': return C.say(X.write.ch);
    case 'wsay': return C.sayWord(X.write.w);
    case 'wcheck': { const q = X.write; q.typed = document.getElementById('dictIn')?.value || q.typed; q.checked = true; const ok = q.typed.trim().toLowerCase() === q.w.t.toLowerCase(); noteAnswer(q.w.id, ok); C.xp(ok ? 2 : 0); C.markActive(); return rerender(); }
    case 'dnew': { const k = (Math.random() * 1e9) | 0; X.duel = { k, own: true, qs: duelQs(k, lang), i: 0, score: 0, ans: null }; return rerender(); }
    case 'dplay': { const k = +el.dataset.k, f = C.store.get('friends', {})[el.dataset.id]; X.duel = { k, own: false, vs: f ? { n: f.n, s: f.du.s } : null, qs: duelQs(k, lang), i: 0, score: 0, ans: null }; return rerender(); }
    case 'dans': { const d = X.duel; if (d.ans != null) return; d.ans = el.dataset.id; const q = d.qs[d.i], ok = d.ans === q.w.id; if (ok) d.score++; noteAnswer(q.w.id, ok); C.sayWord(q.w); rerender();
      setTimeout(() => { d.i++; d.ans = null;
        if (d.i >= 10) { C.xp(d.score * 2); C.markActive();
          if (d.own) C.store.set('duel', { k: d.k, g: lang, s: d.score, t: Date.now() });
          else { const a = myAnswers(); a[d.k] = d.score; C.store.set('duelAns', a); C.store.set('duelLast', { k: d.k, s: d.score }); }
          C.pushNow?.(); if (d.score >= 7) C.confetti(); checkBadges(); }
        rerender(); }, ok ? 650 : 1400); return; }
    case 'dback': X.duel = null; return rerender();
    case 'remind': return makeIcs();
  }
}

// ================= Hodnocení výslovnosti =================
function lev(a, b) {
  const m = a.length, n = b.length; if (!m || !n) return m || n;
  let prev = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) { const cur = [i]; for (let j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; }
  return prev[n];
}
// Vrátí 0–100: jak blízko bylo rozpoznané slovo cíli (nejlepší z variant)
export function pronScore(alts, targets) {
  let best = 0;
  for (const a of alts) for (const t of targets) { if (!a || !t) continue; const s = 1 - lev(a, t) / Math.max(a.length, t.length); if (s > best) best = s; }
  return Math.round(best * 100);
}
