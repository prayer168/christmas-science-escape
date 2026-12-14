"""
Blender 5.3 全自動批次 3D 聖誕動畫產製工廠（其餘 13 支動畫：開場 + 結尾 + 11 關科學線索）
每支動畫：12 秒（360 frames @ 30fps, 1280x720, BLENDER_EEVEE）
執行單支或全部：
  "C:\\Program Files\\Blender Foundation\\Blender 5.3\\blender.exe" -b -P pipeline/blender/render_all_remaining.py -- --slug all
"""

from __future__ import annotations

import argparse
import math
import sys
from pathlib import Path

import bpy  # type: ignore

ROOT = Path("e:/遊戲開發/christmas-science-escape")
FRAMES_ROOT = ROOT / "pipeline/output/frames"
BLEND_ROOT = ROOT / "pipeline/output/blend"

ALL_SLUGS = [
    "intro_story",
    "outro_celebration",
    "clue_g3_1_magnet",
    "clue_g3_2_air_dissolve",
    "clue_g3_3_plants",
    "clue_g4_1_water_move",
    "clue_g4_3_moon",
    "clue_g5_1_acid_base",
    "clue_g5_2_combustion_rust",
    "clue_g5_3_photosynthesis",
    "clue_g6_1_heat",
    "clue_g6_2_electromagnet",
    "clue_g6_3_machines",
]


def resolve_eevee_engine() -> str:
    items = [item.identifier for item in bpy.types.RenderSettings.bl_rna.properties["engine"].enum_items]
    for candidate in ("BLENDER_EEVEE", "BLENDER_EEVEE_NEXT"):
        if candidate in items:
            return candidate
    return items[0]


def make_mat(
    name: str,
    color: tuple[float, float, float, float],
    metallic: float = 0.0,
    roughness: float = 0.42,
    emission: tuple[float, float, float, float] | None = None,
    em_strength: float = 0.0,
    alpha: float = 1.0,
) -> bpy.types.Material:
    mat = bpy.data.materials.new(name=name)
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    bsdf.inputs["Base Color"].default_value = color
    bsdf.inputs["Metallic"].default_value = metallic
    bsdf.inputs["Roughness"].default_value = roughness
    if alpha < 1.0:
        bsdf.inputs["Alpha"].default_value = alpha
    if emission is not None:
        bsdf.inputs["Emission Color"].default_value = emission
        bsdf.inputs["Emission Strength"].default_value = em_strength
    return mat


def kf_emit(mat: bpy.types.Material, frame: int, strength: float) -> None:
    inp = mat.node_tree.nodes.get("Principled BSDF").inputs["Emission Strength"]
    inp.default_value = strength
    inp.keyframe_insert(data_path="default_value", frame=frame)


def kf_color(mat: bpy.types.Material, frame: int, rgba: tuple[float, float, float, float]) -> None:
    inp = mat.node_tree.nodes.get("Principled BSDF").inputs["Base Color"]
    inp.default_value = rgba
    inp.keyframe_insert(data_path="default_value", frame=frame)


def kf_loc(obj: bpy.types.Object, frame: int, loc: tuple[float, float, float]) -> None:
    obj.location = loc
    obj.keyframe_insert(data_path="location", frame=frame)


def kf_rot(obj: bpy.types.Object, frame: int, rot_deg: tuple[float, float, float]) -> None:
    obj.rotation_euler = tuple(math.radians(a) for a in rot_deg)
    obj.keyframe_insert(data_path="rotation_euler", frame=frame)


def kf_scale(obj: bpy.types.Object, frame: int, scl: tuple[float, float, float]) -> None:
    obj.scale = scl
    obj.keyframe_insert(data_path="scale", frame=frame)


