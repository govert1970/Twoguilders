# Knipt de vaste zinnen van Pinto uit één opname.
#
# Bron: work/geluid/pinto_vaste_zinnen.mp3, door de maker gemaakt met de stem van Pinto in ElevenLabs.
# De opname bevat zes zinnen met een korte pauze ertussen. De plekken hieronder zijn gevonden door de
# stiltes te meten en elk stuk door een spraakherkenner te laten lezen (zie docs/NOTES.md).
#
# Gebruik, vanuit de hoofdmap van de repository:  python3 work/stem.py
# Nodig: ffmpeg en numpy.
import subprocess, numpy as np

SR = 44100
ZINNEN = [  # naam van het bestand, begin en eind in seconden, de tekst
    ('pinto_nl_eerste',     0.0,  1.8, 'Jou ken ik niet. Hoe heet je?'),
    ('pinto_nl_vader',      2.2,  3.3, 'En hoe heet je vader?'),
    ('pinto_nl_vandaan',    3.7,  4.6, 'Waar kom je vandaan?'),
    ('pinto_nl_naam',       5.1,  6.4, 'Zo heet je hier voortaan.'),
    ('pinto_nl_slot_man',   6.9,  8.6, 'Morgen begin je bij mij in de kelder.'),
    ('pinto_nl_slot_vrouw', 9.0, 11.1, 'Morgen begin je bij mijn vrouw, Rachel.'),
]
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'work/geluid/pinto_vaste_zinnen.mp3', '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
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
