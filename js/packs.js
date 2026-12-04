// Lekce ze skutečného života: napíšeš, co tě čeká, a AI složí balíček slov, vět a hraný rozhovor přesně na to.
// Balíčky se ukládají v telefonu (packs.<lang>), procvičují se vlastní lekcí a rozhovor běží v Konverzaci.
import { store } from './store.js';
import { callClaude } from './chat.js';
import { prog } from './program.js';

const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const NAME = { en: 'English', ja: 'Japanese' };
const P = { busy: false, err: '', text: '' };

export const packs = lang => store.get('packs.' + lang, []);
export const findPack = (lang, id) => packs(lang).find(p => p.id === id);
// role-play pro Konverzaci (id „pack:…“)
export function packRole(id) {
  if (!String(id).startsWith('pack:')) return null;
  for (const l of ['en', 'ja']) { const p = findPack(l, id.slice(5)); if (p?.rp) return { id, icon: p.icon, name: p.title, role: p.rp.role, task: p.rp.task }; }
  return null;
}

async function generate(lang, settings, situation) {
  const ja = lang === 'ja', lvl = prog(lang).level || 'A1';
  const system = `You create a focused ${NAME[lang]} lesson pack for a Czech learner at level ${lvl}, for a real situation they describe in Czech.
Return ONLY valid JSON (no code fences, no comments) with this exact shape:
{"title": "<short Czech title, max 4 words>", "icon": "<one emoji>",
 "words": [ {"cz": "<Czech meaning>", "t": "<${ja ? 'word in normal Japanese writing (kanji+kana)' : 'English word or short phrase'}>"${ja ? ', "kana": "<reading in hiragana/katakana>", "ro": "<Hepburn romaji>"' : ''}, "pic": "<one fitting emoji or empty string>", "note": "<very short Czech tip, may be empty>"} ],
 "sents": [ {"cz": "<natural Czech sentence>", "t": "<${ja ? 'the sentence in hiragana/katakana only, words and particles separated by single spaces, no final 。' : 'natural English sentence a native speaker would say, words separated by single spaces'}>"${ja ? ', "ro": "<Hepburn romaji>"' : ''}} ],
 "rp": {"role": "<who the AI partner plays, in English, e.g. a hotel receptionist in London>", "task": "<the learner's task in Czech, 1 sentence, concrete and doable>"} }
Rules: exactly 12 words and 8 sentences, all directly useful for this situation, ordered from most essential. Match level ${lvl}: ${lvl === 'A1' || lvl === 'A2' ? 'short, simple sentences (max ~8 words), present/past tense, polite forms' : 'natural everyday sentences, varied tenses, useful phrases'}. Sentences should mostly use the pack's words. ${ja ? 'Use polite です/ます style.' : 'Use British spelling.'}`;
  const out = await callClaude(settings, system, [{ role: 'user', content: situation }]);
  const json = JSON.parse(out.replace(/^[^{]*/, '').replace(/[^}]*$/, ''));
  const words = (json.words || []).filter(w => w && w.cz && w.t).slice(0, 15);
  const sents = (json.sents || []).filter(s => s && s.cz && s.t).slice(0, 10);
  if (words.length < 5 || sents.length < 3) throw new Error('Balíček se nepovedl, zkus to prosím znovu.');
  const id = Date.now().toString(36);
  return {
    id, situation, title: String(json.title || situation).slice(0, 40), icon: json.icon || '🎒', created: Date.now(),
    words: words.map((w, i) => ({ id: `pk:${id}:${i}`, cz: w.cz, t: w.t, kana: ja ? (w.kana || w.t) : undefined, ro: ja ? (w.ro || '') : undefined, pic: w.pic || '', note: w.note || '', cat: 'Moje situace' })),
    sents: sents.map(s => { const t = String(s.t).replace(/[。]$/, '').replace(/\s+/g, ' ').trim(); return { cz: s.cz, t, ro: s.ro || '', tokens: t.split(' '), unit: 'Moje situace' }; }),
    rp: json.rp?.role && json.rp?.task ? { role: json.rp.role, task: json.rp.task } : null,
  };
}

