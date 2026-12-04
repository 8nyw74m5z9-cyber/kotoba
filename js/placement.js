// Vstupní test úrovně: 4 pásma (A1–B2) po 4 otázkách – slovíčka, věta, gramatika.
// Pásmo se počítá jako zvládnuté při 3 ze 4; když pásmo nevyjde, test končí (není třeba trápit se těžšími).
import { LANGS, CATS, SENTENCES } from './data.js';
import { LEVELS, prog, saveProg } from './program.js';
import { TENSES, TENSES_JA } from './tenses.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = Math.random() * (i + 1) | 0; [a[i], a[j]] = [a[j], a[i]]; } return a; };
const pick = a => a[Math.random() * a.length | 0];
const GRAM = {
  en: [['ps', 'pc'], ['pas', 'fw', 'fg', 'pac'], ['pp', 'cond', 'ppc'], ['pap', 'fp', 'papc', 'fc']],
  ja: [['masu', 'masen', 'desu'], ['mashita', 'teimasu', 'adj', 'masendeshita'], ['tai', 'tekudasai', 'plain', 'mashou'], ['tara', 'koto', 'tsumori']],
};
let T = null; // stav testu

function band(lang, b) {
  const cats = CATS[lang], from = LEVELS[b].start, to = LEVELS[b + 1]?.start ?? cats.length;
  const units = new Set(cats.slice(from, to));
  return { words: LANGS[lang].words.filter(w => units.has(w.cat)), sents: SENTENCES[lang].filter(s => units.has(s.unit)) };
}
function makeBand(lang, b) {
  const { words, sents } = band(lang, b), qs = [];
  for (const w of shuffle([...words]).slice(0, 2)) {
    const opts = shuffle([w, ...shuffle(words.filter(x => x.cz !== w.cz && x.id !== w.id)).slice(0, 3)]);
    qs.push({ kind: 'word', ask: lang === 'ja' ? w.kana : w.t, sub: lang === 'ja' ? w.ro : '', opts: opts.map(o => o.cz), right: opts.indexOf(w), title: 'Co znamená?' });
  }
  const s = pick(sents.length ? sents : SENTENCES[lang]);
  const so = shuffle([s, ...shuffle((sents.length > 4 ? sents : SENTENCES[lang]).filter(x => x !== s)).slice(0, 2)]);
  qs.push({ kind: 'sent', ask: s.cz, opts: so.map(o => o.t), subs: so.map(o => lang === 'ja' ? o.ro : ''), right: so.indexOf(s), title: 'Jak se to řekne?' });
  const list = lang === 'ja' ? TENSES_JA : TENSES, id = pick(GRAM[lang][b]), t = list.find(x => x.id === id);
  const [cz, tx, ro] = pick(t.sents).split('|');
  const others = shuffle(list.filter(x => x.id !== t.id)).slice(0, 3);
  const to = shuffle([t, ...others]);
  qs.push({ kind: 'gram', ask: tx, sub: lang === 'ja' ? ro : '', note: cz, opts: to.map(o => o.name), right: to.indexOf(t), title: lang === 'ja' ? 'Jaký tvar slovesa je ve větě?' : 'Jaký čas je ve větě?' });
  return qs;
}

export function startPlacement(lang) { T = { lang, b: 0, i: 0, qs: makeBand(lang, 0), score: [0, 0, 0, 0], ans: null, done: false }; }

