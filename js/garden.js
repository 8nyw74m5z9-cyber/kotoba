// Zahrádka (prahy ×4 od verze 33 – Robert: roste moc rychle): strom roste za aktivitu (kapky vody = body za učení), za kapky se kupují ozdoby,
// po dnešní lekci čeká denní dárek. Každý profil má svůj strom; oba jazyky ho zalévají společně.
let C = null;
export function initGarden(ctx) { C = ctx; }

const STAGES = [
  [0, 'Semínko', 'Zasazeno. Každá lekce je kapka vody.'],
  [80, 'Klíček', 'Vykukuje první zelená!'],
  [250, 'Výhonek', 'Roste – jen tak dál.'],
  [600, 'Stromeček', 'Už má pár větviček.'],
  [1200, 'Mladý strom', 'Pěkně zesílil.'],
  [2200, 'Strom', 'Opravdový strom. To je práce!'],
  [3600, 'Košatý strom', 'Dává stín celé zahradě.'],
  [5500, 'Kvetoucí sakura', 'Rozkvetl! 🌸'],
  [8000, 'Sakura s plody', 'Nese plody tvé píle.'],
  [12000, 'Zlatý strom', 'Legenda. Tohle se jen tak nevidí.'],
];
export const SHOP = [
  ['mushroom', '🍄', 'Houbičky', 40], ['flowers', '🌷', 'Záhon tulipánů', 70], ['bench', '🪑', 'Lavička', 90],
  ['lantern', '🏮', 'Lucerna', 120], ['butterfly', '🦋', 'Motýl', 150], ['bird', '🐦', 'Ptáček', 180],
  ['cat', '🐈', 'Kočka na zahradě', 220], ['squirrel', '🐿️', 'Veverka', 260], ['pond', '🪷', 'Jezírko s lekníny', 320],
  ['torii', '⛩️', 'Brána torii', 400], ['house', '🏡', 'Domeček', 500], ['rainbow', '🌈', 'Duha', 700],
];
// pozice ozdob ve scéně (v % – vlevo, zdola)
const POS = { mushroom: [16, 8], flowers: [76, 6], bench: [62, 10], lantern: [8, 18], butterfly: [74, 52], bird: [30, 62], cat: [86, 10],
  squirrel: [36, 12], pond: [20, 4], torii: [88, 22], house: [2, 30], rainbow: [70, 74] };
const QUOTES = [
  'Pomalu se taky dojde – hlavně nepřestat.', 'Každé slovíčko je kapka. Z kapek je moře.', 'Chyby jsou důkaz, že to zkoušíš.',
  'Dnes o kousek dál než včera. To stačí.', 'Jazyk se neučí, jazyk se zalévá – kousek každý den.', '少しずつ (sukoshi zutsu) – po troškách.',
  'Practice makes progress, not perfect.', 'Pět minut dnes je víc než hodina „někdy“.', 'Strom taky neroste přes noc.',
];

const st = () => C.store.get('garden', null) || initState();
function initState() {
  const xp = C.store.get('xp', { en: 0, ja: 0 });
  const g = { earned: (xp.en || 0) + (xp.ja || 0), spent: 0, owned: [], gift: 0, stage: 0 };
  g.stage = stageOf(g.earned);
  C.store.set('garden', g); return g;
}
const save = g => C.store.set('garden', g);
function stageOf(e) { let i = 0; while (i < STAGES.length - 1 && e >= STAGES[i + 1][0]) i++; return i; }
export const drops = () => { const g = st(); return g.earned - g.spent; };

export function addDrops(n) {
  if (!C || !n) return;
  const g = st(); g.earned += n;
  const s = stageOf(g.earned);
  if (s > g.stage) { g.stage = s; save(g); setTimeout(() => { C.toast(`Tvůj strom vyrostl: ${STAGES[s][1]}! 🌳`); C.confetti(); }, 400); return; }
  save(g);
}

function daysIdle() {
  const days = C.store.get('days', []); if (!days.length) return 0;
  return Math.floor((C.today() - Math.max(...days)) / 864e5);
}

