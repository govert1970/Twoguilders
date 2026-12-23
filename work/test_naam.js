// Controle van web/naam.js. Draaien met: node work/test_naam.js
const N = require("../web/naam.js");
let fout = 0;
function is(wat, kreeg, verwacht) {
  const a = JSON.stringify(kreeg), b = JSON.stringify(verwacht);
  if (a !== b) { fout++; console.log("FOUT  " + wat + "\n   kreeg    " + a + "\n   verwacht " + b); }
}

// De voorbeelden uit de opdracht
is("man Govert/Dirk", N.maakNaam({ voornaam: "Govert", vader: "Dirk", geslacht: "man" }), { toon: "Govert Dircksz", spreek: "Govert Dirkszoon" });
is("vrouw Sanne/Jan", N.maakNaam({ voornaam: "Sanne", vader: "Jan", geslacht: "vrouw" }), { toon: "Sanna Jans", spreek: "Sanna Jans" });
is("geen vader", N.maakNaam({ voornaam: "Kees", herkomst: "Zwolle", geslacht: "man" }), { toon: "Kees van Zwolle", spreek: "Kees van Zwolle" });
is("zonder oude vorm", N.maakNaam({ voornaam: "kevin", vader: "Wesley", geslacht: "man" }), { toon: "Kevin Wesleysz", spreek: "Kevin Wesleyszoon" });
is("alleen voornaam", N.maakNaam({ voornaam: "Noor", geslacht: "vrouw" }), { toon: "Noor", spreek: "Noor" });

// Vadernaam op een s
is("man vader Klaas", N.maakNaam({ voornaam: "Piet", vader: "Klaas", geslacht: "man" }), { toon: "Piet Claesz", spreek: "Piet Klaaszoon" });
is("vrouw vader Klaas", N.maakNaam({ voornaam: "Anne", vader: "Klaas", geslacht: "vrouw" }), { toon: "Anna Claes", spreek: "Anna Klaas" });
is("vrouw vader Hendrik", N.maakNaam({ voornaam: "Hendrikje", vader: "hendrik", geslacht: "vrouw" }), { toon: "Hendrickje Hendricks", spreek: "Hendrickje Hendriks" });
is("streepje", N.maakNaam({ voornaam: "jan-willem", vader: "PIETER", geslacht: "man" }), { toon: "Jan-Willem Pietersz", spreek: "Jan-Willem Pieterszoon" });

// Gewijzigde naam naar de stem
is("naarSpraak", N.naarSpraak("Govert Dircksz"), "Govert Dirkszoon");
is("naarSpraak Jansz", N.naarSpraak("Piet Jansz"), "Piet Janszoon");
is("naarSpraak vrouw", N.naarSpraak("Sanna Jans"), "Sanna Jans");
is("naarSpraak herkomst", N.naarSpraak("Kees van Zwolle"), "Kees van Zwolle");

// Het eerste antwoord lezen
const A = (t, v, f) => is("antwoord: " + t, N.leesAntwoord(t), { voornaam: v, vader: f });
A("Ik heet Govert, mijn vader heet Dirk.", "Govert", "Dirk");
A("Govert, zoon van Dirk", "Govert", "Dirk");
A("Sanne. Ik ben er een van Jan.", "Sanne", "Jan");
A("mijn naam is sanne en mijn vader is jan", "sanne", "jan");
A("Govert, Dirk", "Govert", "Dirk");
A("Govert van Dirk", "Govert", "Dirk");
A("govert van dirk", "govert", "dirk");
A("Govert en Dirk", "Govert", "Dirk");
A("Govert Dirk", "Govert", "Dirk");
A("Ik ben Govert van Dirk", "Govert", "Dirk");
A("Ik heet Sanne en ik ben er een van Jan", "Sanne", "Jan");
A("Govert. Van Dirk.", "Govert", "Dirk");
A("Govert van der Meer", "Govert", null);
A("Govert Jansen", "Govert", null);
A("Govert Govert", "Govert", null);
A("Govert", "Govert", null);
A("Ik ben Kees", "Kees", null);
A("Govert van Sandwijk", "Govert", null);
A("Hallo meneer Pinto, ik heet Noor", "Noor", null);
A("Ik heet Kees, mijn vader is dood", "Kees", null);
A("van Dirk, ik heet Govert", "Govert", "Dirk");
A("My name is John, my father was William", "John", "William");
A("I'm Mary, daughter of Thomas", "Mary", "Thomas");

// "En je vader?"
is("vader: Dirk", N.leesVader("Dirk"), "Dirk");
is("vader: hij heet Dirk", N.leesVader("Hij heet Dirk"), "Dirk");
is("vader: dood maar heette", N.leesVader("Hij is dood, hij heette Jan"), "Jan");
is("vader: weet niet", N.leesVader("Dat weet ik niet"), null);
is("vader: geen", N.leesVader("Ik heb geen vader"), null);
is("vader: dood", N.leesVader("dood"), null);
is("vader: never knew", N.leesVader("I never knew him"), null);

// Herkomst
is("herkomst: uit Zwolle", N.leesHerkomst("uit Zwolle"), "Zwolle");
is("herkomst: ik kom uit zwolle", N.leesHerkomst("Ik kom uit zwolle."), "Zwolle");
is("herkomst: van den bosch", N.leesHerkomst("ik kom van den bosch"), "Den Bosch");
is("herkomst: Alphen aan den Rijn", N.leesHerkomst("alphen aan den rijn"), "Alphen aan den Rijn");
is("herkomst: from London", N.leesHerkomst("I come from London"), "London");
is("herkomst: nergens", N.leesHerkomst("nergens"), null);

console.log(fout ? fout + " fout(en)" : "alles goed");
process.exit(fout ? 1 : 0);
