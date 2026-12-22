// Two Guilders, demo fase 1.
// Stap 1: startscherm, het levende schilderij (scene.js) en straatgeluid.
// Stap 2 (voorlopig zonder stemmen): verteller, Pinto verschijnt en spreekt, met ondertitels.
// Spelstand bestaat alleen in dit tabblad; er wordt niets bewaard.

// LET OP: de verteller- en Pinto-zinnen hieronder zijn VOORLOPIG.
// Ze worden vervangen door de vaste zinnen uit demo_scene_pinto.md.
const TEXT = {
  nl: {
    begin: "Begin",
    hint: "Zet je geluid aan",
    again: "Opnieuw",
    place: "Breestraat, Amsterdam<br>maandag 25 april 1650",
    narrator: "Je komt aan in de Breestraat. In je zak: twee gulden, en verder niets.",
    pinto: [
      "Goedendag, vreemdeling.",
      "Je kijkt rond alsof je de Breestraat voor het eerst ziet. Wat zoek je hier?",
    ],
  },
  en: {
    begin: "Start",
    hint: "Turn your sound on",
    again: "Again",
    place: "Breestraat, Amsterdam<br>Monday 25 April 1650",
    narrator: "You arrive in the Breestraat. In your pocket: two guilders, and nothing more.",
    pinto: [
      "Good day, stranger.",
      "You look about as if you are seeing the Breestraat for the first time. What brings you here?",
    ],
  },
};

const state = { lang: "nl" };

// Welke vorm van Pinto: d (standaard) of a. TIJDELIJK te kiezen op het startscherm of met ?pinto=a.
let MODE = ["a", "d"].includes(new URLSearchParams(location.search).get("pinto"))
  ? new URLSearchParams(location.search).get("pinto")
  : "d";

function setMode(mode) {
  document.body.classList.remove("mode-" + MODE);
  MODE = mode;
  document.body.classList.add("mode-" + MODE);
  document.querySelectorAll("#modes button").forEach((b) => {
    b.setAttribute("aria-checked", String(b.dataset.mode === mode));
  });
  history.replaceState(null, "", mode === "d" ? location.pathname : "?pinto=" + mode);
}
document.querySelectorAll("#modes button").forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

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
}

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

// ---------- Ondertitels ----------
async function say(name, line, { narrator = false } = {}) {
  const sub = $("subtitle");
  sub.classList.toggle("narrator", narrator);
  sub.querySelector(".name").textContent = name;
  sub.querySelector(".line").textContent = line;
  sub.classList.add("show");
  // Zonder stem: lees-tijd op basis van de lengte. Straks: zolang de stem duurt.
  await sleep(Math.max(2500, line.length * 65));
  sub.classList.remove("show");
  await sleep(700);
}

// ---------- De scène ----------
async function play() {
  const t = TEXT[state.lang];

  // Aankomst
  await sleep(2500);
  $("place").innerHTML = t.place;
  $("place").classList.add("show");
  await sleep(5000);
  $("place").classList.remove("show");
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

  // Pinto spreekt
  body.classList.add("speaking");
  for (const line of t.pinto) await say("Daniel Pinto", line);
  body.classList.remove("speaking");

  // Hier begint in stap 3 het gesprek.
  body.classList.add("done");
}

// ---------- Begin ----------
$("begin").addEventListener("click", () => {
  // Alles wat geluid of beeld start, moet binnen deze tik gebeuren (regel van iPhone).
  startAmbience();
  body.classList.add("playing");
  play();
});

$("again").addEventListener("click", () => location.reload());

setMode(MODE);

// Kies de taal van de telefoon als die Engels is.
if (!(navigator.language || "nl").toLowerCase().startsWith("nl")) setLang("en");
