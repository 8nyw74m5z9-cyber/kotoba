// Angličtina: záložka „Výslovnost“ – obdoba japonského „Písma“. Zvuky, které Čechům dělají potíže,
// a kvíz minimálních dvojic (ship × sheep): poslechneš si slovo a vybereš, které zaznělo.

export const SOUNDS = [
  { s: 'th', ipa: 'θ', ex: ['think', 'three', 'thank you', 'month'], tip: 'Špička jazyka lehce mezi zuby a foukni. Není to f ani s.' },
  { s: 'th', ipa: 'ð', ex: ['this', 'the', 'mother', 'weather'], tip: 'Stejně jako θ, ale znělé – zabzučí to. Není to d ani z.' },
  { s: 'w', ipa: 'w', ex: ['we', 'water', 'window', 'one'], tip: 'Rty sešpul do kroužku jako u „u“ a rychle je otevři. Zuby se rtu nedotknou – není to v.' },
  { s: 'a', ipa: 'æ', ex: ['cat', 'bad', 'man', 'happy'], tip: 'Široká pusa, něco mezi a a e. Delší než české a.' },
  { s: 'u', ipa: 'ʌ', ex: ['cup', 'but', 'love', 'money'], tip: 'Krátké tupé „a“ vzadu v puse, rty volné.' },
  { s: 'e', ipa: 'ə', ex: ['about', 'teacher', 'banana', 'today'], tip: 'Neutrální „líné“ e v nepřízvučných slabikách. Nejčastější zvuk angličtiny.' },
  { s: 'ee', ipa: 'iː', ex: ['sheep', 'see', 'eat', 'tea'], tip: 'Dlouhé napjaté í, koutky do úsměvu.' },
  { s: 'i', ipa: 'ɪ', ex: ['ship', 'sit', 'big', 'live'], tip: 'Krátké a volnější než české i, skoro k e.' },
  { s: 'ir', ipa: 'ɜː', ex: ['bird', 'work', 'word', 'learn'], tip: 'Dlouhý zvuk mezi e a ö. V britské angličtině bez r.' },
  { s: 'oo', ipa: 'uː / ʊ', ex: ['pool', 'food', 'pull', 'book'], tip: 'Dlouhé ú (pool) × krátké, volnější u (pull).' },
  { s: 'ng', ipa: 'ŋ', ex: ['sing', 'long', 'thing', 'morning'], tip: 'Konec jen v nose – g na konci nevyslovuj.' },
  { s: 'r', ipa: 'r', ex: ['red', 'very', 'sorry', 'right'], tip: 'Jazyk se ničeho nedotkne, nerolovat. Na konci slova Britové r nevyslovují (car = „ká“).' },
  { s: 'h', ipa: 'h', ex: ['hello', 'house', 'have', 'who'], tip: 'Jen tichý výdech, ne české chrčivé ch.' },
  { s: '-ed', ipa: 't / d / ɪd', ex: ['worked', 'played', 'wanted', 'needed'], tip: 'Po neznělých hláskách t (worked), po znělých d (played), po t/d celé „id“ (wanted).' },
  { s: 'tiché', ipa: '—', ex: ['knife', 'write', 'listen', 'hour'], tip: 'Některá písmena se nevyslovují: k v kn-, w ve wr-, t v listen, h v hour.' },
];

