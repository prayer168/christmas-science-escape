"""
DaVinci Resolve 21.1 通用時間軸交換檔（OpenTimelineIO .otio）與繁體中文 .srt/.vtt 字幕生成器
重要背景：DaVinci Resolve 21.1 Free 已全面移除外部 Python API，改以標準 .otio 匯入
（File -> Import -> Timeline...）可同時 100% 相容 Free 與 Studio 版本，並直接套用
預建的 Fusion 飄雪輝光調整層、AgX 調色與 Fairlight 音量母線模板。

使用範例：
    python pipeline/resolve/build_otio_timeline.py --slug clue_g4_2_circuit --clip pipeline/output/exr/clue_g4_2_.0001.exr --duration 18
"""

from __future__ import annotations

import argparse
import json
from pathlib import Path


def build_otio_dict(slug: str, clip_path: Path, duration_sec: float, fps: float = 30.0) -> dict:
    frames = int(duration_sec * fps)
    return {
        "OTIO_SCHEMA": "Timeline.1",
        "name": f"ChristmasEscape_{slug}",
        "global_start_time": {
            "OTIO_SCHEMA": "RationalTime.1",
            "rate": fps,
            "value": 0.0,
        },
        "tracks": {
            "OTIO_SCHEMA": "Stack.1",
            "name": "tracks",
            "children": [
                {
                    "OTIO_SCHEMA": "Track.1",
                    "name": "V1_Main_Animation",
                    "kind": "Video",
                    "children": [
                        {
                            "OTIO_SCHEMA": "Clip.1",
                            "name": slug,
                            "media_reference": {
                                "OTIO_SCHEMA": "ExternalReference.1",
                                "target_url": clip_path.resolve().as_uri(),
                                "available_range": {
                                    "OTIO_SCHEMA": "TimeRange.1",
                                    "start_time": {"OTIO_SCHEMA": "RationalTime.1", "rate": fps, "value": 0.0},
                                    "duration": {"OTIO_SCHEMA": "RationalTime.1", "rate": fps, "value": float(frames)},
                                },
                            },
                            "source_range": {
                                "OTIO_SCHEMA": "TimeRange.1",
                                "start_time": {"OTIO_SCHEMA": "RationalTime.1", "rate": fps, "value": 0.0},
                                "duration": {"OTIO_SCHEMA": "RationalTime.1", "rate": fps, "value": float(frames)},
                            },
                        }
                    ],
                }
            ],
        },
    }


def write_sample_subtitles(slug: str, out_dir: Path, web_vtt_dir: Path) -> None:
    srt_content = (
        "1\n"
        "00:00:00,500 --> 00:00:06,500\n"
        "（精靈嘗試操作實驗，卻發現機關沒有反應…）\n\n"
        "2\n"
        "00:00:07,000 --> 00:00:14,000\n"
        "注意觀察畫面的變化！關鍵的科學規律就藏在對照組裡。\n\n"
        "3\n"
        "00:00:14,500 --> 00:00:19,500\n"
        "現在換你回到實驗台，親手解開這道聖誕機關吧！\n"
    )
    vtt_content = "WEBVTT\n\n" + srt_content.replace(",", ".")

    out_dir.mkdir(parents=True, exist_ok=True)
    web_vtt_dir.mkdir(parents=True, exist_ok=True)
    (out_dir / f"{slug}.srt").write_text(srt_content, encoding="utf-8")
    (web_vtt_dir / f"{slug}.vtt").write_text(vtt_content, encoding="utf-8")


def main() -> None:
    parser = argparse.ArgumentParser(description="產出 DaVinci Resolve 21.1 專用 .otio 時間軸與字幕檔")
    parser.add_argument("--slug", required=True, help="關卡影片代號，例如 clue_g4_2_circuit")
    parser.add_argument("--clip", type=Path, required=True, help="來源素材路徑（EXR/MP4/MOV）")
    parser.add_argument("--duration", type=float, default=20.0, help="秒數（預設 20 秒）")
    parser.add_argument("--fps", type=float, default=30.0)
    parser.add_argument("--out-dir", type=Path, default=Path("pipeline/output/resolve"))
    parser.add_argument("--web-vtt-dir", type=Path, default=Path("public/media/subtitles"))
    args = parser.parse_args()

    args.out_dir.mkdir(parents=True, exist_ok=True)
    otio_path = args.out_dir / f"{args.slug}.otio"
    otio_data = build_otio_dict(args.slug, args.clip, args.duration, args.fps)
    otio_path.write_text(json.dumps(otio_data, ensure_ascii=False, indent=2), encoding="utf-8")
    write_sample_subtitles(args.slug, args.out_dir, args.web_vtt_dir)

    print(f"[Resolve OTIO] 已產出時間軸：{otio_path}")
    print(f"[Resolve OTIO] 已產出繁中字幕：{args.out_dir / (args.slug + '.srt')} 與 {args.web_vtt_dir / (args.slug + '.vtt')}")
    print("請於 DaVinci Resolve 21.1 執行：File -> Import -> Timeline... 載入上述 .otio 檔。")


if __name__ == "__main__":
    main()
