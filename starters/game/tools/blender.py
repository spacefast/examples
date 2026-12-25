"""Make game models with Blender, with no window and no mouse.

    blender -b --factory-startup -P tools/blender.py -- make crate static/assets/crate.glb
    blender -b --factory-startup -P tools/blender.py -- make all static/assets/props
    blender -b --factory-startup -P tools/blender.py -- clean download.fbx static/assets/robot.glb --height 1.8 --tris 6000
    blender -b --factory-startup -P tools/blender.py -- preview static/assets/crate.glb crate.png

`make` runs a function below: write one for each model your game needs.
`clean` turns any .glb, .gltf, .fbx, .obj or .blend into a small, upright .glb.
`preview` renders a model from four sides. Always look at it before you use it.
Written for Blender 4.2 and later. On a Mac without the command, use
/Applications/Blender.app/Contents/MacOS/Blender.
"""

import math
import os
import random
import sys

import bmesh
import bpy
from mathutils import Vector, noise

# ---- helpers ---------------------------------------------------------------


def empty_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)


def material(name, color, roughness=0.7, metallic=0.0, glow=0.0):
    """A plain material. glTF keeps these values; it drops shader node tricks."""
    made = bpy.data.materials.new(name)
    made.use_nodes = True
    shader = made.node_tree.nodes["Principled BSDF"]
    red, green, blue = (int(color[n : n + 2], 16) / 255 for n in (1, 3, 5))
    linear = [c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4 for c in (red, green, blue)]
    shader.inputs["Base Color"].default_value = (*linear, 1)
    shader.inputs["Roughness"].default_value = roughness
    shader.inputs["Metallic"].default_value = metallic
    if glow:
        shader.inputs["Emission Color"].default_value = (*linear, 1)
        shader.inputs["Emission Strength"].default_value = glow
    return made


def add(mesh_op, mat, **options):
    """Run a bpy.ops.mesh.primitive_… call and return the new object."""
    mesh_op(**options)
    made = bpy.context.object
    made.data.materials.append(mat)
    return made


def box(mat, size, at=(0, 0, 0), turn=(0, 0, 0)):
    made = add(bpy.ops.mesh.primitive_cube_add, mat, size=1, location=at, rotation=turn)
    made.scale = size
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return made


def bevel(made, width=0.03, segments=2):
    """Soft edges that catch light. The one step that stops a model looking like a placeholder."""
    step = made.modifiers.new("Bevel", "BEVEL")
    step.width = width
    step.segments = segments
    step.limit_method = "ANGLE"
    step.harden_normals = False
    return made


def rough(made, amount, size=1.0, seed=0):
    """Push vertices in and out with smooth noise, for rocks, ground and leaves."""
    shift = Vector((seed * 13.7, seed * 7.3, seed * 3.1))
    for vertex in made.data.vertices:
        way = vertex.co.normalized() if vertex.co.length else Vector((0, 0, 1))
        vertex.co += way * noise.noise(vertex.co / size + shift) * amount
    return made


def shade(mesh, color_at):
    """Paint a brightness on every vertex, 0 to 1. Baked shadow and color change, with no texture."""
    layer = mesh.color_attributes.new("Color", "BYTE_COLOR", "CORNER")
    for loop in mesh.loops:
        light = max(0.0, min(1.0, color_at(mesh.vertices[loop.vertex_index].co, loop.normal)))
        layer.data[loop.index].color = (light, light, light, 1)
    for mat in mesh.materials:
        nodes, links = mat.node_tree.nodes, mat.node_tree.links
        shader = nodes["Principled BSDF"]
        if shader.inputs["Base Color"].is_linked:
            continue
        paint = nodes.new("ShaderNodeVertexColor")
        paint.layer_name = "Color"
        mix = nodes.new("ShaderNodeMix")
        mix.data_type = "RGBA"
        mix.blend_type = "MULTIPLY"
        mix.inputs["Factor"].default_value = 1
        mix.inputs["A"].default_value = shader.inputs["Base Color"].default_value
        links.new(paint.outputs["Color"], mix.inputs["B"])
        links.new(mix.outputs["Result"], shader.inputs["Base Color"])


