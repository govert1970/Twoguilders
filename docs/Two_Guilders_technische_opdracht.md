# Two Guilders: opdracht technische realisatie

*Versie 1, 19 december 2026. Opdrachtgever: Govert van Sandwijk (CEO).*

---

## 0. Hoe je met deze opdracht werkt

Je bent de technisch bouwer van Two Guilders. Govert is geen ontwikkelaar. Hij beslist, test en bewaakt de inhoud.

- Lees eerst de hele opdracht. Begin met een bouwplan voor fase 1 (paragraaf 17): welke onderdelen, in welke volgorde, met welke diensten, en wat het per maand kost. Stel daarna hooguit vijf vragen.
- Bouw in kleine stappen. Na elke stap moet er iets werken dat Govert op zijn telefoon kan proberen.
- Leg keuzes uit in gewoon Nederlands, zonder jargon. Noem bij elke keuze wat die kost.
- De besluiten in paragraaf 3 liggen vast. Zie je een probleem in een besluit, meld dat dan eerst, met reden. Wijk er niet stilzwijgend van af.
- De kosten per speeluur zijn een harde eis. Ontwerp elk onderdeel zo dat je die kosten kunt meten en omlaag kunt brengen.

---

## 1. Het spel in het kort

Two Guilders, ondertitel *A life in Amsterdam, 1650*, in het Nederlands *Een leven in Amsterdam, 1650*.

Je bent een tijdreiziger. Op maandag 25 april 1650 kom je als nieuwkomer aan in de Breestraat in Amsterdam (nu de Jodenbreestraat), met twee gulden op zak. Je zoekt werk, verdient geld, bouwt een leven op en leeft door tot je vertrekt of sterft, ergens tussen ongeveer 1700 en 1710.

De buren hebben echt bestaan: tabakskoopman Daniel Pinto, Rembrandt, Hendrickje Stoffels, een juwelier, een lakenkoopman, een weduwe en anderen. AI speelt ze. Je praat met ze door te spreken, en ze antwoorden met een eigen stem. Grote gebeurtenissen zijn ankers in de tijd, zoals de aanval van Willem II op Amsterdam in 1650 en de pest van 1655. Wat de speler onderweg meemaakt, wordt de geschiedenis van zijn eigen wereld.

Het spel moet aanvoelen als **praten met mensen in een schilderij dat leeft**, niet als vragen stellen aan een AI.

---

## 2. Wat er al is (Govert levert dit aan)

- **Regisseur-prompt v0.5:** regels, hoofdstukken, tijdsprongen, verplichte scènes, geldsysteem, spelstand, en bronvermelding per feit.
- **16 kennisbestanden:** de straat, 10 bewonersdossiers, 4 vrouwendossiers, de buurt, 36 historische ankers, economie, huren, rollen, de straat na 1655, dagritme, werk, het joodse huishouden, levensloop, orde en naamgeving, taal, en Rembrandt in 1650.
- **Acht startrollen voor de bèta.** Voor vrouwen: dienstmeid bij Pinto, dienstmeid bij de weduwe Oetgens, naaister, werkster bij Rembrandt. Voor mannen: kelderknecht bij Pinto, gezel bij de schoenmaker, knecht bij de juwelier, sjouwer.
- **Beelden**, gemaakt met ChatGPT in 17e-eeuwse schilderstijl: plekken (straat, keuken, kelder enz.) en portretten van de bewoners.
- **Stemmen:** eigen ontworpen stemmen in ElevenLabs (Voice Design), op een betaald abonnement.
- **Merkpakket:** logo, icoon, kleuren en de letter Cormorant Garamond.

---

## 3. Vaste besluiten

1. **Het is een website, geen app en geen game-engine.** Een webpagina die op de telefoon als app werkt (PWA), te openen via een link, zonder installatie.
2. **Spelers praten, bewoners praten terug.** Typen is alleen een noodknop.
3. **Eerst in het Nederlands, Engels is de hoofdmarkt.** Taal is een instelling vanaf dag één. Woorden als gulden, stuiver, bedstee en schout blijven Nederlands, ook in het Engels.
4. **Ieder heeft een eigen wereld.** Er is geen gedeelde stad: wat speler A meemaakt, bestaat niet voor speler B.
5. **De kosten mogen maximaal €0,50 per speeluur zijn**, alles meegerekend (denken, stem, spraakherkenning). In de bèta mag het duurder zijn, zolang het gemeten wordt.
6. **Echte personen worden beschermd.** Geen verzonnen misdaad, schandaal, ziekte of schuld. Wie beschuldigd werd, blijft "beschuldigd". Gedocumenteerde feiten en ankers blijven feitelijk.
7. **Bewoners leven niet op de achtergrond.** Een bewoner bestaat alleen zolang de speler met hem praat.
8. **Geen live lipsync, geen 3D.** Beweging komt uit vooraf gemaakte lussen.
9. **Betalen gebeurt via de eigen website**, niet via de App Store.

