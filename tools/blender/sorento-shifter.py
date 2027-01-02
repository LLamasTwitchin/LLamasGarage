# Original illustrative 2011 Sorento XM automatic shifter.
# Geometry is mechanically plausible teaching form, not factory CAD.
# Run:
#   blender --background --python tools/blender/sorento-shifter.py

import json
import math
import os
from pathlib import Path

import bpy
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "assets" / "models"
BLEND = ROOT / "tools" / "blender" / "sorento-shifter.blend"
GLB = OUT / "sorento-shifter.glb"
MAP = OUT / "sorento-shifter-map.json"
MATS = OUT / "sorento-shifter-materials.json"
PREVIEW = ROOT / "docs" / "studio"

MATERIALS = {
    "housing": {"color": (0.025, 0.032, 0.041, 1), "metal": 0.04, "rough": 0.62},
    "gate": {"color": (0.04, 0.05, 0.064, 1), "metal": 0.08, "rough": 0.48},
    "chrome": {"color": (0.78, 0.80, 0.82, 1), "metal": 0.92, "rough": 0.18},
    "steel": {"color": (0.55, 0.58, 0.60, 1), "metal": 0.82, "rough": 0.28},
    "iron": {"color": (0.22, 0.24, 0.26, 1), "metal": 0.7, "rough": 0.4},
    "rubber": {"color": (0.05, 0.05, 0.055, 1), "metal": 0.02, "rough": 0.86},
    "leather": {"color": (0.019, 0.016, 0.014, 1), "metal": 0.0, "rough": 0.72},
    "brass": {"color": (0.72, 0.52, 0.22, 1), "metal": 0.78, "rough": 0.32},
    "copper": {"color": (0.62, 0.32, 0.14, 1), "metal": 0.85, "rough": 0.3},
    "connector": {"color": (0.82, 0.80, 0.70, 1), "metal": 0.05, "rough": 0.45},
    "cavity": {"color": (0.08, 0.08, 0.09, 1), "metal": 0.1, "rough": 0.5},
    "lens": {"color": (0.55, 0.12, 0.1, 1), "metal": 0.0, "rough": 0.25},
    "gold": {"color": (0.76, 0.58, 0.22, 1), "metal": 0.7, "rough": 0.34},
}

# Local origins match assembly-model.js selector children.
PARTS = {
    "selector": {"name": "Range selector housing", "origin": (0.0, 0.0, 0.0)},
    "selectorBase": {"name": "Selector base plate", "origin": (0.0, -0.062, 0.0)},
    "selector-bolt-1": {"name": "Selector mounting bolt 1", "origin": (-0.077, -0.020, -0.084)},
    "selector-bolt-2": {"name": "Selector mounting bolt 2", "origin": (0.077, -0.020, -0.084)},
    "selector-bolt-3": {"name": "Selector mounting bolt 3", "origin": (-0.077, -0.020, 0.084)},
    "selector-bolt-4": {"name": "Selector mounting bolt 4", "origin": (0.077, -0.020, 0.084)},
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


def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "NONE"
    scene.unit_settings.scale_length = 1.0
    scene.render.engine = "CYCLES"
    scene.cycles.samples=8
    scene.cycles.max_bounces=4
    scene.cycles.use_denoising=True
    scene.render.image_settings.file_format="JPEG"
    scene.render.image_settings.quality=95
    # Keep machine-specific render stamps out of public assets.
    for prop in scene.render.bl_rna.properties:
        if prop.identifier.startswith("use_stamp") and prop.type=="BOOLEAN" and not prop.is_readonly:
            setattr(scene.render,prop.identifier,False)
    scene.render.filepath="//preview/"
    scene.render.resolution_x = 1280
    scene.render.resolution_y = 960
    scene.render.film_transparent = False
    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.065, 0.085, 0.12, 1)
    bg.inputs[1].default_value = 0.6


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
    empty = bpy.data.objects.get(part)
    if empty is None:
        empty = bpy.data.objects.new(part, None)
        empty.empty_display_size = 0.02
        empty.location = PARTS[part]["origin"]
        bpy.context.collection.objects.link(empty)
    obj.parent = empty
    if obj.type=="MESH" and any(len(f.vertices)>4 for f in obj.data.polygons):
        for f in obj.data.polygons:
            if len(f.vertices)>4: f.use_smooth=False
    return obj


