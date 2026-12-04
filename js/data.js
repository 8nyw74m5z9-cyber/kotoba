import { COURSE, GRAMMAR } from './course.js';
import { ADDWORDS } from './addwords.js';
import { SITSENTS } from './sitsents.js';

// Slovní zásoba, písmo a scénáře.
// Angličtina:  "cz|en|obrázek|pomůcka"
// Japonština:  "cz|zápis|kana|romaji|obrázek|pomůcka"

const EN = {
  'Pozdravy': [
    'ahoj|hello|👋|[helou] – jako „haló“, když zvedáš telefon',
    'dobré ráno|good morning|🌅|morning [mórnyng] = ráno, good = dobrý',
    'dobrý večer|good evening|🌆|evening [ívnyng] – „Eva jde večer ven“',
    'nashledanou|goodbye|🙋|[gudbaj] – „baj baj“ znáš už z dětství',
    'děkuji|thank you|🙏|[θenk jú] – u „th“ dej jazyk mezi zuby, jako bys šišlala',
    'prosím (žádost)|please||[plíz] – řekni to s prosebnýma očima',
    'promiňte|excuse me|🙇|[ikskjúz mí] – když chceš projít nebo se na něco zeptat',
    'ano|yes|✅|[jes] – „jé, jo!“',
    'ne|no|❌|[nou] – skoro jako české „ne“',
    'dobrou noc|good night|🌙|night [najt] – „v noci najdu postel“',
    'těší mě|nice to meet you|🤝|nice = milý, meet = potkat → „milé tě potkat“',
    'jak se máš?|how are you?||odpovídá se „Fine, thanks!“ – i když ti zrovna fajn není',
  ],
  'Lidé a rodina': [
    'já|I||[aj] – píše se vždy velkým písmenem',
    'ty|you||[jú] – stejné pro „ty“ i „vy“',
    'otec|father|👨|[fádr] – v běžné řeči dad',
    'matka|mother|👩|[madr] – v běžné řeči mum (Británie) nebo mom (USA)',
    'bratr|brother|👦|[bradr] – brother i bratr začínají na br-',
    'sestra|sister|👧|[sistr] – skoro jako „sestra“',
    'přítel, kamarád|friend|🧑‍🤝‍🧑|[frend] – „fajn frajer“, se kterým je ti dobře',
    'člověk|person|🧍|[pérsn] – jako „persona“',
    'dítě|child|🧒|[čajld] – víc dětí = children',
    'učitel|teacher|🧑‍🏫|[tíčr] – teach = učit, -er = ten, kdo to dělá',
    'muž|man|🧔|[men] – víc mužů = men',
    'žena|woman|👩‍🦰|[wumn] – wo + man; víc žen = women [wimin]',
  ],
  'Čísla': [
    'jedna|one|1️⃣|[wan] – „van“ pro jednoho',
    'dva|two|2️⃣|[tú] – houkačka dělá „tú-tú“ dvakrát',
    'tři|three|3️⃣|[θrí] – „th“ jako šišlání',
    'čtyři|four|4️⃣|[fór] – vtip (fór) o čtyřech větách',
    'pět|five|5️⃣|[fajv] – „high five“ = plácnutí pěti prsty',
    'šest|six|6️⃣|[siks] – sixpack má šest kostiček',
    'sedm|seven|7️⃣|[sevn] – seven i sedm začínají na s-e',
    'osm|eight|8️⃣|[ejt] – „ejhle, osm!“',
    'devět|nine|9️⃣|[najn] – zní jako německé nein',
    'deset|ten|🔟|[ten] – „ten jeden desetník“',
    'sto|one hundred|💯|[wan handred]',
    'tisíc|one thousand||[wan θauznd]',
  ],
  'Jídlo a pití': [
    'voda|water|💧|[vótr] – skoro „voda“',
    'čaj|tea|🍵|[tý] – jako písmeno T',
    'káva|coffee|☕|[kofi] – „kafe“',
    'rýže|rice|🍚|[rajs] – „rajská rýže“',
    'chléb|bread|🍞|[bred] – pozor, ea se tu čte jako krátké e',
    'ryba|fish|🐟|[fiš] – skoro „fiš“',
    'maso|meat|🥩|[mít] – „chci mít maso“',
    'vejce|egg|🥚|[eg] – vejce na hlavě = „egghead“, chytrolín',
    'zelenina|vegetables|🥦|[vedžtblz] – vegetarián jí vegetables',
    'ovoce|fruit|🍇|[frút] – „fruktóza“ je ovocný cukr',
    'jablko|apple|🍎|[epl] – Apple má jablko v logu',
    'pivo|beer|🍺|[bír] – pivo si „bereš“',
  ],
  'Dům': [
    'dům|house|🏠|[haus] – jako německé Haus',
    'pokoj|room|🛋️|[rúm] – „rum na pokoji“',
    'dveře|door|🚪|[dór] – „dóra“ otevírá dveře',
    'okno|window|🪟|[windou] – Windows = okna v počítači',
    'stůl|table||[tejbl] – „tabulka“ leží na stole',
    'židle|chair|🪑|[čér] – „čáry na židli“',
    'postel|bed|🛏️|[bed] – „bedna na spaní“',
    'kniha|book|📖|[buk] – z bukového dřeva papír',
    'telefon|phone|📱|[foun] – telefon bez „tele-“',
    'klíč|key|🔑|[kí] – key je i klávesa na klávesnici',
  ],
  'Město a cestování': [
    'nádraží|station|🚉|[stejšn] – „stanice“',
    'vlak|train|🚆|[trejn] – train je vlak i trénovat',
    'auto|car|🚗|[kár] – „kára“',
    'obchod|shop|🛍️|[šop] – „šoping“',
    'nemocnice|hospital|🏥|[hospitl] – „hospitalizace“',
    'hotel|hotel|🏨|[houtel] – stejné, jen přízvuk na -tel',
    'letiště|airport|✈️|air = vzduch, port = přístav → „vzdušný přístav“',
    'ulice|street||[strít] – „street food“ = jídlo z ulice',
    'toaleta|toilet|🚻|[tojlet] – v Americe restroom',
    'banka|bank|🏦|[benk] – skoro stejně',
    'škola|school|🏫|[skúl] – ch se tu čte jako k',
    'letenka|plane ticket|🎫|plane = letadlo, ticket = lístek',
  ],
  'Čas': [
    'dnes|today|📅|[tudej] – to + day = „tento den“',
    'zítra|tomorrow||[tumorou] – „tu morou zítra ráno“',
    'včera|yesterday||[jestrdej] – písnička Yesterday od Beatles',
    'teď|now||[nau] – „nauč se to teď!“',
    'ráno|morning|☀️|[mórnyng] – Good morning = dobré ráno',
    'noc|night|🌃|[najt] – gh se nečte',
    'čas|time|⏰|[tajm] – time-out = oddechový čas',
    'každý den|every day||every = každý, day = den',
    'pondělí|Monday||Moon day = den Měsíce',
    'neděle|Sunday||Sun day = den Slunce',
  ],
  'Barvy': [
    'červená|red|🔴|[red] – „rudá“',
    'modrá|blue|🔵|[blú] – blues je smutná „modrá“ hudba',
    'bílá|white|⚪|[wajt] – whiteboard = bílá tabule',
    'černá|black|⚫|[blek] – blackout = tma, výpadek proudu',
    'žlutá|yellow|🟡|[jelou] – Yellow Submarine od Beatles',
    'zelená|green|🟢|[grín] – Greenpeace',
  ],
  'Slovesa': [
    'jíst|to eat|🍴|[ít] – jíst a eat zní skoro stejně',
    'pít|to drink|🥤|[drink] – drink znáš z baru',
    'jít|to go|🚶|[gou] – „go, go, go!“',
    'přijít|to come||[kam] – „Come here!“ = „Pojď sem!“',
    'vidět|to see|👀|[sí] – „See you!“ = „Uvidíme se!“',
    'poslouchat|to listen|👂|[lisn] – t se nečte',
    'mluvit|to speak|🗣️|[spík] – speaker = reproduktor, ten „mluví“',
    'číst|to read|📚|[ríd] – „rídr“ = čtečka knih',
    'psát|to write|✍️|[rajt] – w na začátku se nečte',
    'koupit|to buy|🛍️|[baj] – „Buy now!“ = „Kup teď!“',
    'spát|to sleep|😴|[slíp] – spíš ve „slipech“',
    'dělat|to do||[dú] – „To-do list“ = seznam úkolů',
    'rozumět|to understand||under + stand = „stát pod“ věcí a chápat ji',
  ],
  'Přídavná jména': [
    'velký|big|🐘|[big] – Big Mac je velký burger',
    'malý|small|🐭|[smól] – velikost S = small',
    'nový|new|🆕|[ňú] – New York = Nový York',
    'starý (věc)|old|🏚️|[ould] – oldies = staré hity',
    'drahý|expensive|💎|[ikspensiv] – „expenzivní“, nákladný',
    'levný|cheap|🪙|[číp] – čip je levný',
    'chutný|delicious|😋|[dilišs] – „delikátní“',
    'horký (počasí)|hot|🥵|[hot] – hot dog je horký',
    'studený (počasí)|cold|🥶|[kould] – na kohoutku C = cold',
    'dobrý|good|👍|[gud] – Good job! = Dobrá práce!',
    'špatný|bad|👎|[bed] – pozor, zní skoro jako bed (postel)',
    'zábavný|fun||[fan] – fanoušek se baví',
  ],
  'Fráze': [
    'kolik to stojí?|how much is it?|💰|how much [hau mač] = kolik',
    'kde je toaleta?|where is the toilet?|🚻|where [wér] = kde',
    'nerozumím|I don\'t understand|🤷|don\'t = do not = ne',
    'mluvíte anglicky?|do you speak English?|🇬🇧|speak = mluvit, English = angličtina',
    'tohle prosím|this one, please|👆|this = tohle, one = ten jeden',
    'jak se jmenujete?|what\'s your name?|📛|name [nejm] = jméno',
    'můžete to zopakovat?|could you repeat that?|🔁|repeat = opakovat (repetice)',
    'na zdraví!|cheers!|🥂|[čírs] – v Británii znamená i „díky“',
  ],
};

