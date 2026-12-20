// Two Guilders, demo fase 1, stap 1: startscherm, straat, lus en straatgeluid.
// Spelstand bestaat alleen in dit tabblad; er wordt niets bewaard.

const TEXT = {
  nl: {
    begin: "Begin",
    hint: "Zet je geluid aan",
    place: "Breestraat, Amsterdam<br>maandag 25 april 1650",
  },
  en: {
    begin: "Start",
    hint: "Turn your sound on",
    place: "Breestraat, Amsterdam<br>Monday 25 April 1650",
  },
};

const state = { lang: "nl" };

const $ = (id) => document.getElementById(id);
const video = $("loop");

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
}

// ---------- Straatgeluid (Web Audio: naadloze lus en zacht infaden, ook op iPhone) ----------
let audioCtx = null;
let ambienceBuffer = null;

const ambienceLoad = fetch("assets/straatgeluid.mp3")
  .then((r) => (r.ok ? r.arrayBuffer() : null))
  .catch(() => null);

async function startAmbience() {
  try {
    audioCtx = audioCtx || new (window.AudioContext || window.webkitAudioContext)();
    if (audioCtx.state === "suspended") await audioCtx.resume();
    const data = await ambienceLoad;
    if (!data) return; // nog geen straatgeluid geüpload: gewoon stil
    ambienceBuffer = ambienceBuffer || (await audioCtx.decodeAudioData(data.slice(0)));
    const src = audioCtx.createBufferSource();
    src.buffer = ambienceBuffer;
    src.loop = true;
    const gain = audioCtx.createGain();
    gain.gain.setValueAtTime(0, audioCtx.currentTime);
    gain.gain.linearRampToValueAtTime(0.6, audioCtx.currentTime + 4);
    src.connect(gain).connect(audioCtx.destination);
    src.start();
  } catch (e) {
    console.warn("Straatgeluid kon niet starten", e);
  }
}

// ---------- Videolus ----------
video.addEventListener("playing", () => video.classList.add("playing"));
// Als de video ontbreekt of niet wil spelen, blijft het stille schilderij gewoon staan.
video.addEventListener("error", () => video.remove());

// ---------- Begin ----------
$("begin").addEventListener("click", async () => {
  // Alles wat geluid of beeld start, moet binnen deze tik gebeuren (regel van iPhone).
  video.play().catch(() => {});
  startAmbience();
  document.body.classList.add("playing");

  setTimeout(() => {
    $("place").innerHTML = TEXT[state.lang].place;
    $("place").classList.add("show");
  }, 2500);
  setTimeout(() => $("place").classList.remove("show"), 9000);
});

// Kies de taal van de telefoon als die Engels is.
if (!(navigator.language || "nl").toLowerCase().startsWith("nl")) setLang("en");
