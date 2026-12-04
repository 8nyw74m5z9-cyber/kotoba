// Vstupní test úrovně = průřez jazykem od základů po těžké věci (A1 → C1).
// V každém pásmu: význam slova, napsat slovo, věta (výběr nebo skládání), gramatika a časy (doplň tvar), čtení s porozuměním.
// Test se nezastavuje – na konci spočítá úroveň a ukáže, co ti jde a co ne.
import { LANGS, CATS, SENTENCES } from './data.js';
import { LEVELS, prog, saveProg } from './program.js';
import { TENSES_JA } from './tenses.js';
import { checkTyped, enAnswers, typePlaceholder } from './typing.js';
import { store } from './store.js';

// historie testů: vývoj úrovně v čase (placeHist.<lang>)
const DAY = 864e5;
export const placeHist = lang => store.get('placeHist.' + lang, []);
const fmtD = t => { const d = new Date(t); return `${d.getDate()}. ${d.getMonth() + 1}.${d.getFullYear() !== new Date().getFullYear() ? ' ' + d.getFullYear() : ''}`; };
const codeOf = l => l < 0 ? 'A0' : BANDS[l];
export function histHtml(lang, n = 8) {
  const h = placeHist(lang).slice(-n);
  if (!h.length) return '';
  const max = lang === 'ja' ? 4 : 5;
  return `<div class="ph-chart" role="img" aria-label="Vývoj úrovně podle testů">${h.map((x, i) => {
    const prev = h[i - 1], d = prev ? x.lvl - prev.lvl : 0;
    return `<div class="ph-row"><span class="ph-d">${fmtD(x.d)}</span><span class="ph-bar"><i style="width:${Math.round((x.lvl + 1) / max * 100)}%"></i></span><b>${codeOf(x.lvl)}</b><small class="${d > 0 ? 'up' : d < 0 ? 'down' : ''}">${d > 0 ? '▲' : d < 0 ? '▼' : ''} ${x.score} %</small></div>`; }).join('')}</div>`;
}
// karta s připomínkou – po 30 dnech od posledního testu (nebo když test ještě nebyl a už se něco naučil)
export function placementDue(lang, learned) {
  const h = placeHist(lang), last = h[h.length - 1];
  return last ? Date.now() - last.d > 30 * DAY : learned >= 40;
}
export function placementCardHtml(lang) {
  const h = placeHist(lang), last = h[h.length - 1];
  return `<div class="card ph-card"><h3>Vývoj úrovně</h3>
    ${last ? histHtml(lang) + `<p class="muted small">Naposledy ${fmtD(last.d)} (${Math.round((Date.now() - last.d) / DAY)} dní zpět). Test si zopakuj jednou za měsíc – uvidíš posun.</p>` : '<p class="muted small">Zatím žádný test. Udělej si ho teď a za měsíc znovu – graf ukáže, jak se zlepšuješ.</p>'}
    <button class="btn soft wide" data-a="go" data-t="placement">📝 ${last ? 'Zopakovat test úrovně' : 'Udělat test úrovně'}</button></div>`;
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const BANDS = ['A1', 'A2', 'B1', 'B2', 'C1'];
const SKILL = { word: 'Slovíčka', type: 'Psaní slov', sent: 'Překlad vět', build: 'Skládání vět', gram: 'Gramatika a časy', read: 'Čtení' };

// ručně psané úlohy pro angličtinu: doplňovačky na časy/gramatiku (správně je první možnost) a krátké texty
const CLOZE = [
  ['She ___ to work every day.|goes|go|going|Přítomný prostý čas, 3. osoba (she) → přidává se -s.', 'There ___ two cats in the garden.|are|is|be|Dvě kočky = množné číslo → there are.'],
  ['Yesterday we ___ a great film.|saw|see|have seen|„Yesterday“ = uzavřená minulost → minulý prostý čas.', 'Look! It ___.|is raining|rains|rained|„Look!“ = děje se to právě teď → průběhový čas.'],
  ['I ___ in Prague since 2015.|have lived|live|am living|„since“ + trvá to dodnes → předpřítomný čas.', 'If it rains tomorrow, we ___ at home.|will stay|would stay|stayed|1. kondicionál: if + přítomný čas, will + sloveso.'],
  ['By the time we arrived, the film ___.|had already started|already started|has already started|Děj, který proběhl ještě dřív v minulosti → předminulý čas.', 'If I ___ more time, I would learn Japanese.|had|have|would have|2. kondicionál (nereálná přítomnost): if + minulý tvar.'],
  ['Had I known about the strike, I ___ a taxi.|would have taken|would take|had taken|3. kondicionál s inverzí (Had I known = If I had known).', 'Hardly ___ the house when it started to pour.|had we left|we had left|did we leave|„Hardly“ na začátku věty → inverze + předminulý čas.', 'It\'s high time you ___ looking for a job.|started|start|will start|„It\'s high time“ + minulý tvar (je nejvyšší čas, abys…).'],
];
const READ = [
  ['Tom is from Brno. He has a sister and a dog. He likes football and pizza.', 'Co má Tom?|sestru a psa|bratra a kočku|dvě sestry'],
  ['Last weekend Anna went to Vienna by train. The weather was bad, so she visited two museums and had coffee in an old café.', 'Proč Anna šla do muzeí?|protože bylo špatné počasí|protože v muzeu pracuje|protože kavárna byla zavřená'],
  ['I\'ve been working at the hotel for three years. The pay isn\'t great, but I enjoy meeting people from all over the world. Next year I\'m planning to study tourism.', 'Co pisatel plánuje?|studovat cestovní ruch|přejít do jiného hotelu|odjet pracovat do ciziny'],
  ['Although the new bypass was supposed to ease congestion, many residents claim the traffic has only got worse, since drivers now cut through the town centre to avoid the tolls.', 'Proč je podle obyvatel doprava horší?|řidiči jezdí centrem, aby se vyhnuli mýtu|obchvat je zavřený|v centru se staví'],
  ['The report stops short of blaming the management outright, yet it makes clear that warnings had been repeatedly brushed aside long before the system failed.', 'Co zpráva říká?|varování se dlouho přehlížela, i když vedení přímo neobviňuje|vedení je jednoznačně vinné|systém selhal bez jakéhokoli varování'],
];
// pásmo C1 nemá v kurzu slovíčka ani věty – tady jsou ručně
const C1 = {
  word: ['reluctant|neochotný|spolehlivý|nadšený|nervózní', 'thorough|důkladný|povrchní|tichý|drsný', 'to postpone|odložit|urychlit|zrušit|zpochybnit'],
  type: [['nevyhnutelný', ['inevitable', 'unavoidable']], ['dosáhnout (cíle)', ['achieve', 'attain', 'reach']], ['vyčerpaný', ['exhausted', 'worn out']]],
  sent: [['Kdybych to býval věděl, nebyl bych přišel.', 'Had I known, I wouldn\'t have come.', ['If I knew, I wouldn\'t come.', 'Had I know, I won\'t have come.']],
    ['Nejenže vyhrála, ale ještě překonala rekord.', 'Not only did she win, but she also broke the record.', ['Not only she won, but she also broke the record.', 'She not only did win, but broke also the record.']]],
};

let T = null; // stav testu

function band(lang, b) {
  const cats = CATS[lang], from = LEVELS[b].start, to = LEVELS[b + 1]?.start ?? cats.length;
  const units = new Set(cats.slice(from, to));
  return { words: LANGS[lang].words.filter(w => units.has(w.cat) && !/[…(]/.test(w.t)), sents: SENTENCES[lang].filter(s => units.has(s.unit)) };
}
const choice = (o, extra = {}) => { const opts = shuffle(o.map((t, k) => ({ t, ok: !k }))); return { opts: opts.map(x => x.t), right: opts.findIndex(x => x.ok), ...extra }; };

function makeBand(lang, b) {
  const qs = [], ja = lang === 'ja', code = BANDS[b];
  if (b === 4) { // C1 – jen angličtina, ručně
    const [w, ...o] = pick(C1.word).split('|');
    qs.push({ kind: 'word', title: 'Co znamená?', ask: w, ...choice(o) });
    const [cz, ans] = pick(C1.type);
    qs.push({ kind: 'type', title: 'Napiš anglicky', ask: cz, answers: ans, show: ans[0] });
    const [scz, good, bad] = pick(C1.sent);
    qs.push({ kind: 'sent', title: 'Jak se to řekne?', ask: scz, ...choice([good, ...bad]) });
  } else {
    const { words, sents } = band(lang, b);
    const ws = shuffle([...words]), w1 = ws[0], w2 = ws.find(x => x.cz !== w1.cz && (ja || /^[a-z' -]+$/i.test(x.t))) || ws[1];
    const opts = [w1, ...shuffle(words.filter(x => x.cz !== w1.cz)).slice(0, 3)];
    qs.push({ kind: 'word', title: 'Co znamená?', ask: ja ? w1.kana : w1.t, sub: ja ? w1.ro : '', ...choice(opts.map(o => o.cz)) });
    qs.push({ kind: 'type', title: ja ? 'Napiš japonsky' : 'Napiš anglicky', ask: w2.cz, answers: ja ? [w2.kana, w2.t] : enAnswers(w2), ro: w2.ro, show: ja ? `${w2.t} (${w2.kana})` : w2.t });
    const pool = sents.length > 4 ? sents : SENTENCES[lang];
    const s = pick(pool);
    if (b % 2 === 1 || ja) { // skládání
      const sb = pick(pool.filter(x => x.tokens.length >= 4 && x.tokens.length <= 9)) || s;
      qs.push({ kind: 'build', title: 'Slož větu', ask: sb.cz, tokens: sb.tokens, pool: shuffle(sb.tokens.map((t, k) => ({ t, k }))), show: sb.t });
    }
    if (b % 2 === 0 || ja) qs.push({ kind: 'sent', title: 'Jak se to řekne?', ask: s.cz, ...choice([s.t, ...shuffle(pool.filter(x => x !== s && x.t !== s.t)).slice(0, 2).map(x => x.t)]) });
  }
  if (ja) { // japonština: tvar slovesa ve větě
    const ids = [['masu', 'masen', 'desu'], ['mashita', 'teimasu', 'adj', 'masendeshita'], ['tai', 'tekudasai', 'plain', 'mashou'], ['tara', 'koto', 'tsumori']][b];
    const id = pick(ids), t = TENSES_JA.find(x => x.id === id), [cz, tx, ro] = pick(t.sents).split('|');
    qs.push({ kind: 'gram', title: 'Jaký tvar slovesa je ve větě?', ask: tx, sub: ro, note: cz, ...choice([t.name, ...shuffle(TENSES_JA.filter(x => x.id !== id)).slice(0, 3).map(x => x.name)]) });
  } else {
    for (const c of shuffle([...CLOZE[b]]).slice(0, 2)) { const [ask, ...rest] = c.split('|'), why = rest.pop(); qs.push({ kind: 'gram', title: 'Doplň správný tvar', ask, why, ...choice(rest) }); }
    const [text, q] = READ[b], [ask, ...o] = q.split('|');
    qs.push({ kind: 'read', title: 'Přečti a odpověz', text, ask, ...choice(o) });
  }
  return qs.map(q => ({ ...q, band: code }));
}

export function startPlacement(lang) {
  const n = lang === 'ja' ? 4 : 5, qs = [];
  for (let b = 0; b < n; b++) qs.push(...makeBand(lang, b));
  T = { lang, i: 0, qs, ans: null, built: [], typed: '', done: false, res: [] };
}

export function renderPlacement(view, lang, ctx) {
  if (!T || T.lang !== lang) startPlacement(lang);
  if (T.done) return renderResult(view, lang, ctx);
  const q = T.qs[T.i], n = T.i + 1, N = T.qs.length, answered = T.ans !== null, ja = lang === 'ja';
  const lab = { word: 'Slovo', type: 'Česky', sent: 'Česky', build: 'Česky', gram: ja ? 'Věta' : 'Doplň', read: 'Otázka k textu' }[q.kind];
  let task = '';
  if (q.kind === 'type') {
    task = answered ? `<div class="typed ${T.res[T.i] ? 'ok' : 'no'}"><small>Napsal/a jsi</small>${esc(T.typed || '—')}</div><p class="center-text">Správně: <b>${esc(q.show)}</b></p>`
      : `<input id="ptIn" class="type-in" type="text" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" lang="${ja ? 'ja' : 'en'}" placeholder="${esc(typePlaceholder(lang, false))}">
        <div class="two"><button class="btn soft" data-pt="skip">Nevím</button><button class="btn primary" data-pt="tcheck">Zkontrolovat</button></div>`;
  } else if (q.kind === 'build') {
    const used = new Set(T.built.map(b => b.k));
    task = `<div class="slots ${answered ? (T.res[T.i] ? 'ok' : 'no') : ''}">${T.built.map(b => `<button class="tok on" data-pt="unb" data-k="${b.k}">${esc(b.t)}</button>`).join('') || '<span class="muted small">Klepej na slova dole…</span>'}</div>
      ${answered ? (T.res[T.i] ? '' : `<p class="center-text">Správně: <b>${esc(q.show)}</b></p>`)
        : `<div class="pool">${q.pool.map(p => `<button class="tok ${used.has(p.k) ? 'used' : ''}" data-pt="bld" data-k="${p.k}">${esc(p.t)}</button>`).join('')}</div>
        <div class="two"><button class="btn soft" data-pt="skip">Nevím</button><button class="btn primary" data-pt="bcheck">Zkontrolovat</button></div>`}`;
  } else {
    task = `<p class="pt-pick">↓ Vyber odpověď</p>
      <div class="opts pt-opts">${q.opts.map((o, k) => `<button class="opt ${!answered ? '' : k === q.right ? 'right' : k === T.ans ? 'wrong' : ''}" data-pt="ans" data-k="${k}">${esc(o)}</button>`).join('')}</div>
      ${answered ? '' : '<button class="btn ghost small wide" data-pt="skip">Nevím</button>'}`;
  }
  view.innerHTML = `<section class="page placement">
    <p class="eyebrow">Test úrovně · ${q.band} · ${SKILL[q.kind]}</p><h1>${esc(q.title)}</h1>
    <div class="progress"><i style="width:${Math.round((n - 1) / N * 100)}%"></i></div>
    <p class="muted small">Otázka ${n} z ${N}. Od základů po těžké věci – když nevíš, ťukni na „Nevím“, ať výsledek sedí.</p>
    ${q.text ? `<div class="card pt-text">${esc(q.text)}</div>` : ''}
    <div class="pt-q"><span class="pt-lab">${lab}</span><div class="sent ${ja && (q.kind === 'word' || q.kind === 'gram') ? 'jp' : ''}">${esc(q.ask)}</div>${q.sub ? `<div class="ro">${esc(q.sub)}</div>` : ''}${q.note && answered ? `<p class="muted">${esc(q.note)}</p>` : ''}</div>
    ${task}
    ${answered && q.why ? `<p class="pt-why">💡 ${esc(q.why)}</p>` : ''}
    ${answered ? `<button class="btn primary wide" data-pt="next">${n === N ? 'Výsledek ➜' : 'Další ➜'}</button>` : ''}
    <button class="btn ghost small" data-pt="quit">Ukončit test</button>
  </section>`;
  bind(view, lang, ctx);
  const inp = view.querySelector('#ptIn');
  if (inp) { inp.value = T.typed; inp.oninput = () => { T.typed = inp.value; }; inp.onkeydown = e => { if (e.key === 'Enter') view.querySelector('[data-pt="tcheck"]')?.click(); }; }
}

function levelOf() {
  const per = {}, sk = {};
  T.qs.forEach((q, i) => { const ok = !!T.res[i]; (per[q.band] ||= [0, 0])[ok ? 0 : 1]++; (sk[q.kind] ||= [0, 0])[ok ? 0 : 1]++; });
  const pct = c => per[c] ? per[c][0] / (per[c][0] + per[c][1]) : 0;
  let lvl = -1; for (let b = 0; b < BANDS.length && per[BANDS[b]]; b++) { if (pct(BANDS[b]) >= 0.6) lvl = b; else break; }
  return { per, sk, pct, lvl };
}

function renderResult(view, lang, ctx) {
  const { per, sk, pct, lvl } = levelOf();
  const hist = placeHist(lang), prevT = hist[hist.length - 1];
  if (!T.saved) { // uložit výsledek do historie (jen celý test)
    T.saved = true;
    const score = Math.round(T.res.filter(Boolean).length / T.qs.length * 100);
    hist.push({ d: Date.now(), lvl, score, per: Object.fromEntries(Object.keys(per).map(c => [c, Math.round(pct(c) * 100)])), sk: Object.fromEntries(Object.entries(sk).map(([k, [o, b]]) => [k, Math.round(o / (o + b) * 100)])) });
    store.set('placeHist.' + lang, hist.slice(-24));
    T.prev = prevT || null;
  }
  const code = lvl < 0 ? 'A0' : BANDS[lvl], set = LEVELS[Math.max(0, Math.min(3, lvl))], cur = prog(lang).level;
  const name = lvl < 0 ? 'Úplný začátečník' : lvl === 4 ? 'Velmi pokročilý' : set.name;
  const skills = Object.entries(sk).map(([k, [o, b]]) => [k, o / (o + b)]).sort((a, b) => b[1] - a[1]);
  const best = skills.filter(x => x[1] >= 0.7).map(x => SKILL[x[0]]), weak = skills.filter(x => x[1] < 0.5).map(x => SKILL[x[0]]);
  const bar = p => `<span class="wbar"><i style="width:${Math.round(p * 100)}%"></i></span>`;
  view.innerHTML = `<section class="page placement">
    <div class="center-text"><div class="big-emoji">📝</div><p class="eyebrow">Výsledek testu</p><h1>Tvoje úroveň: ${code}</h1>
    <p class="muted">${esc(name)}${lvl >= 0 && lvl < 4 ? ' – ' + esc(set.desc) : lvl === 4 ? ' – zvládáš i složité konstrukce a náročné texty.' : ' – začneme úplně od začátku.'}</p></div>
    ${T.prev ? `<div class="card"><p>Oproti testu z ${fmtD(T.prev.d)}: <b>${codeOf(T.prev.lvl)} → ${codeOf(lvl)}</b> ${lvl > T.prev.lvl ? '▲ posun nahoru, výborně!' : lvl < T.prev.lvl ? '▼ tentokrát hůř – nevadí, záleží na otázkách.' : '– stejná úroveň'}; celkově ${T.prev.score} % → ${placeHist(lang).slice(-1)[0].score} %.</p></div>` : ''}
    ${placeHist(lang).length > 1 ? `<h3 class="section">Vývoj úrovně</h3>${histHtml(lang)}` : ''}
    <h3 class="section">Podle pásem</h3>
    <div class="list">${BANDS.filter(c => per[c]).map(c => { const [o, b] = per[c]; return `<div class="row static wrow"><span class="dmain"><b>${c}</b><small>${o} z ${o + b} správně</small>${bar(pct(c))}</span><span class="chev">${pct(c) >= 0.6 ? '✓' : ''}</span></div>`; }).join('')}</div>
    <h3 class="section">Podle dovedností</h3>
    <div class="list">${skills.map(([k, p]) => `<div class="row static wrow"><span class="dmain"><b>${SKILL[k]}</b><small>${Math.round(p * 100)} % správně</small>${bar(p)}</span></div>`).join('')}</div>
    <div class="card"><p>${best.length ? `Jde ti: <b>${esc(best.join(', '))}</b>. ` : ''}${weak.length ? `Zapracuj na: <b>${esc(weak.join(', '))}</b>.` : 'Žádná dovednost výrazně nezaostává.'}</p>
      <p class="muted small">${lvl < 0 ? 'Začni lekcí 1 – za pár týdnů si test zopakuj.' : lvl === 4 ? 'Kurz ti nastavím na nejvyšší úroveň (B2) – bude to hlavně opakování a slovní zásoba; rozhovory s AI tě posunou dál.' : `Doporučuju začít lekcí ${set.start + 1}. ${esc(CATS[lang][set.start])}. Slova nižších úrovní se berou jako známá a ke starším lekcím se můžeš kdykoli vrátit.`}</p></div>
    ${cur !== set.code ? `<button class="btn primary wide" data-pt="set" data-v="${set.code}">Nastavit úroveň ${set.code}</button>` : '<p class="fb good center-text">Tuhle úroveň už máš nastavenou.</p>'}
    <button class="btn soft wide" data-pt="again">Zkusit znovu (jiné otázky)</button>
    <button class="btn ghost small" data-pt="quit">Zpět na program</button>
  </section>`;
  bind(view, lang, ctx);
}

const normB = t => t.toLowerCase().replace(/[.,!?。、？！]/g, '');
function bind(view, lang, ctx) {
  const redraw = () => renderPlacement(view, lang, ctx);
  view.querySelectorAll('[data-pt]').forEach(el => el.onclick = () => {
    const a = el.dataset.pt, q = T.qs[T.i];
    if (a === 'quit') { T = null; return ctx.go('program'); }
    if (a === 'again') { startPlacement(lang); return redraw(); }
    if (a === 'set') { const p = prog(lang); p.level = el.dataset.v; saveProg(lang, p); ctx.toast('Úroveň ' + el.dataset.v + ' nastavena – lekce se přizpůsobí'); T = null; return ctx.go('program'); }
    if (a === 'next') { T.ans = null; T.built = []; T.typed = ''; T.i++; if (T.i >= T.qs.length) T.done = true; window.scrollTo(0, 0); return redraw(); }
    if (T.ans !== null) return;
    if (a === 'skip') { T.ans = -1; T.res[T.i] = false; return redraw(); }
    if (a === 'ans') { T.ans = +el.dataset.k; T.res[T.i] = T.ans === q.right; return redraw(); }
    if (a === 'tcheck') { const v = (view.querySelector('#ptIn')?.value || '').trim(); if (!v) return; T.typed = v; T.ans = 0; T.res[T.i] = checkTyped(v, q.answers, lang, { ro: q.ro }).ok; return redraw(); }
    if (a === 'bld') { const p = q.pool.find(x => x.k === +el.dataset.k); if (!T.built.includes(p)) T.built.push(p); return redraw(); }
    if (a === 'unb') { T.built = T.built.filter(b => b.k !== +el.dataset.k); return redraw(); }
    if (a === 'bcheck') { if (!T.built.length) return; T.ans = 0; T.res[T.i] = T.built.map(b => normB(b.t)).join(' ') === q.tokens.map(normB).join(' '); return redraw(); }
  });
}
