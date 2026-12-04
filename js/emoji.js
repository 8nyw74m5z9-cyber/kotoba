// Hezčí obrázky: emoji se nahradí 3D obrázky Microsoft Fluent Emoji (licence MIT,
// balíček @lobehub/fluent-emoji-3d přes CDN jsDelivr). Bez internetu zůstane obyčejné emoji.
const CDN = 'https://cdn.jsdelivr.net/npm/@lobehub/fluent-emoji-3d@1.1.0/assets/';
const SEL = '.pic, .bigpic, .mpic, .dpic, .ni, .wod-pic:not(.letter), .av, .hero-av, .asst-av, .avatars button, .big-emoji, .me, .bi, .deco, .si, .gift-dot';
const ONLY_EMOJI = /^(?:\p{Extended_Pictographic}|\p{Regional_Indicator}|[‍️⃣#*0-9]|\p{Emoji_Modifier})+$/u;
const code = s => [...s].map(c => c.codePointAt(0).toString(16)).join('-');

function swap(el) {
  if (el.dataset.fe || el.querySelector('img')) return;
  const t = el.textContent.trim();
  if (!t || !ONLY_EMOJI.test(t)) return;
  el.dataset.fe = '1';
  const c = code(t);
  const alts = [c, c.replace(/-fe0f/g, ''), c.includes('fe0f') ? null : c + '-fe0f'].filter((x, i, a) => x && a.indexOf(x) === i);
  const img = new Image();
  img.className = 'fe'; img.alt = t; img.decoding = 'async'; img.draggable = false;
  let i = 0;
  img.onerror = () => { if (++i < alts.length) img.src = CDN + alts[i] + '.webp'; else img.replaceWith(document.createTextNode(t)); };
  img.src = CDN + alts[0] + '.webp';
  el.textContent = '';
  el.appendChild(img);
}

function scan(root) {
  if (root.nodeType !== 1) return;
  if (root.matches?.(SEL)) swap(root);
  root.querySelectorAll?.(SEL).forEach(swap);
}

new MutationObserver(list => {
  for (const m of list) {
    if (m.type === 'characterData') { const el = m.target.parentElement?.closest(SEL); if (el) { delete el.dataset.fe; swap(el); } continue; }
    m.addedNodes.forEach(scan);
    if (m.target.nodeType === 1 && m.target.matches(SEL)) { delete m.target.dataset.fe; swap(m.target); }
  }
}).observe(document.body, { childList: true, subtree: true, characterData: true });
scan(document.body);
