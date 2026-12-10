"""Build app/src/catalog.json from content/*.json (scripts stripped), Arabic text and available audio."""
import glob, json, os
out = []
for f in sorted(glob.glob("content/[0-9][0-9][0-9]-*.json")):
    c = json.load(open(f)); s = f"{c['surah']:03d}"
    arabic = json.load(open(f"content/quran/{s}.json")) if os.path.exists(f"content/quran/{s}.json") else {}
    for a in c["ayahs"]:
        if str(a["n"]) in arabic: a["arabic"] = arabic[str(a["n"])]
    for l in c["lessons"]:
        l.pop("script", None)
        l["hasAudio"] = os.path.exists(f"public/audio/{s}/tafsir/{l['id']}.mp3")
    c["hasRecitation"] = os.path.exists(f"public/audio/{s}/recitation/alafasy/full.mp3")
    out.append(c)
import time
data = {"version": int(time.time()), "audioBase": "https://pub-b733805ea310402eaacba76cf02e66da.r2.dev/audio", "surahs": out}
json.dump(data, open("app/src/catalog.json", "w"), ensure_ascii=False, indent=1)
# Same-origin copy for the web app (browsers block cross-site fetches to r2.dev)
json.dump(data, open("public/catalog.json", "w"), ensure_ascii=False)

print([(c["name"], sum(l["hasAudio"] for l in c["lessons"]), len(c["ayahs"])) for c in out])
