"""Generate fixed lesson narration only; no learner data is processed."""
import asyncio
import json
import pathlib
import re
import time
import os
import hashlib
import edge_tts
from gtts import gTTS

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
        tmp = OUT / (key + ".tmp")
        # Edge TTS can close WebSocket connections from hosted CI IP ranges.
        # Try it twice, then fall back to Google Translate TTS so a blocked
        # Edge endpoint does not leave the lesson without narration.
        for attempt in range(2):
            if time.monotonic() > deadline:
                break
            try:
                await asyncio.wait_for(
                    edge_tts.Communicate(words, VOICE, rate=RATE).save(str(tmp)),
                    timeout=60,
                )
                if tmp.stat().st_size < 1000:
                    raise ValueError("Empty audio")
                tmp.replace(dest)
                finished[key] = digest
                checkpoint()
                print("OK (Edge TTS)", key, flush=True)
                break
            except Exception as exc:
                tmp.unlink(missing_ok=True)
                print("Edge TTS error", key, str(exc), flush=True)
                if attempt == 0:
                    await asyncio.sleep(5)
        else:
            pass

        if key not in finished and time.monotonic() <= deadline:
            try:
                gTTS(text=words, lang="ru", slow=False).save(str(tmp))
                if not tmp.exists() or tmp.stat().st_size < 1000:
                    raise ValueError("Fallback returned empty audio")
                tmp.replace(dest)
                finished[key] = digest
                checkpoint()
                print("OK (Google TTS fallback)", key, flush=True)
            except Exception as exc:
                tmp.unlink(missing_ok=True)
                print("Google TTS fallback error", key, str(exc), flush=True)
        await asyncio.sleep(1)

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
        missing_keys = [key for key, _ in jobs if key not in finished]
        print("::warning::Some narration is not yet available. Publishing existing audio; rerun workflow to resume.")
        print("Missing tracks:", ", ".join(missing_keys), flush=True)

if __name__ == "__main__":
    asyncio.run(main())