// ---------- kreslení stromu ----------
function treeSvg(stage, thirsty) {
  const leaf = thirsty ? '#a8b86a' : '#4caf50', leaf2 = thirsty ? '#c2c98a' : '#7bd389', trunk = '#8d5a3b';
  let g = `<ellipse cx="100" cy="186" rx="70" ry="10" fill="rgba(80,60,30,.25)"/><path d="M30 186 Q100 170 170 186 Z" fill="#9c6b45"/>`;
  if (stage === 0) return g + `<ellipse cx="100" cy="179" rx="7" ry="5" fill="#6d4426"/><path d="M100 174 q2 -6 6 -7" stroke="#6aa84f" stroke-width="2" fill="none"/>`;
  if (stage === 1) return g + `<path d="M100 182 V160" stroke="#5c9e3f" stroke-width="3.5" stroke-linecap="round"/><ellipse cx="91" cy="157" rx="9" ry="5" fill="${leaf}" transform="rotate(-25 91 157)"/><ellipse cx="109" cy="155" rx="9" ry="5" fill="${leaf2}" transform="rotate(25 109 155)"/>`;
  const h = 40 + stage * 12, top = 184 - h, w = 3 + stage * 1.6;
  g += `<path d="M${100 - w} 184 Q${100 - w * .6} ${top + h * .5} 100 ${top} Q${100 + w * .6} ${top + h * .5} ${100 + w} 184 Z" fill="${trunk}"/>`;
  if (stage >= 3) g += `<path d="M100 ${top + h * .45} q-18 -10 -26 -24 M100 ${top + h * .35} q16 -8 24 -22" stroke="${trunk}" stroke-width="${2 + stage * .5}" fill="none" stroke-linecap="round"/>`;
  const r = 14 + stage * 6, cy = top + 4;
  const blobs = stage === 2 ? [[0, 0, .7]] : [[0, -r * .35, 1], [-r * .75, r * .1, .8], [r * .75, r * .1, .8], [-r * .35, r * .35, .7], [r * .4, r * .38, .7], [0, -r * .9, .6]].slice(0, Math.min(6, stage + 1));
  const blossom = stage >= 7, gold = stage >= 9;
  const fill = gold ? '#f2c94c' : blossom ? '#f7b6c8' : leaf, fill2 = gold ? '#ffe58a' : blossom ? '#fbd3de' : leaf2;
  blobs.forEach(([dx, dy, k], i) => { g += `<circle cx="${100 + dx}" cy="${cy + dy}" r="${r * k}" fill="${i % 2 ? fill2 : fill}"/>`; });
  g += `<circle cx="${100 - r * .3}" cy="${cy - r * .5}" r="${r * .35}" fill="rgba(255,255,255,.25)"/>`;
  if (blossom) for (let i = 0; i < 14; i++) { const a = i * 2.4, d = r * (.3 + (i % 5) * .15); g += `<circle cx="${100 + Math.cos(a) * d}" cy="${cy + Math.sin(a) * d * .8}" r="2.6" fill="#fff"/>`; }
  if (stage >= 8) for (let i = 0; i < 7; i++) { const a = i * 0.9 + .5, d = r * (.5 + (i % 3) * .15); g += `<circle cx="${100 + Math.cos(a) * d}" cy="${cy + Math.sin(a) * d * .7}" r="4" fill="${gold ? '#fff3b0' : '#e8505b'}"/>`; }
  if (thirsty) g += `<text x="100" y="${cy - r - 6}" font-size="14" text-anchor="middle">💧?</text>`;
  return g;
}

function scene(g, big) {
  const thirsty = daysIdle() >= 2;
  const decos = g.owned.map(id => { const it = SHOP.find(x => x[0] === id), p = POS[id]; return it && p ? `<span class="deco" style="left:${p[0]}%;bottom:${p[1]}%">${it[1]}</span>` : ''; }).join('');
  return `<div class="gscene ${big ? 'big' : ''} ${thirsty ? 'thirsty' : ''}">${decos}<svg viewBox="0 0 200 200" class="tree">${treeSvg(g.stage, thirsty)}</svg></div>`;
}

