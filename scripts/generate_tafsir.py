"""Generate tafsir MP3s with Gemini TTS, in short chunks so the voice stays steady.

Usage: python scripts/generate_tafsir.py --surah 002 --lessons 01
Each lesson script is split into paragraph groups (~600 chars). Every chunk is read with the
same voice and direction, then joined with natural pauses and loudness-normalised.
Writes public/audio/<surah>/tafsir/<id>.mp3
"""
import argparse, base64, glob, hashlib, json, os, subprocess, time, urllib.request

CACHE = '.tts-cache'  # finished chunks are kept here so a stopped run can resume

# One model only: a fallback model would change the voice.
MODELS = ["gemini-3.1-flash-tts-preview"]
VOICE = "Sulafat"
STYLE = ("Read this as a warm, gentle woman with a soft Middle Eastern (Levantine Arabic) accent, a calm and "
         "reflective Quran teacher. Keep exactly the same voice, pitch, pace and energy throughout; do not speed up, "
         "trail off or change tone. Unhurried pace, natural pauses between sentences. Pronounce Arabic words and "
         "names natively and with care:")
RATE = 24000


class QuotaExhausted(Exception):
    pass
GAP = 0.7  # seconds of silence between chunks
MAX_CHARS = 600
MIN_CHARS = 195


def chunks(script):
    out, cur = [], ""
    for p in [p.strip() for p in script.split("\n\n") if p.strip()]:
        if cur and len(cur) + len(p) > MAX_CHARS:
            out.append(cur); cur = p
        else:
            cur = f"{cur}\n\n{p}" if cur else p
    if cur: out.append(cur)
    # A very short part sent alone is sometimes refused by Gemini ("PROHIBITED_CONTENT") or returns no audio,
    # so it is read together with the part before it (or after it, if it comes first).
    joined = []
    for c in out:
        if joined and (len(c) < MIN_CHARS or len(joined[-1]) < MIN_CHARS):
            joined[-1] += "\n\n" + c
        else:
            joined.append(c)
    return joined


# Sent with every chunk (not part of the cache key, so finished chunks stay valid).
# Gemini once read whole English paragraphs in Arabic; this keeps it in English.
LANGUAGE = ("IMPORTANT: The script is in ENGLISH. Read every sentence in English, word for word, exactly as written. "
            "Never translate anything into Arabic or any other language. Only individual Arabic words, names and "
            "quoted du'as written in Arabic script or transliteration are pronounced in Arabic.")