const JA = {
  'Pozdravy': [
    'ahoj, dobrý den|こんにちは|こんにちは|konnichiwa|🌤️|Pozdrav přes den. Doslova „dnešní den je…“',
    'dobré ráno|おはようございます|おはよう ございます|ohayō gozaimasu|🌅|„Ohó, jó, už je ráno!“ Kamarádům stačí おはよう.',
    'dobrý večer|こんばんは|こんばんは|konbanwa|🌆|Kon-BAN-wa: večer se schází BANda kamarádů',
    'nashledanou|さようなら|さようなら|sayōnara|👋|Loučení na delší dobu. S přáteli spíš じゃあね (džá ne).',
    'děkuji|ありがとう|ありがとう|arigatō|🙏|„Ari, dej mi gató (dortík)!“ Zdvořileji ありがとうございます.',
    'promiňte|すみません|すみません|sumimasen|🙇|Promiňte i díky – a takhle se volá číšník.',
    'ano|はい|はい|hai|✅|„Hej, ano!“',
    'ne|いいえ|いいえ|iie|❌|Zdvořilé „ne“. Japonci ho říkají neradi.',
    'dobrou noc|おやすみなさい|おやすみなさい|oyasuminasai|😴|やすみ (jasumi) = odpočinek, volno',
    'těší mě (prosím o přízeň)|よろしくお願いします|よろしく おねがいします|yoroshiku onegaishimasu|🤝|Nemá přesný překlad: „buďte ke mně laskaví“. Říká se při seznámení.',
    'prosím (nabízím)|どうぞ|どうぞ|dōzo||Když něco podáváš nebo pouštíš někoho dveřmi',
    'prosím (žádám)|お願いします|おねがいします|onegaishimasu||Když o něco žádáš: コーヒー、おねがいします',
  ],
  'Lidé a rodina': [
    'já|私|わたし|watashi||„Wata-ši“ – vata jsem já, měkká a milá',
    'ty|あなた|あなた|anata||Moc se nepoužívá – Japonci oslovují jménem + さん',
    '(můj) otec|父|ちち|chichi|👨|O vlastním tátovi. O cizím お父さん (otósan).',
    '(moje) matka|母|はは|haha|👩|„Ha-ha, máma se směje.“ O cizí お母さん (okásan).',
    'starší bratr|兄|あに|ani|👦|„Aničko, to je můj starší brácha.“',
    'starší sestra|姉|あね|ane|👧|„Áňa je starší ségra.“',
    'mladší bratr|弟|おとうと|otōto||Malý brácha troubí „tú-tú“: o-TÓ-TO',
    'mladší sestra|妹|いもうと|imōto||Malá ségra má mašli – i-MÓ-to',
    'přítel, kamarád|友達|ともだち|tomodachi|🧑‍🤝‍🧑|„Tomo dáči“ – Tomáš, kamarád z chaty',
    'člověk|人|ひと|hito|🧍|Znak 人 vypadá jako člověk na dvou nohách',
    'dítě|子供|こども|kodomo|🧒|„Ko-do-mo“ – dítě běží DOMů',
    'učitel|先生|せんせい|sensei|🧑‍🏫|I pro lékaře. Doslova „dříve narozený“.',
  ],
  'Čísla': [
    'jedna|一|いち|ichi|1️⃣|Znak 一 je jedna čárka',
    'dva|二|に|ni|2️⃣|Znak 二 jsou dvě čárky',
    'tři|三|さん|san|3️⃣|Znak 三 jsou tři čárky',
    'čtyři|四|よん|yon|4️⃣|Taky し (ši), ale to zní jako „smrt“, proto radši よん',
    'pět|五|ご|go|5️⃣|„Go!“ – start na pět',
    'šest|六|ろく|roku|6️⃣|„Šest ROKů“',
    'sedm|七|なな|nana|7️⃣|Babička (nana) má sedm vnoučat',
    'osm|八|はち|hachi|8️⃣|Jako pes Hačikó z filmu – jeho jméno opravdu začíná slovem „osm“ (はち)',
    'devět|九|きゅう|kyū|9️⃣|„Kjů“ – devět kyjů',
    'deset|十|じゅう|jū|🔟|Znak 十 je křížek – jako římské X (10), to je jen náhoda, ale dobře se pamatuje',
    'sto|百|ひゃく|hyaku|💯|„Hjaku“ – stovka',
    'tisíc|千|せん|sen||Tisíc je jako SEN',
  ],
  'Jídlo a pití': [
    'voda|水|みず|mizu|💧|„Mizu“ – voda MIZí',
    'čaj (zelený)|お茶|おちゃ|ocha|🍵|„Ó, čaj!“',
    'káva|コーヒー|コーヒー|kōhī|☕|Z angličtiny coffee – cizí slova se píšou katakanou',
    'rýže, jídlo|ご飯|ごはん|gohan|🍚|Vařená rýže i jídlo vůbec: 朝ご飯 = snídaně',
    'chléb|パン|パン|pan|🍞|Z portugalštiny pão – „pan pekař“',
    'ryba|魚|さかな|sakana|🐟|„Sakana“ – ryba v SAKu',
    'maso|肉|にく|niku|🥩|„Niku“ – masa NIKdy nemám dost',
    'vejce|卵|たまご|tamago|🥚|„TAMhle je vejce“ – i sushi tamago',
    'zelenina|野菜|やさい|yasai|🥦|„JASAné, zelenina!“',
    'ovoce|果物|くだもの|kudamono|🍇|物 (mono) = věc → „plodová věc“',
    'jablko|りんご|りんご|ringo|🍎|Zní jako Ringo Starr z Beatles (jen náhodná podobnost)',
    'pivo|ビール|ビール|bīru|🍺|Z angličtiny beer',
  ],
  'Dům': [
    'dům, domov|家|いえ|ie|🏠|Znak 家 = střecha a pod ní prasátko',
    'pokoj|部屋|へや|heya|🛋️|„HEJ, JÁ jsem v pokoji!“',
    'dveře|ドア|ドア|doa|🚪|Z angličtiny door',
    'okno|窓|まど|mado|🪟|„MÁm DO okna výhled“',
    'psací stůl|机|つくえ|tsukue||„Cukue“ – na stole je CUKr',
    'židle|椅子|いす|isu|🪑|„Isu“ – „Í, SU(n) si sedni“',
    'postel|ベッド|ベッド|beddo|🛏️|Z angličtiny bed',
    'kniha|本|ほん|hon|📖|HON na knihy v knihovně',
    'telefon|電話|でんわ|denwa|📱|電 elektřina + 話 řeč = „elektrická řeč“',
    'klíč|鍵|かぎ|kagi|🔑|Klíček v zámku cvakne: „ka-gi!“',
  ],
  'Město a cestování': [
    'nádraží|駅|えき|eki|🚉|Vlak na nádraží zasyčí: „ek-ki“',
    'vlak|電車|でんしゃ|densha|🚆|電 elektřina + 車 vůz = „elektrický vůz“',
    'auto|車|くるま|kuruma|🚗|Znak 車 je vůz shora: dvě kola a osa',
    'obchod|店|みせ|mise|🏪|Vyrážíš na MISi do obchodu',
    'nemocnice|病院|びょういん|byōin|🏥|病 nemoc + 院 ústav',
    'hotel|ホテル|ホテル|hoteru|🏨|Z angličtiny hotel',
    'letiště|空港|くうこう|kūkō|✈️|空 nebe + 港 přístav = „přístav v nebi“',
    'cesta, ulice|道|みち|michi|🛣️|„MÍČ na ulici“',
    'toaleta|トイレ|トイレ|toire|🚻|Z angličtiny toilet',
    'banka|銀行|ぎんこう|ginkō|🏦|銀 stříbro – kdysi se platilo stříbrem',
    'škola|学校|がっこう|gakkō|🏫|学 učit se + 校 škola',
    'Japonsko|日本|にほん|nihon|🗾|日 slunce + 本 původ = „země vycházejícího slunce“',
  ],
  'Čas': [
    'dnes|今日|きょう|kyō|📅|今 teď + 日 den = „tenhle den“',
    'zítra|明日|あした|ashita||„A ŠÍT TA šaty až zítra“',
    'včera|昨日|きのう|kinō||„Včera jsem byla v KINO“',
    'teď|今|いま|ima||„IMA to být teď hned!“',
    'ráno|朝|あさ|asa|☀️|„ASi je ráno, už svítá“',
    'noc, večer|夜|よる|yoru|🌃|„JO, RUch utichl, je noc“',
    'čas, hodina|時間|じかん|jikan|⏰|時 hodina + 間 mezera',
    'každý den|毎日|まいにち|mainichi||毎 každý + 日 den',
    'pondělí|月曜日|げつようび|getsuyōbi||月 = Měsíc → den Měsíce, jako anglické Monday',
    'neděle|日曜日|にちようび|nichiyōbi||日 = Slunce → den Slunce, jako anglické Sunday',
  ],
  'Barvy': [
    'červená|赤|あか|aka|🔴|„AKAce!“ – červené cedulky slev',
    'modrá|青|あお|ao|🔵|Zajímavost: zelená na semaforu se v Japonsku říká taky ao',
    'bílá|白|しろ|shiro|⚪|„ŠIRoké bílé pole sněhu“',
    'černá|黒|くろ|kuro|⚫|„KOUř je černý“ – kuro',
    'žlutá|黄色|きいろ|kiiro|🟡|色 (iro) = barva → „žlutá barva“',
    'zelená|緑|みどり|midori|🟢|Zelený likér Midori',
  ],
  'Slovesa': [
    'jíst|食べる|たべる|taberu|🍴|„TABulka u stolu je prostřená“',
    'pít|飲む|のむ|nomu|🥤|„NO, MU dej napít!“',
    'jít, jet|行く|いく|iku|🚶|Ikuzo! = „Jdeme na to!“',
    'přijít|来る|くる|kuru||KURýr právě přichází',
    'vidět, dívat se|見る|みる|miru|👀|Znak 見 má nahoře oko 目',
    'poslouchat, ptát se|聞く|きく|kiku|👂|„KIKirikí – slyšíš kohouta?“ Znak 聞 má v sobě ucho 耳.',
    'mluvit|話す|はなす|hanasu|🗣️|„HANA SUper mluví“',
    'číst|読む|よむ|yomu|📚|„JO, MU čtu pohádku“',
    'psát|書く|かく|kaku|✍️|„KAlamářem KUkám, jak píšu“',
    'koupit|買う|かう|kau|🛍️|„KAU-pit“ = koupit',
    'spát|寝る|ねる|neru|😴|„NERUšit, spím!“',
    'dělat|する|する|suru||Nejužitečnější sloveso: 勉強する = učit se',
    'rozumět|分かる|わかる|wakaru||分 = rozdělit – když věc rozložíš, porozumíš jí',
  ],
  'Přídavná jména': [
    'velký|大きい|おおきい|ōkii|🐘|„Ó, KÍ – ten je velký!“ Znak 大 je člověk s rozpaženýma rukama.',
    'malý|小さい|ちいさい|chiisai|🐭|„Čiči, malé koťátko“',
    'nový|新しい|あたらしい|atarashii|🆕|„A TARA! Je to nové!“',
    'starý (věc)|古い|ふるい|furui|🏚️|Stará FŮRA – furui',
    'drahý, vysoký|高い|たかい|takai|💎|„TAK AJ, to je drahé!“ Znamená i vysoký.',
    'levný|安い|やすい|yasui|🪙|„JASně, levné!“',
    'chutný|美味しい|おいしい|oishii|😋|„Ó, iší!“ – výkřik nad dobrým jídlem',
    'horký (počasí)|暑い|あつい|atsui|🥵|Zní jako „acuj“ – „ach, cítíš to vedro?“ Pozor: horký předmět je 熱い, čte se stejně.',
    'studený (počasí)|寒い|さむい|samui|🥶|„SÁM U ohně, protože je zima“',
    'dobrý|いい|いい|ii|👍|„Íí!“ – nadšeně',
    'špatný|悪い|わるい|warui|👎|„VARUJI tě, to je špatné!“',
    'zábavný|楽しい|たのしい|tanoshii||„TANec je zábava“',
  ],
  'Fráze': [
    'kolik to stojí?|いくらですか|いくら ですか|ikura desu ka|💰|いくら = kolik. Ikura jsou taky lososí jikry 🍣.',
    'kde je toaleta?|トイレはどこですか|トイレ は どこ ですか|toire wa doko desu ka|🚻|どこ = kde; は se tu čte „wa“',
    'nerozumím|分かりません|わかりません|wakarimasen|🤷|-masen = zápor: wakarimasu (rozumím) → wakarimasen',
    'mluvíte anglicky?|英語を話せますか|えいご を はなせますか|eigo o hanasemasu ka|🇬🇧|英語 (eigo) = angličtina',
    'tohle prosím (dejte mi)|これをください|これ を ください|kore o kudasai|👆|これ = tohle, ください = dejte mi',
    'jak se máte?|元気ですか|げんき ですか|genki desu ka||Odpověď: 元気です – mám se dobře',
    'dobrou chuť (před jídlem)|いただきます|いただきます|itadakimasu|🍱|Říká se před každým jídlem, s dlaněmi u sebe',
    'na zdraví!|乾杯|かんぱい|kanpai|🥂|Doslova „suchý pohár“ – do dna!',
  ],
};

