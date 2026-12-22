# Two Guilders: bouwopdracht demo

*Versie 1, 20 december 2026. Opdrachtgever: Govert van Sandwijk. Dit is fase 1 uit de technische opdracht, en alleen fase 1.*

---

## 0. Werkwijze

- Bouw alleen wat hier staat. Nieuwe ideeën zet je op een lijst "na de demo" en je bouwt ze niet.
- Begin met een kort bouwplan: de stappen, de diensten, en wat ze kosten tijdens het bouwen en testen. Stel daarna hooguit drie vragen.
- Govert is geen ontwikkelaar. Geef hem per stap precies wat hij moet doen (een account aanmaken, een bestand uploaden, een link openen), in gewoon Nederlands.
- Na elke stap moet Govert iets kunnen proberen op zijn telefoon.
- **API-sleutels nooit in de chat en nooit in de webpagina.** Leg Govert uit hoe hij ze zelf veilig instelt, bijvoorbeeld als omgevingsvariabelen bij de host.

---

## 1. Doel

Een demo van ongeveer drie minuten op de telefoon, te openen via een link. Die laat voelen wat Two Guilders is: **praten met mensen in een schilderij dat leeft.** Govert gebruikt de demo om het concept te testen bij vrienden en om het te laten zien aan het Rembrandthuis.

---

## 2. Wat de speler beleeft

1. **Start:** het icoon en de naam *Two Guilders: A life in Amsterdam, 1650*, met een taalkeuze Nederlands / English en een knop "Begin" ("Start" in het Engels).
2. **Aankomst:** de Breestraat op maandag 25 april 1650, als levende lus (wolken, water, rook), met straatgeluid. Eén korte vertellerszin, ingesproken en ondertiteld: je komt aan met twee gulden.
3. **Pinto spreekt eerst.** Zijn portret verschijnt over de straat, hij spreekt je aan (vaste zin, vooraf opgenomen) en vraagt wat je hier zoekt.
4. **Gesprek:** de speler drukt op de microfoon en praat. Pinto antwoordt live, met zijn eigen stem en ondertitels. Na ongeveer vier tot zes wisselingen stuurt Pinto naar het einde.
5. **Rembrandt door de muur:** halverwege of op een vast moment hoor je achter de muur een korte zin van Rembrandt (vooraf opgenomen). Pinto reageert erop.
6. **Einde:** Pinto biedt je werk aan: "Morgen begin je bij mij in de kelder." Het beeld dooft. Tekst: *Wordt vervolgd.*

Een noodknop om te typen is aanwezig, maar klein.

---

## 3. Wat er technisch nodig is

- **Webpagina die als app werkt op de telefoon,** met beeld, videolus, geluid, microfoon en ondertitels.
- **Kleine server** voor de aanroepen naar de diensten, met de sleutels veilig op de server.
- **Spraak naar tekst** in het Nederlands en Engels, met een woordenlijst: Pinto, Rembrandt, Hendrickje, Breestraat, gulden, stuiver, tabak, kelder. Gooi de audio direct na de omzetting weg.
- **Pinto's antwoorden:** Claude, met het scènescript en het Pinto-dossier als vaste, gecachte context. Antwoorden zijn één tot drie zinnen lang, in de toon van 1650.
- **Stem:** ElevenLabs, met Pinto's ontworpen stem, gestreamd zodat hij binnen ongeveer twee seconden begint te praten.
- **Kostenteller:** per beurt de kosten van spraak, denken en stem. Alleen zichtbaar voor Govert, bijvoorbeeld via een geheime link of een knop.
- **Hosting:** zo eenvoudig en goedkoop mogelijk, bijvoorbeeld Vercel. Geen database nodig voor de demo.
- **Spelstand:** alleen binnen de sessie. Er wordt niets bewaard.

---

## 4. Regels voor Pinto

- Daniel Pinto heeft echt bestaan. Gebruik alleen wat in het dossier staat. Geen verzonnen misdaad, schandaal, ziekte of schuld.
- Hij is een koopman in 1650. Hij weet niets van na 1650, en reageert verbaasd of wantrouwig op vreemde woorden.
- Hij blijft in zijn rol, ook als de speler hem uitdaagt.
- Het gesprek gaat naar het einde van de scène. Pinto houdt geen eindeloze gesprekken.

---

## 5. Wat er niet in zit

Geen inloggen, geen betalen, geen database, geen geheugen tussen sessies, geen andere bewoners dan Pinto en de stem van Rembrandt, geen personage maken, geen bibliotheek.

---

## 6. De input en waar die vandaan komt

| Wat | Bestandsnaam | Waar het vandaan komt |
|---|---|---|
| Straatbeeld (stil) | chatgpt_1_straat.png | Govert, uit de stijltest in ChatGPT |
| Straatbeeld (levende lus) | anim_straat_lus.mp4 | Govert, gemaakt met een videotool op basis van het stille beeld |
| Portret van Pinto | portret_pinto.png | Govert, uit ChatGPT, werkkleding, gesloten mond |
| Pinto-dossier | dossier_pinto.md | De Content-thread, uit de kennisbestanden |
| Regels voor de regisseur | regisseur_regels.md | De Content-thread, de beschermingsregels uit regisseur-prompt v0.5 |
| Scènescript | demo_scene_pinto.md | De Content-thread: openingszin, wat Pinto weet en wil, het moment met Rembrandt, het einde, alle vaste zinnen in NL en EN |
| Stem van Pinto | ElevenLabs voice-ID | Govert, uit zijn ElevenLabs-account |
| Stem van Rembrandt en van de verteller | ElevenLabs voice-ID's | Govert, uit zijn ElevenLabs-account |
| Vaste zinnen als audio | mp3 per zin | De bouwer maakt ze één keer aan met ElevenLabs, op basis van het scènescript |
| Straatgeluid | straatgeluid.mp3 | Govert, gemaakt met de geluidseffecten van ElevenLabs, of een rechtenvrij geluid |
| Icoon en naam | icoon_vector.svg, favicon.ico | Het merkpakket |
| API-sleutels | — | Govert maakt ze aan bij Anthropic en ElevenLabs en stelt ze zelf in bij de host |

---

## 7. Klaar is klaar als

1. Govert de link opent op zijn telefoon en de demo zonder uitleg kan spelen.
2. Pinto hem verstaat, in het Nederlands en in het Engels.
3. Pinto binnen ongeveer twee seconden begint te antwoorden.
4. Pinto in zijn rol blijft en niets verzint over echte personen.
5. De kostenteller laat per beurt en per sessie de kosten zien.
6. Het geheel voelt als een schilderij dat leeft, niet als een chatbot met plaatjes.

---

## 8. Volgorde

1. Een stilstaande pagina met de straat, de lus, het geluid en de startknop.
2. Pinto spreekt een vaste zin, met portret en ondertitel.
3. Microfoon, spraak naar tekst, en een live antwoord als tekst.
4. Het live antwoord met Pinto's stem, gestreamd.
5. Rembrandt door de muur, het einde en de kostenteller.
6. De Engelse versie.
7. Online zetten en testen op de telefoon.