def join(name, smooth_below=40):
    """One object, one draw call per material: modifiers applied, origin on the floor in the middle."""
    meshes = [item for item in bpy.context.scene.objects if item.type == "MESH"]
    bpy.ops.object.select_all(action="DESELECT")
    for item in meshes:
        item.select_set(True)
    bpy.context.view_layer.objects.active = meshes[0]
    bpy.ops.object.convert(target="MESH")
    if len(meshes) > 1:
        bpy.ops.object.join()
    whole = bpy.context.object
    whole.name = whole.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    corners = [Vector(corner) for corner in whole.bound_box]
    low = Vector(min(corner[axis] for corner in corners) for axis in range(3))
    high = Vector(max(corner[axis] for corner in corners) for axis in range(3))
    middle = (low + high) / 2
    for vertex in whole.data.vertices:
        vertex.co -= Vector((middle.x, middle.y, low.z))
    bpy.ops.object.shade_smooth_by_angle(angle=math.radians(smooth_below))
    return whole


def triangles(made):
    made.data.calc_loop_triangles()
    return len(made.data.loop_triangles)


def slim(made, limit):
    """Remove triangles nobody would miss, down to a limit."""
    count = triangles(made)
    if count > limit:
        step = made.modifiers.new("Decimate", "DECIMATE")
        step.ratio = limit / count
        bpy.context.view_layer.objects.active = made
        bpy.ops.object.modifier_apply(modifier=step.name)


def save(file):
    os.makedirs(os.path.dirname(os.path.abspath(file)), exist_ok=True)
    bpy.ops.export_scene.gltf(filepath=os.path.abspath(file), export_format="GLB", export_apply=True, export_yup=True, export_image_format="WEBP")
    count = sum(triangles(item) for item in bpy.context.scene.objects if item.type == "MESH")
    print(f"SAVED {file}: {count} triangles, {os.path.getsize(file) / 1024:.0f} KB")


# ---- models ----------------------------------------------------------------
# Sizes are meters. Blender's Z is up; the export turns it into three.js's Y.
# Build from big shapes to small, and stop when the silhouette reads.


def crate():
    wood = material("wood", "#a8703f", 0.75)
    trim = material("trim", "#7a4a26", 0.8)
    iron = material("iron", "#5a6270", 0.4, 0.9)
    bevel(box(wood, (0.92, 0.92, 0.92), (0, 0, 0.5)), 0.01)
    for a in (-1, 1):
        for b in (-1, 1):
            bevel(box(trim, (0.14, 0.14, 1), (a * 0.44, b * 0.44, 0.5)), 0.02)
            bevel(box(trim, (0.8, 0.12, 0.14), (0, a * 0.45, 0.5 + b * 0.43)), 0.02)
            bevel(box(trim, (0.12, 0.8, 0.14), (a * 0.45, 0, 0.5 + b * 0.43)), 0.02)
            for c in (0.07, 0.93):
                bevel(box(iron, (0.17, 0.17, 0.05), (a * 0.44, b * 0.44, c)), 0.01)
    for a in (-1, 1):
        bevel(box(trim, (1.0, 0.07, 0.13), (0, a * 0.465, 0.5), (0, math.radians(42), 0)), 0.015)
        bevel(box(trim, (0.07, 1.0, 0.13), (a * 0.465, 0, 0.5), (math.radians(42), 0, 0)), 0.015)
    made = join("crate")
    shade(made.data, lambda at, normal: 0.62 + 0.38 * at.z)
    return made


def rock(seed=4):
    stone = material("stone", "#8d8a86", 0.92)
    picks = random.Random(seed)
    # The hull around a few scattered points: big flat faces, never a hole.
    work = bmesh.new()
    for _ in range(38):
        way = Vector((picks.gauss(0, 1), picks.gauss(0, 1), picks.gauss(0, 1))).normalized()
        out = picks.uniform(0.82, 1)
        work.verts.new((way.x * 0.7 * out, way.y * 0.55 * out, max(way.z * 0.48 * out, -0.2)))
    hull = bmesh.ops.convex_hull(work, input=work.verts)
    loose = {item for item in hull["geom_interior"] + hull["geom_unused"] if isinstance(item, bmesh.types.BMVert)}
    bmesh.ops.delete(work, geom=list(loose), context="VERTS")
    bmesh.ops.dissolve_limit(work, angle_limit=math.radians(6), verts=work.verts, edges=work.edges)
    mesh = bpy.data.meshes.new("rock")
    work.to_mesh(mesh)
    work.free()
    made = bpy.data.objects.new("rock", mesh)
    bpy.context.scene.collection.objects.link(made)
    mesh.materials.append(stone)
    bevel(made, 0.035, 2)
    made = join("rock", 24)
    slim(made, 900)
    top = max(vertex.co.z for vertex in made.data.vertices)
    shade(made.data, lambda at, normal: 0.45 + 0.3 * at.z / top + 0.25 * max(0, normal.z) + 0.1 * noise.noise(at * 4))
    return made


