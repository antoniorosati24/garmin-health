"""Sculpt a logo-free cycling shield and export a Draco GLB."""

import math
import os

import bpy
from mathutils import Vector

OUT = "/workspace/public/models/sport-shield.glb"
PREVIEW_DIR = "/tmp/glasses-models"

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.engine = "CYCLES"
scene.cycles.samples = 40
scene.cycles.use_denoising = True
scene.render.resolution_x = 1400
scene.render.resolution_y = 900
scene.render.film_transparent = False
scene.view_settings.view_transform = "Filmic"
scene.view_settings.look = "Medium High Contrast"


def principled(name, color, roughness, metal=0.0, transmission=0.0, coat=0.0):
    material = bpy.data.materials.new(name)
    material.use_nodes = True
    bsdf = material.node_tree.nodes["Principled BSDF"]
    bsdf.inputs["Base Color"].default_value = (*color, 1.0)
    bsdf.inputs["Roughness"].default_value = roughness
    bsdf.inputs["Metallic"].default_value = metal
    bsdf.inputs["Transmission Weight"].default_value = transmission
    bsdf.inputs["Coat Weight"].default_value = coat
    bsdf.inputs["Coat Roughness"].default_value = 0.04
    bsdf.inputs["IOR"].default_value = 1.5
    return material


FRAME = principled("Frame", (0.012, 0.012, 0.014), 0.52, coat=0.08)
LENS = principled("Shield", (0.02, 0.05, 0.22), 0.02, metal=0.96, transmission=0.02, coat=1.0)
RUBBER = principled("Rubber", (0.02, 0.02, 0.022), 0.86)
METAL = principled("Metal", (0.42, 0.44, 0.47), 0.28, metal=1.0, coat=0.15)
GLASS = principled("CameraGlass", (0.008, 0.01, 0.016), 0.04, metal=0.2, coat=1.0)
LED = principled("Led", (0.08, 0.7, 0.32), 0.28)
SENSOR = principled("Sensor", (0.012, 0.028, 0.04), 0.1, metal=0.25, coat=0.7)
GOLD = principled("Contact", (0.72, 0.55, 0.26), 0.22, metal=1.0)
VENT = principled("Vent", (0.004, 0.004, 0.005), 0.7)


def shade(obj):
    mesh = obj.data
    if hasattr(mesh, "polygons"):
        for poly in mesh.polygons:
            poly.use_smooth = True
    obj.select_set(False)


def assign(obj, material):
    if obj.data.materials:
        obj.data.materials[0] = material
    else:
        obj.data.materials.append(material)
    shade(obj)
    return obj


def shield_point(u, v, inflate=0.0):
    """Front faces -Y. u left to right, v top to bottom. Metres."""
    x_norm = u * 2.0 - 1.0
    theta = x_norm * 1.28
    radius = 0.086 + inflate
    edge = abs(x_norm)
    # Cycling shield: flat brow, angular outer drop, open nose scoop.
    top = 0.0252 - edge * 0.00015 + (edge ** 6) * 0.0028
    nose = math.exp(-(x_norm ** 2) * 13.5) * 0.0166
    cheek = (edge ** 1.45) * 0.0096
    bottom = -0.0254 + nose - cheek
    if edge > 0.66:
        t = (edge - 0.66) / 0.34
        bottom += t * t * 0.0112
        top -= t * 0.0028
    height = top + (bottom - top) * v
    bow = (1.0 - x_norm * x_norm) * (1.0 - (v - 0.42) ** 2) * 0.0022
    x = math.sin(theta) * radius
    y = -math.cos(theta) * radius - bow
    height += (1.0 - v) * (1.0 - x_norm * x_norm) * 0.0005
    return Vector((x, y, height))


def surface_frame(u, v, inflate=0.0):
    point = shield_point(u, v, inflate)
    du = shield_point(min(1.0, u + 0.012), v, inflate) - shield_point(max(0.0, u - 0.012), v, inflate)
    dv = shield_point(u, min(1.0, v + 0.012), inflate) - shield_point(u, max(0.0, v - 0.012), inflate)
    normal = du.cross(dv)
    if normal.length < 1e-8:
        normal = Vector((0.0, -1.0, 0.0))
    normal.normalize()
    if normal.y > 0.0:
        normal = -normal
    return point, normal