def shade(obj):
    mesh = obj.data
    if hasattr(mesh, "use_auto_smooth"):
        mesh.use_auto_smooth = True
        mesh.auto_smooth_angle = math.radians(40)
    for poly in mesh.polygons:
        poly.use_smooth = True
    try:
        bpy.ops.object.shade_smooth()
    except Exception:
        pass


def bevel(obj, width=0.0016, segments=2):
    mod = obj.modifiers.new("Bevel", "BEVEL")
    mod.width = width
    mod.segments = segments
    mod.limit_method = "ANGLE"
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.modifier_apply(modifier=mod.name)


def cube(part, name, loc, scale, mat, bev=0.0018):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(material(mat))
    if bev:
        bevel(obj, bev)
    shade(obj)
    return link(obj, part)


def cyl(part, name, loc, radius, depth, mat, rot=(math.pi/2, 0, 0), verts=32, bev=0.0008):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=radius, depth=depth, location=loc, rotation=rot)
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material(mat))
    if bev:
        bevel(obj, bev, 2)
    shade(obj)
    return link(obj, part)


def torus(part, name, loc, major, minor, mat, rot=(math.pi/2, 0, 0)):
    bpy.ops.mesh.primitive_torus_add(
        location=loc, rotation=rot, major_radius=major, minor_radius=minor, major_segments=24, minor_segments=8
    )
    obj = bpy.context.active_object
    obj.name = name
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj, part)


def uv_sphere(part, name, loc, scale, mat):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=28, ring_count=16, radius=1, location=loc)
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = scale
    bpy.ops.object.transform_apply(scale=True)
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj, part)


def helix(part, name, loc, radius, wire, height, turns, mat):
    curve = bpy.data.curves.new(name, "CURVE")
    curve.dimensions = "3D"
    curve.resolution_u = 2
    curve.bevel_depth = wire
    curve.bevel_resolution = 1
    spline = curve.splines.new("NURBS")
    count = turns * 12
    spline.points.add(count)
    for i in range(count + 1):
        t = i / 12
        spline.points[i].co = (radius * math.cos(t * math.tau), height * (i / count), radius * math.sin(t * math.tau), 1)
    obj = bpy.data.objects.new(name, curve)
    bpy.context.collection.objects.link(obj)
    obj.location = loc
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.ops.object.convert(target="MESH")
    obj = bpy.context.active_object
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


def housing():
    # Molded tray: rounded outer shell, inner cavity, ribs and mounting ears.
    shell = cube("selector", "shell", (0, 0.004, 0), (0.112, 0.086, 0.196), "housing", 0.007)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(0, 0.018, 0))
    cavity = bpy.context.active_object
    cavity.scale = (0.092, 0.078, 0.172)
    bpy.ops.object.transform_apply(scale=True)
    boolean_cut(shell, cavity)
    shade(shell)
    cube("selector", "floor-pad", (0, -0.03, 0), (0.1, 0.01, 0.176), "housing", 0.003)
    for z in (-0.05, 0.0, 0.05):
        cube("selector", f"rib-{z}", (0, -0.02, z), (0.086, 0.007, 0.008), "iron", 0.0014)
    cube("selector", "lock-pocket", (0.006, -0.006, -0.078), (0.04, 0.028, 0.036), "housing", 0.002)
    cube("selector", "cable-tower", (-0.046, 0.0, -0.07), (0.022, 0.04, 0.03), "housing", 0.002)
    for x, z in ((-0.077, -0.084), (0.077, -0.084), (-0.077, 0.084), (0.077, 0.084)):
        cube("selector", f"ear-{x}-{z}", (x * 0.78, -0.028, z), (0.038, 0.012, 0.03), "housing", 0.003)
        cyl("selector", f"boss-{x}-{z}", (x, -0.028, z), 0.014, 0.018, "housing", rot=(math.pi / 2, 0, 0), verts=24, bev=0.0012)
        cyl("selector", f"hole-{x}-{z}", (x, -0.028, z), 0.006, 0.02, "cavity", rot=(math.pi / 2, 0, 0), verts=16, bev=0)


