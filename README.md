# Adventní kalendář

Statický web (HTML/CSS/JS, bez instalace). Texty jsou česky, vše osobní je v **[js/content.js](js/content.js)**.

## Jak to funguje
- Dvířka N se odemknou 1. prosince + (N-1) dní (podle hodin v jejím zařízení).
- Zmeškané dny se dají otevřít kdykoli později, budoucí ne.
- Co otevřela a které kupóny uplatnila se pamatuje v prohlížeči (localStorage, klíč `ana-advent-v1`, neměnit).
- Hry se započítají jako otevřené, až když je dohraje. Ostatní dny hned po otevření.
- Dá se obejít přepnutím data v telefonu. U dárku to nevadí.

## Úpravy
1. Otevři `js/content.js`, projdi řádky s `// TODO` a přepiš je po svém (texty, písničky + odkazy, šifra ve dni 12, kvíz ve dni 8, slovo do Wordle ve dni 18).
2. Fotky dej do složky `photos/` (`05.jpg`, `13.jpg`, `17.jpg`, nebo si změň názvy v content.js). Když fotka chybí, ukáže se placeholder (puzzle si vygeneruje náhradní obrázek). Doporučeno zmenšit na cca 1200 px na šířku.
3. Pexeso může používat tvoje fotky: odkomentuj `images` u dne 4 (šest cest).
4. Typy dnů a hry si můžeš libovolně prohodit, stačí změnit `type` / `game`.

## Hudba
Vpravo nahoře je tlačítko „♪ Hudba“. Prohlížeče nepouštějí zvuk samy, takže ho Ana musí jednou zapnout. Pamatuje si, jestli ji měla zapnutou, a příště se rozezní po prvním klepnutí na stránku.
- Ve výchozím stavu hrají vestavěné koledy (Tichá noc, Jingle Bells, public domain), které se syntetizují přímo v prohlížeči. Žádný zvukový soubor, žádné autorské právo.
- Vlastní skladba: dej soubor do složky `music/` a v `js/content.js` nastav `musicFile: "music/hudba.mp3"`. Pozor: repozitář je veřejný, nahrávej jen hudbu, kterou smíš zveřejnit (např. royalty-free).
- Vypnutí úplně: `music: false` v `js/content.js`.

## Náhled lokálně
Moduly nefungují přes `file://`, spusť `serve.bat` (potřebuje Python) a otevři <http://localhost:8000>. Server nic necachuje, takže změny vidíš po obyčejném obnovení.

Náhledové parametry v URL (pro tebe, před odesláním):
- `?day=12` – tváří se, že je 12. prosince
- `?all=1` – odemkne všechno
- `?motion=1` – zapne animace (konfety, sníh) i když má systém vypnuté animace (Windows: Nastavení → Usnadnění → Vizuální efekty)
- Smazání uloženého stavu: v konzoli `localStorage.removeItem("ana-advent-v1")`

**PŘED ODESLÁNÍM** nastav v `js/content.js` `allowPreview: false`, aby `?all=1` a `?day=N` na hostovaném webu nefungovaly a nešlo přeskakovat.

## Nahrání na web (zdarma)
**GitHub Pages**: nahraj složku do repozitáře, Settings → Pages → Branch `main` / root. Odkaz bude `https://<uživatel>.github.io/<repo>/`.
**Netlify Drop**: přetáhni celou složku na <https://app.netlify.com/drop>.

Adresu měnit až po odeslání nejde bez ztráty jejího postupu (ukládá se podle adresy). Změny obsahu se na hostovaném webu projeví po novém nahrání, u GitHub Pages do cca 10 minut.

Web má `noindex`, ale odkaz je veřejný pro každého, kdo ho zná. Texty budoucích dnů jsou technicky ke stažení v `content.js`. Neukládej do něj nic, co nemá nikdo vidět.
