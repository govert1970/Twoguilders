# Knipt de openingsmuziek uit het muziekstuk van de maker.
# Bron: work/geluid/muziek_prinsengracht.mp3 ("Chamber at the Prinsengracht", 60 s).
# De demo gebruikt alleen het begin: de muziek klinkt bij de aankomst en sterft weg onder de verteller.
# Het wegsterven zelf gebeurt in web/app.js (MUZIEK_*), zodat het daar bij te stellen is.
# Gebruik: python3 work/muziek.py
import subprocess
LENGTE = 12  # seconden; iets meer dan de 10 s die klinken, als marge
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', 'work/geluid/muziek_prinsengracht.mp3', '-t', str(LENGTE),
                '-af', 'afade=t=out:st=%s:d=1' % (LENGTE - 1), '-c:a', 'libmp3lame', '-b:a', '128k',
                'web/assets/openingsmuziek.mp3'], check=True)
print('web/assets/openingsmuziek.mp3 gemaakt, %d s' % LENGTE)