export function renderPacks(view, lang, ctx) {
  const list = packs(lang), key = !!ctx.settings.apiKey;
  view.innerHTML = `<section class="page packs">
    <p class="eyebrow">Učivo</p><h1>Moje situace</h1>${ctx.subSeg()}
    <p class="muted">Napiš, co tě čeká – složím ti slovíčka, věty a hraný rozhovor přesně na to.</p>
    ${key ? `<div class="card">
      <textarea id="pkIn" class="pk-in" rows="3" placeholder="Např.: Příští týden letím do Londýna na konferenci, budu v hotelu a potřebuju se domluvit na registraci a u večeře.">${esc(P.text)}</textarea>
      <button class="btn primary wide" data-pk="gen" ${P.busy ? 'disabled' : ''}>${P.busy ? '⏳ Skládám balíček…' : '✨ Vytvořit balíček'}</button>
      ${P.err ? `<p class="fb bad">${esc(P.err)}</p>` : ''}
    </div>` : `<div class="card"><p>Na vytvoření balíčku potřebuju API klíč od Anthropic (stejný jako pro Konverzaci).</p><button class="btn soft wide" data-a="go" data-t="settings">Zadat klíč v Nastavení</button></div>`}
    ${list.length ? `<h3 class="section">Moje balíčky</h3>
    <div class="pk-list">${list.map(p => {
      const ps = store.get('packSrs.' + lang, {}), learnt = p.words.filter(w => ps[w.id]).length;
      return `<div class="card pk"><div class="pk-h"><span class="dpic">${esc(p.icon)}</span><span class="dmain"><b>${esc(p.title)}</b><small>${p.words.length} slov · ${p.sents.length} ${p.sents.length < 5 ? 'věty' : 'vět'} · naučeno ${learnt}/${p.words.length}</small></span></div>
        <details><summary>Co v balíčku je</summary><div class="pk-words">${p.words.map(w => `<button class="chip" data-pk="say" data-id="${p.id}" data-w="${esc(w.id)}">${w.pic ? esc(w.pic) + ' ' : ''}${esc(w.t)} – ${esc(w.cz)}</button>`).join('')}</div>
          <ul class="pk-sents">${p.sents.map(s => `<li><b class="${lang === 'ja' ? 'jp' : ''}">${esc(s.t)}</b><small>${esc(s.cz)}</small></li>`).join('')}</ul></details>
        <div class="two"><button class="btn primary" data-pk="learn" data-id="${p.id}">📘 Procvičit</button>${p.rp ? `<button class="btn soft" data-pk="rp" data-id="${p.id}">💬 Zahrát rozhovor</button>` : ''}</div>
        <button class="btn ghost small" data-pk="del" data-id="${p.id}">Smazat balíček</button></div>`; }).join('')}</div>` : ''}
  </section>`;
  const inp = view.querySelector('#pkIn'); if (inp) inp.oninput = () => { P.text = inp.value; };
  view.querySelectorAll('[data-pk]').forEach(el => el.onclick = async () => {
    const a = el.dataset.pk, p = el.dataset.id && findPack(lang, el.dataset.id);
    if (a === 'gen') {
      const txt = (view.querySelector('#pkIn')?.value || '').trim();
      if (txt.length < 8) { P.err = 'Napiš o situaci aspoň jednu větu.'; return renderPacks(view, lang, ctx); }
      P.busy = true; P.err = ''; P.text = txt; renderPacks(view, lang, ctx);
      try { const pk = await generate(lang, ctx.settings, txt); store.set('packs.' + lang, [pk, ...packs(lang)].slice(0, 30)); P.text = ''; ctx.toast('Balíček „' + pk.title + '“ je připravený'); }
      catch (e) { P.err = e instanceof SyntaxError ? 'Odpověď se nepodařilo přečíst – zkus to znovu.' : e.message; }
      P.busy = false; return ctx.isHere() && renderPacks(view, lang, ctx);
    }
    if (a === 'say') { const w = p.words.find(x => x.id === el.dataset.w); return ctx.say(lang === 'ja' ? w.kana : w.t); }
    if (a === 'learn') return ctx.startPack(p);
    if (a === 'rp') { store.set('chat.' + lang, { scenario: 'pack:' + p.id, msgs: [] }); return ctx.go('chat'); }
    if (a === 'del') { if (!confirm(`Smazat balíček „${p.title}“? Nejde to vrátit.`)) return; store.set('packs.' + lang, packs(lang).filter(x => x.id !== p.id)); return renderPacks(view, lang, ctx); }
  });
}
