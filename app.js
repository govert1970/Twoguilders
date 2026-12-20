// Two Guilders, demo fase 1.
// Stap 1: startscherm, straat, lus en straatgeluid.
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

// Welke vorm van Pinto: d (standaard), a of b. TIJDELIJK te kiezen op het startscherm of met ?pinto=a.
let MODE = ["a", "b", "d"].includes(new URLSearchParams(location.search).get("pinto"))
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
const video = $("loop");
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

// ---------- Videolus ----------
video.addEventListener("playing", () => video.classList.add("playing"));
// Als de video ontbreekt of niet wil spelen, blijft het stille schilderij gewoon staan.
video.addEventListener("error", () => video.remove());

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

  // Pinto verschijnt
  if (MODE === "d") {
    body.classList.add("push"); // de camera loopt naar zijn deur
    await sleep(3800);
  }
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
  video.play().catch(() => {});
  startAmbience();
  body.classList.add("playing");
  play();
});

$("again").addEventListener("click", () => location.reload());

setMode(MODE);

// Kies de taal van de telefoon als die Engels is.
if (!(navigator.language || "nl").toLowerCase().startsWith("nl")) setLang("en");
