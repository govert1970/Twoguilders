# Maakt het achtergrondgeluid van de straat: web/assets/straatgeluid.mp3
#
# Bronnen (van de maker, gemaakt met de geluidseffecten van ElevenLabs), in work/geluid/:
#   straat_1.mp3 ... straat_4.mp3   vier straatopnamen van 25 seconden
#   vogels.mp3                      vogels, 20 seconden
#
# Wat dit programma doet:
#   - de vogels lopen de hele tijd door, zacht;
#   - de vier straatopnamen komen na elkaar, met een zachte overgang;
#   - elke straatopname heeft één harde klap (tot vlak onder het maximum). Die wordt afgezwakt,
#     zodat hij niet boven de rest uitspringt;
#   - het diepste gerommel gaat eruit: dat hoor je op een telefoon toch niet en het kost ruimte;
#   - het geheel wordt zacht afgesteld, want het mag niet overheersen.
#
# Gebruik, vanuit de hoofdmap van de repository:  python3 work/geluid.py
# Nodig: ffmpeg en numpy.
import subprocess, numpy as np

SR = 48000
OVERGANG = 2.5          # seconden overgang tussen twee straatopnamen
KLAP_PLAFOND = -22.0    # dB: harder dan dit wordt een klap niet
STRAAT = +7.0           # dB: de straat na het afzwakken van de klappen
VOGELS = -2.0           # dB: de vogels ten opzichte van de bron
DOEL_LUFS = -30.0       # gemiddelde luidheid van het eindresultaat (spraak zit rond -18)

def laad(pad):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', pad, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(np.float64)

def db(x): return 10 ** (x / 20)

def hoogdoorlaat(a, hz=70):
    # eenvoudig filter dat het diepste gerommel wegneemt (twee keer een eerste-orde filter)
    rc = 1 / (2 * np.pi * hz); k = rc / (rc + 1 / SR)
    for _ in range(2):
        uit = np.zeros_like(a); vorige_in = a[0].copy(); vorige_uit = np.zeros(2)
        for i in range(len(a)):
            vorige_uit = k * (vorige_uit + a[i] - vorige_in); vorige_in = a[i]; uit[i] = vorige_uit
        a = uit
    return a

def klappen_afzwakken(a, plafond_db):
    # volg de sterkste uitschieters en druk het geluid daar omlaag tot het plafond
    top = np.abs(a).max(axis=1)
    venster = int(0.02 * SR)                                   # kijk 20 ms vooruit en achteruit
    omhullende = np.array([top[max(0, i - venster):i + venster].max() for i in range(0, len(top), 48)])
    omhullende = np.interp(np.arange(len(top)), np.arange(0, len(top), 48), omhullende)
    # langzaam loslaten (0,4 s), zodat de klap niet "pompt"
    los = np.exp(-1 / (0.4 * SR)); e = np.zeros_like(omhullende); v = 0.0
    for i in range(len(e)):
        v = max(omhullende[i], v * los); e[i] = v
    plafond = db(plafond_db)
    winst = np.minimum(1.0, plafond / np.maximum(e, 1e-9))
    return a * winst[:, None]

def rand(a, sec=0.4):
    # zacht in- en uitfaden van een opname
    n = int(sec * SR); f = np.sin(np.linspace(0, np.pi / 2, n)) ** 2
    a = a.copy(); a[:n] *= f[:, None]; a[-n:] *= f[::-1][:, None]; return a

def aan_elkaar(stukken, sec):
    # leg de stukken achter elkaar met een overlap, gelijke kracht in de overgang
    n = int(sec * SR); tot = sum(len(s) for s in stukken) - n * (len(stukken) - 1)
    uit = np.zeros((tot, 2)); pos = 0
    op = np.sin(np.linspace(0, np.pi / 2, n))[:, None]; af = op[::-1]
    for i, s in enumerate(stukken):
        s = s.copy()
        if i > 0: s[:n] *= op
        if i < len(stukken) - 1: s[-n:] *= af
        uit[pos:pos + len(s)] += s; pos += len(s) - n
    return uit

def luidheid(a):
    p = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-',
                        '-af', 'ebur128=peak=true', '-f', 'null', '-'], input=a.astype(np.float32).tobytes(), capture_output=True)
    tekst = p.stderr.decode().split('Summary:')[-1]
    getal = lambda sleutel: float(tekst.split(sleutel)[1].split()[0])
    return getal('I:'), getal('LRA:'), getal('Peak:')

straat = []
for i in (1, 2, 3, 4):
    a = laad('work/geluid/straat_%d.mp3' % i)[int(0.3 * SR):-int(0.5 * SR)]      # stille begin- en eindrandjes eraf
    a = klappen_afzwakken(hoogdoorlaat(a), KLAP_PLAFOND) * db(STRAAT)
    straat.append(rand(a))
    print('straat_%d: hardste punt na afzwakken %.1f dB' % (i, 20 * np.log10(np.abs(a).max())))
straat = aan_elkaar(straat, OVERGANG)

v = rand(hoogdoorlaat(laad('work/geluid/vogels.mp3')[int(0.5 * SR):-int(0.6 * SR)]), 0.8) * db(VOGELS)
keer = int(np.ceil(len(straat) / (len(v) - 2 * SR))) + 1
vogels = aan_elkaar([v] * keer, 2.0)[:len(straat)]

mix = straat + vogels
i0, lra, piek = luidheid(mix)
mix *= db(DOEL_LUFS - i0)
i1, lra, piek = luidheid(mix)
print('lengte %.1f s; luidheid %.1f LUFS; verschil hard-zacht %.1f LU; hardste punt %.1f dBFS' % (len(mix) / SR, i1, lra, piek))
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-',
                '-c:a', 'libmp3lame', '-b:a', '112k', 'web/assets/straatgeluid.mp3'],
               input=mix.astype(np.float32).tobytes(), check=True)
print('geschreven: web/assets/straatgeluid.mp3')

# ---------- Alleen de vogels, in de verte ----------
# Klinkt tijdens het gesprek met Pinto, als de straat (kar, stemmen) stil is.
# De hoogste tonen gaan eraf: zo klinkt iets wat ver weg is. De sterkte in het spel is VOGELS_BIJ_PINTO in web/app.js.
VER_LUFS = -36.0        # gemiddelde luidheid van het bestand
VER_DOF = 6000          # Hz: alles daarboven wordt afgezwakt
ver = aan_elkaar([v] * 4, 2.0)   # vier keer de opname van 19 s aan elkaar: ruim een minuut
i0, lra, piek = luidheid(ver)
ver *= db(VER_LUFS - i0)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-i', '-',
                '-af', 'lowpass=f=%d' % VER_DOF, '-c:a', 'libmp3lame', '-b:a', '96k', 'web/assets/vogels_ver.mp3'],
               input=ver.astype(np.float32).tobytes(), check=True)
print('geschreven: web/assets/vogels_ver.mp3, %.1f s' % (len(ver) / SR))