def tree(seed=2):
    bark = material("bark", "#6d4a33", 0.9)
    leaf = material("leaf", "#5fa443", 0.85)
    picks = random.Random(seed)
    trunk = add(bpy.ops.mesh.primitive_cone_add, bark, vertices=10, radius1=0.2, radius2=0.09, depth=1.7, location=(0, 0, 0.85))
    rough(trunk, 0.08, 0.4, seed)
    for n in range(3):
        way = n * 2.1 + picks.uniform(-0.3, 0.3)
        add(bpy.ops.mesh.primitive_cone_add, bark, vertices=7, radius1=0.07, radius2=0.03, depth=0.8,
            location=(math.cos(way) * 0.25, math.sin(way) * 0.25, 1.5), rotation=(0.7 * math.sin(-way), 0.7 * math.cos(way), 0))
    for n in range(7):
        way = n / 6 * math.tau
        out = 0 if n == 6 else 0.52
        size = 0.72 if n == 6 else picks.uniform(0.46, 0.62)
        ball = add(bpy.ops.mesh.primitive_ico_sphere_add, leaf, subdivisions=3, radius=size,
                   location=(math.cos(way) * out, math.sin(way) * out, 2.5 if n == 6 else picks.uniform(1.85, 2.2)))
        rough(ball, 0.22, 0.4, seed + n)
        ball.scale.z = 0.85
    made = join("tree", 60)
    slim(made, 2600)
    shade(made.data, lambda at, normal: 0.4 + 0.28 * at.z / 3.1 + 0.32 * max(0, normal.z))
    return made


def lantern():
    iron = material("iron", "#3b3f4a", 0.45, 0.85)
    light = material("light", "#ffc861", 0.4, 0, 6)
    base = [(0.2, 0.04, 0.03), (0.15, 0.05, 0.075), (0.15, 0.05, 0.505), (0.21, 0.05, 0.55), (0.12, 0.08, 0.61), (0.05, 0.05, 0.67)]
    for radius, tall, at in base:
        bevel(add(bpy.ops.mesh.primitive_cylinder_add, iron, vertices=8, radius=radius, depth=tall, location=(0, 0, at)), 0.008)
    add(bpy.ops.mesh.primitive_uv_sphere_add, light, segments=16, ring_count=10, radius=0.095, location=(0, 0, 0.29)).scale.z = 1.5
    for n in range(4):
        way = math.tau * (n + 0.5) / 4
        bevel(box(iron, (0.024, 0.024, 0.42), (math.cos(way) * 0.135, math.sin(way) * 0.135, 0.29)), 0.006)
    add(bpy.ops.mesh.primitive_torus_add, iron, major_radius=0.075, minor_radius=0.013, major_segments=20, minor_segments=8, location=(0, 0, 0.75), rotation=(math.pi / 2, 0, 0))
    return join("lantern")


MODELS = {"crate": crate, "rock": rock, "tree": tree, "lantern": lantern}

# ---- commands --------------------------------------------------------------


def load(file):
    kind = os.path.splitext(file)[1].lower()
    path = os.path.abspath(file)
    if kind in (".glb", ".gltf"):
        bpy.ops.import_scene.gltf(filepath=path)
    elif kind == ".fbx":
        bpy.ops.import_scene.fbx(filepath=path)
    elif kind == ".obj":
        bpy.ops.wm.obj_import(filepath=path)
    elif kind == ".blend":
        # Scripts saved inside a downloaded .blend stay off.
        bpy.ops.wm.open_mainfile(filepath=path, use_scripts=False)
    else:
        sys.exit(f"Unknown file type {kind}")


def bounds(meshes):
    spots = [item.matrix_world @ Vector(corner) for item in meshes for corner in item.bound_box]
    return (Vector(min(s[a] for s in spots) for a in range(3)), Vector(max(s[a] for s in spots) for a in range(3)))


