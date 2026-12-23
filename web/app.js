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
    // Context vooraf (inhoudsthread, 23 dec): een testspeler wist niet wie Pinto was.
    // De vijf zinnen van de verteller zijn door Govert ingesproken (web/assets/stem/verteller_nl_*.mp3).
    // De tekst moet woord voor woord gelijk zijn aan de opname.
    narrator: [
      "Je bent in Amsterdam, in het jaar 1650.",
      "Je hebt twee gulden op zak, genoeg voor ongeveer een week.",
      "Je kent hier niemand, en niemand mag merken dat je uit een andere tijd komt.",
      "Zoek voor vanavond werk en een bed.",
      "Weet je iets niet? Tik dan rechtsboven. De tijd staat dan stil.",
    ],
    girlName: "Meisje met emmer",
    girl: [
      "Zoek je werk? Vraag het aan Pinto, in dat hoekhuis.",
      "Hij handelt in tabak. Hij zegt niet veel, maar hij let goed op.",
    ],
    cardText: "Handelt in tabak. Hij kan je werk geven.",
    // Govert, 23 dec: Pinto vraagt eerst de naam en daarna gewoon naar de naam van de vader. Formulering VOORLOPIG.
    first: "Jou ken ik niet. Hoe heet je?",
    askFather: "En hoe heet je vader?",
    // De zes zinnen van Pinto hieronder zijn door Govert ingesproken met Pinto's stem (web/assets/stem/).
    // De tekst moet woord voor woord gelijk zijn aan de opname. De naam van de speler zit er niet in:
    // die staat groot in beeld.
    askFrom: "Waar kom je vandaan?",
    nameLine: "Zo heet je hier voortaan.",
    closing: {
      man: "Morgen begin je bij mij in de kelder.",
      vrouw: "Morgen begin je bij mijn vrouw, Rachel.",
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
    narrator: [
      "You are in Amsterdam, in the year 1650.",
      "You have two guilders in your pocket, enough for about a week.",
      "You know nobody here, and nobody must notice that you come from another time.",
      "Find work and a bed for tonight.",
      "Not sure about something? Tap the top right. Time then stands still.",
    ],
    girlName: "Girl with bucket",
    girl: [
      "Looking for work? Ask Pinto, in that corner house.",
      "He trades in tobacco. He doesn't say much, but he pays attention.",
    ],
    cardText: "Trades in tobacco. He can give you work.",
    first: "I don't know you. What is your name?",
    askFather: "And what is your father's name?",
    askFrom: "Where do you come from?",
    nameLine: "That is your name here from now on.",
    closing: {
      man: "Tomorrow you start with me in the cellar.",
      vrouw: "Tomorrow you start with my wife, Rachel.",
    },
  },
};

// Alles wat de demo over de speler weet. Staat alleen in het geheugen van dit tabblad:
// na "Opnieuw" of het sluiten van de pagina is het weg. Er wordt niets bewaard of verstuurd.
const state = { lang: "nl", who: null, name: null, met: false };

const $ = (id) => document.getElementById(id);

// ---------- De spelklok ----------
// Alles in de scène wacht op deze klok. Zo kan de uitlegknop het spel echt stilzetten,
// en kan een speler in de opening doortikken.
const clock = { paused: false, skippable: false, waits: new Set() };

function sleep(ms) {
  return new Promise((resolve) => {
    const w = { left: ms, started: 0, id: 0 };
    w.done = () => { clearTimeout(w.id); clock.waits.delete(w); resolve(); };
    w.run = () => { w.started = performance.now(); w.id = setTimeout(w.done, w.left); };
    w.halt = () => { clearTimeout(w.id); w.left = Math.max(0, w.left - (performance.now() - w.started)); };
    clock.waits.add(w);
    if (!clock.paused) w.run();
  });
}

function pauseGame(on) {
  if (clock.paused === on) return;
  clock.paused = on;
  clock.waits.forEach((w) => (on ? w.halt() : w.run()));
  document.body.classList.toggle("paused", on);
  if (audioCtx) (on ? audioCtx.suspend() : audioCtx.resume()).catch(() => {});
  applyStreet();
}

