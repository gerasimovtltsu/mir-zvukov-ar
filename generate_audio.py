"""Generate fixed lesson narration only; no learner data is processed."""
import asyncio
import json
import pathlib
import re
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
sem = asyncio.Semaphore(2)

async def generate(key, words):
    digest = hashlib.sha256((VOICE + RATE + words).encode()).hexdigest()
    dest = OUT / (key + ".mp3")
    if previous.get(key) == digest and dest.exists() and dest.stat().st_size > 1000:
        finished[key] = digest
        return
    async with sem:
        for attempt in range(3):
            try:
                tmp = OUT / (key + ".tmp")
                await asyncio.wait_for(edge_tts.Communicate(words, VOICE, rate=RATE).save(str(tmp)), timeout=120)
                if tmp.stat().st_size < 1000:
                    raise ValueError("Empty audio")
                tmp.replace(dest)
                finished[key] = digest
                print("OK", key, flush=True)
                break
            except Exception as exc:
                print("Audio error", key, str(exc), flush=True)
                if attempt < 2:
                    await asyncio.sleep(4 * (attempt + 1))
        await asyncio.sleep(.6)

async def main():
    await asyncio.gather(*(generate(key, words) for key, words in jobs))
    cache.write_text(json.dumps(finished, ensure_ascii=False), encoding="utf-8")
    print(f"Generated {len(finished)} / {len(jobs)} tracks")
    if len(finished) != len(jobs):
        raise SystemExit("Some tracks are missing; previous deployment remains available.")

if __name__ == "__main__":
    asyncio.run(main())