def base():
    cube("selectorBase", "plate", (0, 0, 0), (0.148, 0.01, 0.214), "iron", 0.002)
    for x, z in ((-0.077, -0.084), (0.077, -0.084), (-0.077, 0.084), (0.077, 0.084)):
        cyl("selectorBase", f"pad-{x}-{z}", (x, 0.004, z), 0.016, 0.006, "steel", rot=(math.pi / 2, 0, 0), verts=20)
        torus("selectorBase", f"washer-{x}-{z}", (x, 0.008, z), 0.012, 0.0022, "steel", rot=(math.pi / 2, 0, 0))


def bolts():
    for i, (x, z) in enumerate(((-0.077, -0.084), (0.077, -0.084), (-0.077, 0.084), (0.077, 0.084)), start=1):
        part = f"selector-bolt-{i}"
        cyl(part, "shank", (0, -0.012, 0), 0.0052, 0.028, "chrome", rot=(math.pi / 2, 0, 0), verts=16)
        cyl(part, "head", (0, 0.006, 0), 0.0095, 0.007, "gold", rot=(math.pi / 2, 0, 0), verts=6, bev=0.0004)
        torus(part, "washer", (0, 0.001, 0), 0.008, 0.0014, "steel", rot=(math.pi / 2, 0, 0))


def lever():
    cyl("selectorRod", "shaft", (0, 0.112, 0), 0.0074, 0.214, "chrome", verts=32)
    cyl("selectorRod", "collar", (0, 0.018, 0), 0.015, 0.03, "steel", verts=28)
    uv_sphere("selectorRod", "pivot-boss", (0, 0, 0), (0.024, 0.018, 0.024), "iron")
    cube("selectorRod", "detent-arm", (0.02, 0.006, 0), (0.03, 0.01, 0.014), "steel", 0.0016)
    cyl("selectorRod", "detent-pin", (0.034, 0.006, 0), 0.004, 0.012, "chrome", rot=(0, math.pi / 2, 0), verts=16)


def tube(part,name,points,r,mat):
    curve=bpy.data.curves.new(name,"CURVE")
    curve.dimensions="3D"
    curve.bevel_depth=r
    curve.bevel_resolution=1
    curve.resolution_u=4
    path=curve.splines.new("BEZIER")
    path.bezier_points.add(len(points)-1)
    for bp,xyz in zip(path.bezier_points,points):
        bp.co=xyz
        bp.handle_left_type=bp.handle_right_type="AUTO"
    obj=bpy.data.objects.new(name,curve)
    bpy.context.collection.objects.link(obj)
    bpy.ops.object.select_all(action="DESELECT")
    obj.select_set(True)
    bpy.context.view_layer.objects.active=obj
    bpy.ops.object.convert(target="MESH")
    obj=bpy.context.object
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj,part)

def loft(part,name,profile,mat):
    verts=[]
    faces=[]
    count=36
    for y,w,d,z in profile:
        for i in range(count):
            a=math.tau*i/count
            def sc(v): return math.copysign(abs(v)**.78,v)
            verts.append((w*sc(math.cos(a)),y,z+d*sc(math.sin(a))))
    for j in range(len(profile)-1):
        for i in range(count):
            k=j*count+i
            n=j*count+(i+1)%count
            faces.append((k,k+count,n+count,n))
    faces.extend([tuple(range(count)),tuple(reversed(range(len(verts)-count,len(verts))))])
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    data.update()
    obj=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(obj)
    obj.data.materials.append(material(mat))
    shade(obj)
    return link(obj,part)

def knob():
    p="selectorKnob"
    cyl(p,"ferrule",(0,-.039,0),.013,.022,"chrome")
    profile=[(-.038,.014,.015,0),(-.035,.016,.017,0),(-.027,.018,.021,.002),(-.014,.022,.030,.005),(.001,.026,.038,.004),(.012,.027,.040,.002),(.021,.026,.039,.001),(.028,.022,.034,0),(.033,.014,.025,0),(.035,.008,.017,0)]
    loft(p,"stitched grip",profile,"leather")
    loft(p,"bright inlay",[(.017,.0275,.0405,.002),(.019,.0275,.0405,.002),(.021,.0265,.0395,.001)],"chrome")
    loft(p,"palm rest",[(.021,.026,.039,.001),(.025,.025,.0375,.001),(.030,.021,.033,0),(.034,.014,.025,0),(.036,.006,.014,0),(.0365,.002,.006,0)],"gate")
    for side in [-1,1]:
        tube(p,"welt",[(side*w,y,z) for y,w,d,z in profile[:7]],.00085,"iron")
    torus(p,"ring",(0,-.036,0),.015,.001,"steel")
    cube(p,"release bezel",(0,.002,-.033),(.029,.021,.01),"chrome",.0045)
    cube(p,"thumb release",(0,.002,-.037),(.026,.018,.01),"rubber",.004)

