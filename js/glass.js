// Liquid Glass: odlesk sleduje prst, ťuknutí udělá na skle vlnku jako na vodě.
const SEL = '.card, .list, .form, .lv, .stat, .wod, .person, .flash, .quiz-card, .btn.soft, .opt, .g, .node .ni, .tabs button, .hero';

// Lom přes SVG filtr umí jen Chrome/Edge; Safari na iPhonu dostane čisté sklo s hranou.
const ua = navigator.userAgent;
if (/Chrome|Edg\//.test(ua) && !/iPhone|iPad|CriOS/.test(ua)) document.body.classList.add('refract');

function spot(el, x, y) {
  const r = el.getBoundingClientRect();
  el.style.setProperty('--mx', ((x - r.left) / r.width * 100).toFixed(1) + '%');
  el.style.setProperty('--my', ((y - r.top) / r.height * 100).toFixed(1) + '%');
  return r;
}

document.addEventListener('pointermove', e => {
  const el = e.target.closest?.(SEL);
  if (el) spot(el, e.clientX, e.clientY);
}, { passive: true });

document.addEventListener('pointerdown', e => {
  const el = e.target.closest?.(SEL);
  if (!el || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const r = spot(el, e.clientX, e.clientY);
  const w = document.createElement('i');
  w.className = 'ripple';
  const size = Math.max(r.width, r.height) * 1.6;
  w.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - r.left - size / 2}px;top:${e.clientY - r.top - size / 2}px`;
  el.appendChild(w);
  setTimeout(() => w.remove(), 900);
}, { passive: true });

// Při posunu stránky se lesk na skle pomalu přelévá
let raf = 0;
addEventListener('scroll', () => {
  if (raf) return;
  raf = requestAnimationFrame(() => { raf = 0; document.body.style.setProperty('--sy', (scrollY % 1200 / 12).toFixed(1)); });
}, { passive: true });
