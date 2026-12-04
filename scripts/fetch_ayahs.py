"""Fetch Uthmani Arabic text for an ayah range from api.alquran.cloud into content/quran/<surah>.json."""
import json, os, sys, urllib.request
s, rng = sys.argv[1], sys.argv[2]
a, b = map(int, rng.split("-"))
with urllib.request.urlopen(f"https://api.alquran.cloud/v1/surah/{int(s)}/quran-uthmani", timeout=60) as r:
    ayahs = json.load(r)["data"]["ayahs"]
os.makedirs("content/quran", exist_ok=True)
path = f"content/quran/{s}.json"
data = json.load(open(path)) if os.path.exists(path) else {}
for x in ayahs:
    if a <= x["numberInSurah"] <= b:
        t = x["text"]
        # The API prefixes ayah 1 of most surahs with the Basmalah; keep only the ayah itself.
        if x["numberInSurah"] == 1 and int(s) not in (1, 9):
            w = t.split()
            if len(w) > 4 and w[0].startswith("بِسْمِ"): t = " ".join(w[4:])
        data[str(x["numberInSurah"])] = t
json.dump(data, open(path, "w"), ensure_ascii=False, indent=1)
print(f"{len(data)} ayahs in {path}")