def gate():
    p="selectorGate"
    plate=cube(p,"slotted bezel",(0,0,0),(.102,.013,.186),"gate",.005)
    for x,z,w,d in [(0,.023,.021,.08),(.029,.038,.013,.062),(.016,.041,.025,.014)]:
        cutter=cube(p,"cutter",(x,.071,z),(w,.05,d),"gate",.003)
        cutter.parent=None
        boolean_cut(plate,cutter)
    bevel(plate,.0006,2)
    for f in plate.data.polygons: f.use_smooth=False
    for side in [-1,1]:
        cube(p,"satin trim",(.047*side,.006,0),(.003,.003,.168),"steel",.001)
        cube(p,"support",(.049*side,-.015,0),(.005,.026,.175),"housing",.002)
        for z in [-.075,.075]:
            cyl(p,"retainer",(.039*side,.006,z),.003,.002,"iron",verts=12,bev=.0003)
    for x,z,w,d in [(-.011,.023,.002,.080),(.011,.008,.002,.050),(.011,.056,.002,.014),(0,-.017,.022,.002),(0,.063,.022,.002),(.036,.038,.002,.062)]:
        cube(p,"slot edge",(x,.007,z),(w,.0018,d),"chrome",.00045)
    cube(p,"indicator glass",(-.029,.006,0),(.024,.003,.105),"cavity",.001)
    for i,char in enumerate("PRND"):
        z=i*.021-.032
        bpy.ops.object.text_add(location=(-.030,.008,z),rotation=(-math.pi/2,0,0))
        txt=bpy.context.object
        txt.data.body=char
        txt.data.align_x=txt.data.align_y="CENTER"
        txt.data.size=.014
        txt.data.extrude=.00026
        txt.data.resolution_u=4
        bpy.ops.object.convert(target="MESH")
        glyph=bpy.context.object
        glyph.name="range "+char
        glyph.data.materials.append(material("connector"))
        link(glyph,p)
        cyl(p,"window",(-.021,.008,z),.0016,.001,"lens" if i==0 else "iron",verts=12,bev=0)

def details():
    p="selector"
    for side in [-1,1]:
        for z in [-.083,-.064,-.041,-.022,.022,.041,.064,.083]:
            cube(p,"draft rib",(.056*side,.003,z),(.007,.076,.003),"housing",.001)
        for z in [-.078,.078]:
            cube(p,"foot",(.061*side,-.045,z),(.037,.024,.028),"housing",.003)
        for y in [-.025,.038]:
            cube(p,"parting line",(.056*side,y,0),(.005,.004,.19),"housing",.001)
        cyl(p,"bearing seat",(.056*side,-.018,0),.019,.014,"housing",rot=(0,math.pi/2,0))
        torus(p,"bearing seal",(.063*side,-.018,0),.012,.002,"rubber",rot=(0,math.pi/2,0))
    for z in [-.093,.093]:
        cube(p,"bridge",(0,.054,z),(.1,.022,.006),"housing",.002)
    cyl("cableClamp","inner-cable",(0,0,.071),.0025,.078,"chrome",rot=(0,0,0))
    for i in range(6):
        torus("cableClamp","bellows",(0,0,.018+.005*i),.006,.0024,"rubber",rot=(0,0,0))
    for i in range(4):
        torus("selector-bolt-"+str(i+1),"flange",(0,.002,0),.009,.001,"steel")
    for side in [-1,1]:
        cube("lockHolder","pivot support",(side*.011,.052,-.01),(.004,.06,.018),"housing",.002)
    cyl("lockCam","retaining pin",(0,.010,-.010),.003,.037,"gold",rot=(0,math.pi/2,0),verts=20)
    cube("selectorBase","spring perch",(.028,.019,0),(.026,.016,.029),"iron",.003)
    cube("selectorBase","cable mount",(-.060,.027,-.096),(.024,.047,.021),"housing",.003)
    tube("lockCam","catch",[(0,0,.016),(0,-.004,.038),(0,-.015,.068),(0,-.022,.079)],.004,"steel")


