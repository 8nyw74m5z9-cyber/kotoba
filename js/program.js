// Můj program: úroveň (odkud kurz začíná), co chci cvičit a situace, na které se chci připravit.
import { store } from './store.js';
import { CATS, LANGS } from './data.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// úroveň → od které lekce kurzu se začíná (nižší lekce se berou jako známé pro skládání vět)
export const LEVELS = [
  { code: 'A1', name: 'Začátečník', start: 0, desc: 'Úplně od začátku – pozdravy, čísla, rodina.' },
  { code: 'A2', name: 'Mírně pokročilý', start: 22, desc: 'Základy znám – minulý čas, úřady, cestování.' },
  { code: 'B1', name: 'Středně pokročilý', start: 44, desc: 'Domluvím se – názory, bydlení, práce, služby.' },
  { code: 'B2', name: 'Pokročilý', start: 70, desc: 'Mluvím docela plynule – kultura, zprávy, vyprávění, telefonování.' },
];

export const TRAIN = [
  ['words', 'Slovíčka', 'nová slova s obrázky a výslovností'],
  ['build', 'Skládání vět', 'poskládat větu z dílků, překlad'],
  ['listen', 'Poslech', 'poznat, co zaznělo'],
  ['speak', 'Mluvení', 'zopakovat větu nahlas'],
  ['write', 'Psaní', 'napsat slovíčko i větu na klávesnici'],
];

export const SITUATIONS = [
  ['🏨', 'Hotel a ubytování', ['Ubytování', 'Reklamace a služby', 'Telefonování']],
  ['🏙️', 'Město a cesta', ['Město a cestování', 'Město II', 'Směr a cesta', 'Doprava a auto', 'Cedule a nápisy', 'Na policii', 'Autoservis a benzínka']],
  ['🍽️', 'Restaurace a kavárna', ['V restauraci', 'Jídlo venku', 'Kavárna a pekárna', 'Chutě a jídlo']],
  ['✈️', 'Cestování', ['Cestování II', 'Na letišti', 'Na nádraží', 'Půjčovna auta', 'U moře', 'Hory a výlety', 'Na hranicích', 'Muzeum a prohlídky']],
  ['🛍️', 'Nakupování', ['Oblečení a nakupování', 'Supermarket', 'Nakupování online', 'Peníze a banka', 'Na trhu']],
  ['🩺', 'U lékaře', ['Tělo a zdraví', 'U lékaře II', 'Lékárna', 'Nouzové situace', 'U zubaře']],
  ['💼', 'Práce a kancelář', ['Práce a škola', 'Práce II', 'V kanceláři', 'Povolání II', 'Domluva schůzky']],
  ['🤝', 'Seznámení a small talk', ['Představení se', 'Small talk', 'Vztahy', 'Názory', 'Rande a láska']],
  ['🏛️', 'Úřady a telefon', ['Na úřadě a na poště', 'Telefon a internet', 'Telefonování']],
  ['🏠', 'Bydlení a domácnost', ['Dům', 'Bydlení', 'Domácnost', 'Stěhování']],
  ['🐾', 'Mazlíčci', ['Domácí mazlíčci', 'U veterináře']],
  ['🎭', 'Volný čas a kultura', ['Kino a seriály', 'Kultura a umění', 'Muzeum a prohlídky', 'Koupaliště a lázně']],
];

const DEF = { level: 'A1', train: ['words', 'build', 'listen', 'speak', 'write'], w2: 1 };
// Psaní přibylo 4. 12. – zapnout ho i těm, kdo už program mají uložený (jen jednou, pak rozhoduje uživatel)
export const prog = lang => {
  const p = { ...DEF, ...store.get('prog.' + lang, {}) };
  if (!p.w2) { p.train = [...new Set([...p.train, 'write'])]; p.w2 = 1; store.set('prog.' + lang, p); }
  return p;
};
export const saveProg = (lang, p) => store.set('prog.' + lang, p);
export const startIdx = lang => (LEVELS.find(l => l.code === prog(lang).level) || LEVELS[0]).start;
export const catIdx = (lang, c) => CATS[lang].indexOf(c);

