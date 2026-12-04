// Hlas telefonu (předčítání) a rozpoznávání řeči.
let voices = [];
function loadVoices() { voices = window.speechSynthesis ? speechSynthesis.getVoices() : []; }
if (window.speechSynthesis) {
  loadVoices();
  speechSynthesis.onvoiceschanged = loadVoices;
}

// Známá jména hlasů (iOS, macOS, Windows, Android) podle pohlaví – hlasové API pohlaví neuvádí.
const FEMALE = /samantha|karen|moira|tessa|serena|kate|fiona|victoria|allison|ava|susan|zira|hazel|libby|sonia|jenny|aria|nicky|martha|stephanie|catherine|zoe|joelle|evan?gelin|kyoko|o-ren|haruka|ayumi|nanami|female|žena/i;
const MALE = /daniel|alex|tom|aaron|arthur|oliver|rishi|gordon|david|mark|george|ryan|guy|otoya|hattori|ichiro|keita|male|muž/i;

// Robotické a „legrační“ hlasy iOS/macOS (Eloquence, novelty) – nikdy je nevybírat.
const BAD = /eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley|albert|bad news|bahh|bells|boing|bubbles|cellos|good news|jester|organ|superstar|trinoids|whisper|wobble|zarvox|junior|ralph|kathy|fred|compact/i;
const GOOD = /premium|enhanced|vylepšen|prémiov|siri|natural|neural|online|google/i;
const norm = l => (l || '').replace('_', '-');

// pohlaví hlasu podle jména: 'f', 'm' nebo ''
export const voiceGender = name => FEMALE.test(name) && !/male/i.test(name) ? 'f' : MALE.test(name) ? 'm' : '';

// Hlasy pro daný jazyk (en-GB, en-US, ja-JP) – nejlepší první. Jen přesná varianta jazyka.
export function voicesFor(lang) {
  const exact = voices.filter(v => norm(v.lang).toLowerCase() === lang.toLowerCase() && !BAD.test(v.name));
  const q = v => (GOOD.test(v.name) ? 4 : 0) + (v.localService ? 1 : 0);
  return exact.sort((a, b) => q(b) - q(a));
}

function pickVoice(lang, gender, name) {
  if (name) { const v = voices.find(x => x.name === name); if (v) return v; }
  let cands = voicesFor(lang);
  if (!cands.length) cands = voices.filter(v => norm(v.lang).startsWith(lang.slice(0, 2)) && !BAD.test(v.name));
  if (!cands.length) return null;
  const want = gender === 'm' ? MALE : gender === 'f' ? FEMALE : null;
  const fits = v => want.test(v.name) && !(gender === 'm' && FEMALE.test(v.name));
  // žádný hlas zvoleného pohlaví v přesné variantě (iPhone má en-GB jen Daniela) → vezmi jinou variantu jazyka (en-US, en-AU…)
  if (want && !cands.some(fits)) { const alt = voices.filter(v => norm(v.lang).startsWith(lang.slice(0, 2)) && !BAD.test(v.name) && fits(v)); if (alt.length) cands = alt; }
  const other = gender === 'm' ? FEMALE : MALE;
  const score = v => (norm(v.lang) === lang ? 4 : 0)
    + (want && want.test(v.name) && !(gender === 'm' && FEMALE.test(v.name)) ? 6 : 0)
    + (want && other.test(v.name) ? -6 : 0)
    + (GOOD.test(v.name) ? 3 : 0)
    + (v.localService ? 1 : 0);
  return cands.sort((a, b) => score(b) - score(a))[0];
}

// iOS načítá hlasy pozdě – počkáme, jinak by četl český hlas („helo“).
export function voicesReady() {
  if (!window.speechSynthesis) return Promise.resolve();
  loadVoices();
  if (voices.length) return Promise.resolve();
  return new Promise(res => {
    let n = 0;
    const t = setInterval(() => { loadVoices(); if (voices.length || ++n > 20) { clearInterval(t); res(); } }, 100);
  });
}

export function canSpeak() { return !!window.speechSynthesis; }

// Vrací slib, který se splní po dočtení (pro hlasový rozhovor).
// Musí běžet hned v kliknutí (iOS jinak mlčí) – proto žádné čekání před speak().
export function speak(text, lang, rate = 0.9, gender = '', voiceName = '') {
  return new Promise(resolve => {
    if (!window.speechSynthesis || !text) return resolve();
    if (!voices.length) loadVoices();
    if (speechSynthesis.speaking || speechSynthesis.pending) speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = lang;
    const v = pickVoice(lang, voiceName ? '' : gender, voiceName);
    try { if (v) u.voice = v; } catch { /* neplatný hlas – necháme výchozí */ }
    // když telefon nemá hlas zvoleného pohlaví, aspoň trochu posuneme výšku
    if (!voiceName && gender && !(gender === 'm' ? MALE : FEMALE).test(v?.name || '')) u.pitch = gender === 'm' ? 0.85 : 1.1;
    u.rate = rate;
    let done = false;
    const end = () => { if (!done) { done = true; resolve(); } };
    u.onend = end; u.onerror = end;
    setTimeout(end, 4000 + text.length * 120); // pojistka, iOS občas onend nepošle
    speechSynthesis.speak(u);
  });
}

export function canListen() { return !!(window.SpeechRecognition || window.webkitSpeechRecognition); }

export function listen(lang) {
  return new Promise((resolve, reject) => {
    const R = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!R) return reject(new Error('unsupported'));
    const r = new R();
    let done = false;
    r.lang = lang;
    r.interimResults = false;
    r.maxAlternatives = 5;
    r.onresult = e => { done = true; resolve([...e.results[0]].map(a => a.transcript)); };
    r.onerror = e => { if (!done) { done = true; reject(new Error(e.error || 'error')); } };
    r.onend = () => { if (!done) { done = true; resolve([]); } };
    r.start();
  });
}

// Porovnání vysloveného s očekávaným (katakana → hiragana, bez interpunkce a mezer)
export function normalize(s) {
  return (s || '').toLowerCase()
    .replace(/[ァ-ヶ]/g, ch => String.fromCharCode(ch.charCodeAt(0) - 0x60))
    .replace(/[\s.,!?'"’。、？！ー~-]/g, '')
    .replace(/ō/g, 'o').replace(/ū/g, 'u').replace(/ī/g, 'i');
}
