# Recept: een portret tot leven brengen

Zo maak je van een geschilderd portret een levend portret, in de volgorde die werkt.
Dit is de weg die we bij Daniel Pinto hebben gevonden, zonder de omwegen.
De omwegen staan onderaan, zodat een volgende bouwer ze niet opnieuw loopt.

Geschreven voor wie het volgende portret bouwt, mens of AI. De lessen in bredere zin staan in `docs/LESSEN_ANIMATIE.md`.

## Wat je aan het eind hebt

Een portret dat ademt, knippert en waar het licht overheen speelt, en dat er verder precies uitziet als het schilderij.
Alle portretten leven op dezelfde manier, tenzij een persoon iets anders nodig heeft.

## De stappen

### 1. Het schilderij met open ogen

De maker maakt het in ChatGPT. Eisen:

- staand, verhouding 3 op 4, minstens 1200 bij 1600 beeldpunten
- hoofd en schouders, tot en met de handen als die iets vasthouden
- de persoon kijkt de kijker aan
- **de mond is dicht** (er komt geen beweging van de lippen)
- beide ogen goed zichtbaar, niet in de schaduw van een hoed
- rustige, donkere achtergrond zonder voorwerpen vlak naast het hoofd

Verklein het naar 1200 bij 1600 en bewaar het als webp in `web/assets/` (Pinto: 103 kB).

### 2. Hetzelfde schilderij met gesloten ogen

De maker vraagt in hetzelfde gesprek in ChatGPT:

> Maak exact hetzelfde schilderij opnieuw, met één verschil: zijn ogen zijn gesloten, alsof hij knippert. Verander verder niets: dezelfde uitsnede, dezelfde maat, dezelfde houding, hetzelfde licht, dezelfde penseelstreken. Het gezicht, de hoed, de kraag en de hand moeten op precies dezelfde plek staan.

Let op: met gesloten ogen lijkt het hoofd anders te staan. Dat is gezichtsbedrog; meet het in stap 3.

### 3. De twee op elkaar leggen

```
pip install opencv-python-headless
python3 work/ogen_dicht.py web/assets/<open>.webp <dicht>.png web/assets/<naam>_ogen_dicht.webp <map voor controlebeelden>
```

Het programma:

- legt het tweede schilderij precies op het eerste;
- trekt de kleur gelijk op de huid rond de ogen;
- meldt de plek van de ogen en van het licht, klaar om over te nemen;
- maakt twee controlebeelden: `naast_elkaar.png` en `verschil.png`;
- **stopt met een melding** als de schilderijen niet op elkaar passen. Vraag dan een nieuwe versie met gesloten ogen.

Bij Pinto: 77 van 90 herkenningspunten bruikbaar, schaal 1,001, draaiing 0,12 graden, verschuiving minder dan 2 beeldpunten, verschil op de huid 3,4 op een schaal van 255.

Kijk zelf naar `verschil.png`: alleen de twee ogen mogen oplichten.

### 4. Het portret instellen

In `web/portrait.js`, in het blok `PORTRET`:

- `ogenDicht`: het bestand uit stap 3
- `ogen`: de twee regels die het programma meldde
- `licht`: de plek die het programma meldde (het midden van het gezicht)
- `lijf`: waar het lijf ademt, van boven naar beneden: `kraag` (begin), `borst` (vol), `handVan` en `handTot` (waar het weer afneemt, zodat een hand op tafel stil blijft liggen), `midden` (links-rechts)
- `karakter`: leeg laten, tenzij deze persoon afwijkt (zie hieronder)

### 5. Controleren en laten zien

1. Bekijk het gesloten oog van dichtbij op de standen 0, 0,3, 0,6 en 1 (`pintoPortrait.setBlink`). Geen naden, geen kleurverschil, geen stukje open oog aan de rand.
2. Neem een filmpje van 14 seconden op, beeldje voor beeldje (`pintoPortrait.renderAt`), 30 beeldjes per seconde. Een schermopname geeft sprongetjes die op fouten lijken.
3. Stuur het filmpje naar de maker in de chat en laat hem de sterkte beoordelen.
4. Laat iemand kijken die het nog niet kent.

## De standaard: zo leeft elk portret

Deze getallen staan in `STANDAARD` in `web/portrait.js`. Ze zijn met de maker uitgeprobeerd.

