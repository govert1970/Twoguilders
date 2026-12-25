// Het vrije gesprek met Pinto (bèta, stap 1, getypt). Staat alleen aan met de geheime link: ?gesprek=CODE
// Extra: &kort slaat de opening over, &model=haiku laat het goedkope model spelen, &stem=snel laat het snelle model
  // van ElevenLabs spreken, &diag toont punten en kosten.
(function () {
  const q = new URLSearchParams(location.search);
  const code = q.get("gesprek");
  const praat = { aan: !!code, kort: q.has("kort"), voorbijMuur: false, meting: null, verslag: [] };
  window.praat = praat;
  if (!code) return;

  const MELDING = {
    ai_vraag: "Pinto wordt gespeeld door een AI. Hij heeft echt bestaan, dit gesprek is verzonnen.",
    nood: "Dit valt buiten het spel, en het spel stopt hier.\n\nGaat het echt niet goed met je? Praat dan nu met iemand. In Nederland kun je dag en nacht gratis bellen met 113 Zelfmoordpreventie: 113 of 0800-0113. In België: 1813. Ben je in direct gevaar, bel dan 112.",
    sleutel: "Het gesprek is nog niet aangesloten: de sleutel ontbreekt in Vercel.",
    code: "Deze link klopt niet. Vraag Govert om de goede link.",
    staat: "Dit gesprek is te oud. Begin opnieuw.",
    claude: "Pinto kan nu even niet antwoorden. Probeer het nog eens.",
  };

  setLang("nl"); // deze versie is er alleen in het Nederlands
  $("lang").style.visibility = "hidden";
  $("hint").textContent = "Je praat met een Pinto die door een AI wordt gespeeld.";
  $("answer-input").maxLength = 300;
  $("answer-input").placeholder = "Typ of spreek je antwoord"; // spreken kan met het microfoontje op het toetsenbord

  // ---------- Pinto's levende stem ----------
  // Elke zin krijgt een eigen sleutel in de stemmenkast van app.js; say() en ask() wachten daar vanzelf op.
  let teller = 0;
  function haalStemmen(regels) {
    for (const r of regels) {
      if (!r.stem || !audioCtx) continue;
      const key = (r.key = "live" + ++teller);
      const t0 = performance.now();
      voiceReady[key] = (async () => {
        try {
          const a = r.vast ? await fetch("api/stem?t=" + encodeURIComponent(r.stem))
            : await fetch("api/stem", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ t: r.stem }) });
          if (!a.ok) throw new Error("stem " + a.status);
          voiceBuffers[key] = await audioCtx.decodeAudioData(await a.arrayBuffer());
          praat.stemMs = Math.round(performance.now() - t0);
        } catch (e) { console.error(String(e.message || e)); } // geen stem: dan alleen de ondertitel
      })();
    }
  }

  // Wie zijn antwoord inspreekt, gebruikt even de microfoon van de telefoon. Daardoor kan het geluid van het
  // spel stilvallen; hier zetten we het weer aan voordat Pinto antwoordt.
  async function geluidAan() {
    if (!audioCtx || audioCtx.state === "running" || clock.paused) return;
    await Promise.race([audioCtx.resume().catch(() => {}), new Promise((r) => setTimeout(r, 800))]);
  }

  function melding(tekst) {
    return new Promise((klaar) => {
      const box = document.createElement("div");
      box.className = "melding";
      box.setAttribute("role", "alertdialog");
      const p = document.createElement("p"); p.textContent = tekst;
      const b = document.createElement("button"); b.type = "button"; b.textContent = "Verder";
      b.addEventListener("click", () => { box.remove(); klaar(); });
      box.append(p, b); document.body.append(box); b.focus({ preventScroll: true });
    });
  }

  async function stuur(inhoud) {
    try {
      const r = await fetch("api/pinto", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code, ...inhoud }) });
      const d = await r.json().catch(() => ({}));
      return r.ok ? d : { fout: d.fout || "claude", meer: d.meer };
    } catch (e) { return { fout: "claude" }; }
  }

  // Toont de zinnen na elkaar. De laatste zin van Pinto blijft staan terwijl de speler typt.
  async function toon(regels, blijftStaan) {
    for (const [i, r] of regels.entries()) {
      praat.verslag.push((r.wie || "Verteller") + ": " + r.zin);
      if (blijftStaan && i === regels.length - 1) return ask(r.zin, r.key || null);
      if (r.wie) body.classList.add("speaking");
      await say(r.wie ? "Daniel Pinto" : "", r.zin, { narrator: !r.wie, voice: r.key || null });
      body.classList.remove("speaking");
    }
    return null;
  }

  praat.start = async function () {
    let d = await stuur({ begin: { naam: state.name ? state.name.toon : "", wie: state.who, model: q.get("model"), stem: q.get("stem") } });
    if (d.fout) { await melding(MELDING[d.fout] || MELDING.claude); body.classList.add("done"); return; }
    body.classList.add("praten"); // de grote naam maakt plaats voor het typveld en komt aan het einde terug
    haalStemmen(d.regels);
    for (;;) {
      const tekst = await toon(d.regels, true);
      if (!tekst) continue;
      praat.verslag.push("Speler: " + tekst);
      let volgende;
      for (;;) {
        body.classList.add("denkt");
        volgende = await stuur({ staat: d.staat, tekst });
        if (!volgende.fout) {
          haalStemmen(volgende.regels);
          await geluidAan();
          if (volgende.regels[0]) await voiceWait(volgende.regels[0].key); // "denkt na" blijft staan tot hij echt praat
        }
        body.classList.remove("denkt");
        if (!volgende.fout) break;
        await melding(MELDING[volgende.fout] || MELDING.claude);
        if (volgende.fout !== "claude") { body.classList.add("done"); return; }
        if (volgende.meer) console.error(volgende.meer);
      }
      d = volgende;
      praat.meting = d.meting;
      if (["keuze", "slot"].includes(d.stap)) praat.voorbijMuur = true;
      if (d.buiten) await melding(MELDING[d.buiten]);
      if (d.einde) break;
    }
    if (d.einde !== "nood") {
      await toon(d.regels, false);
      body.classList.remove("praten");
      showLine("", "Wordt vervolgd.", true);
      $("copy-talk").hidden = false;
    }
    body.classList.add("done");
  };

  // Voor de test: de speler kan het gesprek zelf kopiëren en doorsturen. Het spel bewaart niets.
  $("copy-talk").addEventListener("click", async () => {
    const m = praat.meting;
    const tekst = praat.verslag.join("\n") + (m ? "\n\n(" + m.beurt + " beurten, " + m.model + ")" : "");
    try { await navigator.clipboard.writeText(tekst); $("copy-talk").textContent = "Gekopieerd"; }
    catch (e) { await melding(tekst); }
  });
})();