// ---------- karta na přehledu ----------
export function gardenCard() {
  if (!C) return '';
  const g = st(), s = g.stage, next = STAGES[s + 1], pct = next ? Math.max(0, Math.min(100, Math.round((g.earned - STAGES[s][0]) / (next[0] - STAGES[s][0]) * 100))) : 100; // růst zpomalen ve verzi 33 – už vyrostlý strom nezmenšujeme
  const gift = giftReady();
  return `<button class="gcard" data-a="go" data-t="garden">
    ${scene(g, false)}
    <span class="gmain"><small>Můj strom</small><b>${STAGES[s][1]}</b>
      <span class="bar"><i style="width:${pct}%"></i></span>
      <small>${next ? `další růst za ${next[0] - g.earned} 💧` : 'plně vzrostlý ✨'} · máš ${drops()} 💧</small></span>
    ${gift ? '<span class="gift-dot">🎁</span>' : ''}</button>`;
}
const giftReady = () => C.lessonDoneToday() && st().gift !== C.today();

// ---------- stránka zahrady ----------
export function renderGarden() {
  const g = st(), s = g.stage, idle = daysIdle(), q = QUOTES[Math.floor(C.today() / 864e5) % QUOTES.length];
  const gift = giftReady();
  C.view.innerHTML = `<section class="page">
    <p class="eyebrow">Zahrádka</p><h1>${STAGES[s][1]}</h1>
    <p class="muted lead">${idle >= 2 ? 'Strom má trochu žízeň – stačí jedna krátká lekce a zase se zazelená.' : STAGES[s][2]}</p>
    ${scene(g, true)}
    <div class="stats">
      <div class="stat"><b>${drops()}</b><span>💧 kapek</span></div>
      <div class="stat"><b>${s + 1}/${STAGES.length}</b><span>fáze stromu</span></div>
      <div class="stat"><b>${C.streak()}</b><span>dní v řadě</span></div>
    </div>
    ${gift ? `<button class="btn primary wide gift-btn" data-a="gift">🎁 Otevřít denní dárek</button>`
      : `<p class="muted small center-text">${C.lessonDoneToday() ? 'Dnešní dárek už máš. Zítra po lekci čeká další.' : 'Po dnešní lekci tu na tebe čeká dárek 🎁'}</p>`}
    <div class="card quote"><span>💬</span><p>${q}</p></div>
    <h3 class="section">Obchůdek <small>za kapky</small></h3>
    <div class="shop">${SHOP.map(([id, ic, name, price]) => {
      const own = g.owned.includes(id), can = drops() >= price;
      return `<button class="sitem ${own ? 'own' : ''} ${!own && !can ? 'lock' : ''}" data-a="buy" data-id="${id}"><span class="si">${ic}</span><b>${name}</b><small>${own ? 'v zahradě ✓' : price + ' 💧'}</small></button>`;
    }).join('')}</div>
    <h3 class="section">Jak získat kapky</h3>
    <div class="card"><p class="small">Každý bod za učení = 1 kapka 💧. Denní lekce dá kolem 30 kapek, hry a kartičky další. Po lekci navíc denní dárek. Strom roste podle všech kapek, které jsi kdy získal/a – nákupy ho nezmenší.</p></div>
  </section>`;
}

export function buy(id) {
  const g = st(), it = SHOP.find(x => x[0] === id);
  if (!it || g.owned.includes(id)) return;
  if (drops() < it[3]) return C.toast(`Ještě chybí ${it[3] - drops()} 💧 – jedna dvě lekce a máš to.`);
  g.spent += it[3]; g.owned.push(id); save(g);
  C.toast(`${it[1]} ${it[2]} je v zahradě!`); C.confetti(); renderGarden();
}

export function openGift() {
  if (!giftReady()) return;
  const g = st(), n = 10 + Math.floor(Math.random() * 21) + Math.min(20, C.streak() * 2);
  g.gift = C.today(); g.earned += n; save(g);
  const s = stageOf(g.earned); if (s > g.stage) { g.stage = s; save(g); }
  C.toast(`🎁 Dárek: +${n} 💧${C.streak() > 1 ? ' (bonus za ' + C.streak() + ' dny v řadě)' : ''}`); C.confetti(); renderGarden();
}