def shaft_and_bushings():
    cyl("selectorShaft", "pin", (0, 0, 0), 0.0075, 0.148, "chrome", rot=(0, math.pi / 2, 0), verts=24)
    cyl("selectorShaft", "head", (0.072, 0, 0), 0.012, 0.006, "steel", rot=(0, math.pi / 2, 0), verts=20)
    torus("selectorBushing", "bush-l", (-0.034, 0, 0), 0.011, 0.0034, "rubber", rot=(0, math.pi / 2, 0))
    torus("selectorBushing", "bush-r", (0.034, 0, 0), 0.011, 0.0034, "rubber", rot=(0, math.pi / 2, 0))
    cyl("selectorBushing", "sleeve-l", (-0.034, 0, 0), 0.009, 0.012, "steel", rot=(0, math.pi / 2, 0), verts=20)
    cyl("selectorBushing", "sleeve-r", (0.034, 0, 0), 0.009, 0.012, "steel", rot=(0, math.pi / 2, 0), verts=20)


def linkage():
    cube("selectorLink", "arm", (0, 0.018, 0), (0.01, 0.05, 0.018), "steel", 0.0014)
    cyl("selectorLink", "pin", (-0.012, 0.038, 0), 0.005, 0.03, "chrome", rot=(0, math.pi / 2, 0), verts=16)
    torus("selectorLink", "eye", (-0.012, 0.038, 0), 0.008, 0.002, "steel", rot=(0, math.pi / 2, 0))
    # Cable snap pin: formed wire clip.
    torus("selectorClip", "clip", (0, 0, 0), 0.011, 0.0018, "gold", rot=(0, math.pi / 2, 0))
    cyl("selectorClip", "leg", (0, 0.012, 0), 0.0016, 0.02, "gold", verts=10, bev=0)
    cube("cableClamp", "body", (0.008, -0.02, 0), (0.024, 0.036, 0.016), "iron", 0.0015)
    torus("cableClamp", "band", (0, 0, 0), 0.013, 0.0024, "steel", rot=(0, 0, 0))
    cyl("cableClamp", "cable-stub", (0, 0, 0.02), 0.006, 0.04, "rubber", rot=(0, 0, 0), verts=16)


def lock():
    cyl("shiftLock", "can", (0, 0, 0), 0.015, 0.046, "steel", verts=28)
    for y in (-0.016, -0.008, 0.0, 0.008, 0.016):
        torus("shiftLock", f"winding-{y}", (0, y, 0), 0.0154, 0.0013, "copper")
    cyl("shiftLock", "plunger", (0, 0.03, 0), 0.0055, 0.028, "chrome", verts=18)
    cyl("shiftLock", "nose", (0, 0.046, 0), 0.007, 0.006, "brass", verts=16)
    cube("shiftLock", "terminal-a", (0.012, -0.02, 0.01), (0.008, 0.004, 0.01), "brass", 0.0004)
    cube("shiftLock", "terminal-b", (0.012, -0.02, -0.01), (0.008, 0.004, 0.01), "brass", 0.0004)
    torus("lockHolder", "band", (0, 0, 0), 0.018, 0.0026, "iron")
    cube("lockHolder", "foot", (0, -0.004, 0.022), (0.028, 0.008, 0.014), "iron", 0.001)
    cube("lockCam", "plate", (0, 0, 0.004), (0.01, 0.028, 0.036), "steel", 0.0012)
    cube("lockCam", "hook", (0, -0.01, 0.022), (0.01, 0.012, 0.02), "steel", 0.001)
    cyl("lockCam", "pivot", (0, 0.01, -0.01), 0.005, 0.016, "chrome", rot=(0, math.pi / 2, 0), verts=16)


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
    torus("shiftConnector", "seal", (0.012, 0, 0), 0.012, 0.0016, "rubber", rot=(0, math.pi / 2, 0))
    # Unnumbered illustrative contacts only.


    for i in range(3):
        tube("shiftConnector","flex"+str(i),[(-.017,.004*i-.004,0),(-.036,.004*i-.003,.002),(-.043,.005*i-.012,.024),(-.037,-.019,.055),(-.022,-.023,.068)],.0022,["rubber","iron","rubber"][i])
    for z in [-.016,-.008,0,.008,.016]:
        for y in [-.005,.005]:
            cube("shiftConnector","contact",(-.012,y,z),(.002,.005,.005),"cavity",.0003)
            cube("shiftConnector","terminal",(-.013,y,z),(.0006,.002,.002),"brass",.0002)


