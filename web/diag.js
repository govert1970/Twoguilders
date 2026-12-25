// Meetkastje voor de maker. Alleen zichtbaar met ?diag achter de link.
// Laat zien of de beweging op dit toestel draait: de straat (scene.js) en het portret (portrait.js).
// Het meet alleen en verstuurt niets.
(function () {
  if (!new URLSearchParams(location.search).has("diag")) return;

  const box = document.createElement("pre");
  box.style.cssText =
    "position:fixed;left:6px;top:calc(6px + env(safe-area-inset-top));z-index:99;margin:0;padding:6px 8px;" +
    "font:11px/1.35 ui-monospace,Menlo,monospace;color:#efe3c8;background:rgba(0,0,0,.78);" +
    "border-radius:6px;pointer-events:none;white-space:pre-wrap;max-width:70vw";
  document.body.appendChild(box);

  // Kan dit toestel WebGL aan?
  const can = (kind) => { try { return !!document.createElement("canvas").getContext(kind); } catch (e) { return false; } };
  const gl1 = can("webgl"), gl2 = can("webgl2");

  // Is de straat gestart?
  let street = "bezig met laden";
  let streetLost = false;
  const cv = document.getElementById("cv");
  if (cv) cv.addEventListener("webglcontextlost", () => { streetLost = true; });
  const origError = console.error;
  let lastError = "";
  console.error = function (...a) { lastError = String(a[0] && a[0].message ? a[0].message : a[0]).slice(0, 90); origError.apply(console, a); };
  window.addEventListener("error", (e) => { lastError = String(e.message).slice(0, 90); });
  Promise.resolve(window.ready).then(() => { street = window.scene ? "gestart" : "niet gestart"; });

  // Hoe vaak tekent de browser per seconde?
  let ticks = 0, fps = 0;
  (function tick() { ticks++; requestAnimationFrame(tick); })();

  let prevFrames = 0, prevStreet = 0;
  setInterval(() => {
    fps = ticks; ticks = 0;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = window.scene && window.scene.stat ? window.scene.stat() : null;
    const streetMoves = st ? st.frames - prevStreet : 0;
    if (st) prevStreet = st.frames;
    const p = window.pintoPortrait ? window.pintoPortrait.status() : null;
    const pintoMoves = p ? p.frames - prevFrames : 0;
    if (p) prevFrames = p.frames;
    const ua = navigator.userAgent;
    const ios = (ua.match(/OS (\d+_\d+)/) || [])[1];
    box.textContent = [
      "toestel: " + (ios ? "iOS " + ios.replace("_", ".") : ua.slice(0, 40)),
      "verminder beweging: " + (reduce ? "AAN" : "uit"),
      "webgl: " + (gl1 ? "ja" : "NEE") + " / webgl2: " + (gl2 ? "ja" : "NEE"),
      "beeldjes per seconde: " + fps,
      "straat: " + street + (streetLost ? ", TEKENLAAG KWIJT" : "") +
        (st ? (streetMoves ? ", tekent (" + streetMoves + "/s)" : st.run ? ", TEKENT NIET" : ", gepauzeerd") +
              (st.vis ? "" : " [niet in beeld]") + (st.pace ? " [traag]" : "") : ""),
      "versie: 25 dec a",
      "taal: " + state.lang + " (telefoon: " + navigator.language + ")",
      "pinto: " + (p ? (p.lost ? "TEKENLAAG KWIJT" : document.body.classList.contains("pinto") ? (pintoMoves ? "beweegt (" + pintoMoves + "/s)" : "STAAT STIL") : "wacht tot hij in beeld is") : "levend portret NIET gestart"),
      "uitleg geopend: " + (window.uitleg ? window.uitleg.log.filter((x) => x === "open").length + "x "  + window.uitleg.log.filter((x) => x !== "open").join(", ") : "-"),
      "geluid: " + (typeof ambience === "undefined" || !ambience.length ? "niet gestart"
        : "speelt, " + Math.round(ambience.length) + " s, ronde " + ambience.loops +
          (typeof audioCtx !== "undefined" && audioCtx ? ", " + audioCtx.state : "")),
      "geluid op stil-stand: " + (typeof sound === "undefined" ? "?" : sound.mode) +
        (typeof audioCtx !== "undefined" && audioCtx ? " · geluidsklok " + audioCtx.currentTime.toFixed(0) + " s" : " · NIET GESTART"),
      "vogels bij Pinto: " + (typeof birds !== "undefined" && birds.loaded ? "geladen" : "niet geladen"),
      "muziek: " + (typeof music !== "undefined" && music.played ? "gespeeld" : "niet gespeeld"),
      "stem: " + (typeof voiceBuffers === "undefined" ? "?" : Object.keys(voiceBuffers).length + " zinnen geladen" +
        (typeof voiceTimes !== "undefined" && Object.keys(voiceTimes).length
          ? ", eerste klaar na " + Math.min(...Object.values(voiceTimes)).toFixed(1) + " s, laatste na " + Math.max(...Object.values(voiceTimes)).toFixed(1) + " s" : "") +
        (typeof voiceMissed !== "undefined" && voiceMissed.length ? ", ZONDER STEM GETOOND: " + voiceMissed.join(" ") : "")),
      window.praat && praat.aan ? "gesprek: " + (praat.meting ? "beurt " + praat.meting.beurt + ", vertrouwen " + praat.meting.vertrouwen + ", argwaan " + praat.meting.argwaan + ", $" + praat.meting.dollar + ", wachttijd " + (praat.meting.ms / 1000).toFixed(1) + " s, " + praat.meting.model + (praat.stemMs ? ", stem na " + (praat.stemMs / 1000).toFixed(1) + " s" : ", GEEN STEM") : "nog niet begonnen") : "gesprek: uit",
      lastError ? "fout: " + lastError : "fout: geen",
    ].join("\n");
  }, 1000);
})();
