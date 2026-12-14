"""
合成 15 秒溫馨聖誕八音盒背景音＋關鍵轉折點亮提示音（WAV）供 FFmpeg 混音
"""

from __future__ import annotations

import math
import struct
import wave
from pathlib import Path

SAMPLE_RATE = 44100
DURATION = 15.0


def main() -> None:
    out_wav = Path("e:/遊戲開發/christmas-science-escape/pipeline/output/master/clue_g4_2_audio.wav")
    out_wav.parent.mkdir(parents=True, exist_ok=True)

    # 柔和聖誕八音盒音符序列 (start_sec, freq_hz, dur_sec, amp)
    notes = [
        (0.2, 523.25, 0.7, 0.14), (0.9, 659.25, 0.7, 0.14), (1.6, 783.99, 0.8, 0.14), (2.4, 659.25, 0.7, 0.12),
        (3.2, 587.33, 0.7, 0.13), (3.9, 698.46, 0.7, 0.13), (4.6, 659.25, 0.8, 0.12),
        # 5.8s：雙線接通亮燈閃耀和弦！
        (5.75, 523.25, 1.1, 0.18), (5.85, 659.25, 1.1, 0.18), (5.95, 783.99, 1.2, 0.18), (6.05, 1046.5, 1.3, 0.16),
        (7.4, 783.99, 0.7, 0.13), (8.2, 880.0, 0.7, 0.13), (9.0, 783.99, 0.8, 0.13),
        # 10.5s：左右串並聯對照組登場
        (10.2, 523.25, 0.8, 0.14), (11.0, 659.25, 0.8, 0.14), (11.8, 783.99, 0.8, 0.14),
        # 12.4s：並聯持續發亮清脆鐘聲！
        (12.3, 880.0, 1.2, 0.17), (12.45, 1046.5, 1.4, 0.17), (13.4, 783.99, 1.3, 0.14),
    ]

    total_samples = int(SAMPLE_RATE * DURATION)
    buf = [0.0] * total_samples

    for start, freq, dur, amp in notes:
        i0 = int(start * SAMPLE_RATE)
        n = int(dur * SAMPLE_RATE)
        for k in range(n):
            idx = i0 + k
            if idx >= total_samples:
                break
            t = k / SAMPLE_RATE
            env = min(1.0, t / 0.015) * math.exp(-3.4 * t / dur)
            # 基音＋八音盒泛音
            val = (math.sin(2 * math.pi * freq * t) + 0.25 * math.sin(4 * math.pi * freq * t)) * amp * env
            buf[idx] += val

    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(SAMPLE_RATE)
        frames = bytearray()
        for s in buf:
            clamped = max(-0.95, min(0.95, s))
            frames += struct.pack("<h", int(clamped * 32767))
        wf.writeframes(frames)

    print(f"[Audio] 已合成 15 秒聖誕八音盒音軌：{out_wav}")


if __name__ == "__main__":
    main()