export function renderProgram(view, lang) {
  const p = prog(lang), focus = store.get('focus.' + lang, []), cats = CATS[lang];
  const sitOn = s => s[2].filter(c => cats.includes(c)).every(c => focus.includes(c));
  view.innerHTML = `<section class="page program">
    <p class="eyebrow">${LANGS[lang].name}</p><h1>Můj program</h1>
    <p class="muted">Podle toho ti instruktor skládá každou lekci.</p>

    <h3 class="section">1. Moje úroveň</h3>
    <div class="list">${LEVELS.map(l => `<button class="row lvl ${p.level === l.code ? 'on' : ''}" data-a="prlevel" data-v="${l.code}">
      <span class="lv-code">${l.code}</span><span><b>${l.name}</b><small>${l.desc} Začneš lekcí ${l.start + 1}. ${esc(cats[l.start])}.</small></span><span class="chev">${p.level === l.code ? '✓' : ''}</span></button>`).join('')}</div>
    <p class="muted small">Věty se pak skládají i ze slov nižších úrovní, která už umíš. Ke starším lekcím se můžeš kdykoli vrátit.</p>

    <h3 class="section">2. Co chci cvičit</h3>
    <div class="chips train">${TRAIN.map(([k, n, d]) => `<button class="chip big ${p.train.includes(k) ? 'on' : ''}" data-a="prtrain" data-v="${k}"><b>${n}</b><small>${d}</small></button>`).join('')}</div>
    <p class="muted small">Když vybereš jen Skládání vět, lekce bude skoro celá z vět. Aspoň jedna věc musí zůstat zapnutá.</p>

    <h3 class="section">Jak chci věty</h3>
    <div class="seg">${[['build', '🧩 Skládat z dílků'], ['write', '⌨️ Psát celé']].map(([v, n]) => `<button class="${(p.sentMode || 'build') === v ? 'on' : ''}" data-a="prsm" data-v="${v}">${n}</button>`).join('')}</div>
    <p class="muted small">${p.sentMode === 'write' ? 'Věty v lekci napíšeš celé sám/sama. Dílky ukážu jen jako nápovědu (💡 podruhé).' : 'Věty skládáš z nabídnutých slov. Pár vět v lekci napíšeš i celých, když máš zapnuté Psaní.'}</p>
    <button class="btn soft wide" data-a="go" data-t="placement">📝 Nevím, jakou mám úroveň – udělat test</button>

    <h3 class="section">3. Situace, na které se chci připravit</h3>
    <div class="sits">${SITUATIONS.map((s, i) => `<button class="sit ${sitOn(s) ? 'on' : ''}" data-a="prsit" data-i="${i}"><span>${s[0]}</span><b>${s[1]}</b><small>${s[2].length} lekc${s[2].length < 5 ? 'e' : 'í'}</small></button>`).join('')}</div>
    <p class="muted small">${focus.length ? `Nová slova teď beru z: ${esc(focus.join(', '))}.` : 'Nic nevybráno – jde se postupně podle kurzu od tvé úrovně.'}</p>
    ${focus.length ? `<button class="btn soft wide" data-a="prclear">Zrušit výběr situací</button>` : ''}
    <button class="btn primary wide" data-a="lesson">Začít lekci podle programu</button>
  </section>`;
}

// akce stránky – vrací true, když se má stránka překreslit
export function programAct(a, el, lang) {
  const p = prog(lang);
  if (a === 'prlevel') { p.level = el.dataset.v; saveProg(lang, p); return true; }
  if (a === 'prtrain') {
    const k = el.dataset.v, on = p.train.includes(k);
    if (on && p.train.length === 1) return false;
    p.train = on ? p.train.filter(x => x !== k) : [...p.train, k]; saveProg(lang, p); return true;
  }
  if (a === 'prsit') {
    const s = SITUATIONS[+el.dataset.i], units = s[2].filter(c => CATS[lang].includes(c)), f = store.get('focus.' + lang, []);
    const on = units.every(c => f.includes(c));
    store.set('focus.' + lang, on ? f.filter(c => !units.includes(c)) : [...new Set([...f, ...units])]); return true;
  }
  if (a === 'prsm') { p.sentMode = el.dataset.v; saveProg(lang, p); return true; }
  if (a === 'prclear') { store.set('focus.' + lang, []); return true; }
  return false;
}
