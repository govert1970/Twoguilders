// De gids (de knop rechtsboven). Zet het spel stil en geeft een kort, vast antwoord (geen AI, dus geen kosten).
// Pinto merkt er niets van: na het sluiten gaat de scène verder waar hij was.
(function () {
  const HELP = {
    nl: {
      open: "Gids",
      title: "Het spel staat stil",
      close: "Terug naar 1650",
      who: "Wie is dit?",
      what: "Wat moet ik doen?",
      real: "Is dit echt gebeurd?",
      // Voordat je Pinto ziet
      before: {
        who: "Je hebt nog niemand ontmoet.",
        what: "Kijk en lees even mee. Zo ontmoet je iemand die werk voor je kan hebben. Tik op het beeld om sneller te gaan.",
        real: "De Breestraat bestaat echt en heet nu Jodenbreestraat. Veel mensen die je hier ontmoet, hebben er echt gewoond. Wat ze tegen je zeggen, is verzonnen.",
      },
      // Vanaf Pinto
      after: {
        who: "Dit is Daniel Pinto. Hij handelt in tabak en komt uit een Portugees-joodse familie. Hij woont hier op de hoek met zijn vrouw Rachel.",
        what: "Geef antwoord op wat Pinto je vraagt. Je zoekt werk, en hij kan je dat geven.",
        real: "Daniel Pinto heeft echt bestaan. Hij kocht dit hoekhuis in 1645 en huurde ook kelderruimte onder het huis van zijn buurman Rembrandt. Dit gesprek is verzonnen.",
      },
    },
    en: {
      open: "Guide",
      title: "The game is paused",
      close: "Back to 1650",
      who: "Who is this?",
      what: "What do I do?",
      real: "Is this real?",
      before: {
        who: "You haven't met anyone yet.",
        what: "Just watch and read for a moment. You will soon meet someone who may have work for you. Tap the picture to go faster.",
        real: "The Breestraat is a real street, now called Jodenbreestraat. Many of the people you meet here really lived there. What they say to you is invented.",
      },
      after: {
        who: "This is Daniel Pinto. He trades in tobacco and comes from a Portuguese Jewish family. He lives here on the corner with his wife Rachel.",
        what: "Answer what Pinto asks you. You are looking for work, and he can give it to you.",
        real: "Daniel Pinto really existed. He bought this corner house in 1645 and also rented cellar space under the house of his neighbour Rembrandt. This conversation is invented.",
      },
    },
  };

  const log = []; // voor het meetkastje (?diag); blijft in dit tabblad
  const box = $("help");
  const buttons = [...document.querySelectorAll("#help-questions button")];

  function open() {
    const h = HELP[state.lang];
    pauseGame(true);
    if (document.activeElement) document.activeElement.blur(); // toetsenbord weg
    $("help-title").textContent = h.title;
    $("help-close").textContent = h.close;
    $("help-answer").textContent = "";
    buttons.forEach((b) => {
      b.textContent = h[b.dataset.help];
      b.setAttribute("aria-pressed", "false");
    });
    box.hidden = false;
    buttons[0].focus({ preventScroll: true });
    log.push("open");
  }

  function close() {
    if (box.hidden) return;
    box.hidden = true;
    pauseGame(false);
    if (body.classList.contains("asking")) $("answer-input").focus({ preventScroll: true });
  }

  buttons.forEach((b) => b.addEventListener("click", () => {
    const h = HELP[state.lang];
    let tekst = (state.met ? h.after : h.before)[b.dataset.help];
    // In het vrije gesprek mag de gids de naam van de buurman niet verklappen voordat die scène voorbij is.
    if (b.dataset.help === "real" && state.met && window.praat && praat.aan && !praat.voorbijMuur) tekst = "Daniel Pinto heeft echt bestaan. Hij kocht dit hoekhuis in 1645 en handelde in tabak. Dit gesprek is verzonnen.";
    $("help-answer").textContent = tekst;
    buttons.forEach((o) => o.setAttribute("aria-pressed", String(o === b)));
    log.push(b.dataset.help);
  }));
  $("help-open").addEventListener("click", open);
  $("help-close").addEventListener("click", close);
  document.addEventListener("keydown", (e) => {
    if (box.hidden) return;
    if (e.key === "Escape") close();
    if (e.key === "Tab") { // focus blijft binnen het paneel
      const all = [...buttons, $("help-close")];
      const i = all.indexOf(document.activeElement);
      e.preventDefault();
      all[(i + (e.shiftKey ? -1 : 1) + all.length) % all.length].focus();
    }
  });
  // Op de knop staat het woord zelf ("Gids"); een vraagteken was niet duidelijk genoeg.
  const label = () => { $("help-open").textContent = HELP[state.lang].open; };
  $("begin").addEventListener("click", label);

  window.uitleg = { log };
})();