def setup_base_stage(slug: str) -> tuple[bpy.types.Scene, dict[str, bpy.types.Material]]:
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.render.engine = resolve_eevee_engine()
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 720
    scene.render.fps = 30
    scene.frame_start = 1
    scene.frame_end = 360

    if hasattr(scene, "eevee") and hasattr(scene.eevee, "taa_render_samples"):
        scene.eevee.taa_render_samples = 12

    out_dir = FRAMES_ROOT / slug
    out_dir.mkdir(parents=True, exist_ok=True)
    scene.render.image_settings.file_format = "PNG"
    scene.render.filepath = str(out_dir / "frame_")

    world = bpy.data.worlds.new("ChristmasNight")
    scene.world = world
    bg = world.node_tree.nodes.get("Background")
    bg.inputs["Color"].default_value = (0.02, 0.04, 0.10, 1.0)
    bg.inputs["Strength"].default_value = 0.9

    mats = {
        "wood": make_mat("Wood", (0.14, 0.075, 0.045, 1.0), roughness=0.55),
        "brass": make_mat("Brass", (0.85, 0.62, 0.22, 1.0), metallic=0.88, roughness=0.25),
        "red": make_mat("Red", (0.68, 0.09, 0.10, 1.0), roughness=0.35),
        "blue": make_mat("Blue", (0.12, 0.36, 0.78, 1.0), roughness=0.35),
        "pine": make_mat("Pine", (0.04, 0.22, 0.12, 1.0), roughness=0.7),
        "snow": make_mat("Snow", (0.92, 0.96, 1.0, 1.0), roughness=0.8),
        "glass": make_mat("Glass", (0.75, 0.92, 1.0, 1.0), roughness=0.1, alpha=0.28),
        "iron": make_mat("Iron", (0.45, 0.48, 0.54, 1.0), metallic=0.82, roughness=0.35),
        "gold": make_mat("Gold", (0.95, 0.75, 0.18, 1.0), metallic=0.92, roughness=0.2),
        "cyan_glow": make_mat("CyanGlow", (0.35, 0.95, 0.88, 1.0), emission=(0.35, 0.95, 0.88, 1.0), em_strength=7.5),
        "warm_glow": make_mat("WarmGlow", (1.0, 0.78, 0.3, 1.0), emission=(1.0, 0.72, 0.25, 1.0), em_strength=7.5),
        "red_glow": make_mat("RedGlow", (1.0, 0.25, 0.12, 1.0), emission=(1.0, 0.25, 0.1, 1.0), em_strength=8.0),
    }

    # 胡桃木桌面與背景聖誕串燈
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, -0.15))
    desk = bpy.context.active_object
    desk.scale = (12.0, 6.0, 0.3)
    desk.data.materials.append(mats["wood"])

    for i in range(9):
        x = -3.6 + i * 0.9
        z = 2.5 - math.sin((i / 8.0) * math.pi) * 0.5
        bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=6, radius=0.08, location=(x, 2.2, z))
        bpy.context.active_object.data.materials.append(mats["cyan_glow"] if i % 3 == 0 else mats["warm_glow"])

    bpy.ops.object.light_add(type="AREA", location=(0.0, -3.5, 4.0), rotation=(math.radians(48), 0, 0))
    light = bpy.context.active_object
    light.data.energy = 180
    light.data.size = 5.0
    light.data.color = (1.0, 0.90, 0.76)

    bpy.ops.object.camera_add(location=(0.0, -4.4, 1.85), rotation=(math.radians(69), 0, 0))
    cam = bpy.context.active_object
    scene.camera = cam
    cam.data.lens = 36
    kf_loc(cam, 1, (-0.35, -4.4, 1.85))
    kf_loc(cam, 180, (0.0, -4.1, 1.75))
    kf_loc(cam, 360, (0.35, -4.4, 1.85))

    return scene, mats