def spoken_language(pcm, key):
    """Ask Gemini which language a voiced chunk is spoken in (used to catch English read out as Arabic)."""
    import io, wave
    buf = io.BytesIO(); w = wave.open(buf, "wb"); w.setnchannels(1); w.setsampwidth(2); w.setframerate(RATE); w.writeframes(pcm[: RATE * 2 * 40]); w.close()
    body = {"contents": [{"parts": [{"inline_data": {"mime_type": "audio/wav", "data": base64.b64encode(buf.getvalue()).decode()}},
                                    {"text": "In which language are most of the sentences in this recording spoken? Answer with one word: English or Arabic."}]}]}
    models = []
    try:  # pick whatever text "flash" models this key can use today
        req = urllib.request.Request("https://generativelanguage.googleapis.com/v1beta/models?pageSize=200", headers={"x-goog-api-key": key})
        with urllib.request.urlopen(req, timeout=60) as r:
            for m in json.load(r).get("models", []):
                n = m["name"].split("/")[-1]
                if "generateContent" in m.get("supportedGenerationMethods", []) and "flash" in n and not any(x in n for x in ("tts", "image", "live", "audio")):
                    models.append(n)
    except Exception as e:
        print(f"    could not list models: {e}")
    for model in sorted(models, key=lambda n: ("lite" in n, "preview" in n, n), reverse=False)[:3] or ["gemini-flash-latest"]:
        try:
            req = urllib.request.Request(f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                                         data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
            with urllib.request.urlopen(req, timeout=120) as r:
                return json.load(r)["candidates"][0]["content"]["parts"][0]["text"].strip().lower()
        except Exception as e:
            print(f"    language check via {model} failed: {e}")
    return "unknown"


def tts(text, voice, key, style, force=False):
    h = hashlib.sha1(f"{MODELS[0]}|{voice}|{style}|{text}".encode()).hexdigest()
    cached = os.path.join(CACHE, h + ".pcm")
    if os.path.exists(cached) and not force:
        print("    cached")
        return open(cached, "rb").read()
    pcm = _tts(text, voice, key, style)
    if force:  # a part that was misread before: make sure it is really English this time
        for attempt in range(4):
            lang = spoken_language(pcm, key); print(f"    spoken language: {lang}")
            if "arabic" not in lang: break
            print("    read in Arabic again, voicing once more"); pcm = _tts(text, voice, key, style)
    os.makedirs(CACHE, exist_ok=True)
    open(cached, "wb").write(pcm)
    return pcm


class ChunkSkipped(Exception):
    """Gemini would not voice this part. str(e) says why: refused, length or noaudio."""


class KeyProblem(Exception):
    pass


# ---- Health check -------------------------------------------------------------------------------
# Remembers which parts Gemini refused, so they are not tried again on every run (each try uses up the daily limit).
# A refused part is joined to its neighbour once; if that is refused too it is "stuck": reported on the dashboard with
# its text, and tried again only every few days or when the text changes.
STATE = os.path.join(CACHE, "health.json")
RETRY_AFTER = 3 * 86400


def health():
    try: return json.load(open(STATE))
    except Exception: return {"refused": {}, "last_voiced": 0}


def save_health(st):
    os.makedirs(CACHE, exist_ok=True)
    json.dump(st, open(STATE, "w"))


def tkey(t): return hashlib.sha1(t.encode()).hexdigest()


def note_refusal(t, why):
    st = health(); st["refused"][tkey(t)] = {"why": why, "at": int(time.time())}; save_health(st)


def is_stuck(t, st):
    e = st["refused"].get(tkey(t))
    return bool(e) and time.time() - e["at"] < RETRY_AFTER


def plan(parts, st):
    """The parts to voice, with any refused part read together with the one before it (or after it, if it is first)."""
    out, carry = [], None
    for t in parts:
        refused = tkey(t) in st["refused"]
        if carry is not None: t, carry, refused = carry + "\n\n" + t, None, False
        if not refused: out.append(t)
        elif out: out[-1] += "\n\n" + t
        else: carry = t
    if carry is not None: out.append(carry)
    return out


def _tts(text, voice, key, style):
    body = {"contents": [{"parts": [{"text": f"{style}\n\n{LANGUAGE}\n\n{text}"}]}],
            "generationConfig": {"responseModalities": ["AUDIO"], "temperature": 0.6,
                                 "speechConfig": {"voiceConfig": {"prebuiltVoiceConfig": {"voiceName": voice}}}}}
    last = None
    blocked = odd = 0
    for model in MODELS:
        for attempt in range(12):
            req = urllib.request.Request(
                f"https://generativelanguage.googleapis.com/v1beta/models/{model}:generateContent",
                data=json.dumps(body).encode(), headers={"Content-Type": "application/json", "x-goog-api-key": key})
            try:
                with urllib.request.urlopen(req, timeout=300) as r:
                    data = json.load(r)
                cand = (data.get("candidates") or [{}])[0]
                if not any("inlineData" in x for x in cand.get("content", {}).get("parts", [])):
                    blocked += 1
                    info = data.get("promptFeedback") or {"finishReason": cand.get("finishReason")}
                    print(f"    no audio returned: {json.dumps(info)[:300]}")
                    if blocked >= 2:
                        raise ChunkSkipped("refused" if "PROHIBITED" in json.dumps(info) or "SAFETY" in json.dumps(info) else "noaudio")
                    continue
                pcm = base64.b64decode(data["candidates"][0]["content"]["parts"][0]["inlineData"]["data"])
                secs = len(pcm) / (RATE * 2)
                words = len(text.split())
                # Guard against cut-off or runaway audio: expect roughly 1.7–4.5 words per second.
                if not (words / 4.5 <= secs <= words / 1.1 + 8):  # Gemini reads transliterated Arabic slowly, so allow slower pacing
                    odd += 1
                    if odd >= 3: raise ChunkSkipped("length")
                    raise ValueError(f"suspicious length {secs:.1f}s for {words} words")
                print(f"    ok via {model} ({secs:.1f}s)")
                st = health(); st["last_voiced"] = int(time.time()); save_health(st)
                return pcm
            except ChunkSkipped:
                raise
            except Exception as e:
                last = e
                code = getattr(e, "code", "")
                raw = e.read().decode() if hasattr(e, "read") else str(e)
                msg = " ".join(raw.split())[:200]
                if code == 429 and attempt == 0:
                    import re as _re
                    print("    quota detail: " + "; ".join(sorted(set(_re.findall(r'"(?:quotaId|quotaMetric|quotaValue|retryDelay)": ?"?([^",}]+)', raw)))))
                print(f"    attempt {attempt+1} failed {code}: {msg}")
                if code in (401, 403) or code == 400 and "API key" in raw:
                    raise KeyProblem(msg)
                if code == 429 and attempt >= 3:
                    raise QuotaExhausted()
                time.sleep(min(30 * (attempt + 1), 180) if code in (429, 500, 503) else 8)
    raise SystemExit(f"TTS failed: {last}")


def write_mp3(pcm, path):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-f", "s16le", "-ar", str(RATE), "-ac", "1", "-i", "-",
                    "-af", "loudnorm=I=-16:TP=-1.5:LRA=7", "-ar", str(RATE), "-b:a", "96k", path],
                   input=pcm, check=True)


