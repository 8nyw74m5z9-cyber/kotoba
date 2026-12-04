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

export const PAIRS = [
  ['ship', 'sheep'], ['sit', 'seat'], ['live', 'leave'], ['full', 'fool'], ['pull', 'pool'],
  ['bad', 'bed'], ['man', 'men'], ['cat', 'cut'], ['cap', 'cup'], ['hat', 'hut'],
  ['think', 'sink'], ['three', 'tree'], ['thin', 'tin'], ['mouth', 'mouse'], ['west', 'vest'],
  ['wine', 'vine'], ['walk', 'work'], ['light', 'right'], ['glass', 'grass'], ['sing', 'sin'],
  ['hot', 'hut'], ['bag', 'back'], ['eyes', 'ice'], ['day', 'they'], ['clothes', 'close'],
];

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const SND = { mode: 'table', q: null, score: [0, 0] };

function nextQ(store) {
  const st = store.get('pairs.stats', {});
  const w = PAIRS.map(p => { const t = st[p.join('/')]; return t ? Math.max(0.4, 1 + t.bad * 2 - t.ok * 0.3) : 2; });
  let r = Math.random() * w.reduce((a, b) => a + b, 0), i = 0;
  for (; i < PAIRS.length - 1; i++) { r -= w[i]; if (r <= 0) break; }
  const pair = PAIRS[i];
  SND.q = { pair, target: pair[Math.random() * 2 | 0], answered: null };
}

export function renderSounds(ctx) {
  const { view, store, ICON_SPEAK } = ctx;
  const seg = `<div class="seg">${[['table', 'Zvuky'], ['quiz', 'Slyšíš rozdíl?']].map(([v, n]) => `<button class="${SND.mode === v ? 'on' : ''}" data-snd="mode" data-v="${v}">${n}</button>`).join('')}</div>`;
  let body;
  if (SND.mode === 'table') {
    body = `<p class="muted center-text">Zvuky, které v češtině nemáme. Ťukni na slovo a poslechni si ho.</p>
      <div class="list">${SOUNDS.map(x => `<div class="row snd"><span class="ipa">/${esc(x.ipa)}/</span><span class="dmain">
        <span class="chips">${x.ex.map(e => `<button class="chip" data-snd="say" data-t="${esc(e)}">${esc(e)}</button>`).join('')}</span>
        <small>${esc(x.tip)}</small></span></div>`).join('')}</div>`;
  } else {
    if (!SND.q) nextQ(store);
    const q = SND.q;
    body = `<p class="muted center-text">Poslechni si slovo a vyber, které zaznělo.</p>
      <div class="quiz-card"><button class="play" data-snd="play" aria-label="Přehrát">${ICON_SPEAK}</button>
        <p class="score">${SND.score[0]} / ${SND.score[1]} správně</p></div>
      <div class="opts four two-opts">${q.pair.map(p => {
        const st = q.answered ? (p === q.target ? 'right' : p === q.answered ? 'wrong' : '') : '';
        return `<button class="opt ${st}" data-snd="ans" data-t="${esc(p)}">${esc(p)}</button>`;
      }).join('')}</div>
      ${q.answered ? `<div class="two"><button class="btn soft" data-snd="say" data-t="${esc(q.pair[0])}">🔊 ${esc(q.pair[0])}</button><button class="btn soft" data-snd="say" data-t="${esc(q.pair[1])}">🔊 ${esc(q.pair[1])}</button></div>
        <button class="btn primary wide" data-snd="next">Další</button>` : ''}`;
  }
  view.innerHTML = `<section class="page"><p class="eyebrow">Angličtina</p><h1>Výslovnost</h1>${seg}${body}</section>`;
}

export function soundsAct(a, el, ctx) {
  const { store, say, xp, markActive } = ctx;
  if (a === 'mode') { SND.mode = el.dataset.v; if (SND.mode === 'quiz') { nextQ(store); renderSounds(ctx); return say(SND.q.target); } return renderSounds(ctx); }
  if (a === 'say') return say(el.dataset.t);
  if (a === 'play') return say(SND.q.target);
  if (a === 'next') { nextQ(store); renderSounds(ctx); return say(SND.q.target); }
  if (a === 'ans') {
    const q = SND.q; if (q.answered) return;
    q.answered = el.dataset.t; const ok = q.answered === q.target;
    const st = store.get('pairs.stats', {}), k = q.pair.join('/'), t = st[k] || { ok: 0, bad: 0 };
    ok ? t.ok++ : t.bad++; st[k] = t; store.set('pairs.stats', st);
    SND.score[1]++; if (ok) SND.score[0]++;
    xp(ok ? 1 : 0); markActive(); renderSounds(ctx);
  }
}
