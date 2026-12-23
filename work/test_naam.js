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
is("alleen voornaam", N.maakNaam({ voornaam: "Yara", geslacht: "vrouw" }), { toon: "Yara", spreek: "Yara" });

// Vadernaam op een s
is("man vader Klaas", N.maakNaam({ voornaam: "Piet", vader: "Klaas", geslacht: "man" }), { toon: "Piet Claesz", spreek: "Piet Klaaszoon" });
is("vrouw vader Klaas", N.maakNaam({ voornaam: "Anne", vader: "Klaas", geslacht: "vrouw" }), { toon: "Anna Claes", spreek: "Anna Klaas" });
is("vrouw vader Hendrik", N.maakNaam({ voornaam: "Hendrikje", vader: "hendrik", geslacht: "vrouw" }), { toon: "Hendrickje Hendricks", spreek: "Hendrikje Hendriks" });
is("streepje", N.maakNaam({ voornaam: "jan-willem", vader: "PIETER", geslacht: "man" }), { toon: "Jan-Willem Pietersz", spreek: "Jan-Willem Pieterszoon" });

// Tegenhangers: een naam van nu krijgt de naam van toen
const M = (wat, invoer, toon, spreek) => is("tegenhanger: " + wat, N.maakNaam(invoer), { toon, spreek });
M("Mike/Dirk", { voornaam: "Mike", vader: "Dirk", geslacht: "man" }, "Michiel Dircksz", "Michiel Dirkszoon");
M("mike/john", { voornaam: "mike", vader: "john", geslacht: "man" }, "Michiel Jansz", "Michiel Janszoon");
M("Peter/Nick", { voornaam: "Peter", vader: "Nick", geslacht: "man" }, "Pieter Claesz", "Pieter Klaaszoon");
M("Lisa/Bill", { voornaam: "Lisa", vader: "Bill", geslacht: "vrouw" }, "Lijsbeth Willems", "Lijsbeth Willems");
M("Kate/Charles", { voornaam: "Kate", vader: "Charles", geslacht: "vrouw" }, "Catrijn Carels", "Katrijn Karels");
M("Chris man", { voornaam: "Chris", vader: "Tom", geslacht: "man" }, "Christiaen Thomasz", "Christiaan Thomaszoon");
M("Chris vrouw", { voornaam: "Chris", vader: "Tom", geslacht: "vrouw" }, "Christina Thomas", "Christina Thomas");
M("Wim/herkomst", { voornaam: "Wim", herkomst: "Zwolle", geslacht: "man" }, "Willem van Zwolle", "Willem van Zwolle");
M("Maud alleen", { voornaam: "Maud", geslacht: "vrouw" }, "Machteld", "Machteld");
M("Phil/Louis", { voornaam: "Phil", vader: "Louis", geslacht: "man" }, "Philips Lodewijcksz", "Filips Lodewijkszoon");
M("Herman/Bernard", { voornaam: "Herman", vader: "Bernard", geslacht: "man" }, "Harmen Barentsz", "Harmen Barendszoon");
M("Niels/Arnold", { voornaam: "Niels", vader: "Arnold", geslacht: "man" }, "Cornelis Arentsz", "Cornelis Arendszoon");
M("Koen/Jurgen", { voornaam: "Koen", vader: "Jurgen", geslacht: "man" }, "Coen Jurriaensz", "Koen Jurriaanszoon");
M("Dennis/Marcel", { voornaam: "Dennis", vader: "Marcel", geslacht: "man" }, "Denijs Marcelisz", "Denijs Marceliszoon");
M("Tim/Guus", { voornaam: "Tim", vader: "Guus", geslacht: "man" }, "Timotheus Augustijnsz", "Timotheus Augustijnszoon");
M("Marieke/Herman", { voornaam: "Marieke", vader: "Herman", geslacht: "vrouw" }, "Marritje Harmens", "Marritje Harmens");
M("Nicole/Koen", { voornaam: "Nicole", vader: "Koen", geslacht: "vrouw" }, "Claesje Coens", "Klaasje Koens");
M("Femke/Wim", { voornaam: "Femke", vader: "Wim", geslacht: "vrouw" }, "Femmetje Willems", "Femmetje Willems");
M("Jenny/herkomst", { voornaam: "Jenny", herkomst: "Zwolle", geslacht: "vrouw" }, "Jannetje van Zwolle", "Jannetje van Zwolle");
M("Martine alleen", { voornaam: "Martine", geslacht: "vrouw" }, "Maertje", "Maartje");
// Anne is in Friesland ook een mannennaam: bij een man blijft hij staan
M("Anne als man", { voornaam: "Anne", vader: "Jan", geslacht: "man" }, "Anne Jansz", "Anne Janszoon");
M("Anne als vrouw", { voornaam: "Anne", vader: "Jan", geslacht: "vrouw" }, "Anna Jans", "Anna Jans");
M("Ben blijft", { voornaam: "Ben", vader: "Jan", geslacht: "man" }, "Ben Jansz", "Ben Janszoon");
// Deze blijven zoals ze zijn
M("Kees blijft", { voornaam: "Kees", vader: "Jaap", geslacht: "man" }, "Kees Jaapsz", "Kees Jaapszoon");
M("Kevin blijft", { voornaam: "Kevin", vader: "Wesley", geslacht: "man" }, "Kevin Wesleysz", "Kevin Wesleyszoon");
M("Yara blijft", { voornaam: "Yara", geslacht: "vrouw" }, "Yara", "Yara");
M("Noor", { voornaam: "Noor", geslacht: "vrouw" }, "Leonora", "Leonora");
M("Govert blijft", { voornaam: "Govert", vader: "Dirk", geslacht: "man" }, "Govert Dircksz", "Govert Dirkszoon");
// Een mannennaam bij een vrouw (of andersom) wordt niet vertaald
M("Mike als vrouw", { voornaam: "Mike", vader: "Jan", geslacht: "vrouw" }, "Mike Jans", "Mike Jans");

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

// Eerste antwoord als Pinto alleen naar de naam vroeg: een tweede naam is dan geen vader
const B = (t, v, f) => is("alleen naam gevraagd: " + t, N.leesAntwoord(t, false), { voornaam: v, vader: f });
B("Govert", "Govert", null);
B("Ik heet Govert", "Govert", null);
B("Govert Dirk", "Govert", null);
B("Govert van Sandwijk", "Govert", null);
B("Govert van Dirk", "Govert", null);
B("Ik heet Govert, mijn vader heet Dirk", "Govert", "Dirk");
B("Sanne, dochter van Jan", "Sanne", "Jan");

// "En hoe heet je vader?"
is("vader: mijn vader heet Dirk", N.leesVader("Mijn vader heet Dirk"), "Dirk");
is("vader: Dirk van Sandwijk", N.leesVader("Dirk van Sandwijk"), "Dirk");
is("vader: dirk", N.leesVader("dirk"), "dirk");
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