MUSIC_DIR = "content/seerah/music"


def add_music_bed(path, music):
    """Lay a quiet music bed under a Seerah episode that names a track in its "music" field."""
    BED = os.path.join(MUSIC_DIR, music or "")
    if not music or not os.path.exists(BED):
        return
    import subprocess
    dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path],
                               capture_output=True, text=True).stdout.strip() or 0)
    if not dur:
        return
    tmp = path + ".mix.mp3"
    fade_out = max(0, dur - 6)
    flt = (f"[1:a]volume=0.10,afade=t=in:st=0:d=4,afade=t=out:st={fade_out}:d=6[bed];"
           f"[0:a][bed]amix=inputs=2:duration=first:dropout_transition=0:normalize=0[m]")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", path, "-stream_loop", "-1", "-i", BED,
                    "-filter_complex", flt, "-map", "[m]", "-c:a", "libmp3lame", "-b:a", "128k", tmp], check=True)
    os.replace(tmp, path)
    print(f"  added music bed under {path}")


QUOTA_HIT = False
KEY_PROBLEM = None


def cached(t, voice, style):
    return os.path.exists(os.path.join(CACHE, hashlib.sha1(f"{MODELS[0]}|{voice}|{style}|{t}".encode()).hexdigest() + ".pcm"))


def write_progress(todo, voice, style):
    """Record how many voice parts of each waiting lesson are done, for the dashboard's progress bars."""
    prog, issues, st = {}, [], health()
    for s, l, out in todo:
        if out and os.path.exists(out) or not out and os.path.exists(f"public/audio/{s}/tafsir/{l['id']}.mp3"):
            continue
        parts = plan(chunks(l["script"]), st)
        for t in parts:
            if is_stuck(t, st) and not cached(t, voice, style):
                issues.append({"kind": st["refused"][tkey(t)]["why"], "where": f"{'Al-Fatihah' if s == '001' else 'Al-Baqarah' if s == '002' else s} · {l.get('label', l['id'])}", "title": l["title"],
                               "text": t[:700], "since": st["refused"][tkey(t)]["at"]})
        done = sum(os.path.exists(os.path.join(CACHE, hashlib.sha1(f"{MODELS[0]}|{voice}|{style}|{t}".encode()).hexdigest() + ".pcm")) for t in parts)
        key = out.replace("public/audio/", "") if out else f"{s}/tafsir/{l['id']}.mp3"
        prog[key] = {"done": done, "total": len(parts)}
    if KEY_PROBLEM: issues.insert(0, {"kind": "key", "where": "Gemini", "title": "", "text": KEY_PROBLEM, "since": int(time.time())})
    for x in issues: print("ISSUE:", x["kind"], x["where"], x["text"][:120])
    json.dump({"updated": int(time.time()), "quota": QUOTA_HIT, "items": prog, "issues": issues, "lastVoiced": st.get("last_voiced") or None}, open("progress.json", "w"))
    print("progress:", prog)


