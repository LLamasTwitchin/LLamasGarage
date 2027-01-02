# Original illustrative 2011 Sorento XM automatic shifter.
# Geometry is mechanically plausible teaching form, not factory CAD.
# Authored in Three.js Y-up coordinates, converted to Blender Z-up.
# Run:
#   blender --background --python tools/blender/sorento-shifter.py

import json
import math
from pathlib import Path

import bmesh
import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "models"
BLEND = OUT / "sorento-shifter.blend"
GLB = OUT / "sorento-shifter.glb"
MAP = OUT / "sorento-shifter-map.json"
MATS = OUT / "sorento-shifter-materials.json"
PREVIEW = ROOT / "docs" / "v71"

MATERIALS = {
    "housing": {"color": (0.045, 0.048, 0.052, 1), "metal": 0.06, "rough": 0.58},
    "gate": {"color": (0.08, 0.082, 0.088, 1), "metal": 0.1, "rough": 0.42},
    "chrome": {"color": (0.78, 0.80, 0.82, 1), "metal": 0.94, "rough": 0.16},
    "steel": {"color": (0.52, 0.55, 0.57, 1), "metal": 0.84, "rough": 0.26},
    "iron": {"color": (0.18, 0.19, 0.21, 1), "metal": 0.72, "rough": 0.38},
    "rubber": {"color": (0.03, 0.03, 0.032, 1), "metal": 0.02, "rough": 0.88},
    "leather": {"color": (0.07, 0.062, 0.055, 1), "metal": 0.0, "rough": 0.74},
    "brass": {"color": (0.72, 0.52, 0.22, 1), "metal": 0.78, "rough": 0.32},
    "copper": {"color": (0.62, 0.32, 0.14, 1), "metal": 0.85, "rough": 0.3},
    "connector": {"color": (0.78, 0.76, 0.66, 1), "metal": 0.05, "rough": 0.45},
    "cavity": {"color": (0.06, 0.06, 0.065, 1), "metal": 0.12, "rough": 0.5},
    "lens": {"color": (0.55, 0.12, 0.1, 1), "metal": 0.0, "rough": 0.22},
    "gold": {"color": (0.76, 0.58, 0.22, 1), "metal": 0.72, "rough": 0.32},
}

PARTS = {
    "selector": {"name": "Range selector housing", "origin": (0.0, 0.0, 0.0)},
    "selectorBase": {"name": "Selector base plate", "origin": (0.0, -0.062, 0.0)},
    "selector-bolt-1": {"name": "Selector mounting bolt 1", "origin": (-0.077, -0.054, -0.084)},
    "selector-bolt-2": {"name": "Selector mounting bolt 2", "origin": (0.077, -0.054, -0.084)},
    "selector-bolt-3": {"name": "Selector mounting bolt 3", "origin": (-0.077, -0.054, 0.084)},
    "selector-bolt-4": {"name": "Selector mounting bolt 4", "origin": (0.077, -0.054, 0.084)},
    "selectorRod": {"name": "Gear shift lever", "origin": (0.0, -0.018, 0.0)},
    "selectorKnob": {"name": "Shift lever knob", "origin": (0.0, 0.205, 0.0)},
    "selectorGate": {"name": "Shift indicator assembly", "origin": (0.0, 0.071, 0.0)},
    "selectorShaft": {"name": "Lever pivot shaft", "origin": (0.0, -0.018, 0.0)},
    "selectorLink": {"name": "Engaging lever", "origin": (-0.057, -0.018, 0.0)},
    "selectorClip": {"name": "Cable snap pin", "origin": (-0.068, 0.018, 0.0)},
    "cableClamp": {"name": "Shift cable clamp", "origin": (-0.068, 0.018, -0.108)},
    "shiftLock": {"name": "Shift-lock actuator", "origin": (0.006, -0.01, -0.094)},
    "lockHolder": {"name": "Solenoid holder", "origin": (0.006, -0.026, -0.094)},
    "lockCam": {"name": "Shift-lock cam", "origin": (0.006, 0.044, -0.094)},
    "parkSwitch": {"name": "Park position switch", "origin": (0.043, 0.041, 0.021)},
    "sportSwitch": {"name": "Sport mode switch housing", "origin": (0.057, 0.014, 0.0)},
    "shiftConnector": {"name": "F06 selector connector", "origin": (-0.059, 0.014, 0.047)},
    "returnSpring": {"name": "Selector return spring", "origin": (0.028, -0.018, 0.0)},
    "selectorBushing": {"name": "Pivot bushings", "origin": (0.0, -0.018, 0.0)},
}


