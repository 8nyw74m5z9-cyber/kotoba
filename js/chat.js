// Konverzace s AI asistentem (Claude) – psaním i hlasem. Volá Anthropic API přímo z telefonu s vlastním klíčem.
import { SCENARIOS, ROLEPLAYS } from './data.js';
import { packRole } from './packs.js';
import { prog } from './program.js';
import { store as gstore } from './store.js';
import { listen, canListen } from './speech.js';

const SDK_URL = '../vendor/anthropic-sdk.js'; // knihovna přímo v aplikaci (verze 1.17.0), ne z cizího serveru
let sdk = null;
let busy = false;
let voice = { on: false, state: '' }; // hlasový režim: '', 'listen', 'think', 'speak'

const LANG_NAME = { en: 'English', ja: 'Japanese' };
const DEFAULT_NAMES = { en: { f: 'Emma', m: 'Jack' }, ja: { f: 'Yuki', m: 'Kenta' } };

export function assistant(settings, lang) {
  const g = settings.asstGender === 'm' ? 'm' : 'f';
  return { g, name: (settings.asstName || '').trim() || DEFAULT_NAMES[lang][g], icon: g === 'm' ? '🧑' : '👩' };
}

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const LEVEL_EN = { A1: 'a beginner (around A1)', A2: 'an elementary learner (around A2)', B1: 'an intermediate learner (around B1)', B2: 'an upper-intermediate learner (around B2)' };
const findSc = id => ROLEPLAYS.find(s => s.id === id) || packRole(id) || SCENARIOS.find(s => s.id === id) || SCENARIOS[0];
function systemPrompt(lang, state, who) {
  const sc = state.scenario === 'custom'
    ? { name: state.topic || 'Free conversation', desc: 'topic chosen by the learner' }
    : findSc(state.scenario);
  const lvl = prog(lang).level || 'A1';
  const ja = lang === 'ja';
  const a = who.asst;
  const learner = who.name
    ? `The learner's name is ${who.name}. When you address them in Czech, use the Czech vocative "${who.voc || who.name}". In ${LANG_NAME[lang]} use their name naturally${ja ? ' with さん' : ''}.`
    : '';
  const lg = who.g === 'f' ? 'The learner is a woman – use feminine Czech forms for her (e.g. "udělala jsi").'
    : who.g === 'm' ? 'The learner is a man – use masculine Czech forms for him (e.g. "udělal jsi").' : '';
  return `You are ${a.name}, a ${a.g === 'm' ? 'man' : 'woman'} – a warm, patient ${LANG_NAME[lang]} conversation partner for a Czech native speaker who is ${LEVEL_EN[lvl] || LEVEL_EN.A1}${ja && lvl === 'A1' ? ', still learning hiragana and katakana' : ''}. Match your vocabulary and grammar to that level. When you speak Czech, use ${a.g === 'm' ? 'masculine' : 'feminine'} forms about yourself (e.g. "${a.g === 'm' ? 'rád' : 'ráda'}") and address the learner informally (tykání). ${learner} ${lg}
The learner is shy, so be encouraging and never make them feel bad about mistakes.

${sc.task ? `ROLE-PLAY. You are: ${sc.role}. Stay fully in this role and start the scene naturally (greet the learner as your character would). The learner's task (in Czech): "${sc.task}". Do not do the task for them – react realistically, ask what your character would ask, and let them reach the goal step by step. When the learner has fulfilled the whole task, add one last line starting with SPLNĚNO: followed by a short Czech evaluation – what went well and one or two concrete things to improve.` : `Topic: "${sc.name}" (${sc.desc}). Play a fitting role in it (waiter, clerk, passer-by, new friend...) and keep the conversation going with a simple question at the end of most replies.`}

Language quality matters most: use only correct, natural, standard ${LANG_NAME[lang]} that a native speaker would really say. Corrections must be accurate; if something the learner said is acceptable, do not invent a mistake.

Write your reply in this exact format, each marker at the start of its own line:
OPRAVA: <only if the learner's last message in ${LANG_NAME[lang]} had a mistake: the corrected sentence, then " — " and a short explanation in Czech: what was wrong and WHY (the rule behind it, e.g. which tense or particle and when it is used). Omit this line entirely when there is no mistake.>
<your reply in ${LANG_NAME[lang]}: 1–2 short sentences, beginner vocabulary${ja ? ', polite です/ます form, written in hiragana and katakana only (no kanji), words separated by spaces' : ''}>
${ja ? 'ROMAJI: <the same reply in Hepburn romaji>\n' : ''}PŘEKLAD: <Czech translation of your reply>

If the learner writes in Czech, show them how to say it in ${LANG_NAME[lang]} in the OPRAVA line, then continue. Messages may come from speech recognition, so ignore missing punctuation and obvious recognition slips. Do not use markdown, emoji lists or headings. Use no other markers${sc.task ? ' except the final SPLNĚNO line' : ''}.`;
}

function parse(text) {
  const out = { fix: '', reply: [], ro: '', cz: '', done: '' };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line) continue;
    if (/^OPRAVA:/i.test(line)) out.fix = line.replace(/^OPRAVA:\s*/i, '');
    else if (/^ROMAJI:/i.test(line)) out.ro = line.replace(/^ROMAJI:\s*/i, '');
    else if (/^P[ŘR]EKLAD:/i.test(line)) out.cz = line.replace(/^P[ŘR]EKLAD:\s*/i, '');
    else if (/^SPLN[ĚE]NO:/i.test(line)) out.done = line.replace(/^SPLN[ĚE]NO:\s*/i, '');
    else out.reply.push(line);
  }
  out.reply = out.reply.join(' ');
  return out;
}

function bubble(m, i) {
  if (m.hidden) return '';
  if (m.role === 'user') return `<div class="msg me">${esc(m.content)}</div>`;
  const p = parse(m.content);
  return `<div class="msg ai">
    ${p.fix ? `<div class="fix"><span class="tag">Oprava</span>${esc(p.fix)}</div>` : ''}
    <div class="reply">${esc(p.reply)}</div>
    ${p.ro ? `<div class="ro">${esc(p.ro)}</div>` : ''}
    ${p.cz ? `<details class="trans"><summary>Překlad</summary>${esc(p.cz)}</details>` : ''}
    ${p.done ? `<div class="rp-done"><b>✅ Úkol splněn</b><p>${esc(p.done)}</p></div>` : ''}
    <button class="icon-btn small" data-c="say" data-i="${i}" aria-label="Přehrát">${ICON_SPEAK}</button>
  </div>`;
}

export const ICON_SPEAK = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6 9H3v6h3l5 4V5z"/><path d="M15.5 8.5a5 5 0 0 1 0 7M18.5 5.5a9 9 0 0 1 0 13"/></svg>';
const ICON_MIC = '<svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/></svg>';

const VOICE_LABEL = { listen: 'Poslouchám… mluv', think: 'Přemýšlím…', speak: 'Mluvím…' };

export function renderChat(ctx) {
  const { view, lang, store, settings, speak, ttsLang, who } = ctx;
  const key = 'chat.' + lang;
  const state = store.get(key, { scenario: null, msgs: [] });
  const save = () => store.set(key, state);
  const asst = assistant(settings, lang);
  const talk = text => speak(text, ttsLang, asst.g);

  if (!settings.apiKey) {
    voice.on = false;
    view.innerHTML = `<section class="page">
      <p class="eyebrow">Konverzace</p><h1>${asst.icon} ${esc(asst.name)}</h1>
      <div class="card note"><p>${esc(asst.name)} je ${asst.g === 'm' ? 'tvůj parťák' : 'tvoje parťačka'} na rozhovory – psaním i hlasem.
      Potřebuje vlastní API klíč od Anthropic (console.anthropic.com). Klíč zůstává jen v tomto telefonu a platí se podle spotřeby.</p>
      <button class="btn primary" data-a="go" data-t="settings">Zadat klíč v Nastavení</button></div></section>`;
    return;
  }

  if (!state.scenario) {
    voice.on = false;
    view.innerHTML = `<section class="page">
      <p class="eyebrow">Konverzace</p>
      <div class="asst"><span class="asst-av">${asst.icon}</span><div><h1>${esc(asst.name)}</h1>
        <p class="muted">${who.voc ? esc(who.voc) + ', o' : 'O'} čem si dnes popovídáme? Můžeš psát, nebo mluvit 🎤.</p></div></div>
      <h3 class="section">Hrané situace s úkolem</h3>
      <p class="muted small">${esc(asst.name)} hraje roli (recepční, číšník, policista…) a ty máš splnit úkol. Na konci dostaneš zhodnocení. Úroveň řeči podle Můj program: <b>${esc(prog(lang).level)}</b>.</p>
      <div class="list">${ROLEPLAYS.map(s => `<button class="row" data-c="pick" data-id="${s.id}"><span class="dpic">${s.icon}</span><span class="dmain"><b>${esc(s.name)}</b><small>${esc(s.task)}</small></span><span class="chev">›</span></button>`).join('')}</div>
      <h3 class="section">Volné povídání</h3>
      <div class="list">${SCENARIOS.map(s => `
        <button class="row" data-c="pick" data-id="${s.id}"><span class="dpic">${s.icon}</span><span class="dmain"><b>${s.name}</b><small>${s.desc}</small></span><span class="chev">›</span></button>`).join('')}
        <div class="row custom"><span class="dpic">✏️</span><input id="topicIn" maxlength="80" placeholder="Vlastní téma, např. „u kadeřníka“"><button class="btn soft small" data-c="custom">Začít</button></div>
      </div>
      <p class="muted small">Jméno a hlas ${asst.g === 'm' ? 'parťáka' : 'parťačky'} změníš v Nastavení.</p></section>`;
    bind();
    return;
  }

  const sc = state.scenario === 'custom' ? { name: state.topic, icon: '✏️' } : findSc(state.scenario);
  const vs = voice.on ? voice.state : '';
  view.innerHTML = `<section class="page chat">
    <div class="chat-head"><div><p class="eyebrow">${asst.icon} ${esc(asst.name)}</p><h2>${esc(sc.name)}</h2></div>
      <button class="btn ghost small" data-c="reset">Jiné téma</button></div>
    ${sc.task ? `<div class="rp-task"><b>🎯 Úkol:</b> ${esc(sc.task)}</div>` : ''}
    <div class="msgs" id="msgs">${state.msgs.map(bubble).join('') || `<p class="hint">Napiš nebo řekni první větu – klidně česky, ${esc(asst.name)} ti poradí, jak to říct.</p>`}</div>
    ${canListen() ? `<button class="voice-bar ${voice.on ? 'on' : ''} ${vs}" data-c="voice">
      <span class="pulse">${ICON_MIC}</span><span>${voice.on ? (VOICE_LABEL[vs] || 'Hlasový rozhovor zapnutý') + ' · klepni pro konec' : 'Mluvit hlasem (bez psaní)'}</span></button>` : ''}
    <form class="composer" id="composer">
      <input id="chatIn" autocomplete="off" placeholder="${lang === 'ja' ? 'Napiš japonsky, romaji nebo česky…' : 'Napiš anglicky nebo česky…'}">
      ${canListen() ? `<button type="button" class="send mic" data-c="mic" aria-label="Říct jednu větu">${ICON_MIC}</button>` : ''}
      <button class="send" aria-label="Odeslat"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 6l6 6-6 6"/></svg></button>
    </form></section>`;
  bind();
  const msgs = view.querySelector('#msgs');
  msgs.scrollTop = msgs.scrollHeight;
  const stillHere = () => view.querySelector('#msgs') === msgs;
  const setVoice = st => { voice.state = st; const b = view.querySelector('.voice-bar'); if (b && voice.on) { b.className = `voice-bar on ${st}`; b.lastElementChild.textContent = (VOICE_LABEL[st] || '') + ' · klepni pro konec'; } };

  async function send(text, hidden = false) {
    if (!text || busy) return;
    state.msgs.push(hidden ? { role: 'user', content: text, hidden: true } : { role: 'user', content: text });
    save();
    msgs.querySelector('.hint')?.remove();
    state.started = true;
    msgs.insertAdjacentHTML('beforeend', bubble(state.msgs.at(-1)) + '<div class="msg ai live"><span class="dots"><i></i><i></i><i></i></span></div>');
    msgs.scrollTop = msgs.scrollHeight;
    const live = msgs.querySelector('.live');
    busy = true;
    if (voice.on) setVoice('think');
    try {
      const reply = await callClaude(settings, systemPrompt(lang, state, { ...who, asst }), state.msgs.slice(-30), partial => {
        live.textContent = parse(partial).reply || '…';
        msgs.scrollTop = msgs.scrollHeight;
      });
      state.msgs.push({ role: 'assistant', content: reply });
      save();
      live.outerHTML = bubble(state.msgs.at(-1), state.msgs.length - 1);
      const p = parse(reply);
      // opravy si pamatuju pro Slabá místa
      if (p.fix && !hidden) { const k = 'fixes.' + lang, f = gstore.get(k, []); f.unshift({ said: text, fix: p.fix, at: Date.now() }); gstore.set(k, f.slice(0, 40)); }
      if (voice.on) { setVoice('speak'); await talk(p.reply); if (voice.on && stillHere()) voiceTurn(); }
      else if (settings.autoSpeak) talk(p.reply);
    } catch (err) {
      state.msgs.pop();
      save();
      live.outerHTML = `<div class="msg err">${esc(err.message)}</div>`;
      view.querySelector('#chatIn').value = text;
      voice.on = false; setVoice('');
    } finally {
      busy = false;
      msgs.scrollTop = msgs.scrollHeight;
    }
  }

  // jedno kolo hlasového rozhovoru: poslouchat → poslat → (odpověď se přečte) → znovu
  async function voiceTurn() {
    if (!voice.on || !stillHere()) return;
    setVoice('listen');
    let alts = [];
    try { alts = await listen(ttsLang); } catch { alts = []; }
    if (!voice.on || !stillHere()) return;
    if (!alts.length) { voice.on = false; renderChat(ctx); return; } // ticho → hlasový režim se vypne
    await send(alts[0]);
  }

  // hraná situace: první slovo má postava (recepční, číšník…)
  if (sc.task && !state.msgs.length && !busy) send('(Začni scénu – pozdrav mě jako tvoje postava.)', true);

  view.querySelector('#composer').onsubmit = e => {
    e.preventDefault();
    const input = view.querySelector('#chatIn');
    const text = input.value.trim();
    if (!text || busy) return;
    input.value = '';
    send(text);
  };

  function bind() {
    view.querySelectorAll('[data-c]').forEach(el => el.onclick = async () => {
      const c = el.dataset.c;
      if (c === 'pick') { state.scenario = el.dataset.id; state.msgs = []; save(); renderChat(ctx); }
      if (c === 'custom') {
        const t = view.querySelector('#topicIn').value.trim();
        if (!t) return view.querySelector('#topicIn').focus();
        state.scenario = 'custom'; state.topic = t; state.msgs = []; save(); renderChat(ctx);
      }
      if (c === 'reset') { voice.on = false; state.scenario = null; state.msgs = []; save(); renderChat(ctx); }
      if (c === 'say') talk(parse(state.msgs[+el.dataset.i].content).reply);
      if (c === 'voice') {
        voice.on = !voice.on;
        if (!voice.on) { window.speechSynthesis?.cancel(); renderChat(ctx); return; }
        renderChat(ctx);
        if (!busy) voiceTurn();
      }
      if (c === 'mic') {
        if (busy) return;
        el.classList.add('rec');
        let alts = [];
        try { alts = await listen(ttsLang); } catch { alts = []; }
        el.classList.remove('rec');
        if (alts[0]) send(alts[0]);
      }
    });
  }
}

// ---------- společné volání Claude (rozhovor i překladač) ----------
export async function callClaude(settings, system, messages, onPartial = () => {}) {
  if (!sdk) {
    try { sdk = (await import(SDK_URL)).default; }
    catch { throw new Error('Nepodařilo se načíst knihovnu – zkontroluj připojení k internetu.'); }
  }
  const Anthropic = sdk;
  const client = new Anthropic({ apiKey: settings.apiKey, dangerouslyAllowBrowser: true });
  const model = settings.model || 'claude-opus-5-5';
  const params = { model, max_tokens: 16000, system, output_config: { effort: 'low' }, messages };
  let text = '';
  try {
    // Opus 5.5: při odmítnutí bezpečnostním filtrem automaticky zkusí záložní model
    const stream = model === 'claude-haiku-5-5'
      ? client.messages.stream(params)
      : client.beta.messages.stream({ ...params, betas: ['server-side-fallback-2026-07-01'], fallbacks: 'default' });
    stream.on('text', d => { text += d; onPartial(text); });
    const msg = await stream.finalMessage();
    if (msg.stop_reason === 'refusal') throw new Error('Model tuto zprávu odmítl. Zkus ji napsat jinak.');
    const out = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
    if (!out.trim()) throw new Error('Prázdná odpověď, zkus to znovu.');
    return out;
  } catch (err) {
    if (err instanceof Anthropic.AuthenticationError) throw new Error('Neplatný API klíč – zkontroluj ho v Nastavení.');
    if (err instanceof Anthropic.RateLimitError) throw new Error('Příliš mnoho požadavků, chvíli počkej.');
    if (err instanceof Anthropic.APIConnectionError) throw new Error('Bez spojení se serverem – zkontroluj internet.');
    if (err instanceof Anthropic.APIError) throw new Error('Chyba API: ' + (err.message || err.status));
    throw err;
  }
}

// ---------- překladač vět ----------
export async function translate(settings, lang, text) {
  const ja = lang === 'ja';
  const system = `You are a precise Czech ↔ ${LANG_NAME[lang]} translator for a Czech learner of ${LANG_NAME[lang]}.
The user's text is either Czech or ${LANG_NAME[lang]}${ja ? ' (possibly in romaji)' : ''}. Translate it into the other language.
Use correct, natural, standard ${LANG_NAME[lang]} that a native speaker would really say${ja ? ', polite です/ます style unless the input is clearly casual' : ''}. If the text is ambiguous, translate the most common meaning and mention the alternative in the note.

Answer in exactly this format, each marker at the start of its own line, nothing else:
CIZÍ: <the sentence in ${LANG_NAME[lang]}${ja ? ', in normal Japanese writing (kanji + kana)' : ''}>
${ja ? 'KANA: <the same sentence in hiragana/katakana only, words separated by spaces>\nROMAJI: <Hepburn romaji>\n' : ''}ČESKY: <the sentence in natural Czech>
POZNÁMKA: <one or two short sentences in Czech about grammar, politeness or a common alternative; may be empty>`;
  const out = await callClaude(settings, system, [{ role: 'user', content: text }]);
  const r = { t: '', kana: '', ro: '', cz: '', note: '' };
  for (const line of out.split('\n').map(l => l.trim())) {
    if (/^CIZÍ:/i.test(line)) r.t = line.replace(/^CIZÍ:\s*/i, '');
    else if (/^KANA:/i.test(line)) r.kana = line.replace(/^KANA:\s*/i, '');
    else if (/^ROMAJI:/i.test(line)) r.ro = line.replace(/^ROMAJI:\s*/i, '');
    else if (/^ČESKY:/i.test(line)) r.cz = line.replace(/^ČESKY:\s*/i, '');
    else if (/^POZNÁMKA:/i.test(line)) r.note = line.replace(/^POZNÁMKA:\s*/i, '');
  }
  if (!r.t || !r.cz) throw new Error('Překlad se nepodařilo přečíst, zkus to znovu.');
  return r;
}