def make_lesson(s, l, voice, key, style, silence, out=None):
    """Voice one lesson. Returns False if the daily quota ran out (finished chunks stay cached)."""
    whole = chunks(l["script"])
    print(f"Surah {s} lesson {l['id']}: {l['title']} ({len(whole)} chunks)")
    parts, pcm = whole, b""
    try:
        while True:  # starts over (finished parts come from the cache) when a refused part is joined to its neighbour
            parts, pcm, skipped, again = plan(whole, health()), b"", False, False
            for i, t in enumerate(parts):
                print(f"  chunk {i+1}/{len(parts)}")
                if is_stuck(t, health()) and not cached(t, voice, style):
                    print("    Gemini refused this part before; waiting before trying again"); skipped = True; continue
                force = any(snip in t for snip in l.get("revoice", []))  # parts a listener reported as misread
                if force: print("    re-voicing this part")
                try:
                    pcm += tts(t, voice, key, style, force) + (silence if i < len(parts) - 1 else b"")
                except ChunkSkipped as e:
                    note_refusal(t, str(e)); skipped = True
                    if t in whole and len(whole) > 1:
                        print(f"    Gemini would not voice this part ({e}); trying it together with its neighbour"); again = True; break
                    print(f"    still not voiced ({e}); reported on the dashboard")
            if not again: break
        if skipped:
            print("  some parts are stuck; the lesson will be finished once they are voiced")
            return None
    except QuotaExhausted:
        done = sum(os.path.exists(os.path.join(CACHE, hashlib.sha1(f"{MODELS[0]}|{voice}|{style}|{t}".encode()).hexdigest() + ".pcm")) for t in parts)
        global QUOTA_HIT; QUOTA_HIT = True
        print(f"Daily quota reached. {done}/{len(parts)} chunks of this lesson are saved; continuing next run.")
        return False
    out = out or f"public/audio/{s}/tafsir/{l['id']}.mp3"
    os.makedirs(os.path.dirname(out), exist_ok=True)
    write_mp3(pcm, out)
    if "/seerah/" in out:
        add_music_bed(out, l.get("music"))
        if l.get("revoice"): open(out.replace(".mp3", ".revoiced"), "w").write("done\n")
    print(f"  saved {out}")
    return True


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--surah", default="001")
    ap.add_argument("--lessons", default="all")
    ap.add_argument("--voice", default=VOICE)
    ap.add_argument("--style", default="")
    ap.add_argument("--samples", default="")
    a = ap.parse_args()
    key = os.environ["GEMINI_API_KEY"]
    style = a.style or STYLE
    silence = b"\x00\x00" * int(RATE * GAP)
    if a.surah == "pending":
        todo = []
        for f in sorted(glob.glob("content/[0-9][0-9][0-9]-*.json")):
            c = json.load(open(f)); s = f"{c['surah']:03d}"
            todo += [(s, l, None) for l in c["lessons"] if not os.path.exists(f"public/audio/{s}/tafsir/{l['id']}.mp3")]
        seerah = []
        for f in sorted(glob.glob("content/seerah/s*.json")):
            c = json.load(open(f))
            for e in c["episodes"]:
                out = f"public/audio/seerah/s{c['season']}/{e['id']}.mp3"
                # An episode marked for re-voicing keeps its old audio until the new one is ready.
                redo = e.get("revoice") and not os.path.exists(out.replace(".mp3", ".revoiced"))
                if e.get("script") and not e.get("paused") and (not os.path.exists(out) or redo):
                    e.setdefault("music", c.get("music"))
                    seerah.append((f"Seerah S{c['season']}", e, out))
        todo = todo[:1] + seerah + todo[1:]  # the next tafsir lesson first, then Seerah episodes, then the other lessons
        print(f"{len(todo)} lesson(s)/episode(s) waiting for audio")
        try:
            for s, l, out in todo:
                if make_lesson(s, l, a.voice, key, style, silence, out) is False:
                    break
        except KeyProblem as e:
            global KEY_PROBLEM; KEY_PROBLEM = str(e); print("Gemini did not accept the key:", e)
        finally:
            write_progress(todo, a.voice, style)
        return
    content = json.load(open(glob.glob(f"content/{a.surah}-*.json")[0]))
    silence = b"\x00\x00" * int(RATE * GAP)

    if a.samples:
        os.makedirs("public/samples", exist_ok=True)
        text = chunks(content["lessons"][0]["script"])[0]
        for v in a.samples.split(","):
            print(f"Sample {v}")
            write_mp3(tts(text, v.strip(), key, style), f"public/samples/{v.strip()}.mp3")
        return

    want = None if a.lessons == "all" else set(a.lessons.split(","))
    out = f"public/audio/{a.surah}/tafsir"
    os.makedirs(out, exist_ok=True)
    for l in content["lessons"]:
        if want and l["id"] not in want: continue
        if make_lesson(a.surah, l, a.voice, key, style, silence) is False:
            break


if __name__ == "__main__":
    main()