def mesh_object(name, verts, faces, material):
    mesh = bpy.data.meshes.new(name)
    mesh.from_pydata(verts, [], faces)
    mesh.update()
    obj = bpy.data.objects.new(name, mesh)
    bpy.context.collection.objects.link(obj)
    return assign(obj, material)


def make_shield():
    cols, rows = 144, 56
    verts = []
    faces = []
    for iy in range(rows + 1):
        v = iy / rows
        for ix in range(cols + 1):
            verts.append(tuple(shield_point(ix / cols, v, -0.0007)))
    stride = cols + 1
    for iy in range(rows):
        for ix in range(cols):
            a = iy * stride + ix
            faces.append((a, a + 1, a + stride + 1, a + stride))
    obj = mesh_object("Shield", verts, faces, LENS)
    solid = obj.modifiers.new("Thickness", "SOLIDIFY")
    solid.thickness = 0.0018
    solid.offset = 0.0
    sub = obj.modifiers.new("Smooth", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    return obj


def contour(inflate):
    pts = []
    samples = 128
    for i in range(samples + 1):
        pts.append(shield_point(i / samples, 0.0, inflate))
    for i in range(1, 36):
        pts.append(shield_point(1.0, i / 35, inflate))
    for i in range(samples - 1, -1, -1):
        pts.append(shield_point(i / samples, 1.0, inflate))
    for i in range(34, 0, -1):
        pts.append(shield_point(0.0, i / 35, inflate))
    return pts


def make_rim():
    """Sculpted sport frame: thick brow, thinner lower lip, lens seated inside."""
    loop = contour(0.00015)
    count = len(loop)
    verts = []
    faces = []
    for point in loop:
        radial = Vector((point.x, point.y, 0.0))
        if radial.length < 1e-6:
            radial = Vector((0.0, -1.0, 0.0))
        radial.normalize()
        brow = max(0.0, min(1.0, (point.z - 0.006) / 0.016))
        lower = max(0.0, min(1.0, (-point.z - 0.008) / 0.016))
        half_h = 0.00155 + brow * 0.00255 + lower * 0.00042
        half_d = 0.00195 + brow * 0.00105
        outward = radial * half_d
        inward = -radial * (half_d * 0.38)
        lift = Vector((0.0, 0.0, half_h))
        base = len(verts)
        verts.extend(
            [
                tuple(point + outward + lift),
                tuple(point + outward - lift),
                tuple(point + inward - lift),
                tuple(point + inward + lift),
            ]
        )
        nxt = ((base // 4 + 1) % count) * 4
        for k in range(4):
            a = base + k
            b = base + (k + 1) % 4
            c = nxt + (k + 1) % 4
            d = nxt + k
            faces.append((a, b, c, d))
    obj = mesh_object("Frame", verts, faces, FRAME)
    bevel = obj.modifiers.new("Bevel", "BEVEL")
    bevel.width = 0.00042
    bevel.segments = 3
    bevel.limit_method = "ANGLE"
    sub = obj.modifiers.new("Smooth", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    return obj


def rounded_rect_ring(center, normal, up, half_w, half_h, radius, steps=5):
    pts = []
    corners = (
        (half_w - radius, half_h - radius, 0.0),
        (-(half_w - radius), half_h - radius, math.pi / 2),
        (-(half_w - radius), -(half_h - radius), math.pi),
        (half_w - radius, -(half_h - radius), 3 * math.pi / 2),
    )
    for cx, cy, start in corners:
        for s in range(steps + 1):
            ang = start + (math.pi / 2) * (s / steps)
            lx = cx + math.cos(ang) * radius
            ly = cy + math.sin(ang) * radius
            pts.append(center + normal * lx + up * ly)
    return pts


def temple_path(side):
    hinge = shield_point(0.0 if side < 0 else 1.0, 0.2, 0.0014)
    start = hinge + Vector((side * 0.0014, 0.0012, 0.0002))
    return [
        start,
        start + Vector((side * 0.0038, 0.016, 0.0001)),
        start + Vector((side * 0.0062, 0.038, -0.001)),
        start + Vector((side * 0.0054, 0.062, -0.0032)),
        start + Vector((side * 0.0028, 0.086, -0.0074)),
        start + Vector((side * -0.0002, 0.108, -0.0138)),
        start + Vector((side * -0.0026, 0.124, -0.0208)),
    ]


def resample(path, steps=12):
    samples = []
    for i in range(len(path) - 1):
        for s in range(steps):
            samples.append(path[i].lerp(path[i + 1], s / steps))
    samples.append(path[-1])
    return samples


def loft_tube(name, samples, half_w_fn, half_h_fn, material, side):
    verts = []
    faces = []
    ring_n = None
    for i, center in enumerate(samples):
        if i == 0:
            tangent = (samples[1] - samples[0]).normalized()
        elif i == len(samples) - 1:
            tangent = (samples[-1] - samples[-2]).normalized()
        else:
            tangent = (samples[i + 1] - samples[i - 1]).normalized()
        up = Vector((0.0, 0.0, 1.0))
        normal = tangent.cross(up)
        if normal.length < 1e-5:
            normal = Vector((float(side), 0.0, 0.0))
        normal.normalize()
        up = normal.cross(tangent).normalized()
        t = i / (len(samples) - 1)
        ring = rounded_rect_ring(center, normal, up, half_w_fn(t), half_h_fn(t), min(half_w_fn(t), half_h_fn(t)) * 0.58)
        if ring_n is None:
            ring_n = len(ring)
        verts.extend(tuple(p) for p in ring)
    for i in range(len(samples) - 1):
        for k in range(ring_n):
            a = i * ring_n + k
            b = i * ring_n + (k + 1) % ring_n
            c = (i + 1) * ring_n + (k + 1) % ring_n
            d = (i + 1) * ring_n + k
            faces.append((a, b, c, d))
    start_cap = list(range(ring_n))
    end_cap = list(range((len(samples) - 1) * ring_n, len(samples) * ring_n))
    faces.append(tuple(reversed(start_cap)))
    faces.append(tuple(end_cap))
    obj = mesh_object(name, verts, faces, material)
    sub = obj.modifiers.new("Smooth", "SUBSURF")
    sub.levels = 1
    sub.render_levels = 1
    return obj


def make_temple(side):
    samples = resample(temple_path(side))

    def half_w(t):
        width = 0.00315 * (1.0 - t * 0.16)
        if t < 0.16:
            width += 0.0007
        if 0.68 < t < 0.94:
            width += 0.00045
        return width

    def half_h(t):
        height = 0.0057 * (1.0 - t * 0.14)
        if t < 0.16:
            height += 0.0015
        return height

    name = "TempleL" if side < 0 else "TempleR"
    obj = loft_tube(name, samples, half_w, half_h, FRAME, side)

    grip_samples = samples[int(len(samples) * 0.7) :]

    def grip_w(t):
        return 0.00345 * (1.0 - t * 0.08)

    def grip_h(t):
        return 0.00585 * (1.0 - t * 0.1)

    grip = loft_tube("GripL" if side < 0 else "GripR", grip_samples, grip_w, grip_h, RUBBER, side)
    grip.parent = obj
    return obj, samples


def make_pad(side):
    bridge = shield_point(0.5 + side * 0.048, 0.9, 0.0006)
    bpy.ops.mesh.primitive_uv_sphere_add(
        segments=28,
        ring_count=16,
        radius=0.0062,
        location=bridge + Vector((side * 0.0012, 0.0072, -0.0042)),
    )
    obj = bpy.context.view_layer.objects.active
    obj.name = "PadL" if side < 0 else "PadR"
    obj.scale = (0.52, 0.38, 1.28)
    obj.rotation_euler = (math.radians(24), side * math.radians(16), side * math.radians(8))
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
    return assign(obj, RUBBER)


def make_hinge(side):
    loc = shield_point(0.0 if side < 0 else 1.0, 0.2, 0.0005) + Vector((side * 0.0005, 0.0018, 0.0))
    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.00115, depth=0.0044, location=tuple(loc))
    obj = bpy.context.view_layer.objects.active
    obj.name = "HingeL" if side < 0 else "HingeR"
    obj.rotation_euler.y = math.pi / 2
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    return assign(obj, METAL)


def place_on_surface(obj, point, normal, outward):
    obj.location = point + normal * outward
    obj.rotation_mode = "QUATERNION"
    obj.rotation_quaternion = normal.to_track_quat("Z", "Y")


def add_brow_hardware():
    cam_point, cam_normal = surface_frame(0.61, 0.035, 0.0024)
    bpy.ops.mesh.primitive_cylinder_add(vertices=36, radius=0.00315, depth=0.0018, location=(0, 0, 0))
    body = bpy.context.view_layer.objects.active
    body.name = "Camera"
    place_on_surface(body, cam_point, cam_normal, 0.0009)
    assign(body, FRAME)

    bpy.ops.mesh.primitive_cylinder_add(vertices=28, radius=0.00185, depth=0.0006, location=(0, 0, 0))
    glass = bpy.context.view_layer.objects.active
    glass.name = "CameraGlass"
    place_on_surface(glass, cam_point, cam_normal, 0.0017)
    assign(glass, GLASS)

    led_point, led_normal = surface_frame(0.39, 0.03, 0.0026)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=18, ring_count=12, radius=0.00128, location=(0, 0, 0))
    lamp = bpy.context.view_layer.objects.active
    lamp.name = "PrivacyLed"
    place_on_surface(lamp, led_point, led_normal, 0.0007)
    assign(lamp, LED)
    lamp.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Color"].default_value = (0.15, 1.0, 0.42, 1)
    lamp.data.materials[0].node_tree.nodes["Principled BSDF"].inputs["Emission Strength"].default_value = 8.0

    for index, u in enumerate((0.18, 0.24, 0.76, 0.82)):
        point, normal = surface_frame(u, 0.045, 0.0022)
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=(0, 0, 0))
        vent = bpy.context.view_layer.objects.active
        vent.name = f"Vent{index}"
        vent.scale = (0.0034, 0.0007, 0.00055)
        bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
        place_on_surface(vent, point, normal, 0.00035)
        assign(vent, VENT)


def add_temple_hardware(paths, temples):
    for side, suffix in ((-1, "L"), (1, "R")):
        samples = paths[side]
        temple = temples[side]
        sensor_at = samples[int(len(samples) * 0.2)]
        bpy.ops.mesh.primitive_cube_add(size=1.0, location=sensor_at + Vector((side * 0.0037, 0.0, 0.0002)))
        sensor = bpy.context.view_layer.objects.active
        sensor.name = f"Sensor{suffix}"
        sensor.scale = (0.00055, 0.0092, 0.0028)
        sensor.rotation_euler.z = side * 0.06
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)
        assign(sensor, SENSOR)
        sensor.parent = temple

        for slot in range(6):
            at = samples[int(len(samples) * 0.38) + slot * 2]
            bpy.ops.mesh.primitive_cube_add(size=1.0, location=at + Vector((side * 0.0038, 0.0, -0.0003)))
            grille = bpy.context.view_layer.objects.active
            grille.name = f"Speaker{suffix}{slot}"
            grille.scale = (0.00042, 0.0005, 0.0026)
            bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
            assign(grille, RUBBER)
            grille.parent = temple

        tip = samples[-1]
        for contact, dz in enumerate((-0.0018, 0.0018)):
            bpy.ops.mesh.primitive_cylinder_add(
                vertices=16,
                radius=0.00072,
                depth=0.0006,
                location=tip + Vector((side * 0.0034, 0.0002, dz)),
            )
            pin = bpy.context.view_layer.objects.active
            pin.name = f"Contact{suffix}{contact}"
            pin.rotation_euler.y = math.pi / 2
            bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
            assign(pin, GOLD)
            pin.parent = temple


