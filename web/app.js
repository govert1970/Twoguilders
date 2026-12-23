// Two Guilders, demo fase 1.
// Stap 1: startscherm, het levende schilderij (scene.js) en straatgeluid.
// Stap 2 (voorlopig zonder stemmen): verteller, Pinto verschijnt en spreekt, met ondertitels.
// Spelstand bestaat alleen in dit tabblad; er wordt niets bewaard.

// Vaste zinnen. De zinnen met VAST komen uit de opdracht van Govert.
// De zinnen met VOORLOPIG zijn van de bouwer en wachten op demo_scene_pinto.md (en op de Engelse versie, stap 6).
const TEXT = {
  nl: {
    begin: "Begin",
    hint: "Zet je geluid aan",
    again: "Opnieuw",
    who: "Ik kom aan als",
    man: "man",
    vrouw: "vrouw",
    answer: "Typ je antwoord",
    edit: "Wijzig",
    place: "Breestraat, Amsterdam<br>maandag 25 april 1650",
    narrator: "Je komt aan in de Breestraat. In je zak: twee gulden, en verder niets.", // VOORLOPIG
    // Govert, 23 dec: Pinto vraagt eerst de naam en daarna gewoon naar de naam van de vader. Formulering VOORLOPIG.
    first: "Jou ken ik niet. Hoe heet je?",
    askFather: "En hoe heet je vader?",
    askFrom: "Waar kom je vandaan?", // VOORLOPIG
    nameLine: "Dan heet je hier {naam}.", // VOORLOPIG
    closing: {
      man: "Morgen begin je bij mij in de kelder, {naam}.", // VAST
      vrouw: "Morgen begin je bij mijn vrouw Rachel, {naam}.", // VAST
    },
  },
  en: {
    // VOORLOPIG: alle Engelse zinnen zijn een werkvertaling.
    begin: "Start",
    hint: "Turn your sound on",
    again: "Again",
    who: "I arrive as a",
    man: "man",
    vrouw: "woman",
    answer: "Type your answer",
    edit: "Change",
    place: "Breestraat, Amsterdam<br>Monday 25 April 1650",
    narrator: "You arrive in the Breestraat. In your pocket: two guilders, and nothing more.",
    first: "You I do not know. What is your name?",
    askFather: "And what is your father's name?",
    askFrom: "Where do you come from?",
    nameLine: "Then here your name is {naam}.",
    closing: {
      man: "Tomorrow you start with me in the cellar, {naam}.",
      vrouw: "Tomorrow you start with my wife Rachel, {naam}.",
    },
  },
};

// Alles wat de demo over de speler weet. Staat alleen in het geheugen van dit tabblad:
// na "Opnieuw" of het sluiten van de pagina is het weg. Er wordt niets bewaard of verstuurd.
const state = { lang: "nl", who: null, name: null };

const $ = (id) => document.getElementById(id);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const body = document.body;

// ---------- Taalkeuze ----------
document.querySelectorAll("#lang button").forEach((btn) => {
  btn.addEventListener("click", () => setLang(btn.dataset.lang));
});

function setLang(lang) {
  state.lang = lang;
  document.documentElement.lang = lang;
  document.querySelectorAll("#lang button").forEach((b) => {
    b.setAttribute("aria-checked", String(b.dataset.lang === lang));
  });
  $("begin").textContent = TEXT[lang].begin;
  $("hint").textContent = TEXT[lang].hint;
  $("again").textContent = TEXT[lang].again;
  $("who-label").textContent = TEXT[lang].who;
  document.querySelectorAll("#who button").forEach((b) => { b.textContent = TEXT[lang][b.dataset.who]; });
  $("answer-input").placeholder = TEXT[lang].answer;
  $("name-edit").textContent = TEXT[lang].edit;
}