// U abstraktních slov (pozdravy, fráze, vlastnosti) obrázek mate – „dobrý den“ není sluníčko.
const NOPIC_CATS = new Set(['Pozdravy', 'Fráze', 'Užitečné fráze', 'Čas', 'Názory', 'Minulý čas II', 'Popis věcí', 'Chutě a jídlo', 'Plány a budoucnost', 'Na návštěvě', 'Otázky a malá slova', 'Spojky a příslovce', 'Jak často a kdy']);
const NOPIC_CZ = new Set(['velký', 'malý', 'nový', 'starý (věc)', 'drahý', 'levný', 'dobrý', 'špatný', 'chutný', 'myslet', 'dát', 'vyrobit, udělat', 'pomoct', 'čekat', 'skončit', 'zeptat se', 'najít', 'otevřít', 'zavřít', 'slunečno', 'teplý', 'milý, laskavý', 'chytrý', 'milovat', 'zdravý', 'mít žízeň', 'bát se', 'nervózní', 'klidný', 'hodina', 'týden', 'minuta', 'zpráva', 'poslat', 'stáhnout', 'heslo', 'otázka', 'jazyk (řeč)', 'narodit se', 'přidat', 'syrový', 'utratit', 'šetřit, spořit', 'zdarma', 'krát (násobit)', 'rovná se', 'počítat', 'schovat', 'opravit', 'mrzne', 'mokrý', 'zmatený', 'ustaraný', 'v rozpacích, trapně', 'věk (… let)', 'bydlet, žít', 'učit se', 'pracovat', 'zrušený', 'vrátit (zboží)', 'ztratit se', 'smazat', 'přihlásit se', 'vypnout', 'hlasitost', 'barista', 'ceny rostou', 'svět', 'zákon', 'mír', 'obejmout', 'lajk, dát lajk', 'komentář', 'oznámení', 'soukromý účet']);

