import base64, io, os, requests
from PIL import Image
prompt = ("Repaint the FIRST image (an accurate street plan of Masjid al-Haram, Makkah, north up) as a beautiful illustrated top-down night map "
          "in the painting style, colours and lighting of the SECOND image. KEEP THE EXACT LAYOUT AND POSITIONS of the first image: "
          "the Kaaba as a small black cube at the centre of the round white marble Mataf, the octagonal ring of the mosque around it, the long straight "
          "Mas'a corridor on the right running from Safa (lower yellow dot) up to Marwa (upper yellow dot), the gates where the green dots are, and the roads "
          "and buildings where they are. Do not move, add or remove structures. Deep navy and blue tones with warm golden lamplight, soft glow, "
          "detailed painted rooftops and arcades. No text, no labels, no people.")
key = os.environ['OPENAI_API_KEY']
for m in ['gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2', 'gpt-image-1.5']:
    files = [('image[]', ('layout.png', open('design-assets/haram-base.png', 'rb'), 'image/png')), ('image[]', ('style.jpg', open('design-assets/map-a.jpg', 'rb'), 'image/jpeg'))]
    r = requests.post('https://api.openai.com/v1/images/edits', headers={'Authorization': f'Bearer {key}'}, files=files,
                      data={'model': m, 'prompt': prompt, 'size': '1024x1024', 'quality': 'high', 'input_fidelity': 'high'}, timeout=400)
    if r.ok: break
    print(m, r.status_code, r.text[:300])
    if 'input_fidelity' in r.text:
        files = [('image[]', ('layout.png', open('design-assets/haram-base.png', 'rb'), 'image/png')), ('image[]', ('style.jpg', open('design-assets/map-a.jpg', 'rb'), 'image/jpeg'))]
        r = requests.post('https://api.openai.com/v1/images/edits', headers={'Authorization': f'Bearer {key}'}, files=files,
                          data={'model': m, 'prompt': prompt, 'size': '1024x1024', 'quality': 'high'}, timeout=400)
        if r.ok: break
r.raise_for_status()
Image.open(io.BytesIO(base64.b64decode(r.json()['data'][0]['b64_json']))).convert('RGB').save('design-assets/haram-painted.jpg', quality=88)
print('ok')
