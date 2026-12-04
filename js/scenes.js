// Poslechové scénky a krátké příběhy ke čtení.
// Scénka: řádky [mluvčí 'a'|'b', text, český překlad (, romaji u JA)], otázky [otázka, [možnosti], index správné].
// Příběh: věty z dvojic [slovo, překlad]; u JA navíc romaji celé věty.

export const SCENES = {
  en: [
    { id: 'cafe', title: 'V kavárně', pic: '☕', lines: [
      ['a', 'Hi! What can I get you?', 'Ahoj! Co si dáte?'],
      ['b', "Can I have a cappuccino, please?", 'Můžu dostat cappuccino, prosím?'],
      ['a', 'Sure. Small or large?', 'Jistě. Malé, nebo velké?'],
      ['b', 'Large, please. And a piece of chocolate cake.', 'Velké, prosím. A kousek čokoládového dortu.'],
      ['a', 'Is that to have here or to take away?', 'Bude to tady, nebo s sebou?'],
      ['b', 'To have here.', 'Tady.'],
      ['a', "That's seven pounds fifty.", 'To je sedm liber padesát.'],
      ['b', 'Here you are. Thank you!', 'Tady máte. Děkuju!'],
    ], qs: [
      ['Jakou kávu si objednává?', ['espresso', 'cappuccino', 'latte'], 1],
      ['Co si dá k tomu?', ['muffin', 'sušenku', 'čokoládový dort'], 2],
      ['Kolik to stojí?', ['7,50 liber', '5,70 liber', '17,50 liber'], 0],
    ] },
    { id: 'hotel', title: 'Na recepci hotelu', pic: '🏨', lines: [
      ['a', 'Good evening. How can I help you?', 'Dobrý večer. Jak vám můžu pomoct?'],
      ['b', 'Hello, I have a reservation. My name is Nováková.', 'Dobrý den, mám rezervaci. Jmenuju se Nováková.'],
      ['a', 'Let me check… Yes, a double room for three nights.', 'Podívám se… Ano, dvoulůžkový pokoj na tři noci.'],
      ['b', 'That\'s right. Is breakfast included?', 'Přesně tak. Je v tom snídaně?'],
      ['a', 'Yes, breakfast is from seven to ten.', 'Ano, snídaně je od sedmi do deseti.'],
      ['b', 'Great. And what\'s the Wi-Fi password?', 'Skvělé. A jaké je heslo k wifi?'],
      ['a', 'It\'s on your key card. Your room is on the fourth floor.', 'Je na vaší kartě od pokoje. Pokoj máte ve čtvrtém patře.'],
    ], qs: [
      ['Na kolik nocí je rezervace?', ['dvě', 'tři', 'čtyři'], 1],
      ['Kdy je snídaně?', ['6–9', '7–10', '8–11'], 1],
      ['Ve kterém patře je pokoj?', ['ve třetím', 've čtvrtém', 'v pátém'], 1],
    ] },
    { id: 'way', title: 'Cesta na nádraží', pic: '🚉', lines: [
      ['b', 'Excuse me, how do I get to the station?', 'Promiňte, jak se dostanu na nádraží?'],
      ['a', 'Go straight on and turn left at the traffic lights.', 'Jděte rovně a na semaforu zahněte doleva.'],
      ['b', 'Left at the lights. Is it far?', 'Na semaforu doleva. Je to daleko?'],
      ['a', 'No, it\'s about five minutes on foot.', 'Ne, je to asi pět minut pěšky.'],
      ['a', 'It\'s opposite the big supermarket.', 'Je to naproti velkému supermarketu.'],
      ['b', 'Thank you so much!', 'Moc vám děkuju!'],
      ['a', 'You\'re welcome. Have a nice day!', 'Není zač. Hezký den!'],
    ], qs: [
      ['Kam má zahnout na semaforu?', ['doprava', 'doleva', 'nikam, rovně'], 1],
      ['Jak je to daleko?', ['5 minut pěšky', '15 minut pěšky', '5 minut autem'], 0],
      ['Co je naproti nádraží?', ['kostel', 'park', 'supermarket'], 2],
    ] },
    { id: 'doctor', title: 'U lékaře', pic: '🩺', lines: [
      ['a', 'Good morning. What seems to be the problem?', 'Dobré ráno. Co vás trápí?'],
      ['b', 'I\'ve had a headache and a sore throat since Monday.', 'Od pondělí mě bolí hlava a v krku.'],
      ['a', 'Do you have a temperature?', 'Máte teplotu?'],
      ['b', 'Yes, a little. About thirty-eight.', 'Ano, trochu. Asi osmatřicet.'],
      ['a', 'It\'s probably a cold. Drink a lot and stay in bed for two days.', 'Asi je to nachlazení. Hodně pijte a dva dny zůstaňte v posteli.'],
      ['a', 'Take these pills three times a day.', 'Berte tyhle tablety třikrát denně.'],
      ['b', 'Thank you, doctor.', 'Děkuju, pane doktore.'],
    ], qs: [
      ['Co pacienta bolí?', ['záda a nohy', 'hlava a v krku', 'břicho'], 1],
      ['Jak dlouho má zůstat v posteli?', ['jeden den', 'dva dny', 'týden'], 1],
      ['Kolikrát denně má brát tablety?', ['jednou', 'dvakrát', 'třikrát'], 2],
    ] },
  ],
  ja: [
    { id: 'cafe', title: 'V kavárně', pic: '☕', lines: [
      ['a', 'いらっしゃいませ。ごちゅうもん は?', 'Vítejte. Co si dáte?', 'irasshaimase. gochūmon wa?'],
      ['b', 'コーヒー を ひとつ ください。', 'Jednu kávu, prosím.', 'kōhī o hitotsu kudasai.'],
      ['a', 'ホット と アイス、どちら に しますか。', 'Horkou, nebo ledovou?', 'hotto to aisu, dochira ni shimasu ka.'],
      ['b', 'アイス で おねがいします。', 'Ledovou, prosím.', 'aisu de onegaishimasu.'],
      ['a', 'てんない で おめしあがり ですか。', 'Budete to jíst tady?', 'tennai de omeshiagari desu ka.'],
      ['b', 'いいえ、もちかえり で。', 'Ne, s sebou.', 'iie, mochikaeri de.'],
      ['a', 'よんひゃく ごじゅう えん です。', 'To bude 450 jenů.', 'yonhyaku gojū en desu.'],
    ], qs: [
      ['Co si objednává?', ['čaj', 'kávu', 'džus'], 1],
      ['Horkou, nebo ledovou?', ['horkou', 'ledovou'], 1],
      ['Kolik to stojí?', ['540 jenů', '450 jenů', '405 jenů'], 1],
    ] },
    { id: 'konbini', title: 'V obchodě konbini', pic: '🏪', lines: [
      ['a', 'いらっしゃいませ。', 'Vítejte.', 'irasshaimase.'],
      ['a', 'おべんとう は あたためますか。', 'Mám vám bento ohřát?', 'obentō wa atatamemasu ka.'],
      ['b', 'はい、おねがいします。', 'Ano, prosím.', 'hai, onegaishimasu.'],
      ['a', 'ふくろ は ごりよう ですか。', 'Budete chtít tašku?', 'fukuro wa goriyō desu ka.'],
      ['b', 'いいえ、だいじょうぶ です。', 'Ne, to je v pořádku.', 'iie, daijōbu desu.'],
      ['a', 'ろっぴゃく はちじゅう えん です。', 'To bude 680 jenů.', 'roppyaku hachijū en desu.'],
      ['b', 'カード で おねがいします。', 'Kartou, prosím.', 'kādo de onegaishimasu.'],
    ], qs: [
      ['Co prodavač nabízí ohřát?', ['polévku', 'bento', 'kávu'], 1],
      ['Chce zákazník tašku?', ['ano', 'ne'], 1],
      ['Jak platí?', ['hotově', 'kartou', 'telefonem'], 1],
    ] },
    { id: 'eki', title: 'Na nádraží', pic: '🚉', lines: [
      ['b', 'すみません、とうきょう えき は どこ です か。', 'Promiňte, kde je stanice Tokio?', 'sumimasen, tōkyō eki wa doko desu ka.'],
      ['a', 'この みち を まっすぐ いって ください。', 'Jděte touhle ulicí rovně.', 'kono michi o massugu itte kudasai.'],
      ['a', 'つぎ の しんごう を みぎ に まがって ください。', 'Na dalším semaforu zahněte doprava.', 'tsugi no shingō o migi ni magatte kudasai.'],
      ['b', 'とおい です か。', 'Je to daleko?', 'tōi desu ka.'],
      ['a', 'いいえ、あるいて じゅっぷん ぐらい です。', 'Ne, pěšky asi deset minut.', 'iie, aruite juppun gurai desu.'],
      ['b', 'ありがとう ございます。', 'Děkuji.', 'arigatō gozaimasu.'],
    ], qs: [
      ['Kam má zahnout?', ['doleva', 'doprava', 'nikam'], 1],
      ['Jak dlouho to trvá pěšky?', ['asi 5 minut', 'asi 10 minut', 'asi 20 minut'], 1],
    ] },
    { id: 'jikoshokai', title: 'Seznámení', pic: '🤝', lines: [
      ['a', 'はじめまして。たなか です。', 'Těší mě. Jsem Tanaka.', 'hajimemashite. tanaka desu.'],
      ['b', 'はじめまして。アンナ です。チェコ から きました。', 'Těší mě. Jsem Anna. Přijela jsem z Česka.', 'hajimemashite. anna desu. cheko kara kimashita.'],
      ['a', 'にほん は はじめて です か。', 'Jste v Japonsku poprvé?', 'nihon wa hajimete desu ka.'],
      ['b', 'はい、はじめて です。にほんご を べんきょう して います。', 'Ano, poprvé. Učím se japonsky.', 'hai, hajimete desu. nihongo o benkyō shite imasu.'],
      ['a', 'にほんご が じょうず です ね。', 'Mluvíte japonsky moc hezky.', 'nihongo ga jōzu desu ne.'],
      ['b', 'いいえ、まだまだ です。', 'Ale kdepak, ještě to nic není.', 'iie, madamada desu.'],
    ], qs: [
      ['Odkud je Anna?', ['z Japonska', 'z Česka', 'z Anglie'], 1],
      ['Je v Japonsku poprvé?', ['ano', 'ne'], 0],
    ] },
  ],
};

