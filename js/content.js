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
//              cipher: message = tajná zpráva, shift = klíč (1–25), hint = nápověda, sign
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
    text: "1x pozvání na housku se sýrem a kávu + předcházející/následovná aktivita dle výběru",
  },

  8: {
    type: "game", game: "quiz", title: "Jak dobře mě znáš",
    text: "Pár otázek o nás. Špatné odpovědi se nepočítají jako chyba, jen jako zajímavý názor.",
    // TODO: uprav otázky a správné odpovědi (answer = index od 0)
    questions: [
      { q: "Kdo z nás dvou častěji řekne „ještě pět minut“?", options: ["Já", "Ty", "Oba, je to problém"], answer: 2, right: "Přesně. Budík nás oba nenávidí.", wrong: "Hezký pokus. Správně: oba." },
      { q: "Co je u nás vždycky dobrý nápad?", options: ["Jít spát brzo", "Něco dobrého k jídlu", "Uklízet o víkendu"], answer: 1, right: "Jasně.", wrong: "Ne. Jídlo vyhrává vždycky." },
      { q: "Kdo z nás by přežil první den zombie apokalypsy?", options: ["Já, díky svým schopnostem", "Ty, díky tomu, že se mnou nepůjdeš", "Nikdo, protože bychom se hádali o plán"], answer: 2, right: "Správně. Ale hádali bychom se roztomile.", wrong: "Optimista. Správně: nikdo." },
      { q: "Kolik filmů jsme dokoukali do konce bez usnutí?", options: ["Všechny", "Většinu", "Na tohle se neptej"], answer: 2, right: "Mlčím jako hrob.", wrong: "Moc štědré. Správně: neptej se." },
    ],
  },

  9: {
    type: "quote", title: "Tři důvody",
    text: "Kdybych měl sepsat všechny důvody, proč je dobrý nápad být s tebou, skončil bych o půlnoci a stejně bych neměl hotovo.\n\nTak aspoň tři:\n1. Smích.\n2. Klid, který kolem sebe máš.\n3. Že mě necháš být sám sebou.", // TODO
    sign: "Oskar",
  },

  10: {
    type: "game", game: "jump", title: "Sob",
    text: "Klepni na obrazovku (nebo mezerník) a přeskoč závěje. Doběhni do cíle. Nárazy bolí jen trochu.",
  },

  11: {
    type: "song", title: "Písnička na dnešek",
    text: "Tohle mi připomíná tebe. Pusť si to se sluchátky a nikam nespěchej.", // TODO: vyber písničku
    link: { url: "https://open.spotify.com/", label: "Pustit" }, // TODO: vlož odkaz
  },

  12: {
    type: "game", game: "cipher", title: "Tajná zpráva",
    text: "Zpráva je zašifrovaná. Najdi správný posun abecedy a přečti si ji.",
    message: "Jsi nejlepší část mého týdne. Tohle je jen kostra, napiš sem něco svého.", // TODO: tvoje zpráva (šifruje se bez diakritiky, po rozluštění se ukáže správně)
    shift: 7, // TODO: klíč, 1–25
    hint: "Nápověda: klíč je číslo, které k nám patří. (doplň vlastní)", // TODO
    sign: "Oskar",
  },

  13: {
    type: "game", game: "puzzle", title: "Puzzle",
    image: "photos/13.jpg", // TODO: fotka na puzzle (když chybí, vygeneruje se náhradní obrázek)
    text: "Posunuj dílky, ať z toho zase vznikne obrázek.",
  },

  14: {
    type: "song", title: "Písnička č. 2",
    text: "Dnes bez proslovu. Jen tohle.", // TODO
    link: { url: "https://open.spotify.com/", label: "Pustit" }, // TODO
  },

  15: {
    type: "game", game: "spotter", title: "Najdi odlišnou vločku",
    text: "Mezi vločkami je jedna jiná. Najdi ji. Pět kol, pokaždé víc vloček.",
  },

  16: {
    type: "coupon", title: "Masáž",
    text: "Záda, ramena nebo nohy. Délka: dokud neusnu já.",
  },

  17: {
    type: "photo", title: "Tohle se povedlo",
    image: "photos/17.jpg", // TODO
    text: "Doplň popisek.", // TODO
  },

  18: {
    type: "game", game: "wordle", title: "Slovo dne",
    word: "KAKAO", // 5 písmen, můžeš s diakritikou (hádá se bez ní)
    text: "Uhodni slovo o pěti písmenech. Šest pokusů. Nápověda: bez toho by zima nebyla zima.",
  },

  19: {
    type: "song", title: "Písnička č. 3",
    text: "Na dny, kdy ti někdo řekne, že něco nezvládneš. (Zvládneš.)", // TODO
    link: { url: "https://open.spotify.com/", label: "Pustit" }, // TODO
  },

  20: {
    type: "game", game: "lights", title: "Rozsviť stromek",
    text: "Sleduj, jak žárovky blikají, a zopakuj pořadí. Když se spleteš, pustí se to znovu.",
  },

  21: {
    type: "song", title: "Nejdelší noc",
    text: "Dnes je nejdelší noc v roce, takže potřebuje soundtrack.", // TODO
    link: { url: "https://open.spotify.com/", label: "Otevřít playlist" }, // TODO
  },

  22: {
    type: "coupon", title: "Vaření na přání",
    text: "Ty vybereš jídlo, já ho uvařím a umyju po sobě nádobí. Opravdu po sobě.",
  },

  23: {
    type: "quote", title: "Díky",
    text: "Zítra je Štědrý den, takže jen krátce: díky za tenhle rok. Byl lepší, protože v něm jsi byla ty.", // TODO
    sign: "Oskar",
  },

  24: {
    type: "letter", title: "Štědrý den",
    text: "Ano,\n\nDošlo to až sem. Pokud jsi otevřela všechna dvířka, víš, že jsem se snažil být vtipný a jen občas jsem to přehnal.\n\nTohle je ta část, kde bych měl napsat něco velkého. Napíšu radši něco pravdivého: jsem rád, že tě mám. Hlavně dnes, ale i ve všední úterý.\n\nVesele Vánoce.\n\n(sem dopiš to nejdůležitější)", // TODO
    sign: "Tvůj Oskar",
  },
};
