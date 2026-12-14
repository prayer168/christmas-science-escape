"""
Blender 5.x 無頭算圖（OpenEXR DWAA）與網頁 3D 模型匯出（GLB + gltfpack 選用壓縮）腳本
支援本機 Blender 5.2 / 5.3（並自動相容 4.2–4.4 的 BLENDER_EEVEE_NEXT 識別碼差異）

使用範例：
  1. 輸出動畫 OpenEXR 序列給 DaVinci Resolve 21.1：
     "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b scene.blend -P pipeline/blender/render_and_export_glb.py -- --mode render --engine eevee --out pipeline/output/exr/clue_g4_2_

  2. 匯出網頁用 .glb 至 public/media/models/：
     "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b sleigh.blend -P pipeline/blender/render_and_export_glb.py -- --mode glb --out public/media/models/santa_sleigh.glb
"""

from __future__ import annotations

import argparse
import shutil
import subprocess
import sys
from pathlib import Path

import bpy  # type: ignore


def resolve_eevee_engine() -> str:
    """動態檢查 RenderSettings 支援之 EEVEE 代碼，避免 Blender 5.0+ 與 4.x 腳本報錯。"""
    items = [item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for candidate in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        if candidate in items:
            return candidate
    return items[0]


def run_render(out_prefix: str, engine_choice: str, start_frame: int | None, end_frame: int | None) -> None:
    scene = bpy.context.scene
    scene.render.engine = "CYCLES" if engine_choice == "cycles" else resolve_eevee_engine()
    if scene.render.engine == "CYCLES":
        scene.cycles.device = "GPU"
        scene.cycles.samples = 96
        scene.cycles.use_denoising = True

    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.fps = 30

    # 輸出 Float Half DWAA OpenEXR 保留聖誕發光高動態範圍供達芬奇調色
    scene.render.image_settings.file_format = "OPEN_EXR"
    scene.render.image_settings.color_depth = "16"
    scene.render.image_settings.exr_codec = "DWAA"
    scene.render.filepath = out_prefix

    if start_frame is not None:
        scene.frame_start = start_frame
    if end_frame is not None:
        scene.frame_end = end_frame

    Path(out_prefix).parent.mkdir(parents=True, exist_ok=True)
    print(f"[Blender] 使用引擎 {scene.render.engine} 渲染 Frame {scene.frame_start}..{scene.frame_end}")
    bpy.ops.render.render(animation=True)


def run_export_glb(out_glb: Path) -> None:
    out_glb.parent.mkdir(parents=True, exist_ok=True)
    raw_glb = out_glb.with_suffix(".raw.glb")
    bpy.ops.export_scene.gltf(
        filepath=str(raw_glb),
        export_format="GLB",
        export_apply=True,
        export_texcoords=True,
        export_normals=True,
        export_materials="EXPORT",
        export_animations=True,
    )

    # 若本機已安裝 gltfpack，自動進行 Meshopt 壓縮（Three.js 高速解碼）
    gltfpack = shutil.which("gltfpack")
    if gltfpack:
        subprocess.run([gltfpack, "-i", str(raw_glb), "-o", str(out_glb), "-cc"], check=True)
        raw_glb.unlink(missing_ok=True)
        print(f"[Blender] 已匯出並經 gltfpack Meshopt 壓縮：{out_glb}")
    else:
        raw_glb.replace(out_glb)
        print(f"[Blender] 已匯出 GLB（未偵測到 gltfpack，保留原始檔）：{out_glb}")


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--mode", choices=["render", "glb"], required=True)
    parser.add_argument("--engine", choices=["eevee", "cycles"], default="eevee")
    parser.add_argument("--out", required=True)
    parser.add_argument("--start", type=int, default=None)
    parser.add_argument("--end", type=int, default=None)
    args = parser.parse_args(argv)

    if args.mode == "render":
        run_render(args.out, args.engine, args.start, args.end)
    else:
        run_export_glb(Path(args.out))


if __name__ == "__main__":
    main()