function build(src, lang) {
  const words = [];
  for (const [cat, list] of Object.entries(src)) {
    list.forEach((line, i) => {
      const p = line.split('|');
      const w = lang === 'en'
        ? { cz: p[0], t: p[1], pic: p[2], tip: p[3] }
        : { cz: p[0], t: p[1], kana: p[2], ro: p[3], pic: p[4], tip: p[5] };
      w.cat = cat;
      if (NOPIC_CATS.has(cat) || NOPIC_CZ.has(w.cz)) w.pic = '';
      w.id = lang + ':' + cat + ':' + i;
      words.push(w);
    });
  }
  return words;
}

// lekce kurzu navazují za základní okruhy
for (const u of COURSE.en) EN[u.unit] = u.words;
for (const u of COURSE.ja) JA[u.unit] = u.words;
// doplněná slovíčka na konec lekcí (nová id za stávajícími)
for (const [l, src] of [['en', EN], ['ja', JA]]) for (const [u, ls] of Object.entries(ADDWORDS[l])) if (src[u]) src[u] = [...src[u], ...ls]; else console.warn('ADDWORDS: neznámá lekce', l, u);
export { GRAMMAR };

export const LANGS = {
  en: { code: 'en', name: 'Angličtina', short: 'EN', words: build(EN, 'en') },
  ja: { code: 'ja', name: 'Japonština', short: '日本語', tts: 'ja-JP', words: build(JA, 'ja') },
};
export const CATS = { en: Object.keys(EN), ja: Object.keys(JA) };