def yup(x, y, z):
    return (x, -z, y)


def ysize(sx, sy, sz):
    return (sx, sz, sy)


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.render.engine = "BLENDER_EEVEE_NEXT"
    scene.render.resolution_x = 1400
    scene.render.resolution_y = 1000
    scene.eevee.taa_render_samples = 32
    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.035, 0.038, 0.042, 1)
    bg.inputs[1].default_value = 0.45


def material(key):
    if key in bpy.data.materials:
        return bpy.data.materials[key]
    spec = MATERIALS[key]
    mat = bpy.data.materials.new(key)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = spec["color"]
    bsdf.inputs["Metallic"].default_value = spec["metal"]
    bsdf.inputs["Roughness"].default_value = spec["rough"]
    return mat


def link(obj, part):
    obj.name = f"{part}:{obj.name}"
    obj["component"] = part
    obj.parent = bpy.data.objects[part]
    return obj


def shade(obj):
    for poly in obj.data.polygons:
        poly.use_smooth = True
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass
    obj.select_set(False)


def bevel(obj, width=0.0016, segments=3):
    if width <= 0:
        return
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def apply_scale(obj):
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.transform_apply(scale=True)
    obj.select_set(False)


def cube(part, name, loc, scale, mat, bev=0.0018):
    bpy.ops.mesh.primitive_cube_add(size=1, location=yup(*loc))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = ysize(*scale)
    apply_scale(obj)
    obj.data.materials.append(material(mat))
    bevel(obj, bev)
    shade(obj)
    return link(obj, part)


def cyl(part, name, loc, radius, depth, mat, axis="y", verts=32, bev=0.0008):
    # axis is the Three.js axis. Blender is Z-up, so Three Y maps to Blender Z.
    rot = {"y": (0, 0, 0), "x": (0, math.pi / 2, 0), "z": (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=yup(*loc), rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material(mat))
    bevel(obj, bev, 2)
    shade(obj)
    return link(obj, part)


def torus(part, name, loc, major, minor, mat, axis="y"):
    rot = {"y": (0, 0, 0), "x": (0, math.pi / 2, 0), "z": (math.pi / 2, 0, 0)}[axis]
    bpy.ops.mesh.primitive_torus_add(
        location=yup(*loc), rotation=rot, major_radius=major, minor_radius=minor, major_segments=28, minor_segments=12
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj, part)


def uv_sphere(part, name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=18, radius=1, location=yup(*loc))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = ysize(*scale)
    apply_scale(obj)
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj, part)


def boolean_cut(target, cutter):
    mod = target.modifiers.new("Cut", "BOOLEAN")
    mod.operation = "DIFFERENCE"
    mod.object = cutter
    if hasattr(mod, "solver"):
        try:
            mod.solver = "EXACT"
        except TypeError:
            pass
    bpy.context.view_layer.objects.active = target
    bpy.ops.object.modifier_apply(modifier=mod.name)
    bpy.data.objects.remove(cutter, do_unlink=True)


def draft(obj, top_scale=0.9):
    bm = bmesh.new()
    bm.from_mesh(obj.data)
    zs = [v.co.z for v in bm.verts]
    z0, z1 = min(zs), max(zs)
    span = max(1e-6, z1 - z0)
    for v in bm.verts:
        t = (v.co.z - z0) / span
        s = 1.0 + (top_scale - 1.0) * t
        v.co.x *= s
        v.co.y *= s
    bm.to_mesh(obj.data)
    bm.free()
    obj.data.update()


