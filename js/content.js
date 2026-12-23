// ============================================================
//  TENHLE SOUBOR UPRAV. Všechny texty a nastavení jsou tady.
//
//  type:
//    quote   – text (+ volitelně sign)
//    photo   – image, text (popisek)
//    coupon  – title, text  (dá se "uplatnit")
//    song    – text, link: { url, label }
//    letter  – text (odstavce odděl prázdným řádkem), sign
//    game    – game: catch | memory | snowman | jump | puzzle |
//                    spotter | wordle | lights | quiz | cipher | decorate
//              text = zadání hry
//              cipher: message = tajná zpráva, shift = klíč (1–25), sign
//
//  Řádky označené TODO jsou ty, které by měly být osobní.
// ============================================================

export const CONFIG = {
  name: "Ana",
  year: 2026,
  allowPreview: false, // false = na hostovaném webu nejde přeskakovat přes ?all=1 / ?day=N (u tebe na localhostu to funguje vždy)
  eyebrow: "Prosinec 2026",
  music: true,       // false = bez hudby a bez tlačítka
  musicFile: "",     // prázdné = vestavěné koledy; nebo cesta k vlastnímu souboru, např. "music/hudba.mp3" (pozor na autorská práva)
  title: "Adventní kalendář",
};

export const DAYS = {
  1: {
    type: "game", game: "decorate", title: "Stromek z paměti",
    text: "Chvíli uvidíš ozdobený stromek. Pak zmizí a ty ho postavíš zpátky.",
  },

  2: {
    type: "game", game: "catch", title: "Chytej dárky",
    text: "Posouvej košík prstem (nebo šipkami). Chyť 12 dárků. Rampouchům se vyhýbej, ubírají bod.",
  },

  3: {
    type: "song", title: "Písnička č. 1",
    text: "Písnička na zlepšení dne", // TODO: vyber písničku
    link: { url: "https://open.spotify.com/track/34SmeLfioYRyH8t6Fig5Wj?si=3c2a736c1c9e4980", label: "Pustit" }, // TODO: vlož odkaz
  },

  4: {
    type: "game", game: "memory", title: "Pexeso",
    text: "Najdi všechny dvojice.",
    // images: ["photos/m1.jpg", "photos/m2.jpg", "photos/m3.jpg", "photos/m4.jpg", "photos/m5.jpg", "photos/m6.jpg"],  // volitelně vlastní fotky místo ikon
  },

  5: {
    type: "photo", title: "Jel bych na výlet",
    image: "photos/05.jpg", // TODO: dej sem fotku
    text: "Mám tě moc rád.", // TODO
  },

  6: {
    type: "game", game: "snowman", title: "Mikuláš",
    text: "Dnes je Mikuláš a sníh se hodí. Přetáhni části na obrysy a postav sněhuláka.",
  },

  7: {
    type: "coupon", title: "Houska se sýrem",
    text: "1x pozvání na housku se sýrem a kávu + předcházející/následovní aktivitu dle výběru",
  },

  8: {
    type: "game", game: "quiz", title: "Jak dobře mě znáš",
    text: "Pár otázek o nás. Špatné odpovědi se nepočítají jako chyba, jen jako zajímavý názor.",
    // TODO: uprav otázky a správné odpovědi (answer: 0 = první možnost, 1 = druhá, 2 = třetí)
    questions: [
      { q: "Jaký je můj ofiko osobák na 400m?", options: ["57.56", "57.29", "56.89"], answer: 1, right: "Správně", wrong: "Špatně, správně je 57.29" },
      { q: "Co je můj oblíbený trénink?", options: ["ANP", "Cirkus", "Poska"], answer: 0, right: "Správně, to bylo docela jasný.", wrong: "No jestli jsi tohle popletla, tak mě moc neznáš :(" },
      { q: "Co jsou mé oblíbené hory?", options: ["Alpy", "Krušky", "Krkonoše"], answer: 1, right: "Správně, Jizerky by taky byly dobrá volba", wrong: "Je pravda, že mám rád jakýkoliv hory" },
      { q: "Kolik párů běžeckých bot mám aktuálně v rotaci (tretry se taky počítají)?", options: ["5", "10", "6"], answer: 1, right: "Úplně správně by bylo n+1", wrong: "Špatně, nikdy nemůžeš mít moc bot" },
    ],
  },

  9: {
    type: "quote", title: " Milá Áňo,",
    text: "Doufám že tě mé psací skills neodradí, protože jetli mi něco nejde tak je to psát slohovky a ještě k tomu o citech. Nevim moc o čem ti napsat jelikož jsme spolu včera byli celý den, což jsem si moc užil. A doufám že ty taky. Ale byl jsem inspirován tvým deníkem tak tu zkusím sepsat něco ať si taky můžeš přečíst jak moc nadšen jsem že jsem s tebou. Já totiž ani ve svých snech (které si nepamatuji) nedoufal že budu chodit s někym tak super se kterym budu moct dělat všechny svý koníčky a průměrný rande bude sportovní výkon co by většina populace nezvládla. A hlavně se s tebou cítím prostě moc kofortně a dobře a hezky se mi s tebou povídá prakticky o čemkoliv. Ty jsi podle mě totiž vůbec neuvědomuješ jak moc stoupla moje kvalita života od doby co jsme spolu. Jediná věc co se zhoršila je můj čas strávený na instagramu jelikož si s tebou furt píšu takže to ani nepočítám jako špatnou věc. Jo a taky jsi mě představila housku se sýrem což je fakt dobrá věc. A ještě je gazilon důvodů ktrý mi teď momentálně nejdou zformulovat ale já už musim jít spinkat jelikož je strašně pozdě. Reklamace pravopisu nepřijímám jsem rád že jsem ze sebe dostal alespoň trochu smysl dávající věty. \nMám tě moc rád.", // TODO
    sign: "Oskar",
  },

  10: {
    type: "game", game: "jump", title: "Sob",
    text: "Čtyřstovka se sobem. Klepnutí je skok, podržení vyšší skok. Nárazy tě nezastaví, jen stojí čas.",
  },

  11: {
    type: "song", title: "Písnička na dnešek",
    text: "Ty si to nebudeš moct pustit v buse. Měla by sis koupit sluchátka.", // TODO: vyber písničku
    link: { url: "https://open.spotify.com/track/7nQ7XPVDTt6qyFxBlxh9Xu?si=ab4b7037053646dc", label: "Pustit" }, // TODO: vlož odkaz
  },

  12: {
    type: "game", game: "cipher", title: "Tajná zpráva",
    text: "Zpráva je zašifrovaná. Na kole je vidět, které písmeno se skrývá pod kterým. Najdi správný posun a potvrď ho.",
    message: "Snad to nebylo moc lehký, Mám tě moc rád", // šifruje se bez diakritiky, po rozluštění se ukáže správně
    shift: 20, // klíč, 1–25
    sign: "Oskar",
  },

  13: {
    type: "game", game: "puzzle", title: "Puzzle",
    image: "photos/13.jpg", // TODO: fotka na puzzle (když chybí, vygeneruje se náhradní obrázek)
    text: "Posunuj dílky, ať z toho zase vznikne obrázek. Tahnout můžeš i prstem. Po první výhře se dá zkusit těžší verze.",
  },

  14: {
    type: "game", game: "quiz", title: "Kvíz č. 2",
    text: "Druhé kolo. Tentokrát trochu těžší.",
    // TODO: zkontroluj otázky (answer: 0 = první možnost, 1 = druhá, 2 = třetí)
    questions: [
      { q: "Kolikrát jsem byl v Rumunsku?", options: ["3x", "2x", "1x"], answer: 1, right: "Správně.", wrong: "Špatně." },
      { q: "Kolik přibližně wattů ušetří aero ponožky?", options: ["5", "20", "50"], answer: 0, right: "Správně. Kéž by to bylo víc.", wrong: "Bohužel ne, ale kéž by." },
      { q: "Kolik nejvíc jsem udělal kroků za den?", options: ["60k", "100k", "50k"], answer: 2, right: "Je to tak, 49 850 přesně.", wrong: "Špatně, ale snad to někdy dám." },
      { q: "Co je můj nejméně oblíbený cvik v posilovně?", options: ["Bench", "Výpady", "Dřep s konstrukcí"], answer: 1, right: "Správně.", wrong: "Špatně, správně jsou výpady." },
    ],
  },

  15: {
    type: "game", game: "spotter", title: "Najdi odlišnou vločku",
    text: "Mezi vločkami je jedna jiná. Najdi ji. Osm kol, pokaždé víc vloček a menší rozdíl. Špatné klepnutí přidá dvě vteřiny.",
  },

  16: {
    type: "game", game: "quiz", title: "Kvíz č. 3",
    text: "Třetí kolo.",
    // TODO: uprav otázky a správné odpovědi (answer: 0 = první možnost, 1 = druhá, 2 = třetí)
    questions: [
      { q: "Jak se jmenuje advokátní kancelář mého táty?", options: ["Plavec & partners", "Plavec AK", "Law Plavec"], answer: 0, right: "Správně neboli zkráceně PPAK.", wrong: "Špatně, ale nejlepší by bylo něco jako Swimmer's law." },
      { q: "Co je moje oblíbená barva?", options: ["Červená", "Zelená", "Růžová"], answer: 1, right: "Červenou už nechci víc a modrá se mi protiví. Jen zelená to může být tydydudu.", wrong: "Červenou už nechci víc a modrá se mi protiví. Jen zelená to může být tydydudu." },
      { q: "Kolik zubů moudrosti mám?", options: ["2", "1", "4"], answer: 0, right: "Správně.", wrong: "Špatně." },
      { q: "Kolik mám bratranců a sestřenic?", options: ["2-7", "6-4", "3-4"], answer: 0, right: "Je to tak, docela čučím, že to víš.", wrong: "Špatně, ale já sám to musel dlouze počítat." },
      { q: "Jak moc tě mám rád?", options: ["Vůbec", "Jen malinko", "Moc"], answer: 2, right: "Jsi nejlepší.", wrong: "To abych ti to začal víc říkat." },
    ],
  },

  17: {
    type: "photo", title: "Šel bych zase bruslit někdy, ať tě to pořádně naučíme",
    image: "photos/17.jpeg",
    text: "Mám tě rád.",
  },

  18: {
    type: "game", game: "wordle", title: "Slovo dne",
    word: "TUŇÁK", // 5 písmen, můžeš s diakritikou (hádá se bez ní)
    text: "Uhodni slovo o pěti písmenech. Šest pokusů.",
  },

  19: {
    type: "song", title: "Písnička č. 3",
    text: "Doufám, že si dobře pamatuju, že je to tvoje oblíbená. Omlouvám se za zpoždění :) Mám tě rád.",
    link: { url: "https://open.spotify.com/track/5R0NhmTTImiueyO4iswYUI?si=7b077a0126324aae", label: "Pustit" },
  },

  20: {
    type: "game", game: "lights", title: "Rozsviť stromek",
    text: "Sleduj, jak žárovky blikají, a zopakuj pořadí. Pořadí se každé kolo prodlouží a zrychlí. Když se spleteš, pustí se to znovu.",
  },

  21: {
    type: "song", title: "Na vlásku",
    text: "Někdy si to můžeme pustit. Bohužel toto políčko bude fungovat jen u mě na počítači.",
    link: { url: "https://www.disneyplus.com/cs-cz/browse/entity-197d29a0-7a57-4eca-afa9-da1c050c5abe", label: "Pustit film" },
  },

  22: {
    type: "game", game: "quiz", title: "Kvíz č. 4",
    text: "Čtvrté kolo.",
    questions: [
      { q: "Kolik nejvíc km jsem uběhl za měsíc?", options: ["400", "350", "380"], answer: 0, right: "Správně.", wrong: "Špatně." },
      { q: "Kolik mobilů jsem vystřídal za poslední 3 roky?", options: ["6", "4", "5"], answer: 2, right: "Správně.", wrong: "Špatně." },
      { q: "Jak dlouhé mám hůlky na běžky?", options: ["180", "175", "170"], answer: 1, right: "Správně.", wrong: "Špatně." },
      { q: "Co je moje oblíbená písnička na řízení elektroauta?", options: ["Im machine", "AKM", "Tři přání"], answer: 1, right: "Toto je elektro.", wrong: "Špatně." },
    ],
  },

  23: {
    type: "song", title: "Nazdar",
    text: "Hrozně bych ti chtěl napsat nějakej hezkej dopis, ale moje múza potřebuje taper před Štědrým dnem, takže máš smůlu. ;-) Ale v rámci rozcvičení ti alespoň poděkuju za hezkej výlet a řeknu ti, že tě mám moc rád. Plus tu pro tebe mám písničku.",
    link: { url: "https://open.spotify.com/track/1rTRz8mFlFszwN2sQXBCK8?si=e4244b8837b341eb", label: "Pustit" },
  },

  24: {
    type: "letter", title: "Štědrý den",
    text: "Ahojda Áňo,\n v první řadě ti přeju krásné Vánoce. No a nevim moc dál co dřív. Takže v random pořadí pokračujeme. Díky za tenhle rok nejen za tu krátkou část co jsme spolu tak i za tu kdy jsem spolu nebyli jelikož ta byla taky fajn. Taky ti chci poděkovat za hezký výlet do Pece, já si ho moc užil, ikdyž neskončil 100% podle představ. Ale tak alespoň jsme se poznali víc v situacích kde věci nejdou úplně podle plánu. Dále bych ti chtěl říct že tě mám moc rád. Cítím se s tebou fakt dobře ať děláme cokoliv a nejradši bych s tebou dělal všechno a furt. Sice nejsem a ještě asi chvilku nebudu ready ti říc, že tě miluju, ale jak jsem řikal tak all the signs are there. Nejradši bych byl celý den s tebou a pokud nejsem tak mi chybíš a těšim se až se zase uvidíme. No a v nemoslední řadě doufám že sis tenhle můj nápad s adventím kalendářem užila já jsem si ho totiž užil dělat. Člověk si totiž u psaní hezký urovná myšlenky co a jak má. Ještě mě napadlo tady na konec dopísku udělat rychlí qvíz jelikož ty mě baví nejvíc :)", // TODO
    sign: "Tvůj Oskar",
    quizIntro: "A teď ten kvíz.", // TODO
    // TODO: kvíz na konci dopisu (answer: 0 = první možnost, 1 = druhá, 2 = třetí)
    questions: [
      { q: "Kolik pravopisných chyb se mi povedlo natropit v dopísku?", options: ["0", "18", "29"], answer: 2, right: "Správně, bohužel.", wrong: "No bylo to kapku víc." }, // TODO
      { q: "Kolik dřevěných jídelních nástrojů jsem už vyřezal?", options: ["14", "12", "11"], answer: 1, right: "Sám bych tipoval míň.", wrong: "Špatně" }, // TODO
      { q: "Co je má oblíbená knížka?", options: ["Harry Potter", "Motýlek", "Karpatské hry"], answer: 2, right: "Správně, ale všchny bych považoval za oblíbený", wrong: "Špatně, ale vzásadě ne všechny jsou super" }, // TODO
    ],
  },
}; 