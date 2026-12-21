"""Generate fixed lesson narration only; no learner data is processed."""
import asyncio
import json
import pathlib
import re
import time
import os
import hashlib
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent
OUT = ROOT / "audio"
VOICE = "ru-RU-SvetlanaNeural"
RATE = "-12%"
html = (ROOT / "index.html").read_text(encoding="utf-8")
data, _ = json.JSONDecoder().raw_decode(html.split("const DATA=", 1)[1].lstrip())
jobs = [("test", "Привет! Я помогу тебе путешествовать по миру звуков. Давай начнём!")]
for lesson in data:
    for i, raw in enumerate(lesson["steps"]):
        # Same spoken instruction as the book; do not voice slash-delimited teacher directions.
        spoken = next((part.strip() for part in raw.split("/") if part.strip()), raw)
        if spoken:
            jobs.append((f'{lesson["id"]}-{i}', spoken))
OUT.mkdir(exist_ok=True)
cache = OUT / "manifest.json"
try:
    previous = json.loads(cache.read_text(encoding="utf-8"))
except (OSError, ValueError):
    previous = {}
finished = {}
sem = asyncio.Semaphore(1)
deadline = time.monotonic() + 720

def checkpoint():
    tmp = cache.with_suffix('.tmp')
    tmp.write_text(json.dumps(finished, ensure_ascii=False), encoding='utf-8')
    tmp.replace(cache)

async def generate(key, words):
    digest = hashlib.sha256((VOICE + RATE + words).encode()).hexdigest()
    dest = OUT / (key + ".mp3")
    if previous.get(key) == digest and dest.exists() and dest.stat().st_size > 1000:
        finished[key] = digest
        return
    async with sem:
        for attempt in range(5):
            if time.monotonic() > deadline:
                break
            try:
                tmp = OUT / (key + ".tmp")
                await asyncio.wait_for(edge_tts.Communicate(words, VOICE, rate=RATE).save(str(tmp)), timeout=60)
                if tmp.stat().st_size < 1000:
                    raise ValueError("Empty audio")
                tmp.replace(dest)
                finished[key] = digest
                checkpoint()
                print("OK", key, flush=True)
                break
            except Exception as exc:
                print("Audio error", key, str(exc), flush=True)
                if attempt < 4:
                    delay = min(15 * (2 ** attempt), 120)
                    print(f"Retrying {key} in {delay}s (attempt {attempt + 2}/5)", flush=True)
                    await asyncio.sleep(delay)
        await asyncio.sleep(2.5)

async def main():
    # Retain all matching recordings before attempting missing tracks.
    for key, words in jobs:
        digest = hashlib.sha256((VOICE + RATE + words).encode()).hexdigest()
        dest = OUT / (key + ".mp3")
        if previous.get(key) == digest and dest.exists() and dest.stat().st_size > 1000:
            finished[key] = digest
        elif dest.exists():
            dest.unlink()
    checkpoint()
    missing = [(key, words) for key, words in jobs if key not in finished]
    # Spread the first pass over all chapters, then complete remaining pages.
    missing.sort(key=lambda item: (-1, 0) if item[0] == "test" else (int(item[0].split("-")[1]), int(item[0].split("-")[0])))
    for key, words in missing:
        if time.monotonic() > deadline:
            break
        await generate(key, words)
    checkpoint()
    for tmp in OUT.glob("*.tmp"):
        tmp.unlink(missing_ok=True)
    print(f"Generated {len(finished)} / {len(jobs)} tracks")
    if len(finished) != len(jobs):
        missing_keys = [key for key, _ in jobs if key not in finished]\n        print("::warning::Some narration is not yet available. Publishing existing audio; rerun workflow to resume.")\n        print("Missing tracks:", ", ".join(missing_keys), flush=True)

if __name__ == "__main__":
    asyncio.run(main())