def clean(source, target, height=None, limit=8000):
    load(source)
    for item in list(bpy.context.scene.objects):
        if item.type in ("CAMERA", "LIGHT"):
            bpy.data.objects.remove(item)
    meshes = [item for item in bpy.context.scene.objects if item.type == "MESH"]
    if not meshes:
        sys.exit("No mesh in this file")
    total = sum(triangles(item) for item in meshes)
    rigged = any(item.type == "ARMATURE" for item in bpy.context.scene.objects)
    if total > limit:
        for item in meshes:
            if item.data.shape_keys:
                continue
            step = item.modifiers.new("Decimate", "DECIMATE")
            step.ratio = limit / total
            # Reduce before the skeleton bends it, or the joints tear.
            with bpy.context.temp_override(object=item):
                bpy.ops.object.modifier_move_to_index(modifier=step.name, index=0)
                bpy.ops.object.modifier_apply(modifier=step.name)
    low, high = bounds(meshes)
    holder = bpy.data.objects.new("model", None)
    bpy.context.scene.collection.objects.link(holder)
    for item in [item for item in bpy.context.scene.objects if item.parent is None and item is not holder]:
        item.parent = holder
    size = (height / max(0.001, high.z - low.z)) if height else 1
    holder.scale = (size, size, size)
    holder.location = (-(low.x + high.x) / 2 * size, -(low.y + high.y) / 2 * size, -low.z * size)
    for image in bpy.data.images:
        if image.size[0] > 1024 or image.size[1] > 1024:
            share = 1024 / max(image.size)
            image.scale(max(1, int(image.size[0] * share)), max(1, int(image.size[1] * share)))
    save(target)
    print(f"RIGGED {rigged}; CLIPS {[action.name for action in bpy.data.actions]}")


def preview(source, target):
    load(source)
    scene = bpy.context.scene
    meshes = [item for item in scene.objects if item.type == "MESH"]
    low, high = bounds(meshes)
    size = max(high - low) or 1
    step = size * 1.5
    # Four turned copies side by side: one picture shows every side.
    views = []
    for n, turn in enumerate((25, 115, 205, 295)):
        holder = bpy.data.objects.new(f"view{n}", None)
        scene.collection.objects.link(holder)
        for item in meshes:
            twin = item.copy()
            scene.collection.objects.link(twin)
            twin.parent = holder
            twin.matrix_parent_inverse.identity()
            twin.matrix_world = item.matrix_world.copy()
        holder.rotation_euler.z = math.radians(turn)
        holder.location = ((n - 1.5) * step, 0, 0)
        views.append(holder)
    for item in meshes:
        item.hide_render = True
    floor = material("floor", "#b9bec6", 0.9)
    add(bpy.ops.mesh.primitive_plane_add, floor, size=size * 60, location=(0, 0, low.z))
    middle = Vector((0, 0, (low.z + high.z) / 2))
    camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    camera.data.type = "ORTHO"
    camera.data.ortho_scale = step * 4.15
    camera.location = middle + Vector((0, -size * 6, size * 2.6))
    camera.rotation_euler = (middle - camera.location).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(camera)
    scene.camera = camera
    for power, turn in ((3.2, (50, 0, -35)), (0.9, (60, 0, 130))):
        sun = bpy.data.objects.new("sun", bpy.data.lights.new("sun", "SUN"))
        sun.data.energy = power
        sun.data.angle = 0.1
        sun.rotation_euler = [math.radians(angle) for angle in turn]
        scene.collection.objects.link(sun)
    scene.world = bpy.data.worlds.new("world")
    scene.world.use_nodes = True
    scene.world.node_tree.nodes["Background"].inputs[0].default_value = (0.62, 0.72, 0.85, 1)
    scene.world.node_tree.nodes["Background"].inputs[1].default_value = 0.55
    # Cycles on the processor works on a server with no screen.
    scene.render.engine = "CYCLES"
    scene.cycles.device = "CPU"
    scene.cycles.samples = 24
    scene.cycles.use_denoising = False
    scene.render.resolution_x, scene.render.resolution_y = 1400, 460
    scene.render.filepath = os.path.abspath(target)
    bpy.ops.render.render(write_still=True)
    wide, deep, tall = high - low
    print(f"PREVIEW {target}: {sum(triangles(item) for item in meshes)} triangles, {wide:.2f} wide, {tall:.2f} tall, {deep:.2f} deep, {len(meshes)} meshes")


def main():
    words = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    options = {}
    while any(word.startswith("--") for word in words):
        at = next(n for n, word in enumerate(words) if word.startswith("--"))
        options[words[at][2:]] = words[at + 1]
        del words[at : at + 2]
    if len(words) != 3 or words[0] not in ("make", "clean", "preview"):
        sys.exit(__doc__)
    command, source, target = words
    empty_scene()
    if command == "preview":
        preview(source, target)
    elif command == "clean":
        clean(source, target, float(options["height"]) if "height" in options else None, int(options.get("tris", 8000)))
    elif source == "all":
        for name, build in MODELS.items():
            empty_scene()
            build()
            save(os.path.join(target, f"{name}.glb"))
    elif source in MODELS:
        MODELS[source]()
        save(target)
    else:
        sys.exit(f"No model called {source}. There is {', '.join(MODELS)}.")


main()