// Rustig startscherm: elke knop en elk label krijgt de breedte van de langste taal,
// zodat er niets verspringt als de speler van taal wisselt. (Opgemerkt door Nicolie.)
function lockSizes() {
  const items = [
    [$("begin"), (t) => t.begin],
    [$("who-label"), (t) => t.who],
    [$("hint"), (t) => t.hint],
    ...[...document.querySelectorAll("#who button")].map((b) => [b, (t) => t[b.dataset.who]]),
  ];
  for (const [el, text] of items) {
    el.style.minWidth = "";
    let widest = 0;
    for (const lang of Object.keys(TEXT)) {
      el.textContent = text(TEXT[lang]);
      widest = Math.max(widest, el.getBoundingClientRect().width);
    }
    el.style.minWidth = Math.ceil(widest) + "px";
  }
  setLang(state.lang);
}
// Meten kan pas goed als het lettertype geladen is.
(document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(lockSizes);

// ---------- Man of vrouw ----------
document.querySelectorAll("#who button").forEach((btn) => {
  btn.addEventListener("click", () => {
    state.who = btn.dataset.who;
    document.querySelectorAll("#who button").forEach((b) => {
      b.setAttribute("aria-checked", String(b === btn));
    });
    $("begin").disabled = false;
  });
});

// ---------- Straatgeluid (Web Audio: naadloze lus en zacht in- en uitfaden, ook op iPhone) ----------
let audioCtx = null;
let ambienceGain = null;

const ambienceLoad = fetch("assets/straatgeluid.mp3")
  .then((r) => (r.ok ? r.arrayBuffer() : null))
  .catch(() => null);

async function startAmbience() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") await audioCtx.resume();
    const data = await ambienceLoad;
    if (!data) return; // nog geen straatgeluid geüpload: gewoon stil
    const buffer = await audioCtx.decodeAudioData(data.slice(0));
    const src = audioCtx.createBufferSource();
    src.buffer = buffer;
    src.loop = true;
    ambienceGain = audioCtx.createGain();
    ambienceGain.gain.setValueAtTime(0, audioCtx.currentTime);
    ambienceGain.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 4);
    src.connect(ambienceGain).connect(audioCtx.destination);
    src.start();
  } catch (e) {
    console.warn("Straatgeluid kon niet starten", e);
  }
}

// Straatgeluid zachter of harder zetten, bijvoorbeeld als Pinto spreekt.
function ambienceTo(volume, seconds) {
  if (!ambienceGain) return;
  const g = ambienceGain.gain;
  g.cancelScheduledValues(audioCtx.currentTime);
  g.setValueAtTime(g.value, audioCtx.currentTime);
  g.linearRampToValueAtTime(volume, audioCtx.currentTime + seconds);
}

// ---------- Camera ----------
// Het levende schilderij tekent elk beeld opnieuw, dus inzoomen blijft scherp.
// Coördinaten in "schilderij-eenheden": het schilderij is 2000 x 1333.
// Pinto staat voorlopig als een van de twee heren op de stoep.
const PINTO_SPOT = { x: 1005, y: 815, z: 2.6 };

async function zoomTo(target, ms) {
  try { await window.ready; } catch (e) { return; }
  const sc = window.scene;
  if (!sc || !sc.cam) { await sleep(ms); return; } // geen levend schilderij: gewoon wachten
  const from = { ...sc.cam };
  const t0 = performance.now();
  await new Promise((done) => {
    const tick = (now) => {
      const u = Math.min(1, (now - t0) / ms);
      const e = u * u * (3 - 2 * u); // rustig op gang, rustig tot stilstand
      sc.cam.z = from.z + (target.z - from.z) * e;
      sc.cam.x = from.x + (target.x - from.x) * e;
      sc.cam.y = from.y + (target.y - from.y) * e;
      sc.clampCam();
      if (u < 1) requestAnimationFrame(tick); else done();
    };
    requestAnimationFrame(tick);
  });
}

