# Het regiebestand

`regie/opening.json` is de enige plek waar staat wat er in de demo gezegd wordt: wie, welke zin, in het Nederlands en het Engels, met welke stem. De ondertitels en de stemmen in het spel worden daaruit gemaakt.

## Waarom

Op 23 december 2026 maakte de maker elke stem met de hand in ElevenLabs en stuurde het bestand in de chat. De bouwer raadde met een spraakherkenner wat erin stond, knipte en bouwde in. Dat ging drie keer mis: een opname met een andere tekst dan de ondertitel, een verkeerde opname, en een zin met een afgeknipt begin. Met het regiebestand kan tekst en opname niet meer uit elkaar lopen.

## Zo werkt het

| Bestand | Wat het is |
| --- | --- |
| `regie/opening.json` | De zinnen en de stemmen. **Hier verander je.** |
| `regie/stand_stemmen.json` | Per stembestand: bij welke tekst en welke stem het hoort. Wordt door het programma bijgehouden. |
| `work/regie.py` | Het programma. |
| `web/regie.js` | Wat het spel leest. Wordt gemaakt; niet met de hand veranderen. |
| `web/assets/stem/` | De stembestanden. |

## Een zin veranderen

1. Verander de zin in `regie/opening.json` (Nederlands en Engels).
2. `python3 work/regie.py` zegt welke zinnen opnieuw ingesproken moeten worden.
3. `python3 work/regie.py --maak` laat ElevenLabs alleen die zinnen inspreken, zet ze op vaste sterkte en legt vast dat ze bij de nieuwe tekst horen.
4. `python3 work/regie.py --controle` moet slagen voordat er iets wordt samengevoegd.

Een zin wordt alleen opnieuw ingesproken als de tekst, de stem of de instellingen van de stem veranderd zijn. Wat goedgekeurd is, blijft dus staan.

## Een nieuwe zin of een nieuw personage

- Nieuwe zin: voeg een regel toe aan `zinnen` met een eigen `id` (`wie_naam`), de `plek` in het spel, en de tekst in beide talen.
- Nieuw personage: voeg het toe aan `stemmen` met zijn `voice_id`, `model` en `instellingen` uit ElevenLabs. `python3 work/regie.py --stemmen` toont de stemmen en de laatste opnamen in het account, met hun instellingen.

## De sleutel van ElevenLabs

De sleutel staat nooit in de chat, nooit in deze repository en nooit in de webpagina. In de werkomgeving van Claude is hij opgeslagen als netwerkgeheim: de omgeving voegt hem onderweg toe en het programma krijgt hem niet te zien. Buiten die omgeving leest het programma hem uit de omgevingsvariabele `ELEVENLABS_API_KEY`.

## Stand op 23 december 2026

- De dertien Nederlandse zinnen zijn de opnamen die de maker zelf heeft gemaakt en goedgekeurd. Ze staan in de stand als "opname van de maker".
- Het inspreken via ElevenLabs (`--maak`) is geschreven maar **nog niet uitgevoerd**: de sleutel en de `voice_id` van de drie stemmen ontbreken nog.
- Engels heeft nog geen stem. Zet `"en"` bij `talen_met_stem` om die te laten maken.
- `work/stem.py`, dat de opnamen van de maker knipte, blijft staan als naslag maar is niet meer de gewone weg.