def helix(part, name, loc, radius, wire, height, turns, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 8
    curve.bevel_depth = wire
    curve.bevel_resolution = 3
    spline = curve.splines.new("NURBS")
    count = turns * 12
    spline.points.add(count)
    for i in range(count + 1):
        t = i / 12.0
        spline.points[i].co = (radius * math.cos(t * math.tau), radius * math.sin(t * math.tau), height * (i / count), 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = yup(*loc)
    bpy.context.view_layer.objects.active = obj
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj, part)


def housing():
    shell = cube("selector", "shell", (0, 0.006, 0), (0.118, 0.09, 0.198), "housing", 0.008)
    draft(shell, 0.9)
    bpy.ops.mesh.primitive_cube_add(size=1, location=yup(0, 0.02, 0))
    cavity = bpy.context.active_object
    cavity.scale = ysize(0.096, 0.078, 0.172)
    apply_scale(cavity)
    boolean_cut(shell, cavity)
    shade(shell)
    cube("selector", "deck", (0, 0.048, 0), (0.1, 0.008, 0.176), "housing", 0.0024)
    cube("selector", "floor-pad", (0, -0.032, 0), (0.104, 0.01, 0.18), "housing", 0.003)
    for z in (-0.05, 0.0, 0.05):
        cube("selector", f"rib-{z}", (0, -0.02, z), (0.088, 0.007, 0.008), "iron", 0.0014)
    cube("selector", "lock-pocket", (0.006, -0.004, -0.078), (0.042, 0.03, 0.038), "housing", 0.0022)
    cube("selector", "cable-tower", (-0.048, 0.002, -0.07), (0.024, 0.042, 0.032), "housing", 0.0022)
    cube("selector", "front-lip", (0, 0.03, -0.096), (0.09, 0.028, 0.01), "housing", 0.002)
    for x, z in ((-0.077, -0.084), (0.077, -0.084), (-0.077, 0.084), (0.077, 0.084)):
        cube("selector", f"ear-{x}-{z}", (x * 0.78, -0.03, z), (0.04, 0.012, 0.032), "housing", 0.003)
        cyl("selector", f"boss-{x}-{z}", (x, -0.03, z), 0.0145, 0.018, "housing", axis="y", verts=28, bev=0.0012)
        cyl("selector", f"hole-{x}-{z}", (x, -0.03, z), 0.006, 0.02, "cavity", axis="y", verts=18, bev=0)


def base():
    plate = cube("selectorBase", "plate", (0, 0, 0), (0.132, 0.01, 0.218), "iron", 0.0024)
    draft(plate, 0.98)
    for x, z in ((-0.077, -0.084), (0.077, -0.084), (-0.077, 0.084), (0.077, 0.084)):
        cyl("selectorBase", f"pad-{x}-{z}", (x, 0.004, z), 0.016, 0.006, "steel", axis="y", verts=24)
        torus("selectorBase", f"washer-{x}-{z}", (x, 0.008, z), 0.012, 0.0022, "steel", axis="y")


def bolts():
    for i, (x, z) in enumerate(((-0.077, -0.084), (0.077, -0.084), (-0.077, 0.084), (0.077, 0.084)), start=1):
        part = f"selector-bolt-{i}"
        cyl(part, "shank", (0, -0.012, 0), 0.0052, 0.028, "chrome", axis="y", verts=18)
        cyl(part, "head", (0, 0.006, 0), 0.0095, 0.007, "gold", axis="y", verts=6, bev=0.0004)
        torus(part, "washer", (0, 0.001, 0), 0.008, 0.0014, "steel", axis="y")


def lever():
    cyl("selectorRod", "shaft", (0, 0.112, 0), 0.0074, 0.214, "chrome", axis="y", verts=36)
    cyl("selectorRod", "collar", (0, 0.018, 0), 0.015, 0.03, "steel", axis="y", verts=28)
    uv_sphere("selectorRod", "pivot-boss", (0, 0, 0), (0.024, 0.018, 0.024), "iron")
    cube("selectorRod", "detent-arm", (0.02, 0.006, 0), (0.03, 0.01, 0.014), "steel", 0.0016)
    cyl("selectorRod", "detent-pin", (0.034, 0.006, 0), 0.004, 0.012, "chrome", axis="x", verts=16)
    cube("selectorRod", "gate-pin", (0, 0.086, 0), (0.018, 0.008, 0.008), "steel", 0.001)


def knob():
    cyl("selectorKnob", "collar", (0, -0.034, 0), 0.016, 0.028, "chrome", axis="y", verts=32)
    uv_sphere("selectorKnob", "grip", (0, 0.004, 0), (0.031, 0.042, 0.035), "leather")
    uv_sphere("selectorKnob", "cap", (0, 0.028, -0.002), (0.023, 0.012, 0.027), "housing")
    torus("selectorKnob", "ring", (0, -0.02, 0), 0.015, 0.0016, "gold", axis="y")
    cube("selectorKnob", "button", (0.026, 0.0, 0), (0.01, 0.012, 0.016), "housing", 0.0014)
    cube("selectorKnob", "seam", (0, 0.004, 0.03), (0.004, 0.05, 0.006), "rubber", 0.0006)


def gate():
    plate = cube("selectorGate", "plate", (0, 0, 0), (0.092, 0.012, 0.182), "gate", 0.003)
    bpy.ops.mesh.primitive_cube_add(size=1, location=yup(0, 0, 0.006))
    slot = bpy.context.active_object
    slot.scale = ysize(0.016, 0.02, 0.122)
    apply_scale(slot)
    boolean_cut(plate, slot)
    bpy.ops.mesh.primitive_cube_add(size=1, location=yup(0.028, 0, 0.01))
    sport = bpy.context.active_object
    sport.scale = ysize(0.014, 0.02, 0.072)
    apply_scale(sport)
    boolean_cut(plate, sport)
    bpy.ops.mesh.primitive_cube_add(size=1, location=yup(0.014, 0, 0.01))
    bridge = bpy.context.active_object
    bridge.scale = ysize(0.02, 0.02, 0.012)
    apply_scale(bridge)
    boolean_cut(plate, bridge)
    shade(plate)
    cube("selectorGate", "chrome-main", (-0.01, 0.007, 0.006), (0.003, 0.002, 0.124), "chrome", 0.0004)
    cube("selectorGate", "chrome-main-r", (0.01, 0.007, 0.006), (0.003, 0.002, 0.124), "chrome", 0.0004)
    cube("selectorGate", "chrome-sport", (0.028, 0.007, 0.01), (0.016, 0.002, 0.003), "chrome", 0.0004)
    for z, label in ((-0.052, "P"), (-0.026, "R"), (0.0, "N"), (0.026, "D")):
        cube("selectorGate", f"mark-{label}", (-0.03, 0.008, z), (0.012, 0.002, 0.01), "chrome", 0.0004)
    cube("selectorGate", "lip-l", (-0.043, 0.002, 0), (0.008, 0.016, 0.182), "housing", 0.0016)
    cube("selectorGate", "lip-r", (0.043, 0.002, 0), (0.008, 0.016, 0.182), "housing", 0.0016)
    cube("selectorGate", "bezel", (0, -0.008, 0), (0.1, 0.006, 0.19), "housing", 0.002)


def shaft_and_bushings():
    cyl("selectorShaft", "pin", (0, 0, 0), 0.0075, 0.148, "chrome", axis="x", verts=28)
    cyl("selectorShaft", "head", (0.072, 0, 0), 0.012, 0.006, "steel", axis="x", verts=22)
    torus("selectorBushing", "bush-l", (-0.034, 0, 0), 0.011, 0.0034, "rubber", axis="x")
    torus("selectorBushing", "bush-r", (0.034, 0, 0), 0.011, 0.0034, "rubber", axis="x")
    cyl("selectorBushing", "sleeve-l", (-0.034, 0, 0), 0.009, 0.012, "steel", axis="x", verts=22)
    cyl("selectorBushing", "sleeve-r", (0.034, 0, 0), 0.009, 0.012, "steel", axis="x", verts=22)


def linkage():
    cube("selectorLink", "arm", (0, 0.018, 0), (0.01, 0.05, 0.018), "steel", 0.0014)
    cyl("selectorLink", "pin", (-0.012, 0.038, 0), 0.005, 0.03, "chrome", axis="x", verts=16)
    torus("selectorLink", "eye", (-0.012, 0.038, 0), 0.008, 0.002, "steel", axis="x")
    torus("selectorClip", "clip", (0, 0, 0), 0.011, 0.0018, "gold", axis="x")
    cyl("selectorClip", "leg", (0, 0.012, 0), 0.0016, 0.02, "gold", axis="y", verts=10, bev=0)
    cube("cableClamp", "body", (0.008, -0.02, 0), (0.024, 0.036, 0.016), "iron", 0.0015)
    torus("cableClamp", "band", (0, 0, 0), 0.013, 0.0024, "steel", axis="z")
    cyl("cableClamp", "cable-stub", (0, 0, 0.02), 0.006, 0.04, "rubber", axis="z", verts=18)
    cyl("cableClamp", "ferrule", (0, 0, 0.0), 0.008, 0.01, "steel", axis="z", verts=18)


def lock():
    cyl("shiftLock", "can", (0, 0, 0), 0.015, 0.046, "steel", axis="y", verts=32)
    for y in (-0.016, -0.008, 0.0, 0.008, 0.016):
        torus("shiftLock", f"winding-{y}", (0, y, 0), 0.0154, 0.0013, "copper", axis="y")
    cyl("shiftLock", "plunger", (0, 0.03, 0), 0.0055, 0.028, "chrome", axis="y", verts=20)
    cyl("shiftLock", "nose", (0, 0.046, 0), 0.007, 0.006, "brass", axis="y", verts=18)
    cube("shiftLock", "terminal-a", (0.012, -0.02, 0.01), (0.008, 0.004, 0.01), "brass", 0.0004)
    cube("shiftLock", "terminal-b", (0.012, -0.02, -0.01), (0.008, 0.004, 0.01), "brass", 0.0004)
    torus("lockHolder", "band", (0, 0, 0), 0.018, 0.0026, "iron", axis="y")
    cube("lockHolder", "foot", (0, -0.004, 0.022), (0.028, 0.008, 0.014), "iron", 0.001)
    cube("lockCam", "plate", (0, 0, 0.004), (0.01, 0.028, 0.036), "steel", 0.0012)
    cube("lockCam", "hook", (0, -0.01, 0.022), (0.01, 0.012, 0.02), "steel", 0.001)
    cyl("lockCam", "pivot", (0, 0.01, -0.01), 0.005, 0.016, "chrome", axis="x", verts=16)


def switches_and_connector():
    cube("parkSwitch", "body", (0, 0, 0), (0.02, 0.018, 0.032), "housing", 0.0014)
    cube("parkSwitch", "button", (0, 0.012, 0), (0.01, 0.006, 0.012), "lens", 0.0006)
    cube("parkSwitch", "lead", (0.012, -0.004, 0), (0.008, 0.006, 0.01), "steel", 0.0004)
    cube("sportSwitch", "body", (0, 0, 0), (0.014, 0.042, 0.078), "housing", 0.0014)
    for z in (-0.024, 0.0, 0.024):
        cube("sportSwitch", f"key-{z}", (0.008, 0, z), (0.008, 0.02, 0.012), "gate", 0.0006)
    cube("shiftConnector", "shell", (0, 0, 0), (0.024, 0.022, 0.054), "connector", 0.0022)
    cube("shiftConnector", "latch", (0, 0.013, 0), (0.016, 0.007, 0.018), "connector", 0.001)
    cube("shiftConnector", "boot", (-0.018, 0, 0), (0.014, 0.018, 0.03), "rubber", 0.002)
    torus("shiftConnector", "seal", (0.012, 0, 0), 0.012, 0.0016, "rubber", axis="x")
    xs = (-0.006, 0.006)
    zs = (-0.018, -0.012, -0.006, 0.0, 0.006, 0.012, 0.018)
    n = 0
    for z in zs:
        for x in xs:
            if n >= 11:
                break
            cube("shiftConnector", f"cavity-{n+1}", (x, 0.0, z), (0.0032, 0.012, 0.0032), "cavity", 0.0002)
            n += 1
    for i, p in enumerate(((-0.022, 0.0, 0.0), (-0.04, -0.01, 0.01), (-0.055, -0.02, 0.02))):
        uv_sphere("shiftConnector", f"harness-{i}", p, (0.006, 0.006, 0.006), "rubber")


def spring():
    helix("returnSpring", "coil", (0, -0.02, 0), 0.012, 0.0015, 0.036, 7, "steel")
    cyl("returnSpring", "hook-a", (0.012, -0.02, 0), 0.0014, 0.01, "steel", axis="x", verts=10, bev=0)
    cyl("returnSpring", "hook-b", (0.012, 0.016, 0), 0.0014, 0.01, "steel", axis="x", verts=10, bev=0)


def look_at(obj, target):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", "Z").to_euler()


def lights_camera():
    cam_data = bpy.data.cameras.new("Preview")
    cam_data.lens = 55
    cam = bpy.data.objects.new("Preview", cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = (0.46, -0.52, 0.34)
    look_at(cam, (0.0, 0.0, 0.08))
    bpy.context.scene.camera = cam
    key = bpy.data.lights.new("Key", "AREA")
    key.energy = 22
    key.size = 0.4
    key_ob = bpy.data.objects.new("Key", key)
    key_ob.location = (0.28, -0.22, 0.42)
    look_at(key_ob, (0.0, 0.0, 0.04))
    bpy.context.collection.objects.link(key_ob)
    fill = bpy.data.lights.new("Fill", "AREA")
    fill.energy = 8
    fill.size = 0.5
    fill_ob = bpy.data.objects.new("Fill", fill)
    fill_ob.location = (-0.3, 0.22, 0.2)
    look_at(fill_ob, (0.0, 0.0, 0.04))
    bpy.context.collection.objects.link(fill_ob)
    rim = bpy.data.lights.new("Rim", "AREA")
    rim.energy = 10
    rim.size = 0.25
    rim_ob = bpy.data.objects.new("Rim", rim)
    rim_ob.location = (-0.08, 0.34, 0.28)
    look_at(rim_ob, (0.0, 0.0, 0.06))
    bpy.context.collection.objects.link(rim_ob)


def export():
    OUT.mkdir(parents=True, exist_ok=True)
    PREVIEW.mkdir(parents=True, exist_ok=True)
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND))
    bpy.ops.export_scene.gltf(
        filepath=str(GLB),
        export_format="GLB",
        export_apply=True,
        export_yup=True,
        export_extras=True,
        export_cameras=False,
        export_lights=False,
    )
    mapping = {
        "vehicle": "kia-sorento-2011",
        "asset": "assets/models/sorento-shifter.glb",
        "accuracy": "Illustrative geometry — not dimensionally verified.",
        "license": "Original LLamasGarage model. Not OEM CAD.",
        "units": "Same local units as the existing selector groups.",
        "components": {k: {"name": v["name"], "origin": v["origin"]} for k, v in PARTS.items()},
    }
    MAP.write_text(json.dumps(mapping, indent=2), encoding="utf-8")
    MATS.write_text(json.dumps(MATERIALS, indent=2), encoding="utf-8")
    bpy.context.scene.render.filepath = str(PREVIEW / "selector-blender-preview.png")
    bpy.ops.render.render(write_still=True)
    cam = bpy.context.scene.camera
    cam.location = (0.02, -0.04, 0.52)
    look_at(cam, (0.0, 0.0, 0.08))
    bpy.context.scene.render.filepath = str(PREVIEW / "selector-blender-top.png")
    bpy.ops.render.render(write_still=True)


def main():
    reset()
    for part, spec in PARTS.items():
        empty = bpy.data.objects.new(part, None)
        empty.empty_display_size = 0.02
        empty.location = yup(*spec["origin"])
        bpy.context.collection.objects.link(empty)
    housing()
    base()
    bolts()
    lever()
    knob()
    gate()
    shaft_and_bushings()
    linkage()
    lock()
    switches_and_connector()
    spring()
    lights_camera()
    export()
    print("Wrote", BLEND)
    print("Wrote", GLB)


if __name__ == "__main__":
    main()
