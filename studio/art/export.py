import bpy
from pathlib import Path

ROOT = Path(__file__).resolve().parent
scene = bpy.context.scene

# Combine only the export copy. Preserve the original parts and modifiers in the blend.
def export():
    deps=bpy.context.evaluated_depsgraph_get()
    sources=[obj for obj in scene.objects if obj.type in ('MESH','CURVE','FONT')]
    batches={}
    for obj in sources:
        parent=obj.parent
        while parent and parent.name not in ('CatHead','CatEyes'):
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
    for obj in scene.objects:
        if obj.type=='MESH' or obj.name in ('CatHead','CatEyes'): obj.select_set(True)
    bpy.ops.export_scene.gltf(filepath=str(ROOT/'atelier.raw.glb'),export_format='GLB',use_selection=True,
        export_image_format='JPEG', export_jpeg_quality=73,export_animations=False,export_cameras=False,export_lights=False)
export()
