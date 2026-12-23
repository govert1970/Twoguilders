// De naam van de speler in 1650.
// Pinto vraagt naar de voornaam en de naam van de vader, en maakt daar een naam van zijn tijd van:
//   man,   Govert, vader Dirk  ->  Govert Dircksz   (uitgesproken: Govert Dirkszoon)
//   vrouw, Sanne,  vader Jan   ->  Sanna Jans
//   geen vader, wel herkomst   ->  Kees van Zwolle
//   Mike, vader John           ->  Michiel Jansz    (een naam van nu krijgt zijn tegenhanger van toen)
// Een voornaam zonder tegenhanger en zonder oude vorm blijft zoals hij is.
// Er wordt nooit iets grappigs van een naam gemaakt.
// Dit bestand rekent alleen; het bewaart niets.

(function (root) {
  // ---------- Lijst 1: tegenhangers ----------
  // Namen en roepnamen van nu met een duidelijke tegenhanger in het Amsterdam van 1650.
  // Links hoe spelers het typen (meerdere namen, gescheiden door een spatie), rechts de naam van toen
  // in de spelling van nu. Alleen duidelijke gevallen: bij twijfel blijft een naam zoals hij is.
  // Oude Hollandse roepnamen die toen ook bestonden (Kees, Jaap, Piet, Hein, Griet) blijven staan.
  const lijst = (regels) => {
    const uit = {};
    for (const [van, naar] of regels) for (const n of van.split(" ")) uit[n] = naar;
    return uit;
  };

  const TEGENHANGER_MAN = lijst([
    ["mike michael mick michel mikael miguel michele", "Michiel"],
    ["john johnny jon johan jean juan sean shaun", "Jan"],
    ["peter pete pierre pedro petrus", "Pieter"],
    ["bill billy will william willy wil wim liam guillaume", "Willem"],
    ["nick niek nico nicky", "Klaas"],
    ["nicolas nicholas nikolaas", "Nicolaas"],
    ["tom tommy thom", "Thomas"],
    ["rob robbie bob bobby robert roberto", "Robbert"],
    ["derek derk dick", "Dirk"],
    ["henk henry henri harry hank heinrich enrique", "Hendrik"],
    ["fred freddy freek frits frederic frederick", "Frederik"],
    ["jack jacques james jim jimmy jake jakob jaco", "Jacob"],
    ["charles charlie carl karl carlos", "Karel"],
    ["george georges jorge sjors giorgio", "Joris"],
    ["paul pablo", "Paulus"],
    ["mark marc marco", "Marcus"],
    ["luke luuk luc luca", "Lucas"],
    ["matt matthew mathew mathieu matteo matthias", "Matthijs"],
    ["andrew andy andre andré andreas", "Andries"],
    ["steve stephen stefan stephan stef", "Steven"],
    ["tony anthony anton antoine antonio ton", "Anthonie"],
    ["dave davy", "David"],
    ["dan danny daan", "Daniel"],
    ["sam sammy", "Samuel"],
    ["joe joey josef jozef jose josé joep", "Joseph"],
    ["alex lex xander", "Alexander"],
    ["chris kris christian", "Christiaan"],
    ["christopher christophe kristof", "Christoffel"],
    ["frank franky francis francois françois francisco", "Frans"],
    ["gerard gerald ger gert", "Gerrit"],
    ["bart", "Bartel"],
    ["martin marty martijn", "Maarten"],
    ["lawrence laurent lars lorenzo lau", "Laurens"],
    ["phil", "Filip"],
    ["louis lewis luis lou", "Lodewijk"],
    ["ralph rolf rudolf ruud roel", "Roelof"],
    ["cor cornelius corné corne", "Cornelis"],
    ["adrian adrien ad aad adri arjan arjen", "Adriaan"],
    ["bram abe", "Abraham"],
    ["leonard leonardo leen", "Leendert"],
    ["bas", "Bastiaan"],
    ["sebas", "Sebastiaan"],
    ["mitchell chiel giel", "Michiel"],
    ["yannick yann jannes jens jannick ivan evan ian giovanni gianni", "Jan"],
    ["pim wilhelm", "Willem"],
    ["claus", "Klaas"],
    ["nicolai nikolai", "Nicolaas"],
    ["niels nils corneel", "Cornelis"],
    ["herman hermanus hermann", "Harmen"],
    ["hendrikus henny hennie", "Hendrik"],
    ["gerhard gerardus gerry gerrie", "Gerrit"],
    ["jos", "Joseph"],
    ["jurgen jurjen jorgen jürgen", "Jurriaan"],
    ["jordi jordy joeri yuri juri youri", "Joris"],
    ["walter", "Wouter"],
    ["toine twan toon tonnie tonny antonie antonius", "Anthonie"],
    ["franciscus", "Frans"],
    ["ludo ludovic ludwig", "Lodewijk"],
    ["marten mart", "Maarten"],
    ["flip", "Filip"],
    ["rudi rudy", "Roelof"],
    ["roger", "Rogier"],
    ["siem", "Simon"],
    ["sjaak jacco", "Jacob"],
    ["bernard bernd bernhard berend bernardus", "Barend"],
    ["arnold arnoud arnout arno", "Arend"],
    ["everhard eberhard", "Evert"],
    ["godfried gottfried", "Govert"],
    ["huub huib", "Hubert"],
    ["rens", "Laurens"],
    ["lennart lennard leonardus", "Leendert"],
    ["marcel", "Marcelis"],
    ["mats", "Matthijs"],
    ["rainier reinder", "Reinier"],
    ["guus gus august augustus", "Augustijn"],
    ["dennis denis", "Denijs"],
    ["jeremy jeremia jeremie", "Jeremias"],
    ["jerome jerôme", "Jeroen"],
    ["joshua josh", "Josua"],
    ["tim timo timothy", "Timotheus"],
    ["oliver", "Olivier"],
    ["florian", "Floris"],
    ["justus justin", "Joost"],
    ["gilles giles", "Gillis"],
    ["koenraad conrad konrad", "Koenraad"],
    ["maurice mauritz morris", "Maurits"],
    ["maximilian maximiliaan", "Maximiliaan"],
    ["julian", "Juliaan"],
    ["valentin", "Valentijn"],
    ["vince", "Vincent"],
    ["joachim jochum", "Jochem"],
    ["marijn rinus marin marino", "Marinus"],
    ["sebastian sebastien", "Sebastiaan"],
    ["bastian", "Bastiaan"],
  ]);

  const TEGENHANGER_VROUW = lijst([
    ["lisa liz lizzy liza lise elise elisa elsa liesbeth lies lisette betty beth bettina ilse", "Lijsbeth"],
    ["kate katie katy kathy karin karen katja kaat kitty karina", "Katrien"],
    ["catherine katherine katarina catalina", "Catharina"],
    ["mary marie mariah marja ria", "Maria"],
    ["ann annie anja anita annette annet anouk ans", "Anna"],
    ["jane joan joanne joanna jeanne jean janet jeannette jeanette joke hanneke jo", "Johanna"],
    ["margaret maggie margot margo greet greta marga margreet marguerite peggy meg rita", "Margriet"],
    ["sarah saar sally", "Sara"],
    ["susan suzanne suzan sue suzy susie suus suze", "Susanna"],
    ["helen heleen ellen elena helene hélène", "Helena"],
    ["christine kristina kirsten christa kristin chris", "Christina"],
    ["corrie corry cor nel nelly nellie corine corinne", "Cornelia"],
    ["petra", "Petronella"],
    ["wilma mina willy wil willemien wilhelmina", "Willemijn"],
    ["hendrika henriette henrietta rika riek harriet", "Hendrikje"],
    ["gertrude geertruida trudy truus gerda", "Geertruid"],
    ["dorothy dora dorien", "Dorothea"],
    ["agnes agneta", "Agniet"],
    ["babs", "Barbara"],
    ["jacqueline jackie jacky coba", "Jacoba"],
    ["francis frances francisca francine francesca", "Francina"],
    ["judy", "Judith"],
    ["becky", "Rebecca"],
    ["eve evi eefje", "Eva"],
    ["madeleine madeline madelon magda marleen marlene", "Magdalena"],
    ["lucy lucie luus", "Lucia"],
    ["alice alida aleida alie adelheid", "Aaltje"],
    ["beatrice trix bea", "Beatrix"],
    ["claire klaartje", "Clara"],
    ["sofia", "Sophia"],
    ["maud mathilde matilda mechteld tilly", "Machteld"],
    ["josephine josefien josefine josien josje", "Josina"],
    ["celine cilia", "Cecilia"],
    ["deborah debbie debby", "Debora"],
    ["nora noor eleonore eleonora eleanor elinor leonore", "Leonora"],
    ["isa isabel isabelle bella", "Isabella"],
    ["ank hanna hannah hanne", "Anna"],
    ["marieke marijke mieke maaike mariska marjan", "Marritje"],
    ["catrien katrijn kaatje cato trijn", "Katrien"],
    ["nelleke neel corneline", "Cornelia"],
    ["bep betsy betje elsbeth liesje liesbet lijsbet", "Lijsbeth"],
    ["femke fem femmy", "Femmetje"],
    ["janneke jannie janny jantine janna jana jenny jennie", "Jannetje"],
    ["jet jetty hetty hennie henny", "Hendrikje"],
    ["hilda hilde hilly hillegonda", "Hillegond"],
    ["nicole nicolette nicolien nikki nicky klazien", "Klaasje"],
    ["martine martina", "Maartje"],
    ["pieternella pien peet", "Petronella"],
    ["mien mientje mijntje", "Willemijn"],
    ["gerarda gerdien gerrie gerry geraldine", "Gerritje"],
    ["antonia antoinette tonny tonnie", "Teuntje"],
    ["barbra babette", "Barbara"],
    ["cecile cécile cecily cecilie", "Cecilia"],
    ["doortje dorothee", "Dorothea"],
    ["agatha agaath agathe", "Aagje"],
    ["megan", "Margriet"],
    ["sarie saartje", "Sara"],
    ["stien christien christel kristel christiane", "Christina"],
  ]);

  // ---------- Lijst 2: oude schrijfwijzen ----------
  // De spelling van 1650. Een enkele naam klinkt ook anders; dan staat er [in beeld, voor de stem].
  // Staat er alleen een naam, dan spreekt de stem de spelling van nu uit (Dirck in beeld, "Dirk" gesproken).
  const OUD = {
    // mannen
    dirk: "Dirck", hendrik: "Hendrick", frederik: "Frederick", klaas: "Claes", nicolaas: "Nicolaes",
    maarten: "Maerten", adriaan: "Adriaen", aart: "Aert", albert: ["Aelbert", "Aalbert"], christiaan: "Christiaen",
    sebastiaan: "Sebastiaen", bastiaan: "Bastiaen", karel: "Carel", kasper: "Casper", kornelis: "Cornelis",
    jakob: "Jacob", isaak: "Isaac", izaak: "Isaac", simon: "Sijmon", reinier: "Reynier", matthijs: "Mathijs",
    hubert: ["Huybert", "Huibert"], filip: ["Philips", "Filips"], philip: ["Philips", "Filips"], tomas: "Thomas",
    lodewijk: "Lodewijck", barend: ["Barent", "Barend"], arend: ["Arent", "Arend"], diederik: "Diederick",
    koenraad: ["Coenraet", "Koenraad"], koen: "Coen", juliaan: "Juliaen", jurriaan: "Jurriaen",
    maximiliaan: "Maximiliaen",
    // vrouwen
    hendrikje: "Hendrickje", dirkje: "Dirckje", aaltje: "Aeltje", aagje: "Aechje",
    katrien: ["Catrijn", "Katrijn"], katharina: "Catharina", klara: "Clara", kornelia: "Cornelia",
    jakoba: "Jacoba", elizabeth: "Elisabeth", ester: "Esther", geertruid: "Geertruyd",
    maartje: "Maertje", klaasje: "Claesje",
  };

  // Deze gelden alleen bij een vrouw. Anne en Sanne zijn in Friesland ook mannennamen; die blijven dan staan.
  const OUD_VROUW = {
    sanne: ["Sanna", "Sanna"], susanne: ["Susanna", "Susanna"], anne: ["Anna", "Anna"],
    johanne: ["Johanna", "Johanna"], sofie: ["Sophia", "Sophia"], sophie: ["Sophia", "Sophia"],
  };

  const LETTERS = /[\p{L}][\p{L}'’-]*/gu;

  // Hoofdletter aan het begin, ook na een streepje: jan-willem -> Jan-Willem.
  function hoofdletter(woord) {
    return woord
      .toLocaleLowerCase("nl")
      .replace(/(^|-)(\p{L})/gu, (m, a, b) => a + b.toLocaleUpperCase("nl"));
  }

  // De twee vormen van één naam: { toon, spreek }.
  // Eerst de tegenhanger van 1650 (Mike -> Michiel), dan de oude schrijfwijze (Dirk -> Dirck).
  function vormen(naam, geslacht) {
    const schoon = hoofdletter(naam);
    const tegenhanger = (geslacht === "vrouw" ? TEGENHANGER_VROUW : TEGENHANGER_MAN)[schoon.toLocaleLowerCase("nl")];
    const basis = tegenhanger || schoon;
    const sleutel = basis.toLocaleLowerCase("nl");
    const oud = (geslacht === "vrouw" && OUD_VROUW[sleutel]) || OUD[sleutel];
    if (Array.isArray(oud)) return { toon: oud[0], spreek: oud[1] };
    return { toon: oud || basis, spreek: basis };
  }

  const oudeVorm = (naam, geslacht = "man") => vormen(naam, geslacht).toon;

  const eindigtOpS = (naam) => /[szx]$/i.test(naam);

  // Maakt de naam. geslacht: "man" of "vrouw".
  // Geeft terug: { toon, spreek }. "toon" komt in beeld, "spreek" gaat naar de stem.
  function maakNaam({ voornaam, vader, herkomst, geslacht }) {
    const voor = vormen(voornaam || "", geslacht);
    if (vader) {
      const v = vormen(vader, "man");
      if (geslacht === "vrouw") {
        return {
          toon: voor.toon + " " + (eindigtOpS(v.toon) ? v.toon : v.toon + "s"),
          spreek: voor.spreek + " " + (eindigtOpS(v.spreek) ? v.spreek : v.spreek + "s"),
        };
      }
      return {
        toon: voor.toon + " " + (eindigtOpS(v.toon) ? v.toon + "z" : v.toon + "sz"),
        spreek: voor.spreek + " " + (eindigtOpS(v.spreek) ? v.spreek + "zoon" : v.spreek + "szoon"),
      };
    }
    if (herkomst) {
      return { toon: voor.toon + " van " + herkomst, spreek: voor.spreek + " van " + herkomst };
    }
    return voor;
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