export const STORIES = {
  en: [
    { id: 'morning', title: 'Moje ráno', pic: '🌅', sents: [
      [['I', 'já'], ['get up', 'vstávám'], ['at', 'v'], ['seven', 'sedm'], ["o'clock.", 'hodin']],
      [['First,', 'nejdřív'], ['I', 'já'], ['have', 'dám si'], ['a', '(člen)'], ['shower.', 'sprchu']],
      [['Then', 'pak'], ['I', 'já'], ['make', 'udělám'], ['coffee', 'kávu'], ['and', 'a'], ['toast.', 'topinku']],
      [['My', 'můj'], ['cat', 'kocour'], ['is', 'je'], ['always', 'vždycky'], ['hungry', 'hladový'], ['in', 'po'], ['the', '(člen)'], ['morning.', 'ránu']],
      [['I', 'já'], ['leave', 'odcházím'], ['home', 'z domu'], ['at', 'v'], ['half', 'půl'], ['past', 'po'], ['eight.', 'osmé']],
    ] },
    { id: 'trip', title: 'Výlet k moři', pic: '🏖️', sents: [
      [['Last', 'minulé'], ['summer', 'léto'], ['we', 'my'], ['went', 'jsme jeli'], ['to', 'k'], ['the', '(člen)'], ['sea.', 'moři']],
      [['The', '(člen)'], ['water', 'voda'], ['was', 'byla'], ['warm', 'teplá'], ['and', 'a'], ['clear.', 'průzračná']],
      [['Every', 'každý'], ['day', 'den'], ['we', 'jsme'], ['swam', 'plavali'], ['and', 'a'], ['ate', 'jedli'], ['fresh', 'čerstvé'], ['fish.', 'ryby']],
      [['One', 'jeden'], ['evening', 'večer'], ['we', 'jsme'], ['saw', 'viděli'], ['a', '(člen)'], ['beautiful', 'krásný'], ['sunset.', 'západ slunce']],
      [['I', 'já'], ['want', 'chci'], ['to', '(k infinitivu)'], ['go', 'jet'], ['back', 'zpátky'], ['next', 'příští'], ['year.', 'rok']],
    ] },
    { id: 'friend', title: 'Nová kamarádka', pic: '🧑‍🤝‍🧑', sents: [
      [['My', 'moje'], ['new', 'nová'], ['friend', 'kamarádka'], ['is', 'je'], ['called', 'jmenuje se'], ['Emma.', 'Emma']],
      [['She', 'ona'], ['is', 'je'], ['from', 'z'], ['Scotland.', 'Skotska']],
      [['She', 'ona'], ['loves', 'miluje'], ['dogs', 'psy'], ['and', 'a'], ['old', 'staré'], ['films.', 'filmy']],
      [['On', 'v'], ['Sundays', 'neděle'], ['we', 'my'], ['often', 'často'], ['go', 'chodíme'], ['for', 'na'], ['a', '(člen)'], ['walk.', 'procházku']],
      [['She', 'ona'], ['is', 'je'], ['teaching', 'učí'], ['me', 'mě'], ['English', 'anglické'], ['songs.', 'písničky']],
    ] },
  ],
  ja: [
    { id: 'asa', title: 'Moje ráno', pic: '🌅', sents: [
      { ro: 'watashi wa maiasa shichiji ni okimasu.', w: [['わたし', 'já'], ['は', '(téma)'], ['まいあさ', 'každé ráno'], ['しちじ', 'v sedm hodin'], ['に', '(čas)'], ['おきます。', 'vstávám']] },
      { ro: 'asagohan ni pan o tabemasu.', w: [['あさごはん', 'snídaně'], ['に', '(k)'], ['パン', 'chléb'], ['を', '(předmět)'], ['たべます。', 'jím']] },
      { ro: 'sorekara kōhī o nomimasu.', w: [['それから', 'potom'], ['コーヒー', 'káva'], ['を', '(předmět)'], ['のみます。', 'piju']] },
      { ro: 'hachiji ni densha de kaisha ni ikimasu.', w: [['はちじ', 'v osm hodin'], ['に', '(čas)'], ['でんしゃ', 'vlak'], ['で', '(čím)'], ['かいしゃ', 'firma'], ['に', '(kam)'], ['いきます。', 'jedu']] },
    ] },
    { id: 'sakura', title: 'Pod sakurami', pic: '🌸', sents: [
      { ro: 'haru ni tomodachi to kōen ni ikimashita.', w: [['はる', 'jaro'], ['に', '(čas)'], ['ともだち', 'kamarád'], ['と', 's'], ['こうえん', 'park'], ['に', '(kam)'], ['いきました。', 'šel jsem']] },
      { ro: 'sakura ga totemo kirei deshita.', w: [['さくら', 'sakura'], ['が', '(podmět)'], ['とても', 'velmi'], ['きれい', 'krásná'], ['でした。', 'byla']] },
      { ro: 'sakura no shita de obentō o tabemashita.', w: [['さくら', 'sakura'], ['の', '(čí)'], ['した', 'pod'], ['で', '(kde)'], ['おべんとう', 'bento'], ['を', '(předmět)'], ['たべました。', 'jedli jsme']] },
      { ro: 'tanoshikatta desu.', w: [['たのしかった', 'bylo to zábavné'], ['です。', '(zdvořile)']] },
    ] },
    { id: 'neko', title: 'Moje kočka', pic: '🐈', sents: [
      { ro: 'uchi ni neko ga imasu.', w: [['うち', 'doma'], ['に', '(kde)'], ['ねこ', 'kočka'], ['が', '(podmět)'], ['います。', 'je (živá)']] },
      { ro: 'namae wa momo desu.', w: [['なまえ', 'jméno'], ['は', '(téma)'], ['もも', 'Momo (broskev)'], ['です。', 'je']] },
      { ro: 'momo wa sakana ga daisuki desu.', w: [['もも', 'Momo'], ['は', '(téma)'], ['さかな', 'ryba'], ['が', '(co)'], ['だいすき', 'moc ráda má'], ['です。', '(zdvořile)']] },
      { ro: 'yoru wa watashi no beddo de nemasu.', w: [['よる', 'v noci'], ['は', '(téma)'], ['わたし', 'já'], ['の', 'můj'], ['ベッド', 'postel'], ['で', 'v (kde)'], ['ねます。', 'spí']] },
    ] },
  ],
};
