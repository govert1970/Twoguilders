# Het regiebestand uitvoeren: van regie/opening.json naar ondertitels en stemmen.
#
#   python3 work/regie.py             schrijft web/regie.js en vertelt welke zinnen een (nieuwe) stem nodig hebben
#   python3 work/regie.py --controle  hetzelfde, maar stopt met een fout als er iets niet klopt (voor het samenvoegen)
#   python3 work/regie.py --maak      laat ElevenLabs de zinnen inspreken die nieuw of veranderd zijn
#   python3 work/regie.py --stemmen   toont de stemmen en de laatste opnamen in het ElevenLabs-account van de maker
#
# Een zin wordt alleen opnieuw ingesproken als zijn tekst, zijn stem of de instellingen van die stem veranderd zijn.
# De sleutel van ElevenLabs staat nooit in dit bestand of in de repository: hij komt uit de omgeving
# (ELEVENLABS_API_KEY), of de werkomgeving van Claude voegt hem onderweg zelf toe.
import base64, hashlib, json, os, subprocess, sys, tempfile

REGIE, STAND, UIT, MAP = 'regie/opening.json', 'regie/stand_stemmen.json', 'web/regie.js', 'web/assets/stem/'
API = 'https://api.elevenlabs.io/v1'

regie = json.load(open(REGIE, encoding='utf-8'))
stand = json.load(open(STAND, encoding='utf-8')) if os.path.exists(STAND) else {}
talen = regie['talen_met_stem']

def bestand(zin, taal):          # verteller_1 + nl -> verteller_nl_1.mp3
    wie, rest = zin['id'].split('_', 1)
    return '%s_%s_%s.mp3' % (wie, taal, rest)

def stemsleutel(wie):            # verandert zodra de stem of zijn instellingen veranderen
    s = regie['stemmen'][wie]
    return hashlib.sha256(json.dumps([s['voice_id'], s['model'], s['instellingen'], s['luidheid_lufs']], sort_keys=True).encode()).hexdigest()[:12]

def api(pad, body=None):
    cmd = ['curl', '-sS', '--fail-with-body', '-H', 'xi-api-key: ' + os.environ.get('ELEVENLABS_API_KEY', 'sleutel-komt-uit-de-omgeving'), API + pad]
    if body is not None:
        cmd += ['-H', 'Content-Type: application/json', '--data-binary', json.dumps(body)]
    p = subprocess.run(cmd, capture_output=True)
    if p.returncode:
        sys.exit('ElevenLabs gaf een fout bij %s:\n%s\n%s' % (pad, p.stdout.decode()[:500], p.stderr.decode()[:500]))
    return json.loads(p.stdout)

def luidheid(pad):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', pad, '-af', 'ebur128', '-f', 'null', '-'],
                       capture_output=True).stderr.decode().split('Summary:')[-1]
    return float(t.split('I:')[1].split()[0])

# ---------- 1. web/regie.js: de teksten en de stembestanden voor het spel ----------
def zet(doel, plek, waarde):     # "narrator.0" -> doel["narrator"][0], "closing.man" -> doel["closing"]["man"]
    sleutel, _, rest = plek.partition('.')
    if not rest: doel[sleutel] = waarde
    elif rest.isdigit():
        rij = doel.setdefault(sleutel, [])
        rij.extend([None] * (int(rest) + 1 - len(rij))); rij[int(rest)] = waarde
    else: doel.setdefault(sleutel, {})[rest] = waarde

def stemnaam(plek):              # "narrator.0" -> narrator1, "closing.man" -> closingMan, "first" -> first
    sleutel, _, rest = plek.partition('.')
    return sleutel + (str(int(rest) + 1) if rest.isdigit() else rest.capitalize())