// Doortikken: een tik op het beeld springt naar de volgende zin. Alleen in de opening.
let skipZoom = false;
document.addEventListener("click", (e) => {
  if (!clock.skippable || clock.paused || e.target.closest("button, form, #help")) return;
  skipZoom = true;
  stopVoice(); // de zin die klinkt mag de volgende niet overlappen
  [...clock.waits].forEach((w) => w.done());
});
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

// ---------- Straatgeluid ----------
// Eén bestand van anderhalve minuut: vogels die doorlopen, met de straat erdoorheen (work/geluid.py).
// Het speelt zacht op de achtergrond en begint steeds opnieuw, met een overgang van drie seconden
// waarin het einde wegzakt en het begin opkomt. Zo hoor je niet waar het opnieuw begint, ook niet op een iPhone.
// Geluid mag pas starten na een tik van de speler; daarom begint het bij Begin en niet op het startscherm.
const STRAAT_VOLUME = 0.6;   // gewone sterkte. Het bestand zelf is al zacht afgesteld.
const LUS_OVERGANG = 3;      // seconden

// Openingsmuziek: klinkt vanaf de tik op Begin, tijdens de aankomst, en sterft weg onder de verteller.
// De straat komt op terwijl de muziek zakt. Samen duurt de muziek ongeveer tien seconden.
const MUZIEK_VOLUME = 0.4;         // het bestand zelf is luid opgenomen
const MUZIEK_VOL_TOT = 4;          // seconden op volle sterkte
const MUZIEK_ONDER_STEM = 0.3;     // deel van de sterkte zodra de verteller begint (na 5 s)
const MUZIEK_WEG_NA = 10;          // seconden tot de muziek helemaal weg is
const STRAAT_KOMT_OP = [3, 9];     // de straat komt op tussen deze seconden

let audioCtx = null;
let ambienceGain = null;
const music = { played: false };   // voor het meetkastje (?diag)
const musicLoad = fetch("assets/openingsmuziek.mp3")
  .then((r) => (r.ok ? r.arrayBuffer() : null))
  .catch(() => null);

async function startMusic() {
  try {
    const data = await musicLoad;
    if (!data || !audioCtx) return false;
    const buffer = await audioCtx.decodeAudioData(data.slice(0));
    const src = audioCtx.createBufferSource();
    const gain = audioCtx.createGain();
    const t0 = audioCtx.currentTime + 0.05;
    gain.gain.setValueAtTime(MUZIEK_VOLUME, t0);
    gain.gain.setValueAtTime(MUZIEK_VOLUME, t0 + MUZIEK_VOL_TOT);
    gain.gain.linearRampToValueAtTime(MUZIEK_VOLUME * MUZIEK_ONDER_STEM, t0 + MUZIEK_VOL_TOT + 1);
    gain.gain.linearRampToValueAtTime(0, t0 + MUZIEK_WEG_NA);
    src.buffer = buffer;
    src.connect(gain).connect(audioCtx.destination);
    src.start(t0);
    src.stop(t0 + MUZIEK_WEG_NA + 0.1);
    music.played = true;
    return true;
  } catch (e) {
    return false; // geen muziek: dan begint de straat gewoon meteen
  }
}
const ambience = { length: 0, loops: 0 }; // voor het meetkastje (?diag)

const ambienceLoad = fetch("assets/straatgeluid.mp3")
  .then((r) => (r.ok ? r.arrayBuffer() : null))
  .catch(() => null);

// Speelt een geluid eindeloos af. Elke ronde begint terwijl de vorige wegsterft, zodat er geen naad te horen is.
// De klok van het geluid staat stil als het spel stilstaat (de gids), dus daarop plannen we.
function loopSound(buffer, target, overlap, onRound) {
  const playOnce = (when, first) => {
    const src = audioCtx.createBufferSource();
    const fade = audioCtx.createGain();
    src.buffer = buffer;
    const end = when + buffer.duration;
    if (first) fade.gain.setValueAtTime(1, when);
    else {
      fade.gain.setValueAtTime(0, when);
      fade.gain.linearRampToValueAtTime(1, when + overlap);
    }
    fade.gain.setValueAtTime(1, end - overlap);
    fade.gain.linearRampToValueAtTime(0, end);
    src.connect(fade).connect(target);
    src.start(when);
    if (onRound) onRound();
    return end - overlap; // dan begint de volgende
  };
  let next = playOnce(audioCtx.currentTime + 0.05, true);
  setInterval(() => {
    if (audioCtx.currentTime > next - 1.5) next = playOnce(next, false);
  }, 400);
}