def setup_preview():
    world = bpy.data.worlds.new("Studio")
    scene.world = world
    world.use_nodes = True
    bg = world.node_tree.nodes["Background"]
    bg.inputs[0].default_value = (0.004, 0.004, 0.006, 1)
    bg.inputs[1].default_value = 0.12

    bpy.ops.object.light_add(type="AREA", location=(0.18, -0.24, 0.16))
    key = bpy.context.view_layer.objects.active
    key.data.energy = 10
    key.data.size = 0.22
    key.data.color = (1.0, 0.98, 0.96)

    bpy.ops.object.light_add(type="AREA", location=(-0.22, -0.12, 0.06))
    fill = bpy.context.view_layer.objects.active
    fill.data.energy = 2.0
    fill.data.size = 0.4
    fill.data.color = (0.7, 0.82, 1.0)

    bpy.ops.object.light_add(type="AREA", location=(0.0, 0.2, 0.14))
    rim = bpy.context.view_layer.objects.active
    rim.data.energy = 7
    rim.data.size = 0.18
    rim.data.color = (0.85, 0.92, 1.0)

    bpy.ops.mesh.primitive_plane_add(size=1.4, location=(0.0, 0.0, -0.05))
    ground = bpy.context.view_layer.objects.active
    ground.name = "Ground"
    assign(ground, principled("Ground", (0.01, 0.01, 0.012), 0.42))


