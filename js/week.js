// Týdenní přehled: body po dnech (sloupcový graf), nová slova, lekce, úspěšnost, srovnání s minulým týdnem, slabá místa.
import { store } from './store.js';
import { today } from './srs.js';
import { weakList, weakWords } from './weak.js';
import { TENSES, TENSES_JA } from './tenses.js';

const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const DAY = 864e5, DN = ['Ne', 'Po', 'Út', 'St', 'Čt', 'Pá', 'So'];

function sumDays(lang, from, to) {
  const h = store.get('hist', {}), lessons = store.get('lessonLog', {}), r = { xp: 0, nw: 0, ok: 0, bad: 0, les: 0, days: 0 };
  for (let d = from; d <= to; d += DAY) {
    const x = h[d]?.[lang] || {}, l = lessons[d] || 0;
    r.xp += x.xp || 0; r.nw += x.nw || 0; r.ok += x.ok || 0; r.bad += x.bad || 0; r.les += l;
    if ((x.xp || 0) > 0 || l) r.days++;
  }
  return r;
}
const pct = r => r.ok + r.bad ? Math.round(r.ok / (r.ok + r.bad) * 100) : null;
function delta(now, prev) {
  if (!prev) return now ? '<small class="up">nové</small>' : '';
  const d = Math.round((now - prev) / prev * 100);
  return `<small class="${d >= 0 ? 'up' : 'down'}">${d >= 0 ? '▲' : '▼'} ${Math.abs(d)} %</small>`;
}

export function renderWeek(view, lang, ctx) {
  const t = today(), from = t - 6 * DAY;
  const h = store.get('hist', {});
  const days = Array.from({ length: 7 }, (_, i) => { const d = from + i * DAY; return { d, xp: h[d]?.[lang]?.xp || 0, nw: h[d]?.[lang]?.nw || 0, wd: DN[new Date(d).getDay()] }; });
  const max = Math.max(10, ...days.map(x => x.xp));
  const now = sumDays(lang, from, t), prev = sumDays(lang, from - 7 * DAY, from - DAY);
  const acc = pct(now), accPrev = pct(prev);
  const TN = Object.fromEntries((lang === 'ja' ? TENSES_JA : TENSES).map(x => [x.id, x.name]));
  const weakT = weakList(lang, 'tense').slice(0, 2).map(([k, r]) => `${TN[k] || k} (${Math.round(r * 100)} % chyb)`);
  const nWeakW = weakWords(lang, 99).length;
  const best = days.reduce((a, b) => b.xp > a.xp ? b : a, days[0]);
  const bars = days.map(x => {
    const hgt = x.xp ? Math.max(4, Math.round(x.xp / max * 100)) : 0, isT = x.d === t;
    return `<div class="wk-col ${isT ? 'today' : ''}" title="${x.wd}: ${x.xp} bodů, ${x.nw} nových slov" aria-label="${x.wd}: ${x.xp} bodů">
      <span class="wk-val">${x.xp && (isT || x === best) ? x.xp : ''}</span>
      <span class="wk-bar" style="height:${hgt}%"></span><span class="wk-day">${isT ? 'Dnes' : x.wd}</span></div>`;
  }).join('');
  view.innerHTML = `<section class="page week">
    <p class="eyebrow">Přehled</p><h1>Můj týden</h1>
    <p class="muted">Posledních 7 dní${lang === 'ja' ? ' v japonštině' : ' v angličtině'} – srovnání s týdnem předtím.</p>
    <div class="card wk-chart-card">
      <h3>Body za den</h3>
      <div class="wk-chart" role="img" aria-label="Body za posledních 7 dní">${bars}</div>
      <table class="sr-only"><tr><th>Den</th><th>Body</th><th>Nová slova</th></tr>${days.map(x => `<tr><td>${x.wd}</td><td>${x.xp}</td><td>${x.nw}</td></tr>`).join('')}</table>
    </div>
    <div class="wk-tiles">
      <div class="wk-tile"><b>${now.xp}</b><span>bodů</span>${delta(now.xp, prev.xp)}</div>
      <div class="wk-tile"><b>${now.nw}</b><span>nových slov</span>${delta(now.nw, prev.nw)}</div>
      <div class="wk-tile"><b>${now.les}</b><span>lekcí</span>${delta(now.les, prev.les)}</div>
      <div class="wk-tile"><b>${acc === null ? '–' : acc + ' %'}</b><span>správných odpovědí</span>${acc !== null && accPrev !== null ? `<small class="${acc >= accPrev ? 'up' : 'down'}">${acc >= accPrev ? '▲' : '▼'} ${Math.abs(acc - accPrev)} b.</small>` : ''}</div>
    </div>
    <div class="card">
      <h3>Shrnutí</h3>
      <p>${now.days ? `Učil/a ses <b>${now.days}</b> ${now.days === 1 ? 'den' : now.days < 5 ? 'dny' : 'dní'} ze 7.` : 'Tento týden zatím nic – stačí pár minut denně.'}
      ${best.xp ? ` Nejlepší den: <b>${best.d === t ? 'dnes' : best.wd}</b> (${best.xp} bodů).` : ''}</p>
      ${nWeakW || weakT.length ? `<p>Na co se zaměřit: ${nWeakW ? `<b>${nWeakW}</b> ${nWeakW === 1 ? 'slovo' : nWeakW < 5 ? 'slova' : 'slov'} v sešitu chyb` : ''}${nWeakW && weakT.length ? ' a ' : ''}${weakT.length ? esc(weakT.join(', ')) : ''}.</p>
        <button class="btn soft wide" data-a="weakgo">🎯 Otevřít slabá místa</button>` : '<p class="muted">Žádná výrazná slabá místa – jen tak dál.</p>'}
    </div>
    <p class="muted small">Body a nová slova se počítají od verze 47 – starší dny zůstanou prázdné.</p>
  </section>`;
}