// ---------- De figuren in de straat ----------
// Het schilderij is breed. Op een staande telefoon zie je alleen het middelste deel, en de man met de kar
// en het meisje met de emmer lopen daar maar af en toe doorheen. Daarom zet de demo ze bij Begin zo neer
// dat ze allebei langskomen in de seconden voordat de camera naar Pinto gaat:
// het meisje loopt in de eerste seconden van links naar rechts door beeld, de kar loopt intussen naar links
// en is na ongeveer 10 seconden uit beeld. Als de vertellerszin verschijnt (na ongeveer 9 seconden) is het
// beeld dus weer rustig. (Gemeten op een scherm van 390 x 844.)
// Op een breed scherm (laptop) is het hele schilderij te zien en blijft alles zoals het is.
async function placeFolk() {
  try { await window.ready; } catch (e) { return; }
  const sc = window.scene;
  if (!sc || !sc.who) return;
  // Halve breedte van het zichtbare deel, in schilderij-eenheden (het schilderij is 2000 breed, 3:2).
  const half = 1000 * Math.min(1, window.innerWidth / window.innerHeight / 1.5);
  if (half > 600) return;
  const cartX = 1000 + half * 0.33;                      // de kar loopt naar links, 42 eenheden per seconde
  const maidX = Math.max(-70, 1000 - half - 110);         // het meisje staat net links buiten beeld en loopt naar rechts
  sc.who(maidX, cartX);
}

// De straat hoeft niet te tekenen als Pinto het hele scherm vult; dat spaart de batterij.
function pauseStreet(on) {
  if (window.scene && window.scene.pause) window.scene.pause(on);
}

// ---------- Ondertitels ----------
// "speech" is de tekst voor de stem als die anders is dan wat in beeld staat (Dirkszoon / Dircksz).
// Die wordt gebruikt zodra de stemmen er zijn (stap 4).
const readingTime = (line) => Math.max(2500, line.length * 65) + line.split(" ").length * 60;

// De woorden verschijnen een voor een, in leestempo. Die kleine beweging trekt het oog naar de tekst,
// ook als er in het schilderij van alles gebeurt. Tegelijk komt er onderin een zachte donkere waas,
// zodat de tekst rustig leesbaar is. (Opgemerkt door Nicolie: zij keek naar het meisje en vergat te lezen.)
const WORD_MS = 150;

function showLine(name, line, narrator) {
  const sub = $("subtitle");
  sub.classList.remove("show");
  sub.classList.toggle("narrator", !!narrator);
  sub.querySelector(".name").textContent = name;
  const box = sub.querySelector(".line");
  box.textContent = "";
  line.split(" ").forEach((word, i) => {
    const span = document.createElement("span");
    span.className = "w";
    span.style.transitionDelay = i * WORD_MS + "ms";
    span.textContent = word;
    box.append(span, " ");
  });
  void sub.offsetWidth; // de browser moet de onzichtbare woorden eerst gezien hebben
  sub.classList.add("show");
  body.classList.add("line");
}

async function hideLine() {
  $("subtitle").classList.remove("show");
  body.classList.remove("line");
  await sleep(700);
}

async function say(name, line, { narrator = false, speech = line } = {}) {
  showLine(name, line, narrator);
  // Zonder stem: lees-tijd op basis van de lengte. Straks: zolang de stem duurt.
  await sleep(readingTime(line));
  await hideLine();
}

// ---------- Vraag en antwoord ----------
// Pinto stelt een vraag; die blijft staan tot de speler antwoordt.
// VOORLOPIG typt de speler. In stap 3 komt de microfoon erbij en wordt typen de kleine noodknop.
function waitForAnswer() {
  return new Promise((resolve) => {
    const form = $("answer");
    const input = $("answer-input");
    const onSubmit = (e) => {
      e.preventDefault();
      const value = input.value.trim();
      if (!value) return;
      form.removeEventListener("submit", onSubmit);
      input.value = "";
      input.blur();
      resolve(value);
    };
    form.addEventListener("submit", onSubmit);
  });
}

async function ask(line) {
  body.classList.add("speaking");
  showLine("Daniel Pinto", line);
  await sleep(Math.max(1500, line.length * 45));
  body.classList.remove("speaking");
  body.classList.add("asking");
  const answer = await waitForAnswer();
  body.classList.remove("asking");
  await hideLine();
  return answer;
}

