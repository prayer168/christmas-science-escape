"""
Blender 5.3 全自動程式化建模與 15 秒聖誕科學提示微動畫算圖腳本
關卡：G4-2 聖誕樹彩燈配電箱（通路與串並聯，450 frames @ 30fps, 1280x720）

分鏡節奏（無劇透 POE 觀察結構）：
- 0–5s   (Frame   1–150)：單條導線未成通路 → 中央燈泡暗淡無反應
- 5–10s  (Frame 151–300)：第二條導線接上形成通路 → 暖黃愛迪生燈泡瞬間點亮！
- 10–15s (Frame 301–450)：左右對照組——左組拔起一顆燈泡雙雙熄滅（串聯），右組拔起一顆另一顆依然明亮（並聯）！

執行指令：
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b -P pipeline/blender/generate_clue_g4_2.py
"""

from __future__ import annotations

import math
from pathlib import Path

import bpy  # type: ignore


def resolve_eevee_engine() -> str:
    """動態相容 Blender 5.0+ ('BLENDER_EEVEE') 與 4.2–4.4 ('BLENDER_EEVEE_NEXT')。"""
    items = [item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for candidate in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        if candidate in items:
            return candidate
    return items[0]


def make_material(
    name: str,
    color: tuple[float, float, float, float],
    metallic: float = 0.0,
    roughness: float = 0.4,
    emission_color: tuple[float, float, float, float] | None = None,
    emission_strength: float = 0.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if emission_color is not None:
        bsdf.inputs["Emission Color"].default_value = emission_color
        bsdf.inputs["Emission Strength"].default_value = emission_strength
    return mat


def keyframe_emission(mat: bpy.types.Material, frame: int, strength: float) -> None:
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    inp = bsdf.inputs["Emission Strength"]
    inp.default_value = strength
    inp.keyframe_insert(data_path="default_value", frame=frame)


def build_bulb(name: str, loc: tuple[float, float, float], mat_bulb: bpy.types.Material, mat_brass: bpy.types.Material) -> bpy.types.Object:
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.14, depth=0.16, location=(loc[0], loc[1], loc[2] + 0.08))
    base = bpy.context.active_object
    base.name = f"{name}_Base"
    base.data.materials.append(mat_brass)

    bpy.ops.mesh.primitive_uv_sphere_add(segments=24, ring_count=16, radius=0.24, location=(loc[0], loc[1], loc[2] + 0.34))
    globe = bpy.context.active_object
    globe.name = f"{name}_Globe"
    globe.data.materials.append(mat_bulb)
    globe.parent = base
    globe.matrix_parent_inverse = base.matrix_world.inverted()
    return base


def main() -> None:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene

    # 渲染設定（1280x720, 30fps, 450 frames = 15 秒）
    scene.render.engine = resolve_eevee_engine()
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.resolution_percentage = 100
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 450

    if hasattr(scene, "eevee"):
        if hasattr(scene.eevee, "taa_render_samples"):
            scene.eevee.taa_render_samples = 16

    out_dir = Path("e:/遊戲開發/christmas-science-escape/pipeline/output/frames/clue_g4_2")
    out_dir.mkdir(parents=True, exist_ok=True)
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(out_dir / "frame_")

    # 世界環境：午夜藍聖誕氛圍
    world = bpy.data.worlds.new("ChristmasNight")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.025, 0.045, 0.11, 1.0)
    bg.inputs["Strength"].default_value = 0.9

    # 材質庫
    mat_wood = make_material("DarkOak", (0.14, 0.075, 0.045, 1.0), roughness=0.55)
    mat_brass = make_material("Brass", (0.85, 0.62, 0.22, 1.0), metallic=0.88, roughness=0.25)
    mat_copper = make_material("Copper", (0.82, 0.40, 0.18, 1.0), metallic=0.85, roughness=0.28)
    mat_pine = make_material("PineGreen", (0.04, 0.20, 0.12, 1.0), roughness=0.72)
    mat_battery = make_material("BatteryBlue", (0.08, 0.22, 0.38, 1.0), metallic=0.2, roughness=0.35)
    mat_red = make_material("ChristmasRed", (0.65, 0.08, 0.09, 1.0), roughness=0.35)

    # 發光燈泡動態材質
    mat_main_bulb = make_material("MainBulb", (0.25, 0.28, 0.35, 1.0), roughness=0.15, emission_color=(1.0, 0.72, 0.25, 1.0), emission_strength=0.0)
    mat_series_1 = make_material("SeriesBulb1", (0.25, 0.28, 0.35, 1.0), roughness=0.15, emission_color=(1.0, 0.68, 0.25, 1.0), emission_strength=0.0)
    mat_series_2 = make_material("SeriesBulb2", (0.25, 0.28, 0.35, 1.0), roughness=0.15, emission_color=(1.0, 0.68, 0.25, 1.0), emission_strength=0.0)
    mat_parallel_1 = make_material("ParallelBulb1", (0.25, 0.28, 0.35, 1.0), roughness=0.15, emission_color=(0.35, 0.95, 0.88, 1.0), emission_strength=0.0)
    mat_parallel_2 = make_material("ParallelBulb2", (0.25, 0.28, 0.35, 1.0), roughness=0.15, emission_color=(0.35, 0.95, 0.88, 1.0), emission_strength=0.0)
    mat_fairy_warm = make_material("FairyWarm", (1.0, 0.85, 0.4, 1.0), emission_color=(1.0, 0.75, 0.25, 1.0), emission_strength=5.0)
    mat_fairy_cyan = make_material("FairyCyan", (0.45, 0.95, 0.88, 1.0), emission_color=(0.35, 0.95, 0.88, 1.0), emission_strength=5.0)

    # 胡桃木實驗桌面與背景聖誕樹
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.15))
    desk = bpy.context.active_object
    desk.scale = (11.0, 5.5, 0.3)
    desk.data.materials.append(mat_wood)

    # 背景裝飾聖誕樹＋暖光球
    for idx, (r, h, z) in enumerate([(1.3, 1.4, 0.8), (1.0, 1.3, 1.7), (0.68, 1.1, 2.5)]):
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=r, depth=h, location=(0.0, 2.3, z))
        cone = bpy.context.active_object
        cone.data.materials.append(mat_pine)
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=1, radius=0.22, location=(0.0, 2.3, 3.25))
    bpy.context.active_object.data.materials.append(mat_fairy_warm)

    # 背景聖誕串燈與飄浮雪花點光
    for i in range(9):
        x = -3.6 + i * 0.9
        z = 2.6 - math.sin((i / 8.0) * math.pi) * 0.55
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.09, location=(x, 2.1, z))
        bpy.context.active_object.data.materials.append(mat_fairy_cyan if i % 3 == 0 else mat_fairy_warm)

    # === 場景 A（中央前景，Frame 1–300）：單線未通路 vs 雙線接通 ===
    bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.26, depth=0.72, location=(-0.95, -0.4, 0.36))
    batt = bpy.context.active_object
    batt.data.materials.append(mat_battery)
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.1, depth=0.1, location=(-0.95, -0.4, 0.77))
    bpy.context.active_object.data.materials.append(mat_brass)

    build_bulb("MainBulb", (0.55, -0.4, 0.0), mat_main_bulb, mat_brass)

    # 導線 1（常駐連接）
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.035, depth=1.5, location=(-0.2, -0.58, 0.08), rotation=(0, math.pi / 2, 0))
    bpy.context.active_object.data.materials.append(mat_copper)

    # 導線 2（Frame 145–175 滑入接通！）
    bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.035, depth=1.5, location=(-0.2, -0.22, 0.52), rotation=(0, math.pi / 2, 0))
    wire2 = bpy.context.active_object
    wire2.data.materials.append(mat_copper)
    wire2.location = (-0.2, 0.55, 0.65)
    wire2.keyframe_insert(data_path="location", frame=1)
    wire2.keyframe_insert(data_path="location", frame=140)
    wire2.location = (-0.2, -0.22, 0.14)
    wire2.keyframe_insert(data_path="location", frame=175)

    # 中央燈泡發光動畫（Frame 175 通電亮起！）
    keyframe_emission(mat_main_bulb, 1, 0.0)
    keyframe_emission(mat_main_bulb, 172, 0.0)
    keyframe_emission(mat_main_bulb, 182, 11.0)
    keyframe_emission(mat_main_bulb, 290, 11.0)
    keyframe_emission(mat_main_bulb, 305, 1.5)

    # === 場景 B（左：串聯對照組；右：並聯對照組，Frame 301–450）===
    # 左底座（紅色標記＝串聯）
    bpy.ops.mesh.primitive_cube_add(size=1, location=(-2.45, -0.35, 0.04))
    left_pad = bpy.context.active_object
    left_pad.scale = (1.65, 0.95, 0.08)
    left_pad.data.materials.append(mat_red)

    s_bulb1 = build_bulb("Series1", (-2.85, -0.35, 0.08), mat_series_1, mat_brass)
    build_bulb("Series2", (-2.05, -0.35, 0.08), mat_series_2, mat_brass)

    # 右底座（黃銅標記＝並聯）
    bpy.ops.mesh.primitive_cube_add(size=1, location=(2.45, -0.35, 0.04))
    right_pad = bpy.context.active_object
    right_pad.scale = (1.65, 0.95, 0.08)
    right_pad.data.materials.append(mat_brass)

    p_bulb1 = build_bulb("Parallel1", (2.05, -0.35, 0.08), mat_parallel_1, mat_brass)
    build_bulb("Parallel2", (2.85, -0.35, 0.08), mat_parallel_2, mat_brass)

    # Frame 315 兩組全亮 → Frame 365 同時拔起各組第 1 顆燈泡！
    for b in (s_bulb1, p_bulb1):
        b.keyframe_insert(data_path="location", frame=1)
        b.keyframe_insert(data_path="location", frame=355)
        b.location.z += 0.65
        b.keyframe_insert(data_path="location", frame=385)
        b.keyframe_insert(data_path="location", frame=450)

    # 串聯組：拔起 1 顆 → 兩顆一起熄滅！
    for m in (mat_series_1, mat_series_2):
        keyframe_emission(m, 300, 0.0)
        keyframe_emission(m, 318, 9.5)
        keyframe_emission(m, 362, 9.5)
        keyframe_emission(m, 370, 0.0)

    # 並聯組：拔起 1 顆 → 第 2 顆依然持續明亮！
    keyframe_emission(mat_parallel_1, 300, 0.0)
    keyframe_emission(mat_parallel_1, 318, 9.5)
    keyframe_emission(mat_parallel_1, 362, 9.5)
    keyframe_emission(mat_parallel_1, 370, 0.0)

    keyframe_emission(mat_parallel_2, 300, 0.0)
    keyframe_emission(mat_parallel_2, 318, 9.5)
    keyframe_emission(mat_parallel_2, 450, 12.0)

    # 棚燈照明
    bpy.ops.object.light_add(type="AREA", location=(0.0, -3.2, 3.8), rotation=(math.radians(48), 0, 0))
    key_light = bpy.context.active_object
    key_light.data.energy = 160
    key_light.data.size = 4.5
    key_light.data.color = (1.0, 0.88, 0.72)

    bpy.ops.object.light_add(type="POINT", location=(0.55, -0.4, 0.85))
    bulb_light = bpy.context.active_object
    bulb_light.data.color = (1.0, 0.78, 0.35)
    bulb_light.data.energy = 0.0
    bulb_light.data.keyframe_insert(data_path="energy", frame=170)
    bulb_light.data.energy = 75.0
    bulb_light.data.keyframe_insert(data_path="energy", frame=185)
    bulb_light.data.energy = 20.0
    bulb_light.data.keyframe_insert(data_path="energy", frame=320)

    # 攝影機電影感運鏡（前景特寫 → 拉遠對比左右兩組串並聯）
    bpy.ops.object.camera_add(location=(-0.15, -3.15, 1.35), rotation=(math.radians(72), 0, 0))
    cam = bpy.context.active_object
    scene.camera = cam
    cam.data.lens = 38

    cam.keyframe_insert(data_path="location", frame=1)
    cam.keyframe_insert(data_path="rotation_euler", frame=1)

    cam.location = (0.15, -2.95, 1.25)
    cam.rotation_euler = (math.radians(74), 0, math.radians(4))
    cam.keyframe_insert(data_path="location", frame=240)
    cam.keyframe_insert(data_path="rotation_euler", frame=240)

    # Frame 300–450 拉遠俯角完整展示左右串並聯對照組
    cam.location = (0.0, -5.2, 2.35)
    cam.rotation_euler = (math.radians(66), 0, 0)
    cam.keyframe_insert(data_path="location", frame=325)
    cam.keyframe_insert(data_path="rotation_euler", frame=325)
    cam.keyframe_insert(data_path="location", frame=450)

    # 同時存出 .blend 原始檔供後續手動進 Blender 精修
    blend_out = Path("e:/遊戲開發/christmas-science-escape/pipeline/output/clue_g4_2_circuit.blend")
    blend_out.parent.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(blend_out))
    print(f"[Blender 5.3] 已儲存場景檔：{blend_out}，開始使用 {scene.render.engine} 渲染 450 幀...")

    bpy.ops.render.render(animation=True)
    print(f"[Blender 5.3] 算圖完成！輸出目錄：{out_dir}")


if __name__ == "__main__":
    main()