// Zet een geluidslaag zachter of harder, in zoveel seconden.
function fadeTo(gainNode, volume, seconds) {
  if (!gainNode) return;
  const g = gainNode.gain;
  const nu = audioCtx.currentTime;
  g.cancelScheduledValues(nu);
  g.setValueAtTime(g.value, nu);
  g.linearRampToValueAtTime(volume, nu + seconds);
}

// Alleen vogels, ver weg: de enige achtergrond tijdens het gesprek met Pinto.
// Ze lopen vanaf het begin onhoorbaar mee en komen op zodra de straat wegsterft.
const VOGELS_BIJ_PINTO = 0.6;
let birdsGain = null;
let birdsWanted = 0; // de sterkte die de vogels moeten hebben zodra ze geladen zijn
const birds = { loaded: false }; // voor het meetkastje (?diag)
const birdsLoad = fetch("assets/vogels_ver.mp3")
  .then((r) => (r.ok ? r.arrayBuffer() : null))
  .catch(() => null);

async function startBirds() {
  try {
    const data = await birdsLoad;
    if (!data || !audioCtx) return;
    const buffer = await audioCtx.decodeAudioData(data.slice(0));
    birdsGain = audioCtx.createGain();
    birdsGain.gain.setValueAtTime(birdsWanted, audioCtx.currentTime);
    birdsGain.connect(audioCtx.destination);
    loopSound(buffer, birdsGain, 2);
    birds.loaded = true;
  } catch (e) { /* geen vogels: dan is het stil achter Pinto */ }
}

// De achtergrond van het gesprek: de straat (kar, stemmen) helemaal weg, alleen vogels in de verte.
let ambienceWanted = null; // als de straat nog niet geladen is, onthouden we wat hij moet worden
function soundForPinto(on) {
  ambienceWanted = on ? 0 : STRAAT_VOLUME;
  birdsWanted = on ? VOGELS_BIJ_PINTO : 0;
  fadeTo(ambienceGain, ambienceWanted, 2);
  fadeTo(birdsGain, birdsWanted, on ? 4 : 2);
}

// iPhone: een webpagina is stil als het schuifje aan de zijkant op stil staat, tenzij de pagina zegt
// dat het geluid bij het spel hoort (zoals bij een film). Dat doen we hier, binnen de tik op Begin.
// Nieuwe iPhones kennen daar een instelling voor; op oudere helpt een onhoorbaar geluidje dat blijft lopen.
function stilGeluidje() { // een halve seconde stilte als geluidsbestand
  const n = 4000, b = new Uint8Array(44 + n), v = new DataView(b.buffer);
  const tekst = (o, s) => [...s].forEach((c, i) => (b[o + i] = c.charCodeAt(0)));
  tekst(0, "RIFF"); v.setUint32(4, 36 + n, true); tekst(8, "WAVEfmt "); v.setUint32(16, 16, true);
  v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 8000, true);
  v.setUint16(32, 1, true); v.setUint16(34, 8, true); tekst(36, "data"); v.setUint32(40, n, true);
  b.fill(128, 44); // 128 is stilte bij dit soort bestand
  return URL.createObjectURL(new Blob([b], { type: "audio/wav" }));
}
const sound = { mode: "-" }; // voor het meetkastje (?diag)
function unmutePhone() {
  try {
    if (navigator.audioSession) {
      navigator.audioSession.type = "playback";
      sound.mode = "playback";
    } else {
      const el = new Audio(stilGeluidje());
      el.loop = true;
      el.setAttribute("playsinline", "");
      el.play().then(() => (sound.mode = "stil geluidje")).catch(() => (sound.mode = "stil geluidje geweigerd"));
    }
  } catch (e) { sound.mode = "mislukt"; }
}

// Valt het geluid stil (een telefoontje, een ander tabblad), dan start de volgende tik het weer.
document.addEventListener("pointerdown", () => {
  if (audioCtx && audioCtx.state !== "running" && !clock.paused) audioCtx.resume().catch(() => {});
});

