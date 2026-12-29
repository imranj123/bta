"""Paint any missing Seerah slides with OpenAI and save them to art-upload/.
Usage: python scripts/seerah_art.py <season> <episode-id>"""
import base64, json, os, sys, io, requests
from PIL import Image

season, ep = int(sys.argv[1]), sys.argv[2].zfill(2)
only = {int(x) for x in os.environ.get('ONLY', '').replace(' ', '').split(',') if x}
redo = {int(x) for x in (sys.argv[3] if len(sys.argv) > 3 else '').replace(' ', '').split(',') if x}
data = json.load(open(f'content/seerah/s{season}.json'))
e = next(x for x in data['episodes'] if x['id'] == ep)
key = os.environ['OPENAI_API_KEY']
ref = f'art-upload/seerah-s{season}e{ep}-1.jpg'
if not os.path.exists(ref): ref = 'art-upload/seerah-s1e01-1.jpg'
STYLE = ('\nUse the reference image ONLY for its painting style, palette and brushwork. Create a completely different composition and viewpoint: '
         'do not reuse its sunset sky, mountain skyline, town layout or framing. Paint the scene described above. '
         'Portrait. No text or lettering, no faces in detail, no depiction of any prophet or angel.')
if season in (1, 2):  # Makkah before the Hijrah: keep it as it was
    STYLE += (' Historically accurate 6th–7th-century Arabia: no mosques, minarets, domes, arched halls, marble floors or any modern '
              'building, no enclosure walls or colonnades around the Kaaba; the Kaaba is a plain stone building among low mud-brick houses, '
              'with a plain dark cloth covering and NO gold embroidered band or calligraphy.')
if season >= 3:  # Madinah in the Prophet's lifetime
    STYLE += (' Historically accurate 7th-century Arabia: no minarets, domes, arched halls, marble or any modern building. Houses are low mud-brick. '
              'If the Prophet\'s mosque appears it is a simple mud-brick courtyard with palm-trunk pillars and a palm-frond roof. '
              'If the Kaaba appears it is a plain stone building with a plain dark cloth and NO gold band or calligraphy.')
MODELS = ['gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2', 'gpt-image-1.5', 'chatgpt-image-latest']
made = []
problem = None
for s in e['slides']:
    out = f"art-upload/seerah-s{season}e{ep}-{s['n']}.jpg"
    if only and s['n'] not in only: continue
    if os.path.exists(out) and s['n'] not in redo: continue
    err = ''
    for m in MODELS:
        with open(ref, 'rb') as f:
            r = requests.post('https://api.openai.com/v1/images/edits', headers={'Authorization': f'Bearer {key}'},
                              files={'image[]': ('ref.jpg', f, 'image/jpeg')},
                              data={'model': m, 'prompt': s['prompt'] + STYLE, 'size': '1024x1536', 'quality': 'high', 'n': 1}, timeout=300)
        if r.ok: break
        err = f'{m}: {r.status_code} {r.text[:300]}'
        if not any(w in r.text for w in ('model', 'does not exist', 'not supported', 'invalid_value')): break
    if not r.ok:
        print('FAILED slide', s['n'], err)
        problem = problem or ('credits' if ('insufficient_quota' in err or 'billing' in err) else 'error'); continue
    im = Image.open(io.BytesIO(base64.b64decode(r.json()['data'][0]['b64_json']))).convert('RGB')
    im.thumbnail((1400, 1400)); im.save(out, quality=86); made.append(out); print('painted', out)
print(f'{len(made)} new slides')

missing = [x['n'] for x in e['slides'] if not os.path.exists(f"art-upload/seerah-s{season}e{ep}-{x['n']}.jpg")]
import time
json.dump({'updated': time.strftime('%Y-%m-%dT%H:%M:%SZ', time.gmtime()), 'season': season, 'episode': ep, 'title': e['title'],
           'missing': missing, 'problem': problem if missing else None}, open('art-status.json', 'w'))