tekst, stem, werk, fouten = {'nl': {}, 'en': {}}, {t: {} for t in talen}, [], []
ids = [z['id'] for z in regie['zinnen']]
if len(ids) != len(set(ids)): fouten.append('twee zinnen hebben hetzelfde id')
for z in regie['zinnen']:
    if z['wie'] not in regie['stemmen']: fouten.append('%s: onbekende stem "%s"' % (z['id'], z['wie']))
    for taal in ('nl', 'en'):
        if not z.get(taal, '').strip(): fouten.append('%s: geen tekst in het %s' % (z['id'], taal))
        zet(tekst[taal], z['plek'], z.get(taal, ''))
    for taal in talen:
        f = bestand(z, taal); s = stand.get(f)
        if not s or not os.path.exists(MAP + f): werk.append((z, taal, f, 'nog geen stem'))
        elif s['tekst'] != z[taal]: werk.append((z, taal, f, 'tekst veranderd'))
        elif 'stem' in s and s['stem'] != stemsleutel(z['wie']): werk.append((z, taal, f, 'stem of instelling veranderd'))
        elif hashlib.sha256(open(MAP + f, 'rb').read()).hexdigest() != s['sha256']: fouten.append('%s is veranderd buiten dit programma om' % f)
        if os.path.exists(MAP + f): stem[taal][stemnaam(z['plek'])] = f[:-4]
verwacht = {bestand(z, t) for z in regie['zinnen'] for t in talen}
for f in sorted(set(os.listdir(MAP)) - verwacht): fouten.append('%s staat in de map maar bij geen enkele zin' % f)

open(UIT, 'w', encoding='utf-8').write(
    '// GEMAAKT DOOR work/regie.py UIT regie/opening.json. Niet met de hand veranderen: verander het regiebestand.\n'
    'const REGIE = ' + json.dumps({'tekst': tekst, 'stem': stem}, ensure_ascii=False, indent=1) + ';\n')

# ---------- 2. hulp: wat staat er in het account ----------
if '--stemmen' in sys.argv:
    for v in api('/voices')['voices']: print('stem  %-28s %s' % (v['name'], v['voice_id']))
    for h in api('/history?page_size=20')['history']:
        print('opname  %-22s model %-24s %s  "%s"' % (h.get('voice_name'), h.get('model_id'), json.dumps(h.get('settings')), (h.get('text') or '')[:60]))
    sys.exit()

# ---------- 3. inspreken ----------
if '--maak' in sys.argv and not fouten:
    for z, taal, f, waarom in werk:
        s = regie['stemmen'][z['wie']]
        if not s['voice_id'] or not s['model']:
            fouten.append('%s: stem "%s" heeft nog geen voice_id of model in het regiebestand' % (f, z['wie'])); continue
        r = api('/text-to-speech/%s/with-timestamps?output_format=mp3_44100_128' % s['voice_id'],
                {'text': z[taal], 'model_id': s['model'], 'voice_settings': s['instellingen']})
        with tempfile.NamedTemporaryFile(suffix='.mp3') as ruw:
            ruw.write(base64.b64decode(r['audio_base64'])); ruw.flush()
            # elke stem op zijn eigen vaste sterkte, met een kort randje stilte voor en na
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', ruw.name, '-af',
                            'volume=%.2fdB,adelay=80:all=1,apad=pad_dur=0.2' % (s['luidheid_lufs'] - luidheid(ruw.name)),
                            '-ac', '1', '-c:a', 'libmp3lame', '-b:a', '96k', MAP + f], check=True)
        a = r.get('alignment') or {}
        stand[f] = {'tekst': z[taal], 'bron': 'ElevenLabs, via work/regie.py', 'stem': stemsleutel(z['wie']),
                    'sha256': hashlib.sha256(open(MAP + f, 'rb').read()).hexdigest(),
                    'tekens': a.get('characters'), 'begin_per_teken': a.get('character_start_times_seconds')}
        json.dump(stand, open(STAND, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print('ingesproken: %-26s %s' % (f, z[taal]))
    for x in fouten: print('  FOUT: ' + x)
    sys.exit(subprocess.run([sys.executable, __file__, '--controle']).returncode if not fouten else 1)

# ---------- 4. verslag ----------
print('%d zinnen, stem in: %s' % (len(regie['zinnen']), ', '.join(talen)))
for z, taal, f, waarom in werk: print('  MOET INGESPROKEN: %-26s (%s)  %s' % (f, waarom, z[taal]))
for x in fouten: print('  FOUT: ' + x)
if not werk and not fouten: print('alles klopt: elke zin heeft een stem die bij de tekst hoort')
if '--controle' in sys.argv and (werk or fouten): sys.exit(1)
