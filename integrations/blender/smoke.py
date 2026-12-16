"""Prova neutra local. Executar pelo adaptador do Studio."""
import json
import math
import sys
import time
from pathlib import Path

import bpy
import gpu
from mathutils import Vector

job = Path(sys.argv[sys.argv.index("--") + 1])
spec = json.loads((job / "scene.json").read_text(encoding="utf-8"))
video = spec["video"]
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "BLENDER_EEVEE_NEXT"
scene.eevee.taa_render_samples = 8
scene.render.resolution_percentage = 100
scene.render.resolution_x = video["width"]
scene.render.resolution_y = video["height"]
scene.render.image_settings.file_format = "PNG"
scene.render.image_settings.color_mode = "RGB"
scene.render.image_settings.color_depth = "8"
scene.view_settings.view_transform = "Standard"
scene.display_settings.display_device = "sRGB"
scene.world = bpy.data.worlds.new("Studio")
scene.world.color = (0.01, 0.02, 0.04)
bpy.ops.mesh.primitive_cube_add(size=1.6)
cube = bpy.context.object
material = bpy.data.materials.new("Turquesa")
material.diffuse_color = (0.02, 0.57, 0.48, 1)
cube.data.materials.append(material)
bpy.ops.object.camera_add(location=(4, -5, 3))
scene.camera = bpy.context.object
scene.camera.rotation_euler = (-scene.camera.location).to_track_quat("-Z", "Y").to_euler()
for position, power in [((3, -4, 5), 950), ((-3, -1, 2), 300)]:
    bpy.ops.object.light_add(type="AREA", location=position)
    light = bpy.context.object
    light.rotation_euler = (-Vector(position)).to_track_quat("-Z", "Y").to_euler()
    light.data.energy = power
    light.data.size = 3

times, angles = [], []
for index in range(video["durationFrames"]):
    start = time.perf_counter()
    cube.rotation_euler.z = math.tau * spec["parameters"]["turns"] * index / video["durationFrames"]
    angles.append(cube.rotation_euler.z)
    scene.render.filepath = str(job / f"{index:04}.png")
    bpy.ops.render.render(write_still=True)
    times.append((time.perf_counter() - start) * 1000)
try:
    device = gpu.platform.renderer_get()
except Exception:
    device = "indisponível"
(job / "engine.json").write_text(json.dumps(dict(
    times=times, angles=angles, gpu=device, color="Standard/sRGB",
    engine=bpy.app.version_string, renderer=scene.render.engine
)), encoding="utf-8")