// ---- Kana ----
const H_BASE = 'あいうえおかきくけこさしすせそたちつてとなにぬねのはひふへほまみむめもやゆよらりるれろわをん';
const K_BASE = 'アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲン';
const R_BASE = 'a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya yu yo ra ri ru re ro wa wo n'.split(' ');
const H_DAK = 'がぎぐげござじずぜぞだぢづでどばびぶべぼぱぴぷぺぽ';
const K_DAK = 'ガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポ';
const R_DAK = 'ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po'.split(' ');

function kanaList(base, dak) {
  return [
    ...[...base].map((c, i) => ({ c, r: R_BASE[i], dak: false })),
    ...[...dak].map((c, i) => ({ c, r: R_DAK[i], dak: true })),
  ];
}
export const KANA = { hira: kanaList(H_BASE, H_DAK), kata: kanaList(K_BASE, K_DAK) };

// Rozložení tabulky: indexy do základní řady, null = prázdné pole
export const KANA_GRID = (() => {
  const rows = [];
  for (let r = 0; r < 7; r++) rows.push([0, 1, 2, 3, 4].map(i => r * 5 + i));
  rows.push([35, null, 36, null, 37]);
  rows.push([38, 39, 40, 41, 42]);
  rows.push([43, null, null, null, 44]);
  rows.push([45, null, null, null, null]);
  return rows;
})();

