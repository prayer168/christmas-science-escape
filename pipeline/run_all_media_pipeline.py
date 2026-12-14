"""
一鍵總控管線：為其餘 13 支動畫依序完成
  1. 合成 12 秒聖誕八音盒音軌 (WAV)
  2. FFmpeg 合併 Blender 5.3 360 幀 PNG + WAV 為母帶 MP4
  3. 產出 DaVinci Resolve 21.1 .otio 時間軸與精準繁中 .srt/.vtt 字幕
  4. FFmpeg 雙編碼輸出 720p WebM (VP9) + MP4 (H.264 +faststart) + WebP 封面至 public/media/
"""

from __future__ import annotations

import math
import struct
import subprocess
import wave
from pathlib import Path

ROOT = Path("e:/遊戲開發/christmas-science-escape")

CAPTIONS: dict[str, list[tuple[str, str, str]]] = {
    "intro_story": [
        ("00:00:00.300", "00:00:04.200", "平安夜的北極星光工坊裡，裝著科技水晶球的禮盒突然啟動安全鎖定！"),
        ("00:00:04.500", "00:00:08.500", "環繞底座的 12 顆自然科學能量球一顆顆熄滅……"),
        ("00:00:08.800", "00:00:11.800", "小小科學探員，快出發修復 12 座自然機關吧！"),
    ],
    "outro_celebration": [
        ("00:00:00.300", "00:00:04.200", "太棒了！12 顆自然科學能量球全數重新點亮！"),
        ("00:00:04.500", "00:00:08.500", "神祕聖誕禮盒的金色盒蓋緩緩開啟，冰晶青光芒直衝夜空……"),
        ("00:00:08.800", "00:00:11.800", "準備好迎接專屬於你的互動 3D 科技聖誕水晶球了嗎？"),
    ],
    "clue_g3_1_magnet": [
        ("00:00:00.300", "00:00:04.500", "磁鐵靠近金幣毫無動靜，但一靠近鐵塊立刻吸起來了！"),
        ("00:00:04.800", "00:00:08.200", "接著把兩個紅色 N 極面對面靠近……"),
        ("00:00:08.500", "00:00:11.800", "同極相斥產生隔空推力，竟然把雪橇推了出去！"),
    ],
    "clue_g3_2_air_dissolve": [
        ("00:00:00.300", "00:00:04.200", "杯子垂直壓入水底時，裡面的空氣佔住空間擋住了水。"),
        ("00:00:04.500", "00:00:08.200", "微微傾斜冒出氣泡排出空氣後，水立刻湧進杯子裡！"),
        ("00:00:08.500", "00:00:11.800", "在溫熱的水中，白色糖霜也快速溶解現出隱藏密碼！"),
    ],
    "clue_g3_3_plants": [
        ("00:00:00.300", "00:00:04.500", "左邊乾燥組與中間冰凍組的種子毫無動靜……"),
        ("00:00:04.800", "00:00:08.500", "只有右邊同時具備「適度水分、透氣空氣、溫暖適溫」的那盆開始變化！"),
        ("00:00:08.800", "00:00:11.800", "嫩芽破殼而出，快回到溫室設定正確發芽條件！"),
    ],
    "clue_g4_1_water_move": [
        ("00:00:00.300", "00:00:04.500", "高處的紅色糖漿想跨過薑餅牆，空吸管卻一滴不流。"),
        ("00:00:04.800", "00:00:08.500", "把虹吸管先注滿液體，並將出水口降到低於來源液面……"),
        ("00:00:08.800", "00:00:11.800", "虹吸現象啟動！糖漿順利翻牆注滿右側量杯！"),
    ],
    "clue_g4_3_moon": [
        ("00:00:00.300", "00:00:04.500", "月球本身不發光，我們看到的是月球反射太陽光的亮面。"),
        ("00:00:04.800", "00:00:08.500", "隨著日、地、月相對位置改變，農曆初八呈現「右半亮」的上弦月！"),
        ("00:00:08.800", "00:00:11.800", "到了農曆十五則是整顆圓亮的滿月，記住亮面方向解開星盤鎖！"),
    ],
    "clue_g5_1_acid_base": [
        ("00:00:00.300", "00:00:04.200", "未知水溶液絕對不可品嚐！改滴入天然紫色高麗菜汁檢驗。"),
        ("00:00:04.500", "00:00:08.200", "遇酸變粉紅、中性維持原本的紫色、遇鹼變成藍綠色！"),
        ("00:00:08.500", "00:00:11.800", "觀察變色與幾何符號，幫三瓶魔藥安全歸位吧！"),
    ],
    "clue_g5_2_combustion_rust": [
        ("00:00:00.300", "00:00:04.500", "油火絕不可潑水！改讓比空氣重的二氧化碳（CO₂）下沉隔氧滅火。"),
        ("00:00:04.800", "00:00:08.500", "火苗瞬間熄滅！另一側潮濕的鐵鈴鐺則需隔絕水與空氣。"),
        ("00:00:08.800", "00:00:11.800", "擦乾並塗上一層保護油，就能長保閃亮不生鏽！"),
    ],
    "clue_g5_3_photosynthesis": [
        ("00:00:00.300", "00:00:04.500", "沒有光線時，生態艙裡的植物無法釋出氧氣泡泡。"),
        ("00:00:04.800", "00:00:08.500", "同時開啟植物生長燈、補水並注入二氧化碳（CO₂）……"),
        ("00:00:08.800", "00:00:11.800", "葉綠體立刻進行光合作用，冒出一串串閃亮氧氣（O₂）泡泡！"),
    ],
    "clue_g6_1_heat": [
        ("00:00:00.300", "00:00:04.500", "熱恆由高溫流向低溫，無蓋的金屬杯正快速透過傳導與對流散熱！"),
        ("00:00:04.800", "00:00:08.500", "蓋上緊密杯蓋阻斷熱對流，再換上隔熱外壁與亮銀反射內壁……"),
        ("00:00:08.800", "00:00:11.800", "三重阻斷熱散失，熱可可就能在極地長效保溫！"),
    ],
    "clue_g6_2_electromagnet": [
        ("00:00:00.300", "00:00:04.500", "增加線圈匝數與串聯電池，電磁鐵磁力大增成功吊起重箱！"),
        ("00:00:04.800", "00:00:08.500", "如果把電池正負極反過來裝，磁力會歸零嗎？"),
        ("00:00:08.800", "00:00:11.800", "不會！旁邊的指北針瞬間 180 度反轉——代表磁極方向反轉了！"),
    ],
    "clue_g6_3_machines": [
        ("00:00:00.300", "00:00:04.500", "支點離重物太遠（施力臂太短）時，怎麼壓都撬不動巨箱！"),
        ("00:00:04.800", "00:00:08.500", "把支點往重物移近加長施力臂，再搭配能省一半力的動滑輪……"),
        ("00:00:08.800", "00:00:11.800", "巨箱輕鬆升起！記住：省力必伴隨操作距離加長喔！"),
    ],
}


