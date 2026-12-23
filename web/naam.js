// De naam van de speler in 1650.
// Pinto vraagt naar de voornaam en de naam van de vader, en maakt daar een naam van zijn tijd van:
//   man,   Govert, vader Dirk  ->  Govert Dircksz   (uitgesproken: Govert Dirkszoon)
//   vrouw, Sanne,  vader Jan   ->  Sanna Jans
//   geen vader, wel herkomst   ->  Kees van Zwolle
// Een voornaam zonder oude vorm blijft zoals hij is. Er wordt nooit iets grappigs van een naam gemaakt.
// Dit bestand rekent alleen; het bewaart niets.

(function (root) {
  // Oude schrijfwijzen. Alleen namen waarvan de vorm van 1650 vaststaat; al het andere blijft ongewijzigd.
  const OUD = {
    // mannen
    dirk: "Dirck", hendrik: "Hendrick", frederik: "Frederick", klaas: "Claes", nicolaas: "Nicolaes",
    maarten: "Maerten", adriaan: "Adriaen", aart: "Aert", albert: "Aelbert", christiaan: "Christiaen",
    sebastiaan: "Sebastiaen", bastiaan: "Bastiaen", karel: "Carel", kasper: "Casper", kornelis: "Cornelis",
    jakob: "Jacob", isaak: "Isaac", izaak: "Isaac", simon: "Sijmon", reinier: "Reynier", matthijs: "Mathijs",
    hubert: "Huybert", filip: "Philips", philip: "Philips", tomas: "Thomas",
    // vrouwen
    sanne: "Sanna", susanne: "Susanna", anne: "Anna", johanne: "Johanna", hendrikje: "Hendrickje",
    dirkje: "Dirckje", aaltje: "Aeltje", aagje: "Aechje", katrien: "Catrijn", katharina: "Catharina",
    klara: "Clara", kornelia: "Cornelia", jakoba: "Jacoba", sofie: "Sophia", sophie: "Sophia",
    elizabeth: "Elisabeth", ester: "Esther",
  };

  const LETTERS = /[\p{L}][\p{L}'’-]*/gu;

  // Hoofdletter aan het begin, ook na een streepje: jan-willem -> Jan-Willem.
  function hoofdletter(woord) {
    return woord
      .toLocaleLowerCase("nl")
      .replace(/(^|-)(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase("nl"));
  }

  function oudeVorm(naam) {
    const schoon = hoofdletter(naam);
    return OUD[schoon.toLocaleLowerCase("nl")] || schoon;
  }

  const eindigtOpS = (naam) => /[szx]$/i.test(naam);

  // Maakt de naam. geslacht: "man" of "vrouw".
  // Geeft terug: { toon, spreek }. "toon" komt in beeld, "spreek" gaat naar de stem.
  function maakNaam({ voornaam, vader, herkomst, geslacht }) {
    const voor = oudeVorm(voornaam || "");
    if (vader) {
      const oud = oudeVorm(vader);
      const modern = hoofdletter(vader);
      if (geslacht === "vrouw") {
        return {
          toon: voor + " " + (eindigtOpS(oud) ? oud : oud + "s"),
          spreek: voor + " " + (eindigtOpS(modern) ? modern : modern + "s"),
        };
      }
      return {
        toon: voor + " " + (eindigtOpS(oud) ? oud + "z" : oud + "sz"),
        spreek: voor + " " + (eindigtOpS(modern) ? modern + "zoon" : modern + "szoon"),
      };
    }
    if (herkomst) {
      const naam = voor + " van " + herkomst;
      return { toon: naam, spreek: naam };
    }
    return { toon: voor, spreek: voor };
  }

  // Voor een naam die de speler zelf heeft gewijzigd: "Dircksz" wordt voor de stem "Dirkszoon".
  function naarSpraak(toon) {
    return toon.replace(/([\p{L}]+?)(ck)?sz\b\.?/gu, (m, stam, ck) => stam + (ck ? "k" : "") + "szoon");
  }

  // ---------- Het antwoord van de speler lezen ----------
  // VOORLOPIG: eenvoudige regels voor een getypt antwoord. In stap 3 leest Claude het (gesproken) antwoord;
  // maakNaam hierboven blijft dan de naam bouwen.

  const GEEN = /\b(geen|niet|nee|neen|nooit|niemand|niets|niks|nergens|dood|overleden|gestorven|onbekend|weet\s+(ik\s+)?(het\s+)?niet|no|none|nobody|nothing|nowhere|never|dead|died|unknown|don'?t\s+know)\b/i;

  // Woorden die geen naam zijn.
  const STOP = new Set(
    ("ik mijn m'n me mij je jij u de het een en er van uit in te is was ben heet heette naam vader zoon dochter kind " +
      "die dat hij zij wie hallo hoi dag goedendag goedemorgen goedemiddag meneer mijnheer heer pinto nou eh ehm ja " +
      "dood overleden onbekend geen niet nee weg " +
      "i my me am is was name father son daughter child of the a an and he she who hello hi good day sir mister mr " +
      "dead unknown no not none call called they").split(" ")
  );

  const isNaam = (w) => !!w && !STOP.has(w.toLocaleLowerCase("nl"));
  const woorden = (tekst) => tekst.match(LETTERS) || [];

  function eersteNaam(tekst) {
    return woorden(tekst).find(isNaam) || null;
  }

  function na(tekst, patroon) {
    const m = tekst.match(patroon);
    return m && isNaam(m[1]) ? m[1] : null;
  }

  const N = "([\\p{L}][\\p{L}'’-]*)";

  function leesVaderUitZin(tekst) {
    return (
      na(tekst, new RegExp("\\b(?:vader|father)(?:'s\\s+name)?\\s+(?:heet(?:te)?\\s+|is\\s+called\\s+|was\\s+called\\s+|is\\s+|was\\s+)?" + N, "iu")) ||
      na(tekst, new RegExp("\\b(?:zoon|dochter|kind|een|son|daughter|child|one)\\s+(?:van|of)\\s+" + N, "iu")) ||
      na(tekst, new RegExp("^\\s*(?:van|of)\\s+" + N, "iu")) ||
      na(tekst, new RegExp("[,;]\\s*(?:en\\s+|and\\s+)?(?:van|of)\\s+" + N, "iu"))
    );
  }

  // Een tweede naam die op een achternaam van nu lijkt (Jansen, Sandwijk, Dijkstra) is geen vadernaam.
  const ACHTERNAAM = /(sen|sma|stra|inga|ink|berg|burg|veld|dijk|wijk|huis|hof|boom|beek|kamp|man|mans)$/i;
  const kanVaderZijn = (w) => isNaam(w) && !ACHTERNAAM.test(w);

  // Eerste antwoord op "Hoe heet je, en van wie ben je er een?"
  // Pinto vroeg zelf naar de vader, dus een tweede naam in het antwoord is de vader:
  //   "Ik heet Govert, mijn vader heet Dirk"  "Govert, van Dirk"  "Govert van Dirk"  "Govert en Dirk"  "Govert Dirk"
  // vroegNaarVader: zat de vraag naar de vader al in Pinto's vraag? Zo niet, dan telt een losse
  // tweede naam ("Govert Dirk") niet als vader, want dat is dan eerder een achternaam.
  function leesAntwoord(tekst, vroegNaarVader = true) {
    let vader = leesVaderUitZin(tekst);
    let voornaam =
      na(tekst, new RegExp("\\b(?:ik\\s+heet|ik\\s+ben|naam\\s+is|noemen\\s+me|noem\\s+me|my\\s+name\\s+is|name\\s+is|i\\s+am|i'm|call\\s+me)\\s+" + N, "iu")) ||
      eersteNaam(tekst);

    if (!vader && voornaam && vroegNaarVader) {
      // Wat staat er na de voornaam?
      const rest = tekst.slice(tekst.toLocaleLowerCase("nl").indexOf(voornaam.toLocaleLowerCase("nl")) + voornaam.length);
      const w = woorden(rest);
      const eerste = (w[0] || "").toLocaleLowerCase("nl");
      const lidwoord = ["de", "der", "den", "het", "'t", "ten", "ter", "the"];
      if ((eerste === "van" || eerste === "of") && w[1] && !lidwoord.includes(w[1].toLocaleLowerCase("nl")) && kanVaderZijn(w[1])) {
        vader = w[1]; // "Govert van Dirk"; niet bij "van der Meer" of "van Sandwijk"
      } else if ((eerste === "en" || eerste === "and") && w.length === 2 && kanVaderZijn(w[1])) {
        vader = w[1]; // "Govert en Dirk"
      } else if (w.length === 1 && kanVaderZijn(w[0])) {
        vader = w[0]; // "Govert Dirk" of "Govert, Dirk"
      }
    }
    if (vader && voornaam && vader.toLocaleLowerCase("nl") === voornaam.toLocaleLowerCase("nl")) vader = null;
    return { voornaam: voornaam || null, vader: vader || null };
  }

  // Antwoord op "En je vader?"
  function leesVader(tekst) {
    const uitZin =
      leesVaderUitZin(tekst) ||
      na(tekst, new RegExp("\\b(?:heet(?:te)?|named|called)\\s+" + N, "iu"));
    if (uitZin) return uitZin;
    if (GEEN.test(tekst)) return null;
    return eersteNaam(tekst);
  }

  // Antwoord op de vraag waar de speler vandaan komt: "uit Zwolle" -> "Zwolle".
  const KLEIN = new Set(["de", "den", "der", "het", "'t", "aan", "op", "ter", "ten", "bij", "the", "upon", "on"]);
  function leesHerkomst(tekst) {
    if (GEEN.test(tekst)) return null;
    let w = woorden(tekst);
    const voorop = new Set(["ik", "kom", "ben", "geboren", "uit", "van", "in", "te", "vandaan", "i", "come", "am", "was", "born", "from", "of", "at"]);
    while (w.length && voorop.has(w[0].toLocaleLowerCase("nl"))) w.shift();
    while (w.length && ["vandaan"].includes(w[w.length - 1].toLocaleLowerCase("nl"))) w.pop();
    if (!w.length) return null;
    return w
      .slice(0, 4)
      .map((x, i) => (KLEIN.has(x.toLocaleLowerCase("nl")) && i < w.length - 1 && i > 0 ? x.toLocaleLowerCase("nl") : hoofdletter(x)))
      .join(" ");
  }

  const api = { maakNaam, naarSpraak, leesAntwoord, leesVader, leesHerkomst, oudeVorm };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.Naam = api;
})(typeof window !== "undefined" ? window : globalThis);
