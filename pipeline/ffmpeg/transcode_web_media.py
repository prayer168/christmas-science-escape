"""
FFmpeg 9.x 網頁影片雙編碼批次轉檔腳本（720p 30fps：WebM VP9 + MP4 H.264 faststart + WebP 封面）
直接輸出至 public/media/videos/ 與 public/media/posters/，符合校園平板與 iPad Safari 串流標準。

使用範例：
    python pipeline/ffmpeg/transcode_web_media.py --input pipeline/output/master/clue_g4_2_circuit.mov --slug clue_g4_2_circuit
"""

from __future__ import annotations

import argparse
import subprocess
from pathlib import Path


def run(cmd: list[str]) -> None:
    print("[FFmpeg]", " ".join(cmd))
    subprocess.run(cmd, check=True)


def transcode(input_file: Path, slug: str, media_root: Path) -> None:
    videos_dir = media_root / "videos"
    posters_dir = media_root / "posters"
    videos_dir.mkdir(parents=True, exist_ok=True)
    posters_dir.mkdir(parents=True, exist_ok=True)

    mp4_out = videos_dir / f"{slug}.mp4"
    webm_out = videos_dir / f"{slug}.webm"
    poster_out = posters_dir / f"{slug}.webp"

    # 1. MP4 (H.264 High + AAC + faststart)：全裝置與 iPad Safari 硬解保底
    run([
        "ffmpeg", "-y", "-i", str(input_file),
        "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=30",
        "-c:v", "libx264", "-preset", "slow", "-crf", "23", "-pix_fmt", "yuv420p",
        "-c:a", "aac", "-b:a", "128k",
        "-movflags", "+faststart",
        str(mp4_out),
    ])

    # 2. WebM (VP9 + Opus)：節省 30–50% 校園頻寬
    run([
        "ffmpeg", "-y", "-i", str(input_file),
        "-vf", "scale=1280:720:force_original_aspect_ratio=decrease,pad=1280:720:(ow-iw)/2:(oh-ih)/2,fps=30",
        "-c:v", "libvpx-vp9", "-crf", "30", "-b:v", "0", "-row-mt", "1",
        "-c:a", "libopus", "-b:a", "96k",
        str(webm_out),
    ])

    # 3. 抽取第 1 秒作為輕量 WebP 封面圖
    run([
        "ffmpeg", "-y", "-ss", "00:00:01.000", "-i", str(input_file),
        "-vframes", "1", "-vf", "scale=640:-1", "-q:v", "80",
        str(poster_out),
    ])

    print(f"[完成] 已輸出至：\n  - {webm_out}\n  - {mp4_out}\n  - {poster_out}")


def main() -> None:
    parser = argparse.ArgumentParser(description="批次轉檔 720p WebM/MP4 網頁線索動畫")
    parser.add_argument("--input", type=Path, required=True, help="DaVinci Resolve 或 Blender 輸出的母帶影片")
    parser.add_argument("--slug", required=True, help="影片代號，例如 intro_story / clue_g4_2_circuit / outro_celebration")
    parser.add_argument("--media-root", type=Path, default=Path("public/media"))
    args = parser.parse_args()
    transcode(args.input, args.slug, args.media_root)


if __name__ == "__main__":
    main()