// minimální dvojice: [slovo A, slovo B, IPA A, IPA B, v čem je rozdíl]
// Hlas telefonu někdy dlouhé × krátké samohlásky stírá – proto pomalé přehrání, porovnání obou, druhý přízvuk
// a možnost dvojici vyřadit, když ji tvůj telefon opravdu říká stejně.
export const PAIRS = [
  ['ship', 'sheep', 'ʃɪp', 'ʃiːp', 'Krátké volné i × dlouhé napjaté í s úsměvem.'],
  ['sit', 'seat', 'sɪt', 'siːt', 'Krátké i × dlouhé í.'],
  ['live', 'leave', 'lɪv', 'liːv', 'Krátké i × dlouhé í.'],
  ['pull', 'pool', 'pʊl', 'puːl', 'Krátké volné u (rty skoro v klidu) × dlouhé ú se sešpulenými rty.'],
  ['full', 'fool', 'fʊl', 'fuːl', 'Krátké u × dlouhé ú.'],
  ['look', 'Luke', 'lʊk', 'luːk', 'Krátké u × dlouhé ú.'],
  ['bad', 'bed', 'bæd', 'bed', 'Široké æ (mezi a a e) × obyčejné e.'],
  ['man', 'men', 'mæn', 'men', 'Široké æ × e.'],
  ['cat', 'cut', 'kæt', 'kʌt', 'Široké æ × krátké tupé ʌ (skoro a).'],
  ['cap', 'cup', 'kæp', 'kʌp', 'Široké æ × tupé ʌ.'],
  ['hot', 'hat', 'hɒt', 'hæt', 'Krátké otevřené o × široké æ.'],
  ['think', 'sink', 'θɪŋk', 'sɪŋk', 'Jazyk mezi zuby (θ) × syčivé s.'],
  ['three', 'tree', 'θriː', 'triː', 'θ (jazyk mezi zuby) × t.'],
  ['thin', 'tin', 'θɪn', 'tɪn', 'θ × t.'],
  ['mouth', 'mouse', 'maʊθ', 'maʊs', 'Na konci θ × s.'],
  ['west', 'vest', 'west', 'vest', 'w (rty do kroužku) × v (zuby na rtu).'],
  ['wine', 'vine', 'waɪn', 'vaɪn', 'w × v.'],
  ['walk', 'work', 'wɔːk', 'wɜːk', 'Dlouhé ó × zvuk mezi e a ö.'],
  ['light', 'right', 'laɪt', 'raɪt', 'l × anglické r (jazyk se ničeho nedotkne).'],
  ['glass', 'grass', 'ɡlɑːs', 'ɡrɑːs', 'l × r.'],
  ['sing', 'sin', 'sɪŋ', 'sɪn', 'Nosové ŋ (bez g) × n.'],
  ['bag', 'back', 'bæɡ', 'bæk', 'Znělé g × neznělé k – před znělou souhláskou je samohláska delší.'],
  ['eyes', 'ice', 'aɪz', 'aɪs', 'Znělé z × s – „eyes“ má delší aj.'],
  ['day', 'they', 'deɪ', 'ðeɪ', 'd × znělé ð (jazyk mezi zuby).'],
  ['heart', 'hurt', 'hɑːt', 'hɜːt', 'Dlouhé á × zvuk mezi e a ö.'],
  ['coat', 'caught', 'kəʊt', 'kɔːt', 'Dvojhláska „ou“ × dlouhé ó.'],
];

import { recBar, recAct, clearRec } from './recorder.js';

// slova na nahrávání: příklady ke zvukům + slova z dvojic
const REC_POOL = () => [...SOUNDS.flatMap(x => x.ex.map(e => ({ t: e, ipa: x.ipa, tip: x.tip }))), ...PAIRS.flatMap(p => [{ t: p[0], ipa: p[2], tip: p[4] }, { t: p[1], ipa: p[3], tip: p[4] }])];
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SND = { mode: 'table', q: null, score: [0, 0], alt: false };
const live = store => { const off = store.get('pairs.off', []); const l = PAIRS.filter(p => !off.includes(p[0] + '/' + p[1])); return l.length >= 3 ? l : PAIRS; };

function nextQ(store) {
  const st = store.get('pairs.stats', {}), L = live(store);
  const w = L.map(p => { const t = st[p[0] + '/' + p[1]]; return t ? Math.max(0.4, 1 + t.bad * 2 - t.ok * 0.3) : 2; });
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  for (; i < L.length - 1; i++) { r -= w[i]; if (r <= 0) break; }
  const pair = L[i];
  SND.q = { pair, target: pair[Math.random() * 2 | 0], answered: null };
}

