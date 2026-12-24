# Lessen voor nieuwe animaties

Wat we hebben geleerd bij de eerste scène (de Breestraat en het portret van Pinto, december 2026).
Lees dit voordat je een nieuw schilderij of een nieuw personage tot leven brengt.
Elke les noemt ook waar hij vandaan komt, zodat je kunt nagaan of hij in jouw geval nog geldt.

De stappen voor een nieuw portret, met de vaste instellingen, staan in `docs/RECEPT_PORTRET.md`.

## 1. Een portret laten leven

- **Het schilderij zelf blijft ongemoeid.** De beweging wordt eroverheen getekend (`web/portrait.js`). Zo blijft het een schilderij.
- **Ademen zit in borst en schouders, niet in het hele beeld.** In de eerste versie bewoog de onderkant het meest, dus ook de hand op de tabak. Dat klopt niet met ademen.
- **De sterkte van de ademhaling luistert nauw.** Getest met Govert: 0,009 is te weinig zodra er verder niets beweegt, 0,0105 is goed, 0,017 is te veel (het schilderij gaat "zwemmen"). Dat is nu de standaard.
- **Zonder knipperen lijkt een portret stil te staan**, ook als het ademt. Knipperen is de beweging die het meest opvalt.
- **Teken een ooglid niet met code.** Twee pogingen mislukten: huid uitrekken sleept de schaduw onder de wenkbrauw mee (een kijker vond dat griezelig), en een geschilderd ooglid wordt een egaal bruin vlak.
- **Knipperen doe je met een tweede schilderij met gesloten ogen.** Laat de maker het in ChatGPT maken met de opdracht: exact hetzelfde schilderij, alleen de ogen dicht. Leg het met `work/ogen_dicht.py` op het eerste schilderij en controleer dat de twee alleen rond de ogen verschillen. Meng het alleen rond de ogen in, van boven naar beneden.
- **Een knipper duurt ruim 0,4 seconde.** 0,22 seconde was te snel. Om de 3 tot 7 seconden.
- **De mond blijft dicht.** Geen bewegende lippen: dat ziet er snel nep uit.
- **Licht:** een trage, warme lichtvlek op het gezicht, iets sterker als hij spreekt. Een heel kleine, trage beweging van het hoofd helpt ook.
- **Een nieuw portret heeft nieuwe oogposities nodig** (`PORTRET.ogen` in `web/portrait.js`) en een eigen schilderij met gesloten ogen. `work/ogen_dicht.py` vindt de posities zelf.
- **Alle portretten leven op dezelfde manier**, met de getallen uit `STANDAARD` in `web/portrait.js`. Een persoon wijkt alleen af via `PORTRET.karakter`.

## 2. Een straat of ruimte laten leven

- **Op een staande telefoon zie je maar het middelste derde van een breed schilderij.** Figuren die door het hele beeld lopen, zie je daar bijna nooit. Zet ze bij het begin zo neer dat ze langskomen (`placeFolk` in `web/app.js`), en controleer dat op telefoonformaat.
- **Laat een figuur niet door beeld lopen terwijl er een zin te lezen is.** De eerste kijker keek naar het meisje en vergat te lezen.
- **De instelling "Verminder beweging" van de telefoon zette de hele straat stil.** In het spel beweegt het schilderij nu altijd; de makerpagina volgt de instelling nog. Voor het echte spel staat een eigen keuze "rustig beeld" op de lijst "na de demo".
- **Teken niet wat niet te zien is.** De straat pauzeert als het portret het scherm vult. Zet hem weer aan als hij terugkomt.
- De eerdere besluiten over de straat (alleen daglicht, wolken die vervormen, voeten die blijven staan) staan in `docs/NOTES.md`.

## 3. Tekst en knoppen

- **Maak een ondertitel niet groter om hem op te laten vallen.** Laat de woorden een voor een verschijnen en leg er een zachte donkere waas onder.
- **Niets mag verspringen als de taal wisselt.** Geef elke knop de breedte van de langste taal (`lockSizes`).
- **Zet een woord op een knop, geen teken.** Het vraagteken werd niet begrepen; "Gids" wel.
- **Laat een personage één ding tegelijk vragen**, met een antwoord van één woord. "Hoe heet je, en van wie ben je er een?" was te veel in één keer.
- **Namen komen uit een vaste lijst, niet uit AI** (`web/naam.js`). Bij twijfel blijft een naam staan. Er wordt nooit een grap van een naam gemaakt.

## 4. Testen en laten zien

- **Een nagebootste telefoon is geen telefoon.** "Verminder beweging" en het toetsenbord vielen pas op de echte iPhone op. Zeg er altijd bij wat alleen nagebootst is getest.
- **Gebruik het meetkastje** (`?diag` achter de link) als iets op de telefoon niet werkt. De versieregel laat zien of de telefoon de nieuwste bestanden heeft. Hoog die regel op bij elke wijziging.
- **Neem een filmpje beeldje voor beeldje op** (`renderAt`), niet met een schermopname. De schermopname had zelf sprongetjes, en die leken op een fout in de animatie.
- **Stuur bij elke wijziging aan een animatie meteen het filmpje mee in de chat.** Govert beoordeelt beweging op het filmpje, niet op een beschrijving.
- **Meet voordat je zegt dat er niets veranderd is.** Vergelijk de oude en de nieuwe versie op hetzelfde moment (A/B).
- **Controleer je eigen meetmethode.** De tijden waarop de kar en het meisje langskwamen waren eerst fout, omdat `scene.seek` optelt in plaats van naar een tijdstip springt.
- **Sterkte en tempo zijn smaak.** Verander één ding tegelijk, in kleine stappen, en laat Govert kiezen.
- **Laat een buitenstaander kijken.** De beste opmerkingen (verspringen, ondertitel, het ooglid) kwamen van iemand die de demo voor het eerst zag.

## 5. Samenwerken

- Elke wijziging gaat als voorstel naar GitHub en wordt pas samengevoegd als Govert dat zegt.
- De proeflinks van Vercel zijn afgeschermd; Govert bekijkt alles op de vaste link, na het samenvoegen.
- Sleutels komen nooit in de chat en nooit in de code.
- Ideeën die buiten de opdracht vallen, gaan op `docs/NA_DE_DEMO.md`.

## Tekst en camera moeten hetzelfde aanwijzen (23 dec 2026)

- **Noemt iemand een plek, dan moet de camera precies daarheen.** Een testspeler hoorde "hoekhuis" en zag de camera naar twee mannen gaan. Controleer elke zin die een plek of persoon noemt op een staande telefoon.
- **Vergroot handen voordat je ze laat bewegen.** Beweging trekt de aandacht. Kloppen de vingers niet, laat de hand dan weg of stil.
- **Haal je een los deel weg, kijk dan ook naar wat eraan vastzat.** Na het weghalen van de hand bleef een puntje mouw staan. Vergroot de figuur en werk de omtrek bij (voorbeeld: `work/mouw.py`).
- **Eén figuur heeft één baas.** Zet het spel iemand op een vaste plek neer, zet dan zijn eigen vaste rondje uit. Verandert de lengte van de tekst, meet dan opnieuw wanneer iedereen in beeld is.
- **Meet timing met de echte loopsnelheid.** Een traag testscherm laat figuren te langzaam lopen, omdat het schilderij per beeldje hoogstens 0,05 seconde vooruitgaat. Haal die grens in de test weg, en test ook liggend en op een laptop.
