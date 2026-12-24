# Two Guilders: A life in Amsterdam, 1650

Een spel waarin je als tijdreiziger een leven leidt in het Amsterdam van 1650, tussen mensen die er echt woonden.

## Mappen

- **web/** — alles wat online gaat. Dit is de map die Vercel publiceert.
  - `index.html` — de demo: startscherm, levend schilderij, verteller, de camera zoomt in op Pinto, Pinto spreekt.
  - `maker.html` — het levende schilderij met schuifjes, alleen voor de maker (wind, wolken, rook, water, avondzon).
  - `scene.js` + `assets.js` — het levende schilderij (WebGL). `assets.js` bevat alle beeldlagen.
  - `app.js`, `style.css` — het verloop en de opmaak van de demo.
  - `help.js` — de uitlegknop (?) met vaste antwoorden; het spel staat dan stil.
  - `gesprek.js`, `api/pinto.js` — het vrije gesprek met Pinto (getypt), alleen met de geheime link. Heeft in Vercel `ANTHROPIC_API_KEY` en `PINTO_CODE` nodig.
  - `assets/` — iconen, portret van Pinto, stille straat, videolus (reserve), straatgeluid (nog aan te leveren).
- **work/** — de werkplaats, gaat niet online: het bronschilderij (`src.png`), de beeldlagen (`tex/`) en de scripts die `assets.js` maken. De scripts gaan uit van de oude indeling (`src.png`, `tex/`, `page/`, `work/` naast elkaar); pas de paden aan als je opnieuw bouwt. Het programma `inpaint` bouw je opnieuw uit `inpaint.cpp`.
- **docs/** — notities, de lijst "na de demo" en de bouwopdrachten. Het recept voor een nieuw portret staat in `docs/RECEPT_PORTRET.md`, de lessen voor nieuwe animaties in `docs/LESSEN_ANIMATIE.md`.

## Vercel

Project importeren uit deze repository, framework **Other**, geen build-commando, **Root Directory: `web`**.
API-sleutels komen later als Environment Variables in Vercel, nooit in deze repository.