---

## 4. Opbouw van het spel

- **Drie lagen:**
  - **Hoofdstuk:** één gesprek, één moment.
  - **Epoch:** de periode tussen twee grote ankers.
  - **Leven:** van aankomst tot vertrek of dood.
- **Tijd** springt vooruit tussen hoofdstukken en vertraagt bij interactie. Tussen twee hoofdstukken krijgt de speler een korte samenvatting van wat er gebeurd is.
- **Epoch 1 is gratis:** van de aankomst op 25 april 1650 tot de aanval van Willem II, eind juli 1650. **Epoch 2** loopt tot de pest van 1655. Een epoch eindigt bij voorkeur met een dreiging.
- **Dood:** wie sterft, begint een nieuw leven in dezelfde epoch. Het spel verkoopt nooit overleven.
- **Stad:** het product is Amsterdam. De Breestraat is de eerste straat die opengaat. Later komen er buurten bij, zoals de haven, en het personage kan daarheen verhuizen. Ontwerp de datastructuur hier nu al op: een buurt is een eenheid met eigen bewoners, beelden en kennis, die een gedeelde basis (tijdperk, ankers, economie, taal) gebruikt.
- **Personage maken bij de start:** naam, man of vrouw, leeftijd bij aankomst, afkomst (bijvoorbeeld Antwerpen, Lissabon, Noorwegen of Duitsland) en een van de acht startrollen. Een eigen geschilderd portret op basis van deze keuzes komt later. Gebruik nooit een upload van een foto van de speler.

---

## 5. Bewoners

- Elke bewoner bestaat uit twee lagen:
  - **Identiteit:** gedeeld en vast. Dossier, karakter, kennis, manier van praten, stem en portret.
  - **Geheugen:** per wereld. Wat er tussen deze bewoner en deze speler is gebeurd, bewaard als korte samenvattingen, niet als volledige gesprekken.
- **Een bewoner weet niet dat er andere werelden zijn.**
- **Echte personen:** de relatie met de speler mag vrij groeien, zoals vertrouwen, ruzie of een gunst. Hun gedocumenteerde leven en karakter blijven vast. Verzonnen bewoners mogen vrij meegroeien.
- **Scènes met meer sprekers:** maximaal twee à drie sprekers per scène. De regisseur schrijft de scène in **één** AI-aanroep, met de zinnen van elke spreker in diens eigen stem. Gebruik geen aparte agents die met elkaar praten.

---

## 6. Een beurt, stap voor stap

1. De speler drukt op de microfoon en praat.
2. **Spraak naar tekst.** Gebruik een woordenlijst met namen en begrippen: Pinto, Hendrickje, Rembrandt, stuiver, gulden, Breestraat enz. Gooi de audio direct na de omzetting weg.
3. **De router** kiest de goedkoopste weg die goed genoeg is:
   - Staat er een passend antwoord in de **bibliotheek** (zelfde bewoner, zelfde epoch, vergelijkbare situatie, vergelijkbare vraag op betekenis)? Gebruik dat, inclusief de opgenomen stem.
   - Gaat het om routine, zoals groeten, de markt, werk of het dagritme? Gebruik dan een goedkoop model.
   - Raakt het een echte persoon, een historisch feit of een anker? Gebruik dan Claude als regisseur.
4. **Controle:** gegenereerde antwoorden waarin echte personen of feiten voorkomen, worden getoetst aan de beschermingsregels voordat ze worden uitgesproken.
5. **Stem:** het antwoord wordt uitgesproken met de stem van de bewoner, met ondertitels.
6. **Snelheid:** de speler moet binnen ongeveer 1 à 2 seconden iets horen. Gebruik streaming: de stem begint al terwijl de rest van de zin nog wordt gemaakt. Dit is het lastigste onderdeel, dus plan het vanaf het begin.
7. **Bijwerken:** de spelstand, het geheugen van de bewoner en de **kostenteller voor deze beurt** worden bijgewerkt.

