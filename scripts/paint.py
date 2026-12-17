"""Paint one image from a text prompt with OpenAI. Usage: python scripts/paint.py <out.jpg> <size> <prompt>"""
import base64, io, os, sys, requests
from PIL import Image
out, size, prompt = sys.argv[1], sys.argv[2], sys.argv[3]
for m in ['gpt-image-2.5-sunburst', 'gpt-image-2.5-flare', 'gpt-image-2', 'gpt-image-1.5', 'chatgpt-image-latest']:
    r = requests.post('https://api.openai.com/v1/images/generations', headers={'Authorization': f"Bearer {os.environ['OPENAI_API_KEY']}"},
                      json={'model': m, 'prompt': prompt, 'size': size, 'quality': 'high', 'n': 1}, timeout=300)
    if r.ok: break
    print(m, r.status_code, r.text[:200])
r.raise_for_status()
im = Image.open(io.BytesIO(base64.b64decode(r.json()['data'][0]['b64_json']))).convert('RGB')
os.makedirs(os.path.dirname(out), exist_ok=True); im.save(out, quality=88); print('saved', out, im.size)