export const SCENARIOS = [
  { id: 'free', name: 'Jen tak si povídat', desc: 'O čemkoli – jak se máš, co děláš, co tě baví', icon: '💬' },
  { id: 'intro', name: 'Seznámení', desc: 'Jméno, odkud jsi, čím se živíš, koníčky', icon: '🤝' },
  { id: 'cafe', name: 'V restauraci', desc: 'Objednat jídlo a pití, zeptat se, zaplatit', icon: '🍽️' },
  { id: 'way', name: 'Na ulici', desc: 'Zeptat se na cestu, dát se do řeči s kolemjdoucím', icon: '🚶' },
  { id: 'office', name: 'Na úřadě a na poště', desc: 'Formulář, pas, poslat balík, ztráty a nálezy', icon: '🏛️' },
  { id: 'shop', name: 'Nakupování', desc: 'Ceny, velikosti, vyzkoušet, zaplatit', icon: '🛍️' },
  { id: 'travel', name: 'Nádraží a letiště', desc: 'Lístek, nástupiště, zpoždění, zavazadla', icon: '🚆' },
  { id: 'hotel', name: 'Hotel', desc: 'Ubytování, rezervace, problém na pokoji', icon: '🏨' },
  { id: 'doctor', name: 'U lékaře a v lékárně', desc: 'Co tě bolí, léky, jak dlouho', icon: '🩺' },
  { id: 'friends', name: 'S kamarády', desc: 'Plány na víkend, pozvání, domluva schůzky', icon: '🎉' },
];
// Hrané situace s úkolem: AI hraje roli, ty máš splnit úkol; na konci zhodnocení (SPLNĚNO)
export const ROLEPLAYS = [
  { id: 'rp-hotel', icon: '🏨', name: 'Příjezd do hotelu', role: 'hotel receptionist', task: 'Ubytuj se: máš rezervaci na 3 noci, zeptej se na snídani a na wifi.' },
  { id: 'rp-hotel2', icon: '🛎️', name: 'Problém na pokoji', role: 'hotel receptionist', task: 'Na pokoji nefunguje topení a chybí ručníky. Domluv nápravu nebo jiný pokoj.' },
  { id: 'rp-rest', icon: '🍽️', name: 'Objednávka v restauraci', role: 'waiter', task: 'Objednej si jídlo a pití, řekni, že nejíš ořechy (alergie), a nakonec zaplať kartou.' },
  { id: 'rp-way', icon: '🗺️', name: 'Cesta do muzea', role: 'friendly local passer-by', task: 'Zeptej se, jak se dostaneš do muzea, jak je to daleko a jestli tam jede autobus.' },
  { id: 'rp-ticket', icon: '🚆', name: 'Lístek na vlak', role: 'ticket office clerk at a train station', task: 'Kup si zpáteční lístek na zítřejší ráno, zeptej se na nástupiště a jestli se přestupuje.' },
  { id: 'rp-airport', icon: '✈️', name: 'Odbavení na letišti', role: 'airline check-in agent', task: 'Odbav se: máš jeden kufr, chceš místo u okna a zeptej se, kdy začíná nástup.' },
  { id: 'rp-border', icon: '🛂', name: 'Pasová kontrola', role: 'immigration officer', task: 'Odpověz na otázky: účel cesty, jak dlouho zůstaneš, kde budeš bydlet.' },
  { id: 'rp-shop', icon: '🛍️', name: 'Vrácení zboží', role: 'shop assistant', task: 'Chceš vrátit tričko, je malé. Máš účtenku. Vyměň ho za větší velikost.' },
  { id: 'rp-market', icon: '🧺', name: 'Na trhu', role: 'market stall seller', task: 'Kup kilo jablek a kus sýra, zeptej se, jestli je to čerstvé, a zkus to trochu usmlouvat.' },
  { id: 'rp-pharm', icon: '💊', name: 'V lékárně', role: 'pharmacist', task: 'Bolí tě hlava a v krku. Popiš to, zeptej se na lék a jak často ho brát.' },
  { id: 'rp-doctor', icon: '🩺', name: 'U lékaře', role: 'doctor', task: 'Řekni, co tě bolí, od kdy, jestli máš horečku, a zeptej se, co máš dělat.' },
  { id: 'rp-dentist', icon: '🦷', name: 'Objednání k zubaři', role: 'dental clinic receptionist on the phone', task: 'Bolí tě zub. Objednej se co nejdřív a domluv si čas, který ti vyhovuje.' },
  { id: 'rp-police', icon: '👮', name: 'Ztracená peněženka', role: 'police officer', task: 'Nahlas, že ti ukradli peněženku: kde, kdy a co v ní bylo. Požádej o protokol.' },
  { id: 'rp-garage', icon: '🔧', name: 'V autoservisu', role: 'car mechanic', task: 'Auto dělá divný zvuk a svítí kontrolka. Zeptej se, kolik bude oprava stát a kdy bude hotová.' },
  { id: 'rp-flat', icon: '🏠', name: 'Prohlídka bytu', role: 'landlord showing a flat for rent', task: 'Zeptej se na nájem, energie, kauci a od kdy se můžeš nastěhovat.' },
  { id: 'rp-job', icon: '💼', name: 'Pracovní pohovor', role: 'job interviewer', task: 'Představ se, řekni, co umíš a proč tě práce zajímá, a zeptej se na pracovní dobu.' },
  { id: 'rp-date', icon: '🤝', name: 'Domluva schůzky', role: 'a friend', task: 'Domluv se s kamarádem na víkend: kdy, kde se sejdete a co budete dělat.' },
  { id: 'rp-vet', icon: '🐾', name: 'U veterináře', role: 'veterinarian', task: 'Tvůj pes nejí a je unavený. Popiš to a zeptej se, co mu je a co máš dělat.' },
];

