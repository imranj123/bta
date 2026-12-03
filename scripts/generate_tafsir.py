"""Generate tafsir MP3s with Gemini TTS.
Usage: python scripts/generate_tafsir.py --surah 001 --lessons 00 --voice Charon
Writes public/audio/<surah>/tafsir/<id>.mp3 and updates public/catalog.json durations later.
"""
import argparse, base64, json, os, subprocess, sys, time, glob, urllib.request

MODELS = ["gemini-3.1-flash-tts-preview", "gemini-2.5-flash-preview-tts"]
STYLE_DEFAULT = ("Read the following as a calm, warm, reflective teacher giving a Quran tafsir lesson. "
         "Speak at an unhurried pace with natural pauses between paragraphs. "
         "Pronounce Arabic words and names with care:\n\n")

def tts(text, voice, key, style):
    body = {"contents": [{"parts": [{"text": style + text}]}],
            "generationConfig": {"responseModalities": ["AUDIO"],
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    last = None
    for model in MODELS:
        for attempt in range(3):
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
            try:
                with urllib.request.urlopen(req, timeout=600) as r:
                    data = json.load(r)
                part = data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"]
                print(f"  ok via {model}")
                return base64.b64decode(part)
            except Exception as e:
                last = e
                msg = e.read().decode()[:400] if hasattr(e, "read") else str(e)
                print(f"  {model} attempt {attempt+1} failed: {msg}")
                time.sleep(5 * (attempt + 1))
    raise SystemExit(f"TTS failed: {last}")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--surah", default="001")
    ap.add_argument("--lessons", default="all")
    ap.add_argument("--voice", default="Charon")
    ap.add_argument("--style", default="")
    ap.add_argument("--samples", default="", help="comma list of voices: writes public/samples/<voice>.mp3 from the intro opening")
    a = ap.parse_args()
    key = os.environ["GEMINI_API_KEY"]
    style = (a.style + "\n\n") if a.style else STYLE_DEFAULT
    content = json.load(open(glob.glob(f"content/{a.surah}-*.json")[0]))
    if a.samples:
        os.makedirs("public/samples", exist_ok=True)
        text = "\n\n".join(content["lessons"][0]["script"].split("\n\n")[:2])
        for v in a.samples.split(","):
            print(f"Sample {v}")
            pcm = tts(text, v.strip(), key, style)
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1",
                            "-i", "-", "-b:a", "96k", f"public/samples/{v.strip()}.mp3"], input=pcm, check=True)
        return
    want = None if a.lessons == "all" else set(a.lessons.split(","))
    out = f"public/audio/{a.surah}/tafsir"
    os.makedirs(out, exist_ok=True)
    for l in content["lessons"]:
        if want and l["id"] not in want: continue
        print(f"Lesson {l['id']}: {l['title']}")
        pcm = tts(l["script"], a.voice, key, style)
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", "24000", "-ac", "1",
                        "-i", "-", "-b:a", "96k", f"{out}/{l['id']}.mp3"], input=pcm, check=True)

if __name__ == "__main__":
    main()