def build_scene(slug: str) -> None:
    scene, m = setup_base_stage(slug)

    if slug == "intro_story":
        # 中央八角底座＋紅金禮盒＋12 顆星光球依序熄滅進入鎖定狀態！
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.1, depth=0.6, location=(0, 0, 0.3))
        bpy.context.active_object.data.materials.append(m["brass"])
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 1.1))
        box = bpy.context.active_object
        box.data.materials.append(m["red"])
        kf_rot(box, 1, (0, 0, 0))
        kf_rot(box, 360, (0, 0, 40))
        bpy.ops.mesh.primitive_cube_add(size=1.04, location=(0, 0, 1.48))
        seam = bpy.context.active_object
        seam.scale = (1.0, 1.0, 0.08)
        seam.data.materials.append(m["cyan_glow"])
        for i in range(12):
            ang = (i / 12.0) * math.pi * 2
            orb_mat = make_mat(f"Orb_{i}", (0.2, 0.3, 0.4, 1.0), emission=(0.35, 0.95, 0.88, 1.0), em_strength=8.0)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.09, location=(math.cos(ang) * 1.45, math.sin(ang) * 1.45, 0.72))
            bpy.context.active_object.data.materials.append(orb_mat)
            off_f = 90 + i * 16
            kf_emit(orb_mat, 1, 8.0)
            kf_emit(orb_mat, off_f, 8.0)
            kf_emit(orb_mat, off_f + 12, 0.1)

    elif slug == "outro_celebration":
        # 12 顆星光能量球全數點亮匯聚，紅金禮盒開啟升起發光科技聖誕樹！
        bpy.ops.mesh.primitive_cylinder_add(vertices=8, radius=1.1, depth=0.5, location=(0, 0, 0.25))
        bpy.context.active_object.data.materials.append(m["brass"])
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0.9))
        bpy.context.active_object.data.materials.append(m["red"])
        bpy.ops.mesh.primitive_cube_add(size=1.06, location=(0, 0, 1.45))
        lid = bpy.context.active_object
        lid.scale = (1.0, 1.0, 0.16)
        lid.data.materials.append(m["gold"])
        kf_loc(lid, 1, (0, 0, 1.45))
        kf_loc(lid, 140, (0, 0, 1.45))
        kf_loc(lid, 220, (0, 0.6, 2.8))
        # 科技聖誕樹緩緩升起並旋轉
        bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=0.65, depth=1.5, location=(0, 0, 0.5))
        tree = bpy.context.active_object
        tree.data.materials.append(m["cyan_glow"])
        kf_loc(tree, 1, (0, 0, 0.5))
        kf_loc(tree, 150, (0, 0, 0.5))
        kf_loc(tree, 270, (0, 0, 1.95))
        kf_rot(tree, 150, (0, 0, 0))
        kf_rot(tree, 360, (0, 0, 180))
        for i in range(12):
            ang = (i / 12.0) * math.pi * 2
            orb_mat = make_mat(f"WinOrb_{i}", (0.3, 0.95, 0.9, 1.0), emission=(0.35, 0.95, 0.88, 1.0), em_strength=0.2)
            bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.1, location=(math.cos(ang) * 1.5, math.sin(ang) * 1.5, 0.65))
            bpy.context.active_object.data.materials.append(orb_mat)
            on_f = 20 + i * 10
            kf_emit(orb_mat, on_f, 0.2)
            kf_emit(orb_mat, on_f + 12, 10.0)

    elif slug == "clue_g3_1_magnet":
        # 金幣不動 → 鐵塊吸起 → 兩紅色 N 極同極相斥隔空推開雪橇！
        bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.22, depth=0.06, location=(-1.5, 0.3, 0.05))
        bpy.context.active_object.data.materials.append(m["gold"])
        bpy.ops.mesh.primitive_cube_add(size=0.35, location=(-0.8, 0.3, 0.18))
        iron_key = bpy.context.active_object
        iron_key.data.materials.append(m["iron"])
        kf_loc(iron_key, 1, (-0.8, 0.3, 0.18))
        kf_loc(iron_key, 110, (-0.8, 0.3, 0.18))
        kf_loc(iron_key, 145, (-0.8, 0.3, 0.85))
        # 雙紅色 N 極隔空相斥推開雪橇
        bpy.ops.mesh.primitive_cube_add(size=0.45, location=(-0.1, -0.4, 0.25))
        mag = bpy.context.active_object
        mag.data.materials.append(m["red"])
        kf_loc(mag, 1, (-1.2, -0.4, 0.25))
        kf_loc(mag, 180, (-1.2, -0.4, 0.25))
        kf_loc(mag, 250, (0.05, -0.4, 0.25))
        bpy.ops.mesh.primitive_cube_add(size=0.45, location=(0.65, -0.4, 0.25))
        sleigh = bpy.context.active_object
        sleigh.data.materials.append(m["red_glow"])
        kf_loc(sleigh, 1, (0.65, -0.4, 0.25))
        kf_loc(sleigh, 225, (0.65, -0.4, 0.25))
        kf_loc(sleigh, 330, (2.3, -0.4, 0.25))

    elif slug == "clue_g3_2_air_dissolve":
        # 倒扣杯壓水底不進水 → 傾斜冒氣泡水湧入 → 糖霜高溫溶解！
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.45))
        tank = bpy.context.active_object
        tank.scale = (3.4, 1.4, 0.9)
        tank.data.materials.append(m["glass"])
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.55, depth=1.1, location=(0, 0, 0.65))
        cup = bpy.context.active_object
        cup.data.materials.append(m["glass"])
        kf_rot(cup, 1, (0, 0, 0))
        kf_rot(cup, 130, (0, 0, 0))
        kf_rot(cup, 185, (0, 28, 0))
        # 上升氣泡群
        for i in range(5):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.09, location=(0.1 * i - 0.2, -0.1, 0.2))
            bub = bpy.context.active_object
            bub.data.materials.append(m["cyan_glow"])
            kf_loc(bub, 150 + i * 10, (0.1 * i - 0.2, -0.1, 0.2))
            kf_loc(bub, 260 + i * 10, (0.15 * i - 0.2, -0.1, 1.8))
        # 糖霜方塊在熱水中縮小溶解
        bpy.ops.mesh.primitive_cube_add(size=0.45, location=(0, -0.15, 0.25))
        sugar = bpy.context.active_object
        sugar.data.materials.append(m["snow"])
        kf_scale(sugar, 1, (1, 1, 1))
        kf_scale(sugar, 210, (1, 1, 1))
        kf_scale(sugar, 340, (0.05, 0.05, 0.05))

    elif slug == "clue_g3_3_plants":
        # 三盆種子對照：左乾土、中冰塊無動靜 → 右濕潤適溫透氣盆冒出嫩芽！
        for idx, (x, mat_pot) in enumerate([(-1.7, m["wood"]), (0.0, m["cyan_glow"]), (1.7, m["brass"])]):
            bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=0.45, depth=0.42, location=(x, 0, 0.21))
            bpy.context.active_object.data.materials.append(mat_pot)
        bpy.ops.mesh.primitive_cylinder_add(vertices=12, radius=0.07, depth=1.1, location=(1.7, 0, 0.45))
        stem = bpy.context.active_object
        stem.data.materials.append(m["pine"])
        kf_scale(stem, 1, (1, 1, 0.05))
        kf_scale(stem, 150, (1, 1, 0.05))
        kf_scale(stem, 320, (1, 1, 1.3))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=12, ring_count=8, radius=0.28, location=(1.7, 0, 1.15))
        leaf = bpy.context.active_object
        leaf.data.materials.append(m["cyan_glow"])
        kf_scale(leaf, 1, (0.01, 0.01, 0.01))
        kf_scale(leaf, 210, (0.01, 0.01, 0.01))
        kf_scale(leaf, 330, (1.1, 0.7, 0.5))

    elif slug == "clue_g4_1_water_move":
        # 高槽紅糖漿跨越薑餅牆，出水口降到低於液面後紅糖漿流入低槽！
        bpy.ops.mesh.primitive_cube_add(size=1, location=(-1.5, 0, 0.85))
        src = bpy.context.active_object
        src.scale = (0.9, 0.8, 0.9)
        src.data.materials.append(m["red_glow"])
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.75))
        wall = bpy.context.active_object
        wall.scale = (0.35, 1.1, 1.5)
        wall.data.materials.append(m["wood"])
        bpy.ops.mesh.primitive_cube_add(size=1, location=(1.5, 0, 0.15))
        dst = bpy.context.active_object
        dst.scale = (0.9, 0.8, 0.2)
        dst.data.materials.append(m["red_glow"])
        kf_scale(dst, 1, (0.9, 0.8, 0.1))
        kf_scale(dst, 160, (0.9, 0.8, 0.1))
        kf_scale(dst, 340, (0.9, 0.8, 0.95))
        kf_loc(dst, 160, (1.5, 0, 0.1))
        kf_loc(dst, 340, (1.5, 0, 0.48))

    elif slug == "clue_g4_3_moon":
        # 太陽強光側照白球月球，月球公轉展示右半亮（上弦）與全亮（滿月）！
        bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=18, radius=0.82, location=(0, 0, 1.0))
        moon = bpy.context.active_object
        moon.data.materials.append(m["snow"])
        bpy.ops.object.light_add(type="SUN", location=(4, 0, 1.5), rotation=(0, math.radians(90), 0))
        sun = bpy.context.active_object
        sun.data.energy = 6.0
        sun.data.color = (1.0, 0.95, 0.75)
        kf_rot(sun, 1, (0, 90, 0))
        kf_rot(sun, 180, (0, 90, -85))
        kf_rot(sun, 360, (0, 90, -170))

    elif slug == "clue_g5_1_acid_base":
        # 三燒杯滴入紫高麗菜汁：左變粉紅（酸）、中維持紫（中）、右變藍綠（鹼）！
        specs = [
            (-1.6, (0.98, 0.35, 0.55, 1.0)),
            (0.0, (0.58, 0.22, 0.85, 1.0)),
            (1.6, (0.15, 0.82, 0.75, 1.0)),
        ]
        for idx, (x, target_c) in enumerate(specs):
            liq_mat = make_mat(f"Potion_{idx}", (0.8, 0.85, 0.9, 1.0), emission=target_c, em_strength=0.0)
            bpy.ops.mesh.primitive_cone_add(vertices=20, radius1=0.48, radius2=0.14, depth=1.05, location=(x, 0, 0.52))
            bpy.context.active_object.data.materials.append(liq_mat)
            t0 = 90 + idx * 70
            kf_color(liq_mat, 1, (0.8, 0.85, 0.9, 1.0))
            kf_color(liq_mat, t0, (0.8, 0.85, 0.9, 1.0))
            kf_color(liq_mat, t0 + 35, target_c)
            kf_emit(liq_mat, t0, 0.0)
            kf_emit(liq_mat, t0 + 35, 5.0)

    elif slug == "clue_g5_2_combustion_rust":
        # 左壁爐火苗遭 CO₂ 氣團下沉撲滅；右塗油鐵鈴鐺閃耀金光防鏽！
        bpy.ops.mesh.primitive_cone_add(vertices=12, radius1=0.45, depth=1.0, location=(-1.3, 0, 0.5))
        flame = bpy.context.active_object
        flame.data.materials.append(m["red_glow"])
        kf_scale(flame, 1, (1, 1, 1.1))
        kf_scale(flame, 150, (1.1, 1.1, 1.3))
        kf_scale(flame, 220, (0.02, 0.02, 0.02))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=16, ring_count=12, radius=0.65, location=(-1.3, 0, 2.2))
        co2 = bpy.context.active_object
        co2.data.materials.append(m["glass"])
        kf_loc(co2, 1, (-1.3, 0, 2.6))
        kf_loc(co2, 140, (-1.3, 0, 2.2))
        kf_loc(co2, 210, (-1.3, 0, 0.45))
        bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=14, radius=0.48, location=(1.4, 0, 0.55))
        bell = bpy.context.active_object
        bell.data.materials.append(m["gold"])
        kf_rot(bell, 1, (0, 0, 0))
        kf_rot(bell, 360, (0, 0, 180))

    elif slug == "clue_g5_3_photosynthesis":
        # 頂部植物燈亮起＋綠色葉片冒出閃亮上升 O₂ 泡泡！
        lamp_mat = make_mat("GrowLamp", (0.3, 0.3, 0.3, 1.0), emission=(1.0, 0.92, 0.45, 1.0), em_strength=0.0)
        bpy.ops.mesh.primitive_cylinder_add(vertices=20, radius=0.75, depth=0.15, location=(0, 0, 2.15))
        bpy.context.active_object.data.materials.append(lamp_mat)
        kf_emit(lamp_mat, 1, 0.0)
        kf_emit(lamp_mat, 80, 0.0)
        kf_emit(lamp_mat, 110, 10.0)
        bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=2, radius=0.65, location=(0, 0, 0.65))
        bpy.context.active_object.data.materials.append(m["pine"])
        for i in range(6):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.1, location=((i - 2.5) * 0.32, -0.1, 0.8))
            o2 = bpy.context.active_object
            o2.data.materials.append(m["cyan_glow"])
            kf_loc(o2, 110 + i * 18, ((i - 2.5) * 0.32, -0.1, 0.8))
            kf_loc(o2, 260 + i * 18, ((i - 2.5) * 0.35, -0.1, 2.3))

    elif slug == "clue_g6_1_heat":
        # 熱可可杯：先冒出紅熱氣對流散失 → 蓋上黃銅杯蓋與隔熱外層鎖住暖光！
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.62, depth=1.2, location=(0, 0, 0.6))
        bpy.context.active_object.data.materials.append(m["iron"])
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.68, depth=0.22, location=(0, 0, 2.4))
        lid = bpy.context.active_object
        lid.data.materials.append(m["brass"])
        kf_loc(lid, 1, (0, 0, 2.5))
        kf_loc(lid, 150, (0, 0, 2.5))
        kf_loc(lid, 220, (0, 0, 1.3))
        for i in range(4):
            bpy.ops.mesh.primitive_uv_sphere_add(segments=10, ring_count=8, radius=0.11, location=((i - 1.5) * 0.25, 0, 1.25))
            heat = bpy.context.active_object
            heat.data.materials.append(m["red_glow"])
            kf_loc(heat, 1, ((i - 1.5) * 0.25, 0, 1.25))
            kf_loc(heat, 145, ((i - 1.5) * 0.3, 0, 2.45))
            kf_scale(heat, 195, (1, 1, 1))
            kf_scale(heat, 225, (0.01, 0.01, 0.01))

    elif slug == "clue_g6_2_electromagnet":
        # 電磁鐵線圈通電吸起禮物鐵箱 → 旁側指北針瞬間 180° 反轉！
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.52, depth=0.7, location=(-0.7, 0, 1.65))
        bpy.context.active_object.data.materials.append(m["brass"])
        bpy.ops.mesh.primitive_cube_add(size=0.65, location=(-0.7, 0, 0.35))
        crate = bpy.context.active_object
        crate.data.materials.append(m["red"])
        kf_loc(crate, 1, (-0.7, 0, 0.35))
        kf_loc(crate, 100, (-0.7, 0, 0.35))
        kf_loc(crate, 180, (-0.7, 0, 0.98))
        # 指北針 180 度反轉
        bpy.ops.mesh.primitive_cylinder_add(vertices=24, radius=0.62, depth=0.12, location=(1.4, 0, 0.75), rotation=(math.radians(90), 0, 0))
        bpy.context.active_object.data.materials.append(m["iron"])
        bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=0.14, depth=0.85, location=(1.4, -0.1, 0.75))
        needle = bpy.context.active_object
        needle.data.materials.append(m["red_glow"])
        kf_rot(needle, 1, (0, 0, 0))
        kf_rot(needle, 210, (0, 0, 0))
        kf_rot(needle, 270, (0, 180, 0))

    elif slug == "clue_g6_3_machines":
        # 支點往重物移近，槓桿橫樑輕鬆翹起 100kg 禮物巨箱！
        bpy.ops.mesh.primitive_cone_add(vertices=3, radius1=0.35, depth=0.55, location=(0.5, 0, 0.28))
        fulcrum = bpy.context.active_object
        fulcrum.data.materials.append(m["brass"])
        kf_loc(fulcrum, 1, (0.7, 0, 0.28))
        kf_loc(fulcrum, 120, (0.7, 0, 0.28))
        kf_loc(fulcrum, 190, (-0.85, 0, 0.28))
        bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0, 0.62))
        beam = bpy.context.active_object
        beam.scale = (3.6, 0.25, 0.12)
        beam.data.materials.append(m["gold"])
        kf_rot(beam, 1, (0, -8, 0))
        kf_rot(beam, 200, (0, -8, 0))
        kf_rot(beam, 310, (0, 14, 0))
        bpy.ops.mesh.primitive_cube_add(size=0.65, location=(-1.45, 0, 0.85))
        boulder = bpy.context.active_object
        boulder.data.materials.append(m["red"])
        kf_loc(boulder, 1, (-1.45, 0, 0.68))
        kf_loc(boulder, 200, (-1.45, 0, 0.68))
        kf_loc(boulder, 310, (-1.45, 0, 1.38))

    BLEND_ROOT.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND_ROOT / f"{slug}.blend"))
    print(f"[Blender 5.3] 開始渲染 {slug} (360 frames, {scene.render.engine})...")
    bpy.ops.render.render(animation=True)
    print(f"[Blender 5.3] 完成 {slug}!")


def main() -> None:
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser()
    parser.add_argument("--slug", default="all")
    args = parser.parse_args(argv)

    targets = ALL_SLUGS if args.slug == "all" else [args.slug]
    for s in targets:
        build_scene(s)


if __name__ == "__main__":
    main()
