import bpy
from math import cos, sin, sqrt
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from pathlib import Path

ROOT = Path(__file__).resolve().parent
scene = bpy.context.scene
projects = 'queueshield' in scene.objects
pivots = {'CatHead','CatEyes','CatChest','MonsteraRoot','ShelfVine','DeskVine',
          'Caret','Token0','Token1','Token2'}
if projects:
    pivots = {'queueshield','claude','eld','olivier','Incoming','Outgoing','Hour',
              'MinuteArm','Lane','Truck','Wheel0','Wheel1','Wheel2','Wheel3',
              'LeftContact','RightContact'}

def bake_contacts(objects):
    """Bake nearby occlusion into vertex colors, keeping direct lights dynamic."""
    vertices, faces = [], []
    for obj in objects:
        offset = len(vertices)
        vertices.extend(obj.matrix_world @ v.co for v in obj.data.vertices)
        faces.extend(tuple(offset + i for i in p.vertices) for p in obj.data.polygons)
    tree = BVHTree.FromPolygons(vertices, faces)
    samples = []
    for i in range(32):
        r = sqrt((i + .5) / 32)
        a = i * 2.399963
        samples.append(Vector((r*cos(a), r*sin(a), sqrt(1-r*r))))
    for obj in objects:
        mesh = obj.data
        mat = mesh.materials[0].name
        if mat in ('Bulb','Phosphor','Source','Terminal','Editor'): continue
        colors = mesh.color_attributes.new(name='Contact', type='BYTE_COLOR', domain='POINT')
        rotation = obj.matrix_world.to_3x3()
        for v in mesh.vertices:
            n = (rotation @ v.normal).normalized()
            start = obj.matrix_world @ v.co + n * .005
            align = n.to_track_quat('Z','Y')
            occlusion = 0
            for ray in samples:
                distance = tree.ray_cast(start, align @ ray, .48)[3]
                if distance is not None:
                    occlusion += (1-distance/.48)**2
            factor = 1 - .87 * occlusion / len(samples)
            colors.data[v.index].color = (factor, factor**1.15, factor**1.32, 1)

# Combine only the export copy. Preserve the original parts and modifiers in the blend.
def export():
    deps=bpy.context.evaluated_depsgraph_get()
    sources=[obj for obj in scene.objects if obj.type in ('MESH','CURVE','FONT')]
    batches={}
    for obj in sources:
        parent=obj.parent
        while parent and parent.name not in pivots:
            parent=parent.parent
        mat=obj.data.materials[0]
        data=bpy.data.meshes.new_from_object(obj.evaluated_get(deps),depsgraph=deps)
        transform=obj.matrix_world.copy()
        if parent: transform=parent.matrix_world.inverted() @ transform
        data.transform(transform)
        copy=bpy.data.objects.new('Web '+mat.name,data)
        copy.parent=parent
        scene.collection.objects.link(copy)
        batches.setdefault((mat,parent),[]).append(copy)
    for obj in sources: bpy.data.objects.remove(obj,do_unlink=True)
    for group in batches.values():
        if len(group)==1: continue
        with bpy.context.temp_override(active_object=group[0],selected_editable_objects=group):
            bpy.ops.object.join()
    bpy.ops.object.select_all(action='DESELECT')
    bpy.context.view_layer.update()
    bake_contacts([obj for obj in scene.objects if obj.type=='MESH'])
    for obj in scene.objects:
        if obj.type=='MESH' or obj.name in pivots: obj.select_set(True)
    output = 'projects.raw.glb' if projects else 'atelier.raw.glb'
    bpy.ops.export_scene.gltf(filepath=str(ROOT/output),export_format='GLB',use_selection=True,
        export_vertex_color='ACTIVE', export_image_format='JPEG', export_jpeg_quality=82,
        export_animations=False,export_cameras=False,export_lights=False)
export()