export function renderSounds(ctx) {
  const { view, store, ICON_SPEAK } = ctx;
  const seg = `<div class="seg">${[['table', 'Zvuky'], ['quiz', 'Slyšíš rozdíl?'], ['rec', 'Nahraj se']].map(([v, n]) => `<button class="${SND.mode === v ? 'on' : ''}" data-snd="mode" data-v="${v}">${n}</button>`).join('')}</div>`;
  let body;
  if (SND.mode === 'table') {
    body = `<p class="muted center-text">Zvuky, které v češtině nemáme. Ťukni na slovo a poslechni si ho.</p>
      <div class="list">${SOUNDS.map(x => `<div class="row snd"><span class="ipa">/${esc(x.ipa)}/</span><span class="dmain">
        <span class="chips">${x.ex.map(e => `<button class="chip" data-snd="say" data-t="${esc(e)}">${esc(e)}</button>`).join('')}</span>
        <small>${esc(x.tip)}</small></span></div>`).join('')}</div>`;
  } else if (SND.mode === 'rec') {
    const P = REC_POOL(); if (!SND.r) SND.r = P[Math.random() * P.length | 0];
    const r = SND.r;
    body = `<p class="muted center-text">Poslechni si vzor, nahraj se a pusť si oboje hned po sobě. Uslyšíš, kde se lišíš.</p>
      <div class="quiz-card"><div class="sent">${esc(r.t)}</div><div class="ro">/${esc(r.ipa)}/</div>
        <button class="play" data-snd="rsay" aria-label="Přehrát vzor">${ICON_SPEAK}</button><p class="muted small">${esc(r.tip)}</p></div>
      ${recBar('snd', 'r:' + r.t) || '<p class="note card">Tento prohlížeč neumí nahrávat zvuk.</p>'}
      <button class="btn ghost wide" data-snd="rnext">Další slovo ➜</button>`;
  } else {
    if (!SND.q) nextQ(store);
    const q = SND.q;
    const [a, b, ia, ib, why] = q.pair, nOff = store.get('pairs.off', []).length;
    body = `<p class="muted center-text">Poslechni si slovo (pomalu) a vyber, které zaznělo.</p>
      <div class="quiz-card"><button class="play" data-snd="play" aria-label="Přehrát">${ICON_SPEAK}</button>
        <p class="score">${SND.score[0]} / ${SND.score[1]} správně</p></div>
      <div class="opts four two-opts">${[a, b].map((p, k) => {
        const st = q.answered ? (p === q.target ? 'right' : p === q.answered ? 'wrong' : '') : '';
        return `<button class="opt ${st}" data-snd="ans" data-t="${esc(p)}">${esc(p)}${q.answered ? `<small>/${esc(k ? ib : ia)}/</small>` : ''}</button>`;
      }).join('')}</div>
      ${q.answered ? `<p class="center-text small pair-why">${esc(why)}</p>
        <div class="two"><button class="btn soft" data-snd="say" data-t="${esc(a)}">🔊 ${esc(a)}</button><button class="btn soft" data-snd="say" data-t="${esc(b)}">🔊 ${esc(b)}</button></div>
        <button class="btn primary wide" data-snd="next">Další</button>
        <button class="btn ghost small wide" data-snd="off">Můj telefon to říká stejně – tuhle dvojici vynechat</button>`
      : `<div class="two"><button class="btn soft" data-snd="both">↔️ Porovnat oba</button><button class="btn soft" data-snd="alt">🔁 ${SND.alt ? 'Původní' : 'Jiný'} přízvuk</button></div>`}
      <p class="muted small center-text">Hlas telefonu někdy dlouhé a krátké samohlásky téměř stírá. Pomůže porovnat oba, zkusit jiný přízvuk${nOff ? ` (vynecháno dvojic: ${nOff} – <button class="linkish" data-snd="reset">vrátit</button>)` : ''}, nebo si v Nastavení iPhonu stáhnout vylepšený hlas (Nastavení → Zpřístupnění → Mluvený obsah → Hlasy → Angličtina).</p>`;
  }
  view.innerHTML = `<section class="page"><p class="eyebrow">Angličtina</p><h1>Výslovnost</h1>${seg}${body}</section>`;
}

export function soundsAct(a, el, ctx) {
  const { store, say, slow, xp, markActive } = ctx;
  const sayQ = t => slow(t, SND.alt);
  if (a === 'mode') { SND.mode = el.dataset.v; if (SND.mode === 'quiz') { nextQ(store); renderSounds(ctx); return sayQ(SND.q.target); } return renderSounds(ctx); }
  if (a.startsWith('rec')) return recAct(a, 'r:' + SND.r.t, () => sayQ(SND.r.t), () => renderSounds(ctx));
  if (a === 'rsay') return sayQ(SND.r.t);
  if (a === 'rnext') { clearRec(); const P = REC_POOL(); SND.r = P[Math.random() * P.length | 0]; renderSounds(ctx); return sayQ(SND.r.t); }
  if (a === 'say') return SND.mode === 'quiz' ? sayQ(el.dataset.t) : say(el.dataset.t);
  if (a === 'play') return sayQ(SND.q.target);
  if (a === 'both') { const [x, y] = SND.q.pair; return sayQ(x).then(() => new Promise(r => setTimeout(r, 450))).then(() => sayQ(y)); }
  if (a === 'alt') { SND.alt = !SND.alt; renderSounds(ctx); return sayQ(SND.q.target); }
  if (a === 'off') { const off = store.get('pairs.off', []), k = SND.q.pair[0] + '/' + SND.q.pair[1]; if (!off.includes(k)) off.push(k); store.set('pairs.off', off); nextQ(store); renderSounds(ctx); return sayQ(SND.q.target); }
  if (a === 'reset') { store.set('pairs.off', []); return renderSounds(ctx); }
  if (a === 'next') { nextQ(store); renderSounds(ctx); return sayQ(SND.q.target); }
  if (a === 'ans') {
    const q = SND.q; if (q.answered) return;
    q.answered = el.dataset.t; const ok = q.answered === q.target;
    const st = store.get('pairs.stats', {}), k = q.pair[0] + '/' + q.pair[1], t = st[k] || { ok: 0, bad: 0 };
    ok ? t.ok++ : t.bad++; st[k] = t; store.set('pairs.stats', st);
    SND.score[1]++; if (ok) SND.score[0]++;
    xp(ok ? 1 : 0); markActive(); renderSounds(ctx);
  }
}