def synth_12s_audio(out_wav: Path, seed_idx: int) -> None:
    sr = 44100
    dur = 12.0
    scale = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 1046.5]
    notes = []
    for k in range(15):
        t = 0.25 + k * 0.74
        freq = scale[(k * 2 + seed_idx) % len(scale)]
        notes.append((t, freq, 0.72, 0.14))
    # 高潮和弦（約 6.5s）
    for j, f in enumerate((523.25, 659.25, 783.99, 1046.5)):
        notes.append((6.2 + j * 0.08, f, 1.15, 0.15))

    total = int(sr * dur)
    buf = [0.0] * total
    for start, freq, ndur, amp in notes:
        i0 = int(start * sr)
        n = int(ndur * sr)
        for k in range(n):
            idx = i0 + k
            if idx >= total:
                break
            t = k / sr
            env = min(1.0, t / 0.015) * math.exp(-3.4 * t / ndur)
            buf[idx] += (math.sin(2 * math.pi * freq * t) + 0.22 * math.sin(4 * math.pi * freq * t)) * amp * env

    out_wav.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(out_wav), "wb") as wf:
        wf.setnchannels(1)
        wf.setsampwidth(2)
        wf.setframerate(sr)
        raw = bytearray()
        for s in buf:
            raw += struct.pack("<h", int(max(-0.95, min(0.95, s)) * 32767))
        wf.writeframes(raw)


def write_subtitles(slug: str) -> None:
    cues = CAPTIONS[slug]
    vtt_lines = ["WEBVTT", ""]
    srt_lines = []
    for idx, (s, e, text) in enumerate(cues, start=1):
        vtt_lines.append(f"{s} --> {e}")
        vtt_lines.append(text)
        vtt_lines.append("")
        srt_lines.append(str(idx))
        srt_lines.append(f"{s.replace('.', ',')} --> {e.replace('.', ',')}")
        srt_lines.append(text)
        srt_lines.append("")

    web_vtt = ROOT / "public/media/subtitles" / f"{slug}.vtt"
    res_dir = ROOT / "pipeline/output/resolve"
    web_vtt.parent.mkdir(parents=True, exist_ok=True)
    res_dir.mkdir(parents=True, exist_ok=True)
    web_vtt.write_text("\n".join(vtt_lines), encoding="utf-8")
    (res_dir / f"{slug}.vtt").write_text("\n".join(vtt_lines), encoding="utf-8")
    (res_dir / f"{slug}.srt").write_text("\n".join(srt_lines), encoding="utf-8")


def process_slug(slug: str, idx: int) -> None:
    frames_pattern = ROOT / "pipeline/output/frames" / slug / "frame_%04d.png"
    wav_path = ROOT / "pipeline/output/master" / f"{slug}_audio.wav"
    master_mp4 = ROOT / "pipeline/output/master" / f"{slug}_master.mp4"

    synth_12s_audio(wav_path, idx)

    # 1. 合成母帶 MP4
    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error",
            "-framerate", "30", "-i", str(frames_pattern),
            "-i", str(wav_path),
            "-c:v", "libx264", "-crf", "16", "-pix_fmt", "yuv420p",
            "-c:a", "aac", "-b:a", "192k", "-shortest",
            str(master_mp4),
        ],
        check=True,
    )

    # 2. 產出 DaVinci Resolve 21.1 .otio 時間軸
    subprocess.run(
        [
            "python", str(ROOT / "pipeline/resolve/build_otio_timeline.py"),
            "--slug", slug,
            "--clip", str(master_mp4),
            "--duration", "12",
        ],
        check=True,
        stdout=subprocess.DEVNULL,
    )

    # 3. 覆寫該關專屬精準對時繁中 .vtt / .srt
    write_subtitles(slug)

    # 4. 雙編碼轉出 720p WebM VP9 + MP4 H.264 (+faststart) + WebP 封面
    subprocess.run(
        [
            "python", str(ROOT / "pipeline/ffmpeg/transcode_web_media.py"),
            "--input", str(master_mp4),
            "--slug", slug,
        ],
        check=True,
        stdout=subprocess.DEVNULL,
        stderr=subprocess.DEVNULL,
    )
    print(f"[Pipeline {idx + 1}/13] 完成 {slug} (.otio + .vtt + .webm + .mp4 + .webp)")


def main() -> None:
    for idx, slug in enumerate(CAPTIONS.keys()):
        process_slug(slug, idx)
    print("=== 全 13 支動畫後製封裝全數完成！ ===")


if __name__ == "__main__":
    main()
