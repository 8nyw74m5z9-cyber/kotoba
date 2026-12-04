// Časování sloves u slovíček: tabulka tvarů + proč se to tak tvoří (angličtina i japonština).
// Japonské určení skupiny a tvary používá i trenažér gramatiky (practice.js).

export const U_I = { う: 'い', く: 'き', ぐ: 'ぎ', す: 'し', つ: 'ち', ぬ: 'に', ぶ: 'び', む: 'み', る: 'り' };
export const U_A = { う: 'わ', く: 'か', ぐ: 'が', す: 'さ', つ: 'た', ぬ: 'な', ぶ: 'ば', む: 'ま', る: 'ら' };
export const U_TE = { う: 'って', つ: 'って', る: 'って', む: 'んで', ぶ: 'んで', ぬ: 'んで', く: 'いて', ぐ: 'いで', す: 'して' };
export const EI = new Set('えけげせぜてでねへべぺめれいきぎしじちぢにひびぴみり');
// slovesa na -iru/-eru, která se přesto časují jako „u-slovesa“
export const GODAN_RU = /^(帰る|入る|知る|切る|走る|要る|喋る|減る|蹴る|滑る|参る|限る|散る|握る|焦る|茂る|湿る|混じる|交じる|かえる|はいる|しる|はしる)$/;