async function startAmbience() {
  try {
    unmutePhone();
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") await audioCtx.resume();
    loadVoices(); // de stem wacht niet op het straatgeluid
    const begin = audioCtx.currentTime;
    const metMuziek = await startMusic();
    const data = await ambienceLoad;
    if (!data) return; // geen straatgeluid: gewoon stil
    const buffer = await audioCtx.decodeAudioData(data.slice(0));
    ambience.length = buffer.duration;
    ambienceGain = audioCtx.createGain();
    // Met muziek wacht de straat even en komt dan op; zonder muziek komt hij meteen op, zoals voorheen.
    const [op, vol] = metMuziek ? STRAAT_KOMT_OP : [0, 4];
    const nu = audioCtx.currentTime;
    ambienceGain.gain.setValueAtTime(0, nu);
    ambienceGain.gain.setValueAtTime(0, Math.max(nu, begin + op));
    if (ambienceWanted === null) ambienceGain.gain.linearRampToValueAtTime(STRAAT_VOLUME, Math.max(nu + 0.5, begin + vol));
    else ambienceGain.gain.setValueAtTime(ambienceWanted, nu);
    ambienceGain.connect(audioCtx.destination);

    loopSound(buffer, ambienceGain, LUS_OVERGANG, () => ambience.loops++);
    startBirds();
  } catch (e) {
    console.warn("Straatgeluid kon niet starten", e);
  }
}

// ---------- De stemmen van Pinto, de verteller en het meisje met de emmer ----------
// De vaste zinnen zijn vooraf opgenomen (work/stem.py knipt ze uit de opnamen van de maker).
// Alleen in het Nederlands; in het Engels is er nog geen stem en blijft het bij ondertitels.
const VOICE = {
  nl: {
    first: "pinto_nl_eerste",
    askFather: "pinto_nl_vader",
    askFrom: "pinto_nl_vandaan",
    nameLine: "pinto_nl_naam",
    closingMan: "pinto_nl_slot_man",
    closingVrouw: "pinto_nl_slot_vrouw",
    narrator1: "verteller_nl_1",
    narrator2: "verteller_nl_2",
    narrator3: "verteller_nl_3",
    narrator4: "verteller_nl_4",
    narrator5: "verteller_nl_5",
    girl1: "meisje_nl_1",
    girl2: "meisje_nl_2",
  },
};
const STEM_VOLUME = 1.0;
const voiceBuffers = {};

// De bestanden worden al opgehaald bij het openen van de pagina, zodat de eerste zin van de verteller
// niet op het netwerk hoeft te wachten. Omzetten naar geluid kan pas na de tik op Begin.
const voiceFiles = {};
for (const [lang, files] of Object.entries(VOICE)) {
  for (const [key, file] of Object.entries(files)) {
    voiceFiles[lang + ":" + key] = fetch("assets/stem/" + file + ".mp3")
      .then((r) => (r.ok ? r.arrayBuffer() : null))
      .catch(() => null);
  }
}

// Per zin een belofte: "deze stem is klaar om te spelen" (of: hij komt er niet).
// Op een telefoon kost het omzetten van een geluidsbestand tijd. Vermoeden (niet bewezen): op de iPhone
// van de maker kwamen de zinnen van de verteller daardoor te vroeg: ondertitel wel, stem niet (23 dec 2026).
// Daarom wacht elke zin nu tot zijn eigen stem klaar is.
const voiceReady = {};
const voiceMissed = []; // zinnen die zonder stem zijn getoond; voor het meetkastje (?diag)

const voiceTimes = {};   // na hoeveel seconden elke stem klaar was; voor het meetkastje (?diag)

function loadVoices() {
  const files = VOICE[state.lang];
  if (!files || !audioCtx) return;
  const begin = performance.now();
  for (const key of Object.keys(files)) {
    voiceReady[key] = (async () => {
      try {
        const data = await voiceFiles[state.lang + ":" + key];
        if (data) voiceBuffers[key] = await audioCtx.decodeAudioData(data.slice(0));
        voiceTimes[key] = (performance.now() - begin) / 1000;
      } catch (e) { /* geen stem voor deze zin: dan alleen de ondertitel */ }
    })();
  }
}

// Wacht tot de stem van deze zin klaar is, maar nooit langer dan een paar seconden.
const STEM_WACHT = 6000;
async function voiceWait(key) {
  if (!key || !voiceReady[key] || voiceBuffers[key]) return;
  await Promise.race([voiceReady[key], new Promise((r) => setTimeout(r, STEM_WACHT))]);
  if (!voiceBuffers[key]) voiceMissed.push(key);
}

