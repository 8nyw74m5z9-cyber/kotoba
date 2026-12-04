// Vysvětlení gramatiky: proč se to tak tvoří, co ve větě musí být, kdy se to používá.
// EXPLAIN = podrobnosti k časům/tvarům z trenažéru (klíč = id z tenses.js), BASICS = obecná stavba věty.

export const EXPLAIN = {
  en: {
    ps: {
      why: 'Angličtina dělí děj na „obecně / pořád“ a „právě teď“. Prostý přítomný čas je ten obecný – popisuje, jak věci chodí, ne co se děje v tuhle chvíli. Koncovka -s u he/she/it je pozůstatek starých koncovek (dřív se časovalo jako v češtině), zbyla jen tahle jedna.',
      must: ['Podmět (I, you, Tom…) – v angličtině nesmí chybět nikdy', 'Sloveso v základním tvaru, u he/she/it s -s', 'V záporu a otázce pomocné do/does – samotné sloveso se pak už nemění'],
      pattern: 'Podmět + sloveso (+s) + zbytek · zápor: Podmět + don\'t/doesn\'t + sloveso · otázka: Do/Does + podmět + sloveso?',
      when: [['Zvyky a rutina', 'I go to the gym on Mondays.', 'V pondělí chodím do posilovny.'], ['Fakta a pravdy', 'The sun rises in the east.', 'Slunce vychází na východě.'], ['Jízdní řády a programy', 'The train leaves at 8.', 'Vlak odjíždí v 8.'], ['Stálé stavy, záliby', 'She likes jazz.', 'Má ráda jazz.']],
      vs: 'I work in Prague (tam pracuju obecně) × I am working in Prague this month (dočasně, tento měsíc).',
      trap: 'Zapomenuté -s: „he work“ ✗ → he works ✓. A v otázce s does už -s nepiš: „Does he works?“ ✗ → Does he work? ✓',
    },
    pc: {
      why: 'Tvar be + -ing doslova znamená „být v dělání něčeho“ – jsem uprostřed děje. Proto se hodí na to, co právě probíhá, nebo co je jen dočasné.',
      must: ['Podmět', 'Správný tvar be: I am, he/she/it is, you/we/they are', 'Sloveso s -ing'],
      pattern: 'Podmět + am/is/are + sloveso-ing · zápor: + not · otázka: Am/Is/Are + podmět + sloveso-ing?',
      when: [['Právě teď', 'I am cooking dinner.', 'Vařím večeři (zrovna).'], ['Dočasně', 'I am living with my parents this year.', 'Letos bydlím u rodičů.'], ['Domluvené plány', 'We are meeting at six.', 'Scházíme se v šest (už je domluveno).'], ['Změny a vývoj', 'It is getting colder.', 'Ochlazuje se.']],
      vs: 'What do you do? (jaká je tvoje práce) × What are you doing? (co teď děláš).',
      trap: 'Slovesa stavu (know, like, want, need, believe) se v průběhovém tvaru skoro nepoužívají: „I am knowing“ ✗ → I know ✓.',
    },
    pas: {
      why: 'Minulý děj, který je hotový a uzavřený – stal se v konkrétní minulé chvíli. Pravidelná slovesa dostanou -ed, ta nejčastější (go, see, have…) mají vlastní 2. tvar, protože jsou tak stará a častá, že se nezměnila podle pravidla.',
      must: ['Podmět', 'Sloveso v minulém tvaru (worked, went)', 'V záporu a otázce did + základní tvar – minulost už nese did'],
      pattern: 'Podmět + sloveso-ed/2. tvar · zápor: didn\'t + sloveso · otázka: Did + podmět + sloveso?',
      when: [['Hotový děj v minulosti', 'I saw him yesterday.', 'Včera jsem ho viděl.'], ['Řada událostí (vyprávění)', 'I got up, had breakfast and left.', 'Vstal jsem, nasnídal se a odešel.'], ['Minulé zvyky', 'I played football as a child.', 'Jako dítě jsem hrál fotbal.']],
      vs: 'I lost my keys yesterday (kdy – včera, uzavřené) × I have lost my keys (teď je nemám, čas neřeším).',
      trap: 'Dvakrát minulost: „Did you went?“ ✗ → Did you go? ✓. Did už minulost ukázalo.',
    },
    pac: {
      why: 'Stejná logika jako přítomný průběhový, jen posunutá do minulosti: v určité chvíli jsem byl uprostřed děje. Často tvoří „pozadí“, do kterého vstoupí krátký děj v minulém prostém.',
      must: ['Podmět', 'was (I, he, she, it) / were (you, we, they)', 'Sloveso s -ing'],
      pattern: 'Podmět + was/were + sloveso-ing',
      when: [['Probíhalo v určitou chvíli', 'At eight I was having dinner.', 'V osm jsem zrovna večeřel.'], ['Pozadí + přerušení', 'I was walking home when it started to rain.', 'Šel jsem domů, když začalo pršet.'], ['Dva děje souběžně', 'She was reading while he was cooking.', 'Ona četla, zatímco on vařil.']],
      vs: 'When he came, I cooked (až přišel, začal jsem vařit) × When he came, I was cooking (už jsem vařil).',
      trap: 'Krátký děj, který „vstoupí“ (came, rang, started), je v minulém prostém, ne v průběhovém.',
    },
    pp: {
      why: 'Čeština tenhle čas nemá, proto je nejtěžší. Spojuje minulost s přítomností: něco se stalo dřív a důležitý je výsledek nebo zkušenost TEĎ. Doslova „mám hotovo“ – I have done = „mám udělané“.',
      must: ['Podmět', 'have (I, you, we, they) / has (he, she, it)', 'Sloveso ve 3. tvaru (done, seen, been, worked)', 'Žádný konkrétní minulý čas (yesterday, in 2010) – ten patří do minulého prostého'],
      pattern: 'Podmět + have/has + 3. tvar · zápor: haven\'t/hasn\'t · otázka: Have/Has + podmět + 3. tvar?',
      when: [['Zkušenost (někdy v životě)', 'I have been to Japan.', 'Byl jsem (už někdy) v Japonsku.'], ['Výsledek je vidět teď', 'I have lost my keys.', 'Ztratil jsem klíče (teď je nemám).'], ['Trvá to až dosud', 'I have lived here for five years.', 'Bydlím tu (už) pět let.'], ['Právě/ještě/už', 'She has just left. / Have you eaten yet?', 'Právě odešla. / Už jsi jedl?']],
      vs: 'I have lived here for 5 years (pořád tu bydlím) × I lived here for 5 years (už tu nebydlím).',
      trap: 'Čech řekne „bydlím tu pět let“ přítomným časem – v angličtině ale musí být předpřítomný: „I live here for five years“ ✗ → I have lived here for five years ✓.',
    },
    ppc: {
      why: 'Spojení předpřítomného (od minulosti do teď) a průběhového (pořád v činnosti). Zdůrazňuje délku nebo to, že se něco dělalo až do teď – často jsou vidět následky.',
      must: ['Podmět', 'have/has been', 'Sloveso s -ing', 'Obvykle for (jak dlouho) nebo since (od kdy)'],
      pattern: 'Podmět + have/has been + sloveso-ing',
      when: [['Jak dlouho to už trvá', 'I have been waiting for an hour.', 'Čekám už hodinu.'], ['Následky činnosti', 'You look tired. Have you been running?', 'Vypadáš unaveně. Běhal jsi?'], ['Od kdy', 'It has been raining since morning.', 'Prší od rána.']],
      vs: 'I have read the book (dočetl jsem ji) × I have been reading the book (čtu ji, ještě nejsem hotový).',
      trap: 'for + doba (for two hours), since + začátek (since Monday). „Since two hours“ ✗.',
    },
    pap: {
      why: '„Minulost v minulosti.“ Když vyprávíš o minulosti a potřebuješ říct, že něco se stalo ještě dřív, použiješ had + 3. tvar. Čeština to řeší slovíčkem „už“ nebo pořadím vět.',
      must: ['Podmět', 'had (pro všechny osoby stejné)', 'Sloveso ve 3. tvaru', 'Dva minulé děje – jeden v minulém prostém, druhý (dřívější) v předminulém'],
      pattern: 'Podmět + had + 3. tvar',
      when: [['Co se stalo dřív', 'When I arrived, the train had left.', 'Když jsem dorazil, vlak už odjel.'], ['Vysvětlení příčiny v minulosti', 'She was sad because she had lost her job.', 'Byla smutná, protože přišla o práci.'], ['Nepřímá řeč', 'He said he had seen it.', 'Řekl, že to viděl.']],
      vs: 'When I arrived, the film started (začal, až jsem přišel) × the film had started (už běžel).',
      trap: 'Nepoužívej ho, když je pořadí jasné z vyprávění: „I got up and had breakfast“ stačí minulý prostý.',
    },
    papc: {
      why: 'Jako předpřítomný průběhový, jen posunutý do minulosti: jak dlouho něco probíhalo, než přišel jiný minulý okamžik.',
      must: ['Podmět', 'had been', 'Sloveso s -ing', 'Minulý okamžik, ke kterému se to vztahuje'],
      pattern: 'Podmět + had been + sloveso-ing',
      when: [['Jak dlouho to trvalo do určité chvíle', 'I had been waiting for an hour when he came.', 'Čekal jsem už hodinu, když přišel.'], ['Následek v minulosti', 'The ground was wet. It had been raining.', 'Země byla mokrá. Pršelo (předtím).']],
      vs: 'I had read the letter (dočetl jsem) × I had been reading (četl jsem nějakou dobu, nemusel dočíst).',
      trap: 'V běžné řeči je vzácný – stačí ho poznat a umět v příběhu.',
    },
    fw: {
      why: 'Will vyjadřuje budoucnost jako předpověď nebo rozhodnutí v tu chvíli. Angličtina nemá budoucí koncovku jako „udělám“, proto používá pomocné slovo will („chtít“ ve staré angličtině).',
      must: ['Podmět', 'will (pro všechny osoby stejné, zkráceně \'ll)', 'Sloveso v základním tvaru – bez to, bez -s'],
      pattern: 'Podmět + will + sloveso · zápor: won\'t · otázka: Will + podmět + sloveso?',
      when: [['Rozhodnutí hned teď', 'I\'m cold. I\'ll close the window.', 'Je mi zima. Zavřu okno.'], ['Předpověď, názor', 'I think it will rain.', 'Myslím, že bude pršet.'], ['Slib, nabídka', 'I will help you.', 'Pomůžu ti.'], ['Žádost', 'Will you open the door?', 'Otevřeš dveře?']],
      vs: 'I\'ll buy a car (rozhodl jsem se teď) × I\'m going to buy a car (už to mám v plánu).',
      trap: 'Po will nikdy to ani -s: „She will goes / will to go“ ✗ → She will go ✓. A po if a when budoucnost nepatří: „when I will arrive“ ✗ → when I arrive ✓.',
    },
    fg: {
      why: '„Jdu (se chystám) udělat“ – úmysl už existuje, nebo vidíme náznaky, že se něco stane. Je to přítomný průběhový tvar slovesa go, proto am/is/are.',
      must: ['Podmět', 'am/is/are', 'going to', 'Sloveso v základním tvaru'],
      pattern: 'Podmět + am/is/are going to + sloveso',
      when: [['Plán, úmysl', 'I am going to learn Japanese.', 'Budu se učit japonsky (mám to v plánu).'], ['Je to vidět, že se to stane', 'Look at those clouds. It is going to rain.', 'Podívej na ty mraky. Bude pršet.']],
      vs: 'Plán z dřívějška = going to; okamžité rozhodnutí = will.',
      trap: 'Nezapomeň be: „I going to“ ✗ → I am going to ✓.',
    },
    fc: {
      why: 'Průběhový tvar posunutý do budoucnosti: v určité budoucí chvíli budu uprostřed děje.',
      must: ['Podmět', 'will be', 'Sloveso s -ing', 'Obvykle budoucí okamžik (at 8 tomorrow, this time next week)'],
      pattern: 'Podmět + will be + sloveso-ing',
      when: [['Budoucí okamžik', 'This time tomorrow I will be flying to Tokyo.', 'Zítra touhle dobou poletím do Tokia.'], ['Zdvořilý dotaz na plány', 'Will you be using the car tonight?', 'Budeš večer potřebovat auto?']],
      vs: 'At 8 I will have dinner (začnu v 8) × At 8 I will be having dinner (v 8 už budu jíst).',
      trap: 'Stejně jako u přítomného – slovesa stavu (know, want) průběhově ne.',
    },
    fp: {
      why: '„Budu mít hotovo“ – předpřítomný posunutý do budoucnosti. Díváš se z budoucí chvíle zpět: do té doby se to už stane.',
      must: ['Podmět', 'will have', 'Sloveso ve 3. tvaru', 'Budoucí hranice – obvykle by (do): by Friday, by then'],
      pattern: 'Podmět + will have + 3. tvar',
      when: [['Hotovo do určité doby', 'I will have finished it by Friday.', 'Do pátku to budu mít hotové.'], ['Výročí, počty', 'Next year we will have been married for ten years.', 'Příští rok budeme svoji deset let.']],
      vs: 'I will finish it on Friday (v pátek to dodělám) × I will have finished it by Friday (do pátku, nejpozději).',
      trap: 'by = nejpozději do, until = až do (pořád trvá). „By Friday“ u hotového výsledku.',
    },
    cond: {
      why: 'Podmínky mají tři stupně podle toho, jak je to skutečné. Čím méně reálné, tím víc „ustoupíš“ v čase (přítomnost → minulost → předminulost). Tím angličtina ukazuje vzdálenost od reality.',
      must: ['Dvě části: if-věta (podmínka) a hlavní věta (výsledek)', 'Ve větě s if nikdy will ani would', 'Pořadí můžeš otočit: I\'ll stay if it rains – pak bez čárky'],
      pattern: '1. If + přítomný, will + sloveso · 2. If + minulý, would + sloveso · 3. If + had + 3. tvar, would have + 3. tvar',
      when: [['1. Reálné (může se stát)', 'If it rains, we will stay home.', 'Když bude pršet, zůstaneme doma.'], ['2. Nereálné teď (představa)', 'If I had money, I would buy a house.', 'Kdybych měl peníze, koupil bych dům.'], ['3. Nereálné v minulosti (lítost)', 'If I had known, I would have come.', 'Kdybych to věděl, byl bych přišel.'], ['Rada', 'If I were you, I would go.', 'Být tebou, šel bych.']],
      vs: 'If I win, I\'ll travel (možná vyhraju) × If I won, I\'d travel (spíš nevyhraju, jen sním).',
      trap: 'Česká „kdyby“ = v angličtině minulý tvar, ne would: „If I would have…“ ✗ → If I had… ✓.',
    },
  },
  ja: {
    masu: {
      why: 'Japonština má jen dva základní časy: minulý a „neminulý“. ます tvar proto pokrývá přítomnost i budoucnost – co je kdy, poznáš z časového slova (あした = zítra). ます dělá větu zdvořilou, hodí se k cizím lidem, v obchodě, v práci.',
      must: ['Sloveso vždy na konci věty', 'Kmen slovesa + ます', 'Podmět často vynecháš – když je jasný z kontextu', 'Předmět s を, místo/cíl s に nebo で'],
      pattern: '(Kdo は) (kdy) (kde で) (co を) sloveso-ます',
      when: [['Zvyky', 'まいにち コーヒー を のみます', 'Každý den piju kávu.'], ['Budoucnost', 'あした きょうと に いきます', 'Zítra jedu do Kjóta.'], ['Zdvořilá řeč s cizími', 'わかります', 'Rozumím.']],
      vs: 'たべます (zdvořile) × たべる (hovorově, s kamarády).',
      trap: 'Nemusíš říkat „já“ – わたし は ve větě často vynech, zní to přirozeněji.',
    },
    masen: {
      why: 'Zápor je v japonštině součást slovesa, ne zvláštní slovo jako „ne“. ます se změní na ません – sloveso tedy samo nese, že se to neděje.',
      must: ['Kmen slovesa + ません', 'Předmět v záporu často s は místo を (kontrast: „tohle ne“)'],
      pattern: '(Kdo は) (co を/は) sloveso-ません',
      when: [['Nedělám', 'さかな は たべません', 'Ryby nejím.'], ['Neudělám', 'あした は いきません', 'Zítra nepůjdu.'], ['Zdvořilé pozvání (nepůjdeme?)', 'いっしょに いきません か', 'Nešel bys se mnou?']],
      vs: 'ぜんぜん + zápor = vůbec ne · あまり + zápor = moc ne.',
      trap: '〜ません か není zápor, ale zdvořilé pozvání: „Nepůjdeme…?“ = „Pojďme…?“.',
    },
    mashita: {
      why: 'Minulost se v japonštině dělá koncovkou た. Ve zdvořilé řeči ます → ました. Japonština nerozlišuje „dělal“ a „udělal“ (vid) – oboje je ました.',
      must: ['Kmen slovesa + ました', 'Časové slovo podle potřeby (きのう = včera)'],
      pattern: '(Kdo は) (kdy) (co を) sloveso-ました',
      when: [['Hotový děj', 'きのう えいが を みました', 'Včera jsem viděl film.'], ['Teď jsem pochopil / uvědomil si', 'わかりました', 'Rozumím (pochopil jsem).'], ['Pozdrav po jídle', 'ごちそうさま でした', 'Děkuji za jídlo.']],
      vs: 'わかります (rozumím obecně) × わかりました (aha, rozumím – teď mi to došlo / beru na vědomí).',
      trap: 'Už jsem to udělal = もう + ました: もう たべました.',
    },
    masendeshita: {
      why: 'Spojí se zápor (ません) a minulost (でした): ませんでした. Japonština takhle staví koncovky za sebe jako vagónky.',
      must: ['Kmen slovesa + ませんでした'],
      pattern: '(Kdo は) (co を/は) sloveso-ませんでした',
      when: [['Neudělal jsem', 'きのう は べんきょう しませんでした', 'Včera jsem se neučil.'], ['Omluva, vysvětlení', 'しりませんでした', 'Nevěděl jsem to.']],
      vs: 'まだ + ています = ještě ne (まだ たべて いません = ještě jsem nejedl), ne ませんでした.',
      trap: '„Ještě jsem to neudělal“ se řekne まだ 〜て いません, ne ませんでした.',
    },
    teimasu: {
      why: 'Tvar て + いる doslova „dělaje jsem“ – popisuje probíhající děj, nebo trvalý stav, který vznikl nějakou změnou (oženil se → je ženatý).',
      must: ['te-tvar slovesa (たべて, よんで, いって)', '+ います', 'Te-tvar se tvoří podle typu slovesa: -む/-ぶ/-ぬ → んで, -く → いて, -う/-つ/-る → って, -ぐ → いで, -す → して; výjimky いく → いって, する → して, くる → きて'],
      pattern: '(Kdo は) (co を) sloveso-て います',
      when: [['Právě probíhá', 'いま テレビ を みて います', 'Teď se dívám na televizi.'], ['Trvalý stav', 'けっこん して います', 'Jsem ženatý / vdaná.'], ['Bydlím, pracuji', 'プラハ に すんで います', 'Bydlím v Praze.'], ['Zvyk po delší dobu', 'まいにち ジム に いって います', 'Chodím (teď) každý den do posilovny.']],
      vs: 'しって います (vím) – „vědět“ je vždy ています, ale zápor je しりません.',
      trap: 'けっこん して います neznamená „právě se žením“, ale „jsem ženatý“.',
    },
    desu: {
      why: 'です je zdvořilé „je / jsem“ za podstatným jménem nebo na-přídavným jménem. Neříká, kdo je co – to ukáže は. Věta A は B です = „Co se týče A, je to B.“',
      must: ['Téma s は', 'Podstatné jméno nebo na-přídavné jméno', 'です (je), でした (byl), じゃ ありません (není)'],
      pattern: 'A は B です · zápor: A は B じゃ ありません · otázka: A は B です か',
      when: [['Představení', 'わたし は トム です', 'Jsem Tom.'], ['Popis', 'この まち は しずか です', 'Tohle město je klidné.'], ['Minulost', 'きのう は やすみ でした', 'Včera bylo volno.']],
      vs: 'は = téma (o čem mluvím) · が = kdo/co konkrétně (nová informace): だれ が きました か – わたし が きました.',
      trap: 'S i-přídavnými jmény です jen zdvořile doplňuje – minulost se dělá na přídavném jméně (たかかった です, ne たかい でした).',
    },
    adj: {
      why: 'I-přídavná jména se chovají skoro jako slovesa – sama nesou čas a zápor. Proto se časuje přímo přídavné jméno, ne です.',
      must: ['i-přídavné jméno (končí na い: たかい, おいしい)', 'Minulost: い → かった', 'Zápor: い → くない', 'Na konci です pro zdvořilost'],
      pattern: 'A は (přídavné jméno)-い/-かった/-くない です',
      when: [['Popis', 'この ラーメン は おいしい です', 'Ten rámen je dobrý.'], ['Minulost (zážitek)', 'りょこう は たのしかった です', 'Výlet byl zábavný.'], ['Zápor', 'きょう は さむくない です', 'Dneska není zima.']],
      vs: 'i-adj: たかかった · na-adj: しずか でした.',
      trap: 'いい (dobrý) je nepravidelné: よかった (byl dobrý), よくない (není dobrý).',
    },
    plain: {
      why: 'Hovorový (prostý) tvar používáš s kamarády a rodinou. Je to také základ, ze kterého se tvoří spousta dalších vazeb (〜たら, 〜こと が ある, 〜つもり). Bez něj se nedá postoupit dál.',
      must: ['Slovníkový tvar (たべる, いく)', 'Minulost た (たべた, いった)', 'Zápor ない (たべない, いかない)', 'Minulý zápor なかった'],
      pattern: 'sloveso-る / -た / -ない / -なかった',
      when: [['S přáteli', 'あした いく?', 'Půjdeš zítra?'], ['Uvnitř delší věty', 'たべる まえ に て を あらう', 'Před jídlem si umyju ruce.'], ['Deníky, články', 'きのう は あめ だった', 'Včera pršelo.']],
      vs: 'ます tvar = zdvořile ven · prostý tvar = mezi blízkými a uvnitř souvětí.',
      trap: 'S nadřízeným nebo cizím člověkem prostý tvar nepoužívej – zní to neslušně.',
    },
    tai: {
      why: '〜たい vyjadřuje vlastní přání „chci (něco dělat)“. Mění sloveso na i-přídavné jméno, proto se pak časuje jako přídavné jméno (たくない, たかった).',
      must: ['Kmen slovesa (jako před ます)', '+ たい です', 'Předmět může být を nebo が'],
      pattern: '(わたし は) (co を/が) kmen-たい です',
      when: [['Přání', 'にほん に いきたい です', 'Chci jet do Japonska.'], ['V obchodě, restauraci', 'これ を ためしたい です', 'Chtěl bych to vyzkoušet.'], ['Nechci', 'いきたくない です', 'Nechci jít.']],
      vs: 'たい = chci dělat (sloveso) · ほしい = chci věc (podst. jméno): くるま が ほしい です.',
      trap: 'Na přání jiných lidí たい nepoužívej („on chce“ = 〜たがって います). Ptát se nadřízeného „〜たい です か“ zní dotěrně.',
    },
    mashou: {
      why: 'ましょう je výzva „pojďme“. Přidáním か se z toho stane nabídka „mám…? / co kdybychom…?“. Vychází z ます, takže je zdvořilé.',
      must: ['Kmen slovesa + ましょう', 'S か = nabídka nebo návrh'],
      pattern: 'kmen-ましょう · kmen-ましょう か',
      when: [['Návrh', 'いきましょう', 'Pojďme.'], ['Nabídka pomoci', 'てつだいましょう か', 'Mám pomoct?'], ['Domluva schůzky', 'ろくじ に あいましょう', 'Sejdeme se v šest.']],
      vs: '〜ません か (nepůjdeme…?) je jemnější pozvání než 〜ましょう (pojďme).',
      trap: 'ましょう か s otázkou na druhého = nabídka, ne otázka na plán.',
    },
    tekudasai: {
      why: 'くださる = „dát (mně)“. 〜て ください je tedy doslova „dej mi (to) udělání“ – zdvořilá prosba. Zákaz se dělá ze záporu: 〜ないで ください.',
      must: ['te-tvar slovesa', '+ ください', 'Zákaz: hovorový zápor + で ください'],
      pattern: '(co を) sloveso-て ください · sloveso-ないで ください',
      when: [['Prosba', 'ゆっくり はなして ください', 'Mluvte prosím pomalu.'], ['Pokyny', 'ここ に なまえ を かいて ください', 'Napište sem jméno.'], ['Zákaz', 'しゃしん を とらないで ください', 'Nefoťte, prosím.']],
      vs: 'これ を ください (dejte mi tohle – věc) × まって ください (počkejte – činnost).',
      trap: 'Velmi zdvořile: 〜て いただけません か. ください je zdvořilé, ale přímé.',
    },
    tara: {
      why: 'たら = „až / když se stane…“. Tvoří se z minulého hovorového tvaru + ら, protože podmínka musí být „hotová“, aby nastal výsledek.',
      must: ['Minulý hovorový tvar (いった, たべた, だった)', '+ ら', 'Hlavní věta (výsledek) až za tím'],
      pattern: '(podmínka)-たら, (výsledek)',
      when: [['Až se stane', 'えき に ついたら でんわ します', 'Až dorazím na nádraží, zavolám.'], ['Kdyby', 'あめ だったら いきません', 'Kdyby pršelo, nepůjdu.'], ['Rada', 'やすんだら どう です か', 'Co kdyby sis odpočinul?']],
      vs: 'たら = jedna konkrétní situace · と = vždy, když (automaticky).',
      trap: 'Čas určuje až konec věty: ついたら でんわ しました = když jsem dorazil, zavolal jsem.',
    },
    koto: {
      why: 'こと = „věc, záležitost“. 〜た こと が あります = „existuje věc, že jsem udělal“ → mám s tím zkušenost.',
      must: ['Minulý hovorový tvar (いった, たべた)', '+ こと が あります (mám zkušenost) / ありません (nemám)'],
      pattern: 'sloveso-た こと が あります',
      when: [['Zkušenost', 'にほん に いった こと が あります', 'Byl jsem (někdy) v Japonsku.'], ['Otázka na zkušenost', 'すし を たべた こと が あります か', 'Jedl jsi někdy sushi?'], ['Nikdy', 'まだ みた こと が ありません', 'Ještě jsem to nikdy neviděl.']],
      vs: 'いきました (jel jsem – konkrétně) × いった こと が あります (někdy v životě jsem jel).',
      trap: 'Na každodenní věci to nepoužívej („jedl jsem někdy rýži“ zní divně).',
    },
    tsumori: {
      why: 'つもり = „úmysl“, よてい = „plán, program“. Obojí jsou podstatná jména, proto za nimi です. Japonština tak vyjadřuje budoucnost tam, kde čeština řekne „budu, chystám se“.',
      must: ['Slovníkový tvar slovesa (いく, かう)', '+ つもり です (osobní úmysl) nebo よてい です (domluvený plán)', 'Zápor: 〜ない つもり です'],
      pattern: 'sloveso-る つもり です · sloveso-る よてい です',
      when: [['Úmysl', 'らいねん にほん に いく つもり です', 'Příští rok chci jet do Japonska.'], ['Plán, program', 'あした は かいぎ の よてい です', 'Zítra je naplánovaná porada.'], ['Nemám v úmyslu', 'かわない つもり です', 'Nechci to kupovat.']],
      vs: 'つもり = moje rozhodnutí · よてい = rozvrh, domluvené.',
      trap: 'Nadřízenému neříkej つもり o jeho plánech – použij よてい.',
    },
  },
};