export function verbInfo(w) {
  const kana = (w.kana || '').replace(/ /g, ''), cz = w.cz.split(/[,(;]/)[0].trim().replace(/ s[ei]$/, '');
  // české infinitivy končí na -t (dělat, jít); vyřadit čísla a podstatná jména na -ost
  if (!/[うくぐすつぬぶむる]$/.test(kana) || /(です|ます|ょう|ゅう|ゃう)$/.test(kana) || kana.length < 2) return null;
  if (!/t$/.test(cz) || /ost$/.test(cz) || /^(pět|šest|devět|deset|dvacet|třicet|čtyřicet|padesát|šedesát|sedmdesát|osmdesát|devadesát)/.test(cz)) return null;
  if (/[^aeiouyáéíóúůýě]st$/.test(cz) === false && /st$/.test(cz) && !/(jíst|číst|růst|krást|vést|plést|kvést|příst|sníst|přečíst|vyrůst)$/.test(cz)) return null;
  if (/する$/.test(kana)) return { w, kana, type: 'suru', stem: kana.slice(0, -2) };
  if (/(^|[^ら])くる$/.test(kana) && /来る$/.test(w.t)) return { w, kana, type: 'kuru', stem: kana.slice(0, -2) };
  const last = kana.slice(-1);
  if (last === 'る' && EI.has(kana.slice(-2, -1)) && !GODAN_RU.test(w.t) && !GODAN_RU.test(kana)) return { w, kana, type: 'ichidan', stem: kana.slice(0, -1) };
  return { w, kana, type: 'godan', stem: kana.slice(0, -1), last };
}
export function conjugate(v, f, as = v.type) {
  const s = v.stem;
  if (as === 'suru') return s + { ます: 'します', ません: 'しません', ました: 'しました', て: 'して', たい: 'したい', ない: 'しない' }[f];
  if (as === 'kuru') return s + { ます: 'きます', ません: 'きません', ました: 'きました', て: 'きて', たい: 'きたい', ない: 'こない' }[f];
  if (as === 'ichidan') return s + { ます: 'ます', ません: 'ません', ました: 'ました', て: 'て', たい: 'たい', ない: 'ない' }[f];
  const last = v.last || v.kana.slice(-1);
  if (f === 'て') return /いく$/.test(v.kana) ? s.slice(0, -1) + 'いって' : s + U_TE[last];
  if (f === 'ない') return /^ある$/.test(v.kana) ? 'ない' : s + U_A[last] + 'ない';
  return s + U_I[last] + f;
}
// ---------------------------------------------------------------------
// ANGLIČTINA
// ---------------------------------------------------------------------
// nepravidelná slovesa: základ → [minulý čas, 3. tvar]
const IRR_EN = Object.fromEntries(('be:was/were:been go:went:gone have:had:had do:did:done make:made:made eat:ate:eaten drink:drank:drunk see:saw:seen come:came:come ' +
  'take:took:taken give:gave:given get:got:got buy:bought:bought bring:brought:brought think:thought:thought say:said:said tell:told:told know:knew:known ' +
  'find:found:found write:wrote:written read:read:read speak:spoke:spoken sleep:slept:slept meet:met:met leave:left:left pay:paid:paid send:sent:sent ' +
  'forget:forgot:forgotten lose:lost:lost win:won:won swim:swam:swum sing:sang:sung run:ran:run begin:began:begun break:broke:broken choose:chose:chosen ' +
  'fall:fell:fallen feel:felt:felt fly:flew:flown understand:understood:understood teach:taught:taught catch:caught:caught sit:sat:sat stand:stood:stood ' +
  'wear:wore:worn drive:drove:driven ride:rode:ridden hide:hid:hidden shoot:shot:shot spend:spent:spent build:built:built hold:held:held keep:kept:kept ' +
  'lend:lent:lent light:lit:lit sell:sold:sold shut:shut:shut steal:stole:stolen throw:threw:thrown grow:grew:grown draw:drew:drawn hang:hung:hung ' +
  'hit:hit:hit hurt:hurt:hurt cut:cut:cut put:put:put set:set:set let:let:let lie:lay:lain rise:rose:risen shake:shook:shaken sink:sank:sunk ' +
  'spread:spread:spread stick:stuck:stuck strike:struck:struck swing:swung:swung tear:tore:torn wake:woke:woken bend:bent:bent bet:bet:bet ' +
  'bleed:bled:bled blow:blew:blown burn:burnt:burnt bite:bit:bitten cost:cost:cost dig:dug:dug dream:dreamt:dreamt feed:fed:fed fight:fought:fought ' +
  'forgive:forgave:forgiven freeze:froze:frozen hear:heard:heard lead:led:led learn:learnt:learnt mean:meant:meant ring:rang:rung seek:sought:sought ' +
  'shine:shone:shone show:showed:shown smell:smelt:smelt spell:spelt:spelt spill:spilt:spilt split:split:split quit:quit:quit sweep:swept:swept ' +
  'become:became:become undo:undid:undone overtake:overtook:overtaken understand:understood:understood withdraw:withdrew:withdrawn upset:upset:upset ' +
  'wind:wound:wound weep:wept:wept slide:slid:slid sew:sewed:sewn beat:beat:beaten bear:bore:born arise:arose:arisen deal:dealt:dealt kneel:knelt:knelt ' +
  'tread:trod:trodden mistake:mistook:mistaken oversleep:overslept:overslept broadcast:broadcast:broadcast forbid:forbade:forbidden lay:laid:laid').split(' ').map(x => { const [b, p, pp] = x.split(':'); return [b, [p, pp]]; }));

const VOW = /[aeiou]/;
function enS(b) { if (b === 'have') return 'has'; if (b === 'be') return 'is'; if (b === 'do' || b === 'go') return b + 'es'; if (/(s|sh|ch|x|z|o)$/.test(b)) return b + 'es'; if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ies'; return b + 's'; }
const DOUBLE = new Set('forget prefer begin admit permit occur refer regret upset quit commit control travel cancel label model level equal'.split(' '));
const cvc = b => DOUBLE.has(b) || /^[^aeiou]*[aeiou][^aeiouwxy]$/.test(b); // krátké slovo souhláska-samohláska-souhláska (stop, run)
function enIng(b) { if (b === 'be') return 'being'; if (b === 'dye') return 'dyeing'; if (/ie$/.test(b)) return b.slice(0, -2) + 'ying'; if (/[^e]e$/.test(b) && b !== 'see') return b.slice(0, -1) + 'ing'; if (cvc(b)) return b + b.slice(-1) + 'ing'; return b + 'ing'; }
function enEd(b) { if (/e$/.test(b)) return b + 'd'; if (/[^aeiou]y$/.test(b)) return b.slice(0, -1) + 'ied'; if (cvc(b)) return b + b.slice(-1) + 'ed'; return b + 'ed'; }

// je to sloveso? české heslo musí být infinitiv (dělat, jít, péct), anglické nesmí začínat členem
const NOT_VERB = /^(salát|kabát|byt|svět|plat|sport|koncert|pas|let|bit|kopat|zámek|start|automat|šampon|výlet|parapet|kufr|test|rozpočet|účet|počet|pohled|obrat|kilt|chat|cent|internet|výpočet|vjezd|bod|supermarket|sešit|bankomat|dvakrát|fotoaparát|loket|nehet|krát|tucet|předmět|plakát|astronaut|exponát|kosmonaut|dokument|rajčat|kuřat|deset|prezident|student|pacient|klient|talent)$/;
export function czVerb(cz) {
  const c = cz.split(/[,(;/]/)[0].trim().replace(/ (se|si)( .*)?$/, '').replace(/^(se|si) /, '');
  const first = c.split(' ')[0];
  if (!/t$/.test(first) || /(ost|náct|cet)$/.test(first) || NOT_VERB.test(first)) return false;
  if (/^(pět|šest|devět|deset|dvacet|třicet|čtyřicet|padesát|šedesát|sedmdesát|osmdesát|devadesát)/.test(first)) return false;
  if (/st$/.test(first) && !/(jíst|číst|růst|krást|vést|plést|kvést|příst|sníst|přečíst|vyrůst|ukrást|odvést|přivést|nést|přinést|odnést|vynést|klást|vložit)$/.test(first)) return false;
  return /(at|át|it|ít|et|ět|ét|ut|out|ovat|nout|ýt|yt|ct|ít|zt|st)$/.test(first);
}
export function enVerbInfo(w) {
  const t = w.t.trim().toLowerCase().replace(/^to /, '');
  if (!czVerb(w.cz) || /^(a|an|the|worth)\b/.test(t) || /^(can|must|could|should|may|might)$/.test(t) || /[0-9!?.]/.test(t) || t.split(' ').length > 3) return null;
  const [b, ...rest] = t.split(' '), tail = rest.length ? ' ' + rest.join(' ') : '';
  if (!/^[a-z]+$/.test(b)) return null;
  // nepravidelné z poznámky („steal – stole – stolen“) nebo ze seznamu
  const m = (w.note || '').match(/([a-z]+)\s*[–-]\s*([a-z/]+)\s*[–-]\s*([a-z]+)/i);
  const irr = m && m[1].toLowerCase() === b ? [m[2], m[3]] : IRR_EN[b];
  return { b, tail, irr: !!irr, s: enS(b) + tail, ing: enIng(b) + tail, past: (irr ? irr[0] : enEd(b)) + tail, pp: (irr ? irr[1] : enEd(b)) + tail, base: b + tail };
}

// ---------------------------------------------------------------------
// tabulka do kartičky / lekce
// ---------------------------------------------------------------------
const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const row = (k, v, ex) => `<tr><th>${e(k)}</th><td><b>${e(v)}</b>${ex ? `<small>${e(ex)}</small>` : ''}</td></tr>`;

function enBox(v) {
  const sRule = v.b === 'have' ? 'have → has je nepravidelné.' : /es$/.test(enS(v.b)) && !/ies$/.test(enS(v.b)) ? 'Končí na -s, -sh, -ch, -x nebo -o, proto -es (jinak by se to nedalo vyslovit).' : /ies$/.test(enS(v.b)) ? 'Souhláska + y → -ies.' : 'Jen přidáš -s.';
  const ingRule = /ying$/.test(enIng(v.b)) && /ie$/.test(v.b) ? '-ie se mění na -y (lie → lying).' : enIng(v.b) !== v.b + 'ing' && /[^e]e$/.test(v.b) ? 'Němé -e na konci odpadá (make → making).' : cvc(v.b) && v.b !== 'be' ? 'Krátké slovo souhláska–samohláska–souhláska: poslední písmeno se zdvojí, aby samohláska zůstala krátká (run → running).' : 'Jen přidáš -ing.';
  const why = v.irr
    ? 'Je to <b>nepravidelné sloveso</b> – minulý čas a 3. tvar se musí naučit nazpaměť. Nepravidelná jsou hlavně nejstarší a nejčastější slovesa: používají se tak často, že si zachovala staré tvary (jako české jsem – byl).'
    : `Je to <b>pravidelné sloveso</b> – minulý čas i 3. tvar jsou stejné: přidáš -ed${/e$/.test(v.b) ? ' (končí na -e, takže stačí -d)' : /[^aeiou]y$/.test(v.b) ? ' (souhláska + y → -ied)' : cvc(v.b) ? ' (krátké slovo – poslední písmeno se zdvojí)' : ''}.`;
  return `<table class="vt">${row('základ', v.base, `I ${v.base}`)}${row('on / ona', v.s, `she ${v.s} – ${sRule}`)}${row('-ing', v.ing, `I am ${v.ing} – ${ingRule}`)}${row('minulý čas', v.past, `yesterday I ${v.past}`)}${row('3. tvar', v.pp, `I have ${v.pp}`)}</table>
    <p class="small">${why}</p>
    <p class="small muted">K čemu které: základ – přítomný čas a po will/can · -s – he/she/it v přítomném čase · -ing – průběhové časy (právě teď) · minulý – minulý čas · 3. tvar – have/had + 3. tvar (předpřítomný, trpný rod).</p>`;
}

const TYPE_CZ = { godan: 'Skupina 1 – u-sloveso', ichidan: 'Skupina 2 – ru-sloveso', suru: 'Nepravidelné – する', kuru: 'Nepravidelné – くる' };
function jaBox(v) {
  const f = x => conjugate(v, x), te = f('て'), ta = te.replace(/て$/, 'た').replace(/で$/, 'だ');
  const why = {
    godan: `${v.last === 'る' && EI.has(v.kana.slice(-2, -1)) ? 'Končí sice na -iru/-eru, ale patří k výjimkám – časuje se jako skupina 1. Proto' : `Končí na -${lastRo(v.last)}, proto`} se mění poslední slabika podle řady: -u → -i (+ます), -u → -a (+ない). Tvar -te se mění podle koncovky: う/つ/る → って, む/ぶ/ぬ → んで, く → いて, ぐ → いで, す → して${/いく$/.test(v.kana) ? '; いく je výjimka – いって' : ''}.`,
    ichidan: 'Končí na -iru nebo -eru, proto stačí odtrhnout る a přidat koncovku – kmen se nemění. Nejjednodušší skupina.',
    suru: 'する („dělat“) je nepravidelné, ale pravidelně nepravidelné: z podstatného jména udělá sloveso (べんきょう = studium → べんきょう する = studovat). Časuje se jen する: します, しない, して.',
    kuru: 'くる („přijít“) je nepravidelné – mění se i první slabika: きます, こない, きて. Musí se naučit nazpaměť.',
  }[v.type];
  return `<p class="vt-type">${TYPE_CZ[v.type]}</p><table class="vt">${row('slovníkový', v.kana, 'hovorově, ve slovníku')}${row('〜ます', f('ます'), 'zdvořile: dělám / udělám')}${row('〜ません', f('ません'), 'zdvořile: nedělám')}${row('〜ました', f('ました'), 'zdvořile: dělal jsem')}${row('〜て', te, 'a… / prosím: 〜て ください')}${row('〜た', ta, 'hovorově: dělal jsem')}${row('〜ない', f('ない'), 'hovorově: nedělám')}${row('〜たい', f('たい') + ' です', 'chci (dělat)')}</table>
    <p class="small">${why}</p>`;
}
// skupina 1 – oprava vysvětlení s koncovkou
function lastRo(k) { return { う: 'u', く: 'ku', ぐ: 'gu', す: 'su', つ: 'tsu', ぬ: 'nu', ぶ: 'bu', む: 'mu', る: 'ru' }[k] || 'u'; }

// HTML s časováním, nebo '' když slovo není sloveso
export function verbBox(w, lang, open = false) {
  let inner = '';
  if (lang === 'en') { const v = enVerbInfo(w); if (v) inner = enBox(v); }
  else { const v = verbInfo(w); if (v) inner = jaBox(v); }
  return inner ? `<details class="verb-d" ${open ? 'open' : ''}><summary>🔤 Časování a proč</summary>${inner}</details>` : '';
}