export function renderPlacement(view, lang, ctx) {
  if (!T || T.lang !== lang) startPlacement(lang);
  if (T.done) return renderResult(view, lang, ctx);
  const q = T.qs[T.i], n = T.b * 4 + T.i + 1;
  view.innerHTML = `<section class="page placement">
    <p class="eyebrow">Test úrovně · ${LEVELS[T.b].code}</p><h1>${esc(q.title)}</h1>
    <div class="progress"><i style="width:${Math.round((n - 1) / 16 * 100)}%"></i></div>
    <p class="muted small">Otázka ${n} z nejvýš 16. Když nevíš, klidně tipni – test se zastaví, jakmile otázky začnou být moc těžké.</p>
    <div class="pt-q"><span class="pt-lab">${q.kind === 'word' ? 'Slovo' : q.kind === 'sent' ? 'Česky' : 'Věta'}</span><div class="sent ${lang === 'ja' && q.kind !== 'sent' ? 'jp' : ''}">${esc(q.ask)}</div>${q.sub ? `<div class="ro">${esc(q.sub)}</div>` : ''}${q.note && T.ans !== null ? `<p class="muted">${esc(q.note)}</p>` : ''}</div>
    <p class="pt-pick">↓ Vyber odpověď</p>
    <div class="opts pt-opts">${q.opts.map((o, k) => `<button class="opt ${T.ans === null ? '' : k === q.right ? 'right' : k === T.ans ? 'wrong' : ''}" data-pt="ans" data-k="${k}">${esc(o)}${q.subs?.[k] ? `<small>${esc(q.subs[k])}</small>` : ''}</button>`).join('')}</div>
    ${T.ans !== null ? `<button class="btn primary wide" data-pt="next">Další</button>` : ''}
    <button class="btn ghost small" data-pt="quit">Ukončit test</button>
  </section>`;
  bind(view, lang, ctx);
}

function renderResult(view, lang, ctx) {
  // úroveň = nejvyšší pásmo, které je zvládnuté (3 ze 4) a všechna nižší taky
  let lvl = 0; for (let b = 0; b < 4 && T.score[b] >= 3; b++) lvl = b;
  const passedAny = T.score[0] >= 3, L = LEVELS[lvl], cur = prog(lang).level;
  view.innerHTML = `<section class="page placement center">
    <div class="big-emoji">📝</div><p class="eyebrow">Výsledek testu</p><h1>Tvoje úroveň: ${L.code}</h1>
    <p class="muted">${esc(L.name)} – ${esc(L.desc)}</p>
    <div class="list">${LEVELS.map((x, b) => `<div class="row static"><span class="dmain"><b>${x.code}</b><small>${b <= T.b ? `${T.score[b]} ze 4 správně` : 'netestováno'}</small></span><span class="chev">${T.score[b] >= 3 ? '✓' : ''}</span></div>`).join('')}</div>
    <p class="muted small">${passedAny ? `Doporučuju začít lekcí ${L.start + 1}. ${esc(CATS[lang][L.start])}. Slova nižších úrovní se pak berou jako známá pro skládání vět – a ke starším lekcím se můžeš kdykoli vrátit.` : 'Začni úplně od začátku – za pár týdnů si test zopakuj.'}</p>
    ${cur !== L.code ? `<button class="btn primary wide" data-pt="set" data-v="${L.code}">Nastavit úroveň ${L.code}</button>` : '<p class="fb good">Tuhle úroveň už máš nastavenou.</p>'}
    <button class="btn soft wide" data-pt="again">Zkusit znovu</button>
    <button class="btn ghost small" data-pt="quit">Zpět na program</button>
  </section>`;
  bind(view, lang, ctx);
}

function bind(view, lang, ctx) {
  view.querySelectorAll('[data-pt]').forEach(el => el.onclick = () => {
    const a = el.dataset.pt;
    if (a === 'quit') { T = null; return ctx.go('program'); }
    if (a === 'again') { startPlacement(lang); return renderPlacement(view, lang, ctx); }
    if (a === 'set') { const p = prog(lang); p.level = el.dataset.v; saveProg(lang, p); ctx.toast('Úroveň ' + el.dataset.v + ' nastavena – lekce se přizpůsobí'); T = null; return ctx.go('program'); }
    if (a === 'ans' && T.ans === null) { T.ans = +el.dataset.k; if (T.ans === T.qs[T.i].right) T.score[T.b]++; return renderPlacement(view, lang, ctx); }
    if (a === 'next') {
      T.ans = null; T.i++;
      if (T.i >= T.qs.length) {
        if (T.score[T.b] < 3 || T.b === 3) T.done = true;
        else { T.b++; T.i = 0; T.qs = makeBand(lang, T.b); }
      }
      return renderPlacement(view, lang, ctx);
    }
  });
}