def spring():
    helix("returnSpring", "coil", (0, -0.02, 0), 0.012, 0.0015, 0.036, 7, "steel")
    cyl("returnSpring", "hook-a", (0.012, -0.02, 0), 0.0014, 0.01, "steel", rot=(0, math.pi / 2, 0), verts=10, bev=0)
    cyl("returnSpring", "hook-b", (0.012, 0.016, 0), 0.0014, 0.01, "steel", rot=(0, math.pi / 2, 0), verts=10, bev=0)


def look_at(obj, target, up="Y"):
    direction = Vector(target) - obj.location
    obj.rotation_euler = direction.to_track_quat("-Z", up).to_euler()


def lights_camera():
    cam=bpy.data.objects.new("Studio camera",bpy.data.cameras.new("Lens"))
    bpy.context.collection.objects.link(cam)
    bpy.context.scene.camera=cam
    cam.location=(-.44,.43,.53)
    cam.data.lens=53
    cam.data.clip_start=.005
    def aim(obj):
        from mathutils import Matrix
        back=(obj.location-Vector((0,.085,0))).normalized()
        right=Vector((0,1,0)).cross(back).normalized()
        obj.rotation_euler=Matrix((right,back.cross(right),back)).transposed().to_euler()
    aim(cam)
    for name,loc,power,size,color in [
        ("Softbox",(-.35,.52,.26),4,.32,(1,.93,.82)),
        ("Edge",(.19,.28,-.35),6,.25,(.65,.83,1)),
        ("Kicker",(.38,.12,.2),2,.24,(1,.75,.53)),
        ("Fill",(-.32,.06,-.15),1.6,.22,(.7,.85,1))]:
        data=bpy.data.lights.new(name,"AREA")
        data.energy=power
        data.size=size
        data.color=color
        light=bpy.data.objects.new(name,data)
        light.location=loc
        bpy.context.collection.objects.link(light)
        aim(light)


def export():
    OUT.mkdir(parents=True, exist_ok=True)
    PREVIEW.mkdir(parents=True, exist_ok=True)
    bpy.context.preferences.filepaths.save_version=0
    bpy.ops.object.select_all(action="DESELECT")
    bpy.ops.wm.save_as_mainfile(filepath=str(BLEND),compress=True)
    # Batch static surfaces within each component by finish. Retain moving pieces.
    groups={}
    for obj in list(bpy.context.scene.objects):
        if obj.type=="MESH" and obj.parent and not any(k in obj.name for k in ["plunger","nose","flex","inner-cable"]):
            groups.setdefault((obj.parent.name,obj.active_material.name),[]).append(obj)
    for key,objs in groups.items():
        if len(objs)<2: continue
        bpy.ops.object.select_all(action="DESELECT")
        for o in objs: o.select_set(True)
        bpy.context.view_layer.objects.active=objs[0]
        bpy.ops.object.join()
        objs[0].name=":".join(key)

    # Model is authored Y-up to match the existing Three.js selector groups.
    bpy.ops.export_scene.gltf(
        filepath=str(GLB),
        export_format="GLB",
        export_apply=True, export_texcoords=False, export_tangents=False,
        export_yup=False,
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
    bpy.context.scene.render.filepath = str(PREVIEW / "selector-blender-preview.jpg")
    bpy.ops.render.render(write_still=True)
    scene=bpy.context.scene
    cam=scene.camera
    from mathutils import Matrix
    cam.location=(.36,.29,-.49)
    back=(cam.location-Vector((0,.012,-.015))).normalized()
    right=Vector((0,1,0)).cross(back).normalized()
    cam.rotation_euler=Matrix((right,back.cross(right),back)).transposed().to_euler()
    cam.data.lens=64
    for ob in scene.objects:
        if ob.parent and ob.parent.name in ['selector','selectorGate','selectorKnob']: ob.hide_render=True
    scene.render.filepath=str(PREVIEW/'lock-detail.jpg')
    bpy.ops.render.render(write_still=True)


def main():
    reset()
    for part in PARTS:
        empty = bpy.data.objects.new(part, None)
        empty.empty_display_size = 0.02
        empty.location = PARTS[part]["origin"]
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
    details()
    lights_camera()
    export()
    print("Wrote", BLEND)
    print("Wrote", GLB)


if __name__ == "__main__":
    main()