| Instelling | Standaard | Wat het is | Wat we weten over de grenzen |
|---|---|---|---|
| `ademSterkte` | 0,0105 | hoe ver borst en schouders bewegen | 0,009 valt weg als er verder niets beweegt; 0,017 is te veel |
| `ademTempo` | 1,35 | 4,6 seconden per ademhaling | niet uitgeprobeerd buiten deze waarde |
| `hoofdBeweging` | 0,0011 | heel trage beweging van het hoofd | niet uitgeprobeerd buiten deze waarde |
| `lichtSterkte` | 0,17 | warme lichtvlek op het gezicht | 0,10 viel te weinig op zonder knipperen |
| `lichtBijSpreken` | 0,10 | zoveel sterker bij het spreken | niet uitgeprobeerd buiten deze waarde |
| `knipperNaMinstens` en `knipperNaHoogstens` | 3 en 7 | seconden tussen twee knippers | niet uitgeprobeerd buiten deze waarden |
| `knipperDicht`, `knipperHoud`, `knipperOpen` | 0,14, 0,05 en 0,24 | samen ruim 0,4 seconde | 0,22 seconde in totaal was te snel |
| `dubbelKnipper` | 0,1 | kans op een tweede knipper kort erna | niet uitgeprobeerd buiten deze waarde |

Daarnaast, voor elk portret gelijk: de mond blijft dicht, het portret komt in 45 seconden 9 procent dichterbij (`nearer` in `web/style.css`), en boven de ogen beweegt niets mee met het knipperen.

## Karakter: afwijken per persoon

Vul in `PORTRET.karakter` alleen in wat anders is dan de standaard. Voorbeelden, **nog niet uitgeprobeerd**:

| Karakter | Instelling |
|---|---|
| zenuwachtig | `{ ademTempo: 1.9, knipperNaMinstens: 1.5, knipperNaHoogstens: 4 }` |
| bedaard, oud | `{ ademTempo: 1.1, knipperNaMinstens: 4, knipperNaHoogstens: 9 }` |
| knippert zenuwachtig met de ogen | `{ dubbelKnipper: 0.4 }` |

Een tic (een beweging die alleen deze persoon heeft) bestaat nog niet in de code. Bouw hem pas als een personage hem nodig heeft, en dan als nieuwe instelling met standaard 0, zodat de andere portretten niet veranderen.

Verander de standaard zelf alleen als álle portretten anders moeten. Controleer dan met een A/B-vergelijking dat bestaande portretten niet onbedoeld veranderen.

## Meer dan één portret

De code tekent nu één portret: `PORTRET` staat in `web/portrait.js` en hoort bij Pinto. Voor een tweede personage moet `PORTRET` per personage worden en moet de pagina kunnen wisselen. Dat is nog niet gebouwd; het hoort bij de fase na de demo. De standaard en dit recept zijn er al op voorbereid.

## De omwegen die je kunt overslaan

In de volgorde waarin we ze liepen:

1. **Het ooglid met code tekenen door de huid boven het oog uit te rekken.** Het werkte op het eerste gezicht en de maker keurde het goed op een filmpje. De eerste buitenstaander zag dat de schaduw onder de wenkbrauw meebewoog en vond het griezelig.
2. **Het ooglid schilderen in de kleur van de huid erboven.** Eerst strepen, na uitsmeren een egaal bruin vlak. Slechter dan poging 1.
3. **Knipperen uitzetten.** Toen leek het portret stil te staan, ook al ademde het.
4. **Ademen en licht sterker zetten om dat goed te maken.** Hielp, maar verving het knipperen niet.
5. **Een tweede schilderij met gesloten ogen.** Dit werkte meteen. Begin hier.

Andere omwegen:

- **De ademhaling over het hele beeld.** De hand en de tabak bewogen mee. Ademen hoort in borst en schouders.
- **De ademsterkte in grote stappen zoeken.** De goede waarde lag tussen "heel licht" en "te sterk", en dat verschil is klein. Zoek in stappen van hooguit 15 procent.
- **Een filmpje maken met een schermopname.** De opname sprong zelf op vaste momenten; de maker zag het als een fout in de animatie.
- **De oogposities met de hand opmeten.** Dat kostte drie rondes inzoomen. `work/ogen_dicht.py` vindt ze nu zelf.

## Wat dit recept niet dekt

- **De straat.** Het levende schilderij van de Breestraat is in een ander gesprek gebouwd, met de programma's in `work/` (`shapes.py`, `prep.py`, `wheel.py`, `pack.py`, `inpaint.cpp`). De besluiten staan in `docs/NOTES.md`. Het proces zelf is daar niet als recept opgeschreven; dat moet nog gebeuren door wie het gebouwd heeft.
- **Geluid en stem.** Die zijn er nog niet.
