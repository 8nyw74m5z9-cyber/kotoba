// Kandži z kousků: z kterých částí (radikálů) se znak skládá a co znamenají – plus pomůcka na zapamatování.
// Rozklad bere z KanjiVG (stejný zdroj jako pořadí tahů), významy částí jsou tady.
export const KVG = 'https://raw.githubusercontent.com/KanjiVG/kanjivg/r20260714/kanji/';
const KJ = /[\u4e00-\u9faf]/;
const esc = s => String(s ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

const RAD = Object.fromEntries(`亻,人:člověk 口:ústa 木:strom 日:slunce, den 月:měsíc (vlevo i tělo) 氵,水:voda 火,灬:oheň 土:země 金,釒:kov, zlato
女:žena 子:dítě 心,忄:srdce 手,扌:ruka 言,訁:slova, řeč 糸:nit 門:brána 艹:tráva 竹,⺮:bambus 雨:déšť 山:hora 田:pole 力:síla
目:oko 耳:ucho 足:noha 車:vůz 食,飠:jídlo 貝:mušle, peníze 刀,刂:nůž 宀:střecha 广:přístřešek 厂:útes 尸:tělo 辶:cesta, chůze
彳:krok 走:běžet 馬:kůň 魚:ryba 鳥:pták 犬,犭:pes, zvíře 牛:kráva 羊:ovce 米:rýže 禾:obilí 石:kámen 王:král 玉:drahokam 衣,衤:oděv
示,礻:bůh, oltář 大:velký 小:malý 中:střed 上:nahoře 下:dole 一:jedna 二:dvě 三:tři 十:deset 八:osm 入:vstoupit 儿:nohy
冖:přikrývka 夂:pomalá chůze 夕:večer 寸:palec 工:práce 己:sám sebe 巾:látka 弓:luk 戈:kopí 斤:sekera 方:směr 止:zastavit
歹:smrt 殳:zbraň 毛:srst 气:pára 父:otec 片:plátek 立:stát 白:bílý 皿:miska 矢:šíp 穴:díra 罒,网:síť 老,耂:starý 肉:maso
自:sám 舌:jazyk 舟:loď 色:barva 虫:hmyz 血:krev 行:jít 見:vidět 角:roh 豆:fazole 豕:prase 赤:červený 身:tělo 里:vesnice
長:dlouhý 阝,⻖,⻏:kopec / město 丙:třetí 𠂇,ナ:ruka 完:hotový 申:říct 免:prominout 冂:ohrada 匚:krabice 丷:rozdělit 廾:dvě ruce 乂:křížek 隹:ptáček 青:modrý 非:ne- 面:tvář 音:zvuk 頁:hlava 風:vítr 首:krk 香:vůně 高:vysoký 黒:černý
欠:zívat, chybět 又:ruka, znovu 厶:soukromé 匕:lžíce 卜:věštba 囗:ohrada 士:samuraj 攵:jednat, bít 文:písmo 生:život 用:použít
疒:nemoc 癶:kroky 皮:kůže 至:dorazit 西:západ 谷:údolí 辛:hořký 酉:džbán saké 革:kůže 骨:kost 鬼:duch 麦:obilí 黄:žlutý
亠:poklička 几:stolek 凵:nádoba 勹:obal 卩:pečeť 彡:ozdoba, vlasy 爫:dráp 夫:muž 天:nebe 元:původ 先:předem 今:teď 分:dělit
古:starý 正:správný 東:východ 本:kniha, kořen 半:půl 少:málo 化:změna 寺:chrám 者:člověk 可:možné 各:každý 主:pán 反:proti
付:přidat 去:odejít 由:důvod 早:brzy 共:spolu 同:stejný 交:křížit 亡:zaniknout 包:zabalit 果:ovoce 京:hlavní město 冬:zima
北:sever 南:jih 外:venku 内:uvnitř 出:vyjít 名:jméno 何:co 休:odpočinek 体:tělo 作:dělat 住:bydlet 使:použít 売:prodat 買:koupit
読:číst 話:mluvit 語:jazyk 電:elektřina 気:duch, nálada 来:přijít 時:čas 間:mezi 聞:slyšet 開:otevřít 思:myslet 安:levný, klid
女:žena 好:mít rád 男:muž 町:město 校:škola 林:háj 森:les 明:jasný 草:tráva 花:květ 茶:čaj 雪:sníh 電:elektřina 道:cesta
週:týden 近:blízko 遠:daleko 達:přítel 病:nemoc 院:instituce 店:obchod 度:stupeň 屋:dům, krámek 室:místnost 家:dům, rodina
字:znak 守:chránit 客:host 宿:nocleh 写:kopírovat 物:věc 特:zvláštní 持:držet 待:čekat 後:po, za 銀:stříbro 鉄:železo
計:měřit 試:zkoušet 験:zkouška 駅:nádraží 飲:pít 館:budova 飯:rýže, jídlo 頭:hlava 顔:obličej 題:téma 新:nový 料:poplatek
親:rodič 切:řezat 初:poprvé 利:užitek 別:oddělit 動:hýbat 働:pracovat 勉:snažit se 強:silný 弱:slabý 帰:vrátit se 歩:chodit`
  .split(/\s+(?=[^\s:]+:)/).map(x => x.trim()).filter(Boolean).flatMap(x => { const [k, v] = x.split(':'); return k.split(',').map(c => [c, v]); }));

const CACHE = new Map();
async function parts(ch) {
  if (CACHE.has(ch)) return CACHE.get(ch);
  const p = (async () => {
    const code = ch.codePointAt(0).toString(16).padStart(5, '0');
    const txt = await (await fetch(KVG + code + '.svg')).text();
    const doc = new DOMParser().parseFromString(txt, 'image/svg+xml');
    const el = g => g.getAttribute('kvg:element'), orig = g => g.getAttribute('kvg:original');
    const root = [...doc.getElementsByTagName('g')].find(g => el(g) === ch);
    if (!root) return [];
    const out = [];
    const walk = node => { for (const g of node.children) { if (g.tagName !== 'g') continue; if (el(g)) { if (!out.some(o => o.c === el(g))) out.push({ c: el(g), o: orig(g) }); } else walk(g); } };
    walk(root);
    return out.map(o => ({ c: o.c, cz: RAD[o.c] || RAD[o.o] || '' }));
  })().catch(() => null);
  CACHE.set(ch, p);
  return p;
}

// HTML s rozkladem všech kandži ve slově; w = slovíčko {t, cz}
export async function partsHtml(w) {
  const chars = [...new Set([...w.t].filter(c => KJ.test(c)))];
  if (!chars.length) return '';
  const rows = [];
  for (const ch of chars) {
    const ps = await parts(ch);
    if (ps === null) return '<p class="muted small">Rozklad znaku se teď nepodařilo načíst (chce to internet).</p>';
    const known = ps.filter(p => p.cz);
    if (!ps.length || (ps.length === 1 && ps[0].c === ch)) rows.push(`<div class="kp-row"><span class="kp-big">${esc(ch)}</span><span>${RAD[ch] ? `základní znak – <b>${esc(RAD[ch])}</b>. Je to obrázek, zkus v něm vidět ${esc(RAD[ch].split(',')[0])}.` : 'základní znak, dál se nedělí.'}</span></div>`);
    else rows.push(`<div class="kp-row"><span class="kp-big">${esc(ch)}</span><span>= ${ps.map(p => `<b class="kp-c">${esc(p.c)}</b>${p.cz ? ` <small>${esc(p.cz)}</small>` : ''}`).join(' + ')}</span></div>`);
    rows.know = (rows.know || []).concat(known.map(p => p.cz.split(',')[0]));
  }
  const k = rows.know || [];
  const tip = k.length >= 2 ? `Pomůcka: <b>${esc(k.slice(0, 3).join(' + '))}</b> → „${esc(w.cz)}“. Vymysli si k tomu krátký obraz – čím je bláznivější, tím líp drží.` : k.length === 1 ? `Pomůcka: v „${esc(w.cz)}“ hledej <b>${esc(k[0])}</b>.` : '';
  return `<div class="kparts"><p class="kp-h">Z čeho se znak skládá</p>${rows.join('')}${tip ? `<p class="kp-tip">${tip}</p>` : ''}</div>`;
}

// vyplní všechny <div data-kp="id"> na stránce; words = mapa id → slovo
export function fillParts(root, getWord) {
  root.querySelectorAll('[data-kp]').forEach(async box => {
    const w = getWord(box.dataset.kp); if (!w) return;
    const html = await partsHtml(w);
    if (box.isConnected) box.innerHTML = html;
  });
}