def render_view(name, location, rotation):
    cam_data = bpy.data.cameras.new(name)
    cam_data.lens = 62
    cam = bpy.data.objects.new(name, cam_data)
    bpy.context.collection.objects.link(cam)
    cam.location = location
    cam.rotation_euler = rotation
    scene.camera = cam
    scene.render.filepath = os.path.join(PREVIEW_DIR, f"shield-{name}.png")
    bpy.ops.render.render(write_still=True)


def report_anchors():
    print("ANCHORS glTF y-up")
    for name in (
        "Camera",
        "PrivacyLed",
        "SensorR",
        "SpeakerR0",
        "ContactR0",
        "HingeR",
        "PadR",
        "Shield",
        "TempleR",
        "GripR",
    ):
        obj = bpy.data.objects.get(name)
        if not obj:
            continue
        loc = obj.matrix_world.translation
        print(f"  {name}: [{loc.x:.4f}, {loc.z:.4f}, {-loc.y:.4f}]")


os.makedirs(PREVIEW_DIR, exist_ok=True)
make_shield()
make_rim()
paths = {}
temples = {}
temples[-1], paths[-1] = make_temple(-1)
temples[1], paths[1] = make_temple(1)
make_pad(-1)
make_pad(1)
make_hinge(-1)
make_hinge(1)
add_brow_hardware()
add_temple_hardware(paths, temples)
setup_preview()
report_anchors()

scene.cycles.samples = 24
render_view("quarter", (0.2, -0.3, 0.07), (math.radians(74), 0.0, math.radians(32)))
render_view("front", (0.0, -0.34, 0.02), (math.radians(84), 0.0, 0.0))
render_view("side", (0.36, 0.05, 0.02), (math.radians(84), 0.0, math.radians(90)))
render_view("top", (0.0, -0.02, 0.28), (0.0, 0.0, 0.0))

for name in ("Ground", "quarter", "front", "side", "top"):
    obj = bpy.data.objects.get(name)
    if obj:
        bpy.data.objects.remove(obj, do_unlink=True)

os.makedirs(os.path.dirname(OUT), exist_ok=True)
bpy.ops.export_scene.gltf(
    filepath=OUT,
    export_format="GLB",
    export_apply=True,
    export_draco_mesh_compression_enable=True,
    export_draco_mesh_compression_level=6,
    use_selection=False,
)
print("EXPORTED", OUT, os.path.getsize(OUT))