// ---------- De naam van de speler ----------
const withName = (template, name) => template.replace("{naam}", name);

function showName() {
  $("name-text").textContent = state.name.toon;
  body.classList.add("named");
}

// Pinto vraagt eerst de naam, dan de naam van de vader, en als die er niet is de herkomst.
// Noemt de speler zijn vader al uit zichzelf ("mijn vader heet Dirk"), dan slaat Pinto de tweede vraag over.
async function askName(t) {
  const first = Naam.leesAntwoord(await ask(t.first), false);
  let vader = first.vader;
  let herkomst = null;
  if (!vader) vader = Naam.leesVader(await ask(t.askFather));
  if (!vader) herkomst = Naam.leesHerkomst(await ask(t.askFrom));

  state.name = Naam.maakNaam({ voornaam: first.voornaam, vader, herkomst, geslacht: state.who });

  // Pinto spreekt de naam uit en de naam komt groot in beeld.
  body.classList.add("speaking");
  showName();
  await say("Daniel Pinto", withName(t.nameLine, state.name.toon), {
    speech: withName(t.nameLine, state.name.spreek),
  });
  body.classList.remove("speaking");
}

// Wijzig: de speler past de naam zelf aan; de nieuwe naam geldt direct.
$("name-edit").addEventListener("click", () => {
  $("name-input").value = state.name.toon;
  $("playername").classList.add("editing");
  $("name-input").focus();
});
$("name-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const toon = $("name-input").value.trim().replace(/\s+/g, " ");
  if (toon) {
    state.name = { toon, spreek: Naam.naarSpraak(toon) };
    $("name-text").textContent = toon;
  }
  $("name-input").blur();
  $("playername").classList.remove("editing");
});

// Pinto's slotzin, met de naam. Wordt gebruikt bij het einde van de scène (stap 5).
function closingLine() {
  const template = TEXT[state.lang].closing[state.who];
  return { line: withName(template, state.name.toon), speech: withName(template, state.name.spreek) };
}

// Het toetsenbord van de telefoon mag het antwoordveld niet bedekken (iPhone).
if (window.visualViewport) {
  const vv = window.visualViewport;
  const lift = () => {
    const kb = Math.max(0, window.innerHeight - vv.height - vv.offsetTop);
    document.documentElement.style.setProperty("--kb", kb + "px");
  };
  vv.addEventListener("resize", lift);
  vv.addEventListener("scroll", lift);
}

// ---------- De scène ----------
async function play() {
  const t = TEXT[state.lang];

  // Aankomst
  await sleep(2500);
  $("place").innerHTML = t.place;
  $("place").classList.add("show");
  body.classList.add("line");
  await sleep(5000);
  $("place").classList.remove("show");
  body.classList.remove("line");
  await sleep(1500);

  // Verteller
  await say("", t.narrator, { narrator: true });
  await sleep(800);

  // De camera zoomt in op Pinto, die bij de stoep staat te praten
  await zoomTo(PINTO_SPOT, 6000);
  await sleep(600);

  // Pinto verschijnt
  body.classList.add("pinto");
  ambienceTo(0.25, 2);
  await sleep(2600);
  pauseStreet(true); // de straat is nu uit beeld

  // Pinto vraagt wie je bent en geeft je een naam van 1650
  await askName(t);

  // Hier begint in stap 3 het vrije gesprek.
  body.classList.add("done");
}

// ---------- Begin ----------
$("begin").addEventListener("click", () => {
  if (!state.who) return;
  // Alles wat geluid of beeld start, moet binnen deze tik gebeuren (regel van iPhone).
  startAmbience();
  placeFolk();
  body.classList.add("playing");
  play();
});

$("again").addEventListener("click", () => location.reload());

// Kies de taal van de telefoon als die Engels is.
if (!(navigator.language || "nl").toLowerCase().startsWith("nl")) setLang("en");
