"""Builds app/src/daily-ayahs.json from content/daily-ayahs.txt: Arabic (Uthmani), Saheeh International
English and Mishary Alafasy audio for each reference, from api.alquran.cloud."""
import json, time, urllib.request

def get(url):
    for i in range(5):
        try:
            with urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "bta"}), timeout=30) as r:
                return json.load(r)["data"]
        except Exception as e:
            print("retry", url, e); time.sleep(3 * (i + 1))
    raise SystemExit("failed " + url)

out = []
for line in open("content/daily-ayahs.txt"):
    line = line.strip()
    if not line or line.startswith("#"): continue
    s, r = line.split(":"); a, b = (r.split("-") + [r])[:2]
    ar, en, audio = [], [], []
    for n in range(int(a), int(b) + 1):
        eds = get(f"https://api.alquran.cloud/v1/ayah/{s}:{n}/editions/quran-uthmani,en.sahih,ar.alafasy")
        name = eds[1]["surah"]["englishName"]
        ar.append(eds[0]["text"]); en.append(eds[1]["text"]); audio.append(eds[2]["audio"])
    out.append({"ref": f"{name} {line}", "surah": int(s), "from": int(a), "to": int(b), "arabic": " ۝ ".join(ar), "english": " ".join(en), "audio": audio})
    print(out[-1]["ref"])
json.dump(out, open("app/src/daily-ayahs.json", "w"), ensure_ascii=False, indent=1)
print(len(out), "ayahs")
