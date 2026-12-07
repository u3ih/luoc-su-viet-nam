"""Giọng kể tiếng Anh bằng Kokoro-82M (mô hình mở Apache-2.0) qua kokoro-onnx, chạy ngay trên máy.

Không chạy trực tiếp: `pnpm tts --lang en` (scripts/tts.mjs) tính danh sách việc rồi gọi file này.
    python scripts/tts_kokoro.py <jobs.json>
jobs.json = [{"out": "/đường/dẫn/tuyệt/đối/ten.mp3", "text": "chữ cần đọc"}, ...]

Cài một lần và tải mô hình: xem đầu scripts/tts.mjs.

Biến môi trường:
  KOKORO_VOICE   giọng (mặc định "am_michael", nam, giọng Mỹ)
  KOKORO_SPEED   tốc độ (mặc định 0.95)
  KOKORO_GAP     giây nghỉ giữa hai câu (mặc định 0.4)
"""

import json
import os
import re
import sys
from pathlib import Path

import numpy as np
import soundfile as sf
import soxr

ROOT = Path(__file__).resolve().parent.parent
CACHE = ROOT / ".tts-cache" / "kokoro"
VOICE = os.environ.get("KOKORO_VOICE", "am_michael")
SPEED = float(os.environ.get("KOKORO_SPEED", 0.95))
GAP = float(os.environ.get("KOKORO_GAP", 0.4))
OUT_SR = 24000


def split_sentences(text: str) -> list[str]:
    parts = re.findall(r"[^.!?…]+[.!?…]*", text)
    return [p.strip() for p in parts if re.search(r"\w", p)]


def main():
    try:
        from kokoro_onnx import Kokoro
    except ImportError:
        sys.exit("✗ Chưa cài kokoro-onnx: uv pip install --python .tts-venv/bin/python kokoro-onnx (xem đầu scripts/tts.mjs)")

    model, voices = CACHE / "kokoro-v1.0.onnx", CACHE / "voices-v1.0.bin"
    if not model.exists() or not voices.exists():
        sys.exit(f"✗ Thiếu mô hình Kokoro trong {CACHE} — xem lệnh tải ở đầu scripts/tts.mjs")
    tts = Kokoro(str(model), str(voices))
    jobs = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    for n, job in enumerate(jobs, 1):
        out: list[np.ndarray] = []
        sr = OUT_SR
        for i, s in enumerate(split_sentences(job["text"])):
            audio, sr = tts.create(s, voice=VOICE, speed=SPEED, lang="en-us")
            if i:
                out.append(np.zeros(int(GAP * sr), dtype=np.float32))
            out.append(np.asarray(audio, dtype=np.float32))
        wav = np.concatenate(out)
        pcm = soxr.resample(wav, sr, OUT_SR) if sr != OUT_SR else wav
        # CBR: trình duyệt tính đúng thời lượng và tua chính xác (VBR hay lệch)
        sf.write(job["out"], pcm, OUT_SR, format="MP3", bitrate_mode="CONSTANT", compression_level=0.7)
        print(f"{n}/{len(jobs)} {Path(job['out']).parent.parent.name}/{Path(job['out']).name} {len(wav) / sr:.1f}s", flush=True)


if __name__ == "__main__":
    main()
