# Knipt de vaste zinnen van Pinto, de verteller en het meisje met de emmer uit de opnamen van de maker.
#
# Bronnen: de opnamen in work/geluid/ (zie OPNAMEN hieronder), door de maker gemaakt
# in ElevenLabs. Elke opname bevat een rij zinnen met korte pauzes. De plekken hieronder zijn gevonden door de
# stiltes te meten en elk stuk door een spraakherkenner te laten lezen (zie docs/NOTES.md).
#
# Gebruik, vanuit de hoofdmap van de repository:  python3 work/stem.py
# Nodig: ffmpeg en numpy.
import subprocess, numpy as np

SR = 44100
OPNAMEN = {
    # bronbestand: [naam van het bestand, begin en eind in seconden, de tekst]
    'work/geluid/pinto_vaste_zinnen.mp3': [
        ('pinto_nl_eerste',     0.0,  1.8, 'Jou ken ik niet. Hoe heet je?'),
        ('pinto_nl_vader',      2.2,  3.3, 'En hoe heet je vader?'),
        ('pinto_nl_vandaan',    3.7,  4.6, 'Waar kom je vandaan?'),
        ('pinto_nl_naam',       5.1,  6.4, 'Zo heet je hier voortaan.'),
        ('pinto_nl_slot_man',   6.9,  8.6, 'Morgen begin je bij mij in de kelder.'),
        ('pinto_nl_slot_vrouw', 9.0, 11.1, 'Morgen begin je bij mijn vrouw, Rachel.'),
    ],
    'work/geluid/verteller_opening.mp3': [
        ('verteller_nl_1',  0.05,  3.30, 'Je bent in Amsterdam, in het jaar 1650.'),
        ('verteller_nl_2',  3.70,  7.15, 'Je hebt twee gulden op zak, genoeg voor ongeveer een week.'),
        ('verteller_nl_3',  7.66, 12.00, 'Je kent hier niemand, en niemand mag merken dat je uit een andere tijd komt.'),
        ('verteller_nl_4', 12.50, 14.55, 'Zoek voor vanavond werk en een bed.'),
        ('verteller_nl_5', 15.00, 19.05, 'Weet je iets niet? Tik dan rechtsboven. De tijd staat dan stil.'),
    ],
    'work/geluid/meisje_opening.mp3': [
        ('meisje_nl_1', 0.05, 3.40, 'Zoek je werk? Vraag het aan Pinto, in dat hoekhuis.'),
        ('meisje_nl_2', 3.79, 8.07, 'Hij handelt in tabak. Hij zegt niet veel, maar hij let goed op.'),
    ],
}
for bron, ZINNEN in OPNAMEN.items():
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', bron, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    a = np.frombuffer(raw, np.float32).astype(np.float64)
    for naam, begin, eind, tekst in ZINNEN:
        # iets ruimte voor en na de zin, en een heel korte fade zodat er geen tik te horen is
        stuk = a[int(max(0, begin - 0.12) * SR):int(min(len(a) / SR, eind + 0.22) * SR)].copy()
        n = int(0.03 * SR); f = np.linspace(0, 1, n)
        stuk[:n] *= f; stuk[-n:] *= f[::-1]
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-i', '-',
                        '-c:a', 'libmp3lame', '-b:a', '96k', 'web/assets/stem/%s.mp3' % naam],
                       input=stuk.astype(np.float32).tobytes(), check=True)
        print('%-22s %.2f s  %s' % (naam, len(stuk) / SR, tekst))
