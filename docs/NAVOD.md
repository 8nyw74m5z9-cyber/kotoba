# Kotoba – návod

## Spuštění na PC
Server `jazyky` (port 8791) v `D:\AI projekty\.claude\launch.json`, nebo ručně:
`python -m http.server 8791 --directory "D:\AI projekty\Jazyková aplikace"` → http://localhost:8791

## Na iPhonu
Po nahrání na GitHub Pages: otevřít adresu v Safari → Sdílet → Přidat na plochu.
Nová verze se načte po zavření a znovuotevření aplikace. Při každém nahrání zvýšit `VERSION` v `js/app.js`.

## Části
- **Přehled** – slova k opakování, nová slova dnes, série dní, postup po okruzích.
- **Kurz** – 78 lekcí v každém jazyce (~1240–1280 slov, ~440 vět; nově kuchyně, hudba, kino a seriály, supermarket, spojky, u moře, zahrada, koníčky; nově ovoce a zelenina, zvířata, technika, kultura, příroda, tělo, domácí práce, povolání; lekce 39–54 úroveň A2: vaření, u lékaře, sport, peníze, plány, minulý čas, doprava, názory, bydlení, práce, letiště, vzhled, vztahy, reklamace, chutě, jak často; nově škola, rodina II, město II, popis věcí, užitečné fráze, oslavy, drogerie, na návštěvě): pozdravy, rodina, čísla … práce, zdraví, nakupování,
  restaurace, cesta, pocity, minulý čas. Každá lekce má krátké vysvětlení gramatiky (Slovíčka → Gramatika k lekcím).
- **Slovíčka** – kartičky s opakováním s rozestupy (Znovu / Těžké / Dobré / Snadné), slovník s výslovností.
- **Písmo** (jen japonština) – tabulka hiragany a katakany (klepnutím přehraje), kvíz oběma směry.
- **Hry** – Obrázky (obrázek → vyberete slovo, pak pomůcka), Pexeso (obrázek + slovo, rekord tahů),
  Poslech (slyšíte slovo, vyberete význam), Mluvení (řeknete slovo do mikrofonu).
- Každé slovo má obrázek (emoji) a pomůcku na zapamatování 💡 – ukáže se po otočení kartičky.
- **Asistent** (záložka Rozhovor) – parťák/parťačka na rozhovory: 10 témat (jen tak, seznámení, restaurace, na ulici,
  na úřadě a poště, nakupování, nádraží, hotel, lékař, kamarádi) + vlastní téma. **Mluvit hlasem** = rozhovor bez psaní
  (poslouchá → odpoví hlasem → zase poslouchá; ticho ho vypne). Pohlaví a jméno asistenta v Nastavení.
- **Slovník** (Slovíčka) – hledání česky, anglicky, japonsky i v romaji, bez ohledu na diakritiku.
- **Překladač vět** (Slovíčka) – AI přeloží větu oběma směry s poznámkou; věty jde uložit do „Moje věty“.
- **Co se chci učit** (Slovíčka) – výběr témat; nová slova v denní lekci pak budou z nich.
- **Oslovení** – v profilu jméno, pohlaví a 5. pád (doplní se sám, jde opravit).
- **Rozhovor** – konverzace s Claudem ve vybrané situaci, opravy chyb česky, romaji a překlad.
  Potřebuje vlastní API klíč (console.anthropic.com) zadaný v Nastavení; klíč zůstává v telefonu.

## Profily, úroveň a sdílení
- Při prvním spuštění se zadá jméno a obrázek (první v nabídce je pomeranian 🐶). Každý má profil na svém telefonu. Další profily: ikonka vpravo nahoře → Profil → Přidat profil.
- **Denní lekce** (Přehled): opakování, nová slova s obrázkem a pomůckou, obrázkový kvíz, skládání věty,
  výběr překladu, poslech věty a **opakování věty nahlas** (volitelně s mikrofonem). Když začíná nová lekce kurzu,
  nejdřív se ukáže krátká gramatika. Věty se berou z lekcí, které už člověk rozjel. Krátká ~5 min, delší ~10 min (Nastavení). Body se dávají i za snahu.
- **Úroveň jazyka** je orientační odhad (A0 → A1 ≈ 500 slov), **body** rostou za každou aktivitu (Semínko → Mistr).
- **Propojené telefony**: Profil → Propojit telefon. Jeden telefon ukáže 6místný kód, druhý ho napíše (oba mají Kotobu otevřenou). Stačí jednou; pak se výsledky vymění samy, kdykoli mají aplikaci otevřenou oba zároveň (a každých 45 s, dokud běží). Potřeba internet, spojení přes PeerJS (WebRTC), žádný vlastní server.
- **Sdílení odkazem** (záloha): Profil → Sdílet odkazem → poslat odkaz zprávou. Druhý člověk: Profil → Vložit odkaz
  od někoho → vložit odkaz. Pozor: na iPhonu má aplikace na ploše jiné úložiště než Safari, proto odkaz
  vkládat přímo v aplikaci, ne jen otevřít.
- **Vzhled**: Nastavení → Vzhled (8 barev, tmavé pozadí). Jemné hodnocení chyb = chyby žlutě místo červeně.

## Soubory
- `js/course.js` – lekce kurzu 12–23 a gramatika; `js/course2.js` – lekce 24–30; `js/course3.js` – lekce 31–38; `js/course4.js` – lekce 39–46; `js/course5.js` – lekce 47–54; `js/course6.js` – lekce 55–62; `js/course7.js` – lekce 63–70; `js/course8.js` – lekce 71–78; `js/extra.js` – scénky, čtení, psaní, sešit chyb, souboj, odznaky, připomínka; `js/scenes.js` – texty scének a příběhů; `js/emoji.js` – 3D obrázky; `js/glass.js` – efekt skla; `vendor/` – knihovny PeerJS a Anthropic SDK
- `js/lesson.js` – denní lekce
- `js/profile.js`, `js/store.js` – profily, úroveň, sdílení
- `js/sync.js` – propojené telefony (PeerJS)
- `js/data.js` – slovíčka (formát `cz|en`, japonsky `cz|zápis|kana|romaji`), kana, scénáře
- `js/srs.js` – plánování opakování
- `js/speech.js` – hlas a rozpoznávání řeči
- `js/chat.js` – rozhovor s AI
- `js/app.js` – obrazovky a ovládání

## Tempo, cíl týdne, záloha
- **Tempo učení** (Nastavení): V klidu 3 nová slova v lekci / Normálně 5 / Rychle 8 (denní strop 10 / 20 / 40). Po dosažení stropu nabídne Přehled „Chci dnes ještě 5 nových slov“.
- **Společný cíl týdne** (Přehled): součet lekcí za týden všech propojených; klepnutím změníš cíl.
- **Moje věty** z překladače se objevují v denní lekci k opakování.
- **Záloha** (Nastavení → Data): Uložit zálohu = soubor .json (bez API klíče), Obnovit = nahradí pokrok v telefonu.

- js/garden.js – Zahrádka (strom, kapky, obchůdek, denní dárek); js/sounds.js – EN Výslovnost (zvuky + minimální dvojice).
