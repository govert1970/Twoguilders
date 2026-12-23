# Two Guilders

Een spel waarin je een leven leidt in het Amsterdam van 1650. De opdrachtgever, Govert, is geen ontwikkelaar: schrijf voor hem in gewoon Nederlands en geef per stap precies wat hij moet doen.

## Lees eerst

- `README.md`: de mappen en hoe de site online komt.
- `docs/NOTES.md`: besluiten en hoe de onderdelen werken.
- `docs/RECEPT_PORTRET.md`: **volg dit recept voor elk nieuw portret.** De stappen in de goede volgorde, de vaste instellingen waarmee elk portret leeft, en de omwegen die je kunt overslaan.
- `docs/LESSEN_ANIMATIE.md`: de lessen in bredere zin (straat, tekst en knoppen, testen). Lees dit voordat je een nieuw schilderij of personage tot leven brengt.
- `docs/Two_Guilders_demo_bouwopdracht.md`: de opdracht voor de demo. Bouw alleen wat daar staat; nieuwe ideeën gaan op `docs/NA_DE_DEMO.md`.

## Werkwijze

- Elke wijziging gaat op een eigen branch en als conceptvoorstel naar GitHub. Voeg pas samen als Govert dat zegt.
- Stuur bij elke wijziging aan een animatie een filmpje mee in de chat, beeldje voor beeldje opgenomen.
- Zeg bij elke test of hij op een nagebootste of op een echte telefoon is gedaan.
- Hoog de versieregel in `web/diag.js` op bij elke wijziging aan de site.
- Controleer de naamregels met `node work/test_naam.js`.
- Gesproken zinnen staan in `regie/opening.json` en nergens anders. Verander een zin daar, draai `python3 work/regie.py`, en voeg niets samen voordat `python3 work/regie.py --controle` slaagt. Uitleg: `docs/REGIE.md`.
- Leg een nieuwe les vast in `docs/LESSEN_ANIMATIE.md` zodra je hem leert, en werk `docs/RECEPT_PORTRET.md` bij als een stap of een standaardgetal verandert.
- Verander `STANDAARD` in `web/portrait.js` alleen als alle portretten anders moeten; één persoon wijkt af via `PORTRET.karakter`.
- API-sleutels komen nooit in de chat en nooit in deze repository.