// De zin die nu klinkt. Een nieuwe zin, of een tik om door te gaan, kapt hem zacht af:
// twee stemmen door elkaar is erger dan een afgebroken zin.
let voiceNow = null;
function stopVoice() {
  if (!voiceNow || !audioCtx) return;
  const { src, gain } = voiceNow;
  voiceNow = null;
  try {
    gain.gain.setValueAtTime(gain.gain.value, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0, audioCtx.currentTime + 0.08);
    src.stop(audioCtx.currentTime + 0.1);
  } catch (e) { /* was al afgelopen */ }
}

// Speelt een opgenomen zin af. Geeft de lengte in seconden terug, of 0 als er geen opname is.
function speak(key) {
  stopVoice();
  const buffer = key && voiceBuffers[key];
  if (!buffer || !audioCtx) return 0;
  const src = audioCtx.createBufferSource();
  const gain = audioCtx.createGain();
  gain.gain.value = STEM_VOLUME;
  src.buffer = buffer;
  src.connect(gain).connect(audioCtx.destination);
  src.start();
  voiceNow = { src, gain };
  return buffer.duration;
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
  let last = performance.now();
  let past = 0;
  skipZoom = false;
  await new Promise((done) => {
    const tick = (now) => {
      if (!clock.paused) past += Math.max(0, now - last);
      last = now;
      const u = skipZoom ? 1 : Math.min(1, past / ms);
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
// en het meisje met de emmer lopen daar maar af en toe doorheen. Daarom zet de demo ze bij Begin zo neer:
// de kar loopt in de eerste seconden naar links uit beeld, en het meisje begint ver links buiten beeld.
// Zij loopt dan door het beeld op het moment dat ze de speler naar Pinto stuurt (na ongeveer 15 seconden).
// Op een breed scherm (laptop) is het hele schilderij te zien en blijft alles zoals het is.
async function placeFolk() {
  try { await window.ready; } catch (e) { return; }
  const sc = window.scene;
  if (!sc || !sc.who) return;
  // Halve breedte van het zichtbare deel, in schilderij-eenheden (het schilderij is 2000 breed, 3:2).
  const half = 1000 * Math.min(1, window.innerWidth / window.innerHeight / 1.5);
  if (half > 600) return;
  const cartX = 1000 + half * 0.33;                      // de kar loopt naar links, 42 eenheden per seconde
  const maidX = -70;                                      // begin van haar pad; ze loopt naar rechts
  sc.who(maidX, cartX);
}

// De straat hoeft niet te tekenen als Pinto het hele scherm vult; dat spaart de batterij.
// Hij staat ook stil zolang de uitleg open is.
let streetHidden = false;
function pauseStreet(on) { streetHidden = on; applyStreet(); }
function applyStreet() {
  if (window.scene && window.scene.pause) window.scene.pause(streetHidden || clock.paused);
}

// ---------- Ondertitels ----------
const readingTime = (line) => Math.max(2500, line.length * 65) + line.split(" ").length * 60;

// De woorden verschijnen een voor een, in leestempo. Die kleine beweging trekt het oog naar de tekst,
// ook als er in het schilderij van alles gebeurt. Tegelijk komt er onderin een zachte donkere waas,
// zodat de tekst rustig leesbaar is. (Opgemerkt door Nicolie: zij keek naar het meisje en vergat te lezen.)
const WORD_MS = 150;

function showLine(name, line, narrator, seconds) {
  const sub = $("subtitle");
  sub.classList.remove("show");
  sub.classList.toggle("narrator", !!narrator);
  sub.querySelector(".name").textContent = name;
  const box = sub.querySelector(".line");
  box.textContent = "";
  const words = line.split(" ");
  // Met een stem komen de woorden op in het tempo van de stem; anders in leestempo.
  const wordMs = seconds ? Math.min(WORD_MS * 2, (seconds * 1000 * 0.85) / words.length) : WORD_MS;
  words.forEach((word, i) => {
    const span = document.createElement("span");
    span.className = "w";
    span.style.transitionDelay = i * wordMs + "ms";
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

// voice: de naam van een opgenomen zin (zie VOICE). Is die er, dan duurt de zin zo lang als de stem
// en komen de woorden in dat tempo op. Is er geen stem (bijvoorbeeld in het Engels), dan geldt de leestijd.
async function say(name, line, { narrator = false, voice = null } = {}) {
  await voiceWait(voice);
  const seconds = speak(voice);
  showLine(name, line, narrator, seconds);
  await sleep(seconds ? seconds * 1000 + 600 : readingTime(line));
  await hideLine();
}

// Naamkaartje: vier seconden wie dit is, daarna is het weer weg.
async function showCard(name, text) {
  $("card-name").textContent = name;
  $("card-text").textContent = text;
  $("namecard").classList.add("show");
  body.classList.add("line");
  await sleep(4000);
  $("namecard").classList.remove("show");
  body.classList.remove("line");
  await sleep(600);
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

async function ask(line, voice) {
  await voiceWait(voice);
  body.classList.add("speaking");
  const seconds = speak(voice);
  showLine("Daniel Pinto", line, false, seconds);
  await sleep(seconds ? seconds * 1000 : Math.max(1500, line.length * 45));
  body.classList.remove("speaking");
  body.classList.add("asking");
  const answer = await waitForAnswer();
  body.classList.remove("asking");
  await hideLine();
  return answer;
}

// ---------- De naam van de speler ----------
function showName() {
  $("name-text").textContent = state.name.toon;
  body.classList.add("named");
}

// Pinto vraagt eerst de naam, dan de naam van de vader, en als die er niet is de herkomst.
// Noemt de speler zijn vader al uit zichzelf ("mijn vader heet Dirk"), dan slaat Pinto de tweede vraag over.
async function askName(t) {
  const first = Naam.leesAntwoord(await ask(t.first, "first"), false);
  let vader = first.vader;
  let herkomst = null;
  if (!vader) vader = Naam.leesVader(await ask(t.askFather, "askFather"));
  if (!vader) herkomst = Naam.leesHerkomst(await ask(t.askFrom, "askFrom"));

  state.name = Naam.maakNaam({ voornaam: first.voornaam, vader, herkomst, geslacht: state.who });

  // De naam komt groot in beeld en Pinto zegt: "Zo heet je hier voortaan."
  body.classList.add("speaking");
  showName();
  await say("Daniel Pinto", t.nameLine, { voice: "nameLine" });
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

// Pinto's slotzin: een man begint bij hem in de kelder, een vrouw bij zijn vrouw Rachel.
function closingLine() {
  return { line: TEXT[state.lang].closing[state.who], voice: state.who === "vrouw" ? "closingVrouw" : "closingMan" };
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
  clock.skippable = true;
  await sleep(1000);
  $("place").innerHTML = t.place;
  $("place").classList.add("show");
  body.classList.add("line");
  await sleep(3000);
  $("place").classList.remove("show");
  body.classList.remove("line");
  await sleep(900);

  // Verteller: wat heb je, en wat zoek je?
  for (const [i, line] of t.narrator.entries()) await say("", line, { narrator: true, voice: "narrator" + (i + 1) });

  // Het meisje met de emmer noemt Pinto voordat je hem ziet
  await say(t.girlName, t.girl[0], { voice: "girl1" });

  // De camera zoomt in op Pinto, die bij de stoep staat te praten
  // terwijl het meisje over hem vertelt
  await Promise.all([say(t.girlName, t.girl[1], { voice: "girl2" }), zoomTo(PINTO_SPOT, 5000)]);

  // Pinto verschijnt
  body.classList.add("pinto");
  soundForPinto(true); // de straat sterft weg; alleen vogels in de verte blijven over
  await sleep(1200);
  state.met = true;
  await showCard("Daniel Pinto", t.cardText);
  clock.skippable = false;
  await sleep(300);
  pauseStreet(true); // de straat is nu uit beeld

  // Pinto vraagt wie je bent en geeft je een naam van 1650
  await askName(t);

  // Hier begint in stap 3 het vrije gesprek. Tot die tijd eindigt de demo met Pinto's slotzin,
  // zodat de speler krijgt wat de opening beloofde: werk.
  const end = closingLine();
  body.classList.add("speaking");
  await voiceWait(end.voice);
  const endSeconds = speak(end.voice);
  showLine("Daniel Pinto", end.line, false, endSeconds);
  await sleep(endSeconds ? endSeconds * 1000 + 1200 : readingTime(end.line));
  body.classList.remove("speaking");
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