---

## 7. Architectuur

Ter oriëntatie. Je mag een andere invulling voorstellen, met reden en kosten.

- **Voorkant (webpagina):** de beelden, de portretten, het straatgeluid, de microfoonknop, de ondertitels, het notitieboekje en de kostenteller (alleen zichtbaar voor Govert). De wereld spreekt eerst. Er staan geen cijfers in beeld voor de speler.
- **Server:** ontvangt de spraak, regelt de router, roept de diensten aan en bewaart de geheime sleutels. **Sleutels komen nooit in de webpagina.**
- **Database:** spelers, werelden, spelstand, het geheugen per bewoner per wereld, de bibliotheek (met zoeken op betekenis), en kostenregistratie per beurt.
- **Bestandsopslag:** beelden, videolussen en ingesproken stemfragmenten.
- **Inloggen:** eenvoudig, bijvoorbeeld met een inloglink per e-mail.
- **Hosting:** begin goedkoop met een gewone webhost en een beheerde database, zoals Vercel of Netlify met Supabase. Gebruik geen eigen GPU-server zolang het volume klein is.

---

## 8. Modellen

- **Claude:** de regisseur, scènes met echte personen, feitelijke ankers en de controle op de beschermingsregels.
- **Goedkoop model:** routinegesprekken. Een open-sourcemodel mag, maar **alleen zelf gehost of via een Europese aanbieder, nooit via een Chinese API.** Spelersgesprekken mogen de EU niet uit op een manier die botst met de AVG.
- **Kennis laden:** de regisseur krijgt per scène alleen de kennis die die scène nodig heeft, niet alle 16 bestanden. Gebruik caching voor vaste delen, zoals de regisseur-prompt en de bewonersdossiers.
- **Bibliotheek vooraf vullen:** genereer vaste zinnen en verwachte antwoorden vooraf in batch, want dat is goedkoper.
- **Ontwerp de modelkeuze per taak als instelling,** zodat je kunt wisselen zonder te herbouwen.

---

## 9. Stem

- **Hoofdbewoners en de bibliotheek:** ElevenLabs, met de ontworpen stemmen. Vaste zinnen worden één keer opgenomen en daarna hergebruikt.
- **Live antwoorden:** voorlopig ook ElevenLabs. Maak het mogelijk om een goedkopere dienst te testen voor bijfiguren en live antwoorden, bijvoorbeeld Deepgram Aura-2, dat Nederlands ondersteunt.
- **Bijfiguren** mogen een standaardstem delen of alleen ondertiteling krijgen.
- **Houd antwoorden kort:** een bewoner uit 1650 antwoordt in één tot drie zinnen. Dat is echter en goedkoper.
- **Spraak naar tekst:** kies een dienst met goed Nederlands en de mogelijkheid van een woordenlijst.

---

## 10. Beeld en animatie

- **Per plek een geschilderd beeld** dat langzaam schuift. **Per bewoner een portret** dat over de plek heen verschijnt als die bewoner praat.
- **Levende schilderijen:** korte, naadloze videolussen van 5 tot 10 seconden, zoals flakkerend kaarslicht, drijvende wolken en ademende portretten. Bewaar het stilstaande beeld altijd als reserve voor een trage verbinding of een bijna lege batterij.
- **Korte filmpjes** bij ankermomenten.
- **Straatgeluid** loopt onder alles door.
- **Alle beelden en video's worden vooraf gemaakt.** Tijdens het spelen wordt niets visueels gegenereerd.

---

## 11. De bibliotheek

Elk gegenereerd antwoord van een bewoner wordt opgeslagen en kan worden hergebruikt. Er gelden drie voorwaarden:

1. **Alleen na controle.** Er komt niets in de bibliotheek wat de beschermingsregels voor echte personen schendt.
2. **Alleen antwoorden van bewoners,** nooit wat de speler zei.
3. **Met context:** welke bewoner, welke epoch, welke situatie en welke taal. Een antwoord komt alleen terug waar het past.

De bibliotheek is een bedrijfsmiddel. De database moet hem later kunnen exporteren en beheren.

---

## 12. Kosten en meten