// ---- Věty pro denní lekci ----
// Angličtina: "cz|věta"   Japonština: "cz|slova oddělená mezerou|romaji"
const SENT_EN = [
  'Mám rád(a) kávu.|I like coffee.', 'Piju vodu.|I drink water.', 'Kde je nádraží?|Where is the station?',
  'Kolik stojí to pivo?|How much is the beer?', 'Tohle je můj dům.|This is my house.', 'Můj bratr je učitel.|My brother is a teacher.',
  'Dnes je pondělí.|Today is Monday.', 'Zítra jdu do školy.|I\'m going to school tomorrow.', 'Ta kniha je nová.|The book is new.',
  'Jablko je červené.|The apple is red.', 'Mluvíte anglicky?|Do you speak English?', 'Jím chléb a vejce.|I eat bread and eggs.',
  'To auto je drahé.|The car is expensive.', 'Moje sestra čte knihu.|My sister is reading a book.', 'Hotel je velký.|The hotel is big.',
  'Kde je toaleta?|Where is the toilet?', 'Dobrou noc, mami.|Good night, mum.', 'Děkuji, je to chutné.|Thank you, it is delicious.',
  'Dnes je horko.|It is hot today.', 'Je zima.|It is cold.', 'Každý den piju čaj.|I drink tea every day.',
  'Chci koupit letenku.|I want to buy a plane ticket.', 'Rýže je levná.|The rice is cheap.', 'Kde je banka?|Where is the bank?',
  'Tohle je moje matka.|This is my mother.', 'Pokoj je malý.|The room is small.', 'Můj kamarád je tady.|My friend is here.',
  'Vlak přijede zítra.|The train arrives tomorrow.', 'Rozumím trochu anglicky.|I understand a little English.', 'Ryba je dobrá.|The fish is good.',
];
const SENT_JA = [
  'Piju vodu.|みず を のみます|mizu o nomimasu', 'Mám rád(a) kávu.|コーヒー が すき です|kōhī ga suki desu',
  'Kde je nádraží?|えき は どこ ですか|eki wa doko desu ka', 'Kolik tohle stojí?|これ は いくら ですか|kore wa ikura desu ka',
  'Tohle je můj dům.|これ は わたし の いえ です|kore wa watashi no ie desu', 'Můj starší bratr je učitel.|あに は せんせい です|ani wa sensei desu',
  'Dnes je pondělí.|きょう は げつようび です|kyō wa getsuyōbi desu', 'Zítra jdu do školy.|あした がっこう に いきます|ashita gakkō ni ikimasu',
  'Ta kniha je nová.|その ほん は あたらしい です|sono hon wa atarashii desu', 'Jablko je červené.|りんご は あかい です|ringo wa akai desu',
  'Jím rýži.|ごはん を たべます|gohan o tabemasu', 'To auto je drahé.|その くるま は たかい です|sono kuruma wa takai desu',
  'Hotel je velký.|ホテル は おおきい です|hoteru wa ōkii desu', 'Kde je toaleta?|トイレ は どこ ですか|toire wa doko desu ka',
  'Dnes je horko.|きょう は あつい です|kyō wa atsui desu', 'Každý den piju čaj.|まいにち おちゃ を のみます|mainichi ocha o nomimasu',
  'Kupuji chléb.|パン を かいます|pan o kaimasu', 'Čtu knihu.|ほん を よみます|hon o yomimasu',
  'Ryba je chutná.|さかな は おいしい です|sakana wa oishii desu', 'Kamarád přijde zítra.|ともだち は あした きます|tomodachi wa ashita kimasu',
  'Jedu vlakem.|でんしゃ で いきます|densha de ikimasu', 'Nerozumím japonsky.|にほんご が わかりません|nihongo ga wakarimasen',
  'Mluvíte anglicky?|えいご を はなせますか|eigo o hanasemasu ka', 'Tohle prosím.|これ を ください|kore o kudasai',
  'Pokoj je malý.|へや は ちいさい です|heya wa chiisai desu', 'Spím v hotelu.|ホテル で ねます|hoteru de nemasu',
  'Jsem učitel(ka).|わたし は せんせい です|watashi wa sensei desu', 'Zelenina je levná.|やさい は やすい です|yasai wa yasui desu',
  'Moje matka pije kávu.|はは は コーヒー を のみます|haha wa kōhī o nomimasu', 'Jím rybu.|さかな を たべます|sakana o tabemasu',
];
const sEn = (l, unit) => { const [cz, t] = l.split('|'); return { cz, t, unit, tokens: t.split(' ') }; };
const sJa = (l, unit) => { const [cz, t, ro] = l.split('|'); return { cz, t, ro, unit, tokens: t.split(' ') }; };
export const SENTENCES = {
  en: [...SENT_EN.map(l => sEn(l, null)), ...COURSE.en.flatMap(u => u.sents.map(l => sEn(l, u.unit))), ...Object.entries(SITSENTS.en).flatMap(([u, ls]) => ls.map(l => sEn(l, u)))],
  ja: [...SENT_JA.map(l => sJa(l, null)), ...COURSE.ja.flatMap(u => u.sents.map(l => sJa(l, u.unit))), ...Object.entries(SITSENTS.ja).flatMap(([u, ls]) => ls.map(l => sJa(l, u)))],
};