// obecná stavba věty
export const BASICS = {
  en: [
    ['Pořadí slov: kdo – dělá – co', 'Angličtina má skoro pevné pořadí: Podmět – Sloveso – Předmět – Místo – Čas. „Tom eats apples in the kitchen every day.“ Čeština si pořadí může přehazovat díky pádům (Jablka jí Tom), angličtina pády nemá – kdo je kdo, pozná jen z pořadí. „The dog bit the man“ a „The man bit the dog“ znamenají něco úplně jiného.'],
    ['Podmět musí být vždy', 'Česky řekneš „Prší.“ nebo „Jdu domů.“ – podmět je schovaný v koncovce. Angličtina koncovky skoro nemá, proto podmět nesmí chybět: It is raining. I am going home. Když není žádný skutečný podmět, dá se tam it nebo there: It is cold. There is a cat.'],
    ['Pomocná slovesa: do, be, have, will', 'Zápor a otázku angličtina neudělá samotným slovesem – potřebuje pomocníka. Ten nese čas a osobu, hlavní sloveso zůstane v základním tvaru. Do/does/did pro prosté časy, be pro průběhové (-ing), have pro předpřítomné (3. tvar), will pro budoucnost. Zápor = pomocník + not. Otázka = pomocník jde před podmět: You are tired → Are you tired?'],
    ['Otázka: pořadí se otočí', 'Otázka na ano/ne: Pomocné sloveso + podmět + sloveso? (Do you like it?) Otázka s tázacím slovem: Tázací slovo + pomocné sloveso + podmět + sloveso? (Where do you live?) Výjimka: když se ptáš na podmět, pomocník není: Who lives here?'],
    ['Členy a / an / the', 'Čeština je nemá, angličtina je potřebuje skoro před každým podstatným jménem v jednotném čísle. A/an = jeden z mnoha, poprvé zmíněný (a car). The = ten konkrétní, o kterém víme (the car = to naše auto). Obecně v množném čísle nic: I like cats.'],
    ['Časy: tři otázky', 'Každý anglický čas odpovídá na tři otázky: KDY (minulost/přítomnost/budoucnost) – JAK (prostě jednou/obecně, nebo průběhově -ing) – HOTOVO? (perfektum s have/had + 3. tvar). Proto je jich 12: 3 časy × prostý/průběhový × obyčejný/perfektní. Jakmile tyhle tři otázky umíš zodpovědět, víš, který čas zvolit.'],
    ['Jak zvolit čas – rychlý návod', '1) Mluvím o tom, co je obvyklé? → přítomný prostý. 2) Děje se to právě teď? → přítomný průběhový. 3) Stalo se to v uzavřené minulosti (včera, loni)? → minulý prostý. 4) Je důležitý výsledek teď nebo zkušenost, a čas neřeším? → předpřítomný. 5) Rozhodl jsem se teď / předpovídám? → will. 6) Mám to už v plánu? → going to.'],
    ['Signální slova', 'Některá slova téměř vždy prozradí čas: every day, usually → přítomný prostý · now, at the moment → průběhový · yesterday, ago, last week → minulý prostý · ever, never, just, already, yet, since, for → předpřítomný · tomorrow, next week → budoucí. Vyplatí se je hledat ve větě jako první.'],
  ],
  ja: [
    ['Sloveso na konci', 'Japonština má pořadí Podmět – Předmět – Sloveso: わたし は りんご を たべます = „Já jablko jím.“ Sloveso (nebo です) je vždy úplně na konci. Všechno ostatní před ním si můžeš do jisté míry přehazovat, protože roli slova ukazuje částice.'],
    ['Částice místo pádů', 'Za každým členem věty stojí krátká částice, která říká, jakou má roli – podobně jako české pády. は = téma (o čem mluvím) · が = podmět, nová informace · を = předmět (co) · に = kam, kdy, komu · で = kde se děje, čím · へ = směr · の = čí, něčí · と = a, s kým · も = také · か = otázka. Příklad: きのう ともだち と えき で コーヒー を のみました = Včera jsem s kamarádem na nádraží pil kávu.'],
    ['Podmět se vynechává', 'Když je z kontextu jasné, kdo to dělá, Japonci ho neříkají. „Půjdeš zítra?“ = あした いきます か – žádné „ty“. Říkat pořád わたし は (já) zní nepřirozeně a skoro vychloubačně. Přidej ho, jen když chceš zdůraznit nebo změnit téma.'],
    ['Otázka = か na konci', 'Otázku uděláš jednoduše: oznamovací větu necháš a na konec přidáš か. これ は ほん です (To je kniha) → これ は ほん です か (Je to kniha?). Pořadí slov se nemění. Tázací slova (なに, どこ, いつ, だれ) stojí tam, kde by byla odpověď.'],
    ['Jen dva časy', 'Japonština rozlišuje jen minulý (〜ました, 〜た) a neminulý (〜ます, 〜る) čas. Neminulý pokrývá přítomnost i budoucnost – rozliší je časové slovo (あした = zítra). Průběh nebo stav se dělá tvarem 〜て います. Zápor je koncovka (ません), ne samostatné slovo.'],
    ['Zdvořilost je součást gramatiky', 'Stejná věta má zdvořilý tvar (たべます, です) a hovorový (たべる, だ). Zdvořilý s cizími, v obchodech, v práci; hovorový s rodinou a kamarády. Jako cizinec začni vždy zdvořilým tvarem – nikoho neurazíš.'],
    ['Koncovky jako vagónky', 'Japonské sloveso se skládá z kmene a koncovek za sebou: たべ + ませ + ん + でした = nejedl jsem. たべ + たい = chci jíst, たべ + たく + ない = nechci jíst. Když se naučíš jednotlivé „vagónky“, poskládáš z nich spoustu tvarů.'],
    ['Přídavná jména dvou typů', 'i-přídavná jména (たかい, おいしい) se časují sama jako slovesa: たかかった (byl drahý), たかくない (není drahý). na-přídavná jména (しずか, きれい) se chovají jako podstatná jména: časuje se です → でした. Před podstatným jménem: たかい くるま, しずか な まち.'],
    ['Počítání věcí', 'Čísla se v japonštině pojí s počítacími slovy podle tvaru věci: 〜まい (ploché – lístky, papíry), 〜ほん (dlouhé – lahve, tužky), 〜ひき (malá zvířata), 〜にん (lidé). Nejjednodušší univerzální je ひとつ, ふたつ, みっつ (jedna, dvě, tři věci) – hodí se v obchodě.'],
  ],
};

const e = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

// podrobné vysvětlení jednoho času/tvaru
export function explainHTML(lang, id) {
  const x = EXPLAIN[lang]?.[id]; if (!x) return '';
  return `<div class="explain">
    <p class="ex-h">Proč to tak je</p><p>${e(x.why)}</p>
    <p class="ex-h">Co ve větě musí být</p><ul>${x.must.map(m => `<li>${e(m)}</li>`).join('')}</ul>
    <p class="ex-h">Stavba věty</p><p class="ex-pat">${e(x.pattern)}</p>
    <p class="ex-h">Kdy se používá</p><ul class="ex-when">${x.when.map(([s, t, cz]) => `<li><b>${e(s)}</b><span class="ex-t">${e(t)}</span><small>${e(cz)}</small></li>`).join('')}</ul>
    <p class="ex-h">Rozdíl oproti podobnému</p><p>${e(x.vs)}</p>
    <p class="ex-h">⚠️ Na co si dát pozor</p><p>${e(x.trap)}</p>
  </div>`;
}

export const basicsList = lang => BASICS[lang] || [];