- Registreer **per beurt** de kosten van spraak naar tekst, denken (per model, inclusief cache), stem (live of uit de bibliotheek) en het aantal tekens.
- Maak een eenvoudig **overzicht voor Govert**: kosten per speeluur, per speler, per bewoner, en welk deel van de beurten uit de bibliotheek komt.
- **Doel in de bèta:** maximaal 40% van de beurten gegenereerd. Meet dat vanaf de eerste dag.
- **Begrens onzichtbaar het aantal speeluren per periode,** ruim genoeg dat een normale speler het nooit merkt.

---

## 13. Privacy en veiligheid

- Gooi audio van spelers direct na omzetting weg. Bewaar geen letterlijke zinnen van spelers, alleen wat het spel moet onthouden, als samenvatting in de spelstand.
- Geen foto's van spelers.
- Gebruik hosting en diensten binnen de EU waar dat kan, of met passende AVG-afspraken.
- Bewaar API-sleutels alleen op de server. Gebruik rate limits, zodat niemand op jouw rekening kan spelen.
- Maak gebruiksvoorwaarden en een privacyverklaring vóór de eerste betalende speler. Daarin staat ook dat de bibliotheek eigendom is van Two Guilders.

---

## 14. Taal

Nederlands en Engels vanaf de basis. Alle teksten, prompts en stemmen kunnen per taal bestaan. De bèta draait in het Nederlands. Het Engels komt direct daarna.

---

## 15. Betalen (na de bèta)

- **Early access:** de speler betaalt één keer, na epoch 1. Daarmee speelt hij het hele leven, en elke nieuwe buurt komt erbij.
- **Eén betaalmoment,** niet midden in het spel. Prijsrichting: €14,99 tot €19,99.
- Betalen via de eigen site met Mollie (met iDEAL) of Stripe.
- Bouw dit pas na de bèta, maar houd in de datastructuur nu al rekening met "betaald / niet betaald".

---

## 16. Wat we meten in de bèta

- Komt een speler binnen 7 dagen uit zichzelf terug?
- Betaalt een speler voor het vervolg na epoch 1? In de bèta met een echte, kleine betaling of een proefbetaling.
- Wat kost een speeluur echt, en welk deel komt uit de bibliotheek?
- Waar haken spelers af, en waar worden ze niet verstaan?

---

## 17. Fases en opleverpunten

**Fase 1: demo (eerst dit).** Eén scène, van begin tot eind werkend op de telefoon:

- de aankomst in de Breestraat: het schuivende straatbeeld als levende lus, met straatgeluid;
- één gesprek met Daniel Pinto, die je spraak verstaat en met zijn eigen stem antwoordt, met ondertitels;
- Rembrandt is hoorbaar als stem door de muur, niet als hoofdpersoon;
- een cliffhanger aan het einde, bijvoorbeeld "Morgen begin je bij Pinto in de kelder";
- de demo is tweetalig en heeft een kostenteller per beurt (alleen zichtbaar voor Govert).

**Fase 2: bèta.** Epoch 1 volledig speelbaar, met de acht startrollen, het maken van een personage, de bibliotheek, geheugen per wereld, inloggen en het kostenoverzicht. 10 tot 20 spelers.

**Fase 3: lancering.** Engels, betalen, gebruiksvoorwaarden en een beveiligingscontrole. Laat vóór de lancering een ervaren ontwikkelaar betalingen, beveiliging en privacy controleren.

---

## 18. Wat je niet doet

- Geen game-engine, geen 3D, geen live lipsync.
- Geen bewoners die op de achtergrond doorleven of met elkaar praten.
- Geen gedeelde wereld tussen spelers.
- Geen uploads van gezichten van spelers.
- Geen API-sleutels in de webpagina.
- Geen Chinese API's voor spelersgesprekken.
- Geen betaalvragen midden in het spel.

---

## 19. Waar ik een voorstel van je wil

1. De concrete techniek per onderdeel, met de kosten per maand bij 20, 500 en 5.000 spelers.
2. Hoe je de vertraging tussen spreken en antwoord onder de 2 seconden krijgt.
3. Hoe de bibliotheek een vergelijkbare vraag herkent, en wanneer een gevonden antwoord "goed genoeg" is.
4. Welk goedkoop model en welke stem- en spraakdiensten je zou testen, en hoe we die blind vergelijken in het Nederlands.
5. Hoe Govert zelf, zonder te programmeren, kennisbestanden, beelden en vaste zinnen kan toevoegen of aanpassen.
