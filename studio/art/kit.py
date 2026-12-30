"""Shared modeling tools for the studio in Blender 4.5. See studio/README.md."""
import bpy, bmesh, math, random
import numpy as np
from math import sin, cos, pi, sqrt
from mathutils import Vector, Matrix
from pathlib import Path

ROOT = Path(__file__).resolve().parent
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
rng = random.Random(31)
noise = np.random.default_rng(31)
# Author in the same right-handed Y-up coordinates as the camera rig.
def xyz(v):
    x,y,z = v
    return Vector((x,-z,y))

def section(name):
    global collection
    collection = bpy.data.collections.new(name)
    scene.collection.children.link(collection)

def material(name, color, rough=.62, metal=0, light=0, pixels=None):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    tree=m.node_tree
    shader=tree.nodes.get("Principled BSDF")
    rgb=tuple((int(color[i:i+2],16)/255)**2.2 for i in (0,2,4))+(1,)
    m.diffuse_color=rgb
    shader.inputs['Base Color'].default_value=rgb
    shader.inputs['Roughness'].default_value=rough
    shader.inputs['Metallic'].default_value=metal
    if light:
        shader.inputs['Emission Color'].default_value=rgb
        shader.inputs['Emission Strength'].default_value=light
    if pixels is not None:
        h,w,_=pixels.shape
        img=bpy.data.images.new(name,w,h,alpha=False)
        rgba=np.ones((h,w,4),dtype=np.float32)
        rgba[:,:,:3]=np.clip(pixels,0,255)/255
        img.pixels.foreach_set(rgba.ravel())
        img.pack()
        tex=tree.nodes.new('ShaderNodeTexImage')
        tex.image=img
        tex.location=(-560,230)
        tree.links.new(tex.outputs[0],shader.inputs['Base Color'])
    return m

# Seamless maple rings and yarn variation, stored as portable texture maps.
v,u=np.mgrid[:512,:512]/512.
wave=2*pi*(v+.007*np.sin(2*pi*u+4*np.sin(v*2*pi))+.003*np.sin(u*4*pi+v*32*pi))
grain=7*np.sin(37*wave+1.3*np.sin(84*wave))+4*np.sin(84*wave)+5*np.cos(9*wave)+noise.normal(0,3,u.shape)
def shade(x,y,sx,sy):
    return np.exp(-((u-x)/sx)**2-((v-y)/sy)**2)
floorAO=1-.38*shade(.72,.594,.12,.21)-.35*shade(.91,.56,.07,.13)-.22*shade(.162,.61,.087,.25)-.22*shade(.5,.53,.46,.28)
base=material('Maple platform','e5ac74',.6,pixels=([233,175,115]+grain[:,:,None])*floorAO[:,:,None])
rugAO=1-.45*shade(.78,.39,.15,.133)-.27*shade(.33,.50,.19,.26)
wood=material('Honey maple','e5ac74',.46,pixels=[224,161,102]+grain[:,:,None])
weave=noise.normal(0,19,u.shape)+7*np.sin(2*pi*104*u)*np.cos(2*pi*104*v)
loops=13*np.sin(2*pi*(66*u+38*v))*np.sin(2*pi*(66*u-38*v))
cloth=material('Tangerine boucle','e96023',.94,pixels=([227,92,31]+(weave*1.25+loops)[:,:,None])[::2,::2])
rugPattern=((u-.52)**2/.215+(v-.5)**2/.196)
stripe=(rugPattern>.64)&(rugPattern<1)&((u<.29)|((u>.64)&(v<.65)))
rug=material('Loop pile rug','fff0d5',1,pixels=(np.where(stripe[:,:,None],[207,74,20],[244,219,183])+weave[:,:,None])*rugAO[:,:,None])
hair=noise.normal(0,22,(128,128,1))
fur=material('Honey tabby','ea9a51',.94,pixels=[241,160,87]+.6*hair+.4*np.roll(hair,1,axis=1))
cream=material('Warm porcelain','fff1d7',.29)
ivory=material('ABS ivory','ead4aa')
honey=material('Biscuit','c59460')
rust=material('Burnt sienna','aa4616')
orange=material('Vermilion lacquer','e54311',.26)
dark=material('Walnut','402317')
black=material('Charcoal','232126')
iron=material('Gunmetal','555253',.32,.64)
gold=material('Brushed brass','dea261',.32,.65)
green=material('Olive','5b722a')
sage=material('Pothos','93ab39')
def foliage(name, rgb):
    x,y=u[::4,::4],v[::4,::4]
    edge=abs(2*x-1)
    vein=np.exp(-110*np.sin(pi*(6*y-1.45*edge**1.5))**2)
    variation=.68+.29*y+.22*edge+.19*vein+.35*np.exp(-850*(x-.5)**2)
    return material(name,'537526',.39,pixels=np.array(rgb)*variation[:,:,None])
pine=foliage('Monstera',[62,113,36])
lime=foliage('New growth',[148,175,53])
mustard=material('Sticky note','ffca46')
teal=material('Terminal','122a26',.28)
blue=material('Editor','202633',.34)
mint=material('Phosphor','7affbf',.5,0,1.65)
amber=material('Bulb','ffcb72',.25,0,1.85)
pink=material('Blush','ed9277')
paper=material('Paper','fff1cc')
code=material('Source','9bdacc',.4,0,.5)

def empty(name,pos,parent=None):
    obj=bpy.data.objects.new(name,None)
    collection.objects.link(obj)
    obj.location=xyz(pos)
    obj.parent=parent
    return obj

def rig_since(pivot):
    # Attach newly modeled parts without moving their world-space geometry.
    for obj in list(collection.objects)[collection.objects.find(pivot.name)+1:]:
        if not obj.parent:
            obj.location -= pivot.location
            obj.parent = pivot

def part(name,mat,pos,mesh,bevel=0,parent=None,smooth=True):
    obj=bpy.data.objects.new(name,mesh)
    collection.objects.link(obj)
    obj.location=xyz(pos)
    obj.parent=parent
    mesh.materials.append(mat)
    if smooth:
        for face in mesh.polygons: face.use_smooth=True
    if bevel:
        mod=obj.modifiers.new('Soft edges','BEVEL')
        mod.width=bevel
        mod.segments=3 if bevel>.024 else 1
        mod.harden_normals=True
        obj.modifiers.new('Weighted normals','WEIGHTED_NORMAL')
    if mat in (wood,cloth,rug,fur,base):
        uv=mesh.uv_layers.new()
        for f in mesh.polygons:
            axis=max(range(3),key=lambda i: abs(f.normal[i]))
            for j in f.loop_indices:
                x,y,z=mesh.vertices[mesh.loops[j].vertex_index].co
                if mat==rug: a,b=x/4.4+.5,y/1.72+.5
                elif mat==base: a,b=x/6.58+.5,y/3.94+.5
                else:
                    scale=2.2 if mat==wood else 1.64
                    a,b=(y,z) if axis==0 else (x,z) if axis==1 else (x,y)
                    a,b=a/scale+.5,b/scale+.5
                uv.data[j].uv=(a,b)
    return obj

def mesh(name,mat,pos,bm,**kw):
    data=bpy.data.meshes.new(name)
    bm.to_mesh(data)
    bm.free()
    return part(name,mat,pos,data,**kw)

def box(name,mat,pos,dims,r=.012,parent=None):
    bm=bmesh.new()
    bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=tuple(map(abs,xyz(dims))),verts=list(bm.verts))
    return mesh(name,mat,pos,bm,bevel=min(r,min(dims)*.485),parent=parent,smooth=r>0)

def ball(name,mat,pos,r,parent=None,n=16):
    bm=bmesh.new()
    bmesh.ops.create_uvsphere(bm,u_segments=n,v_segments=max(6,n//2),radius=1)
    bmesh.ops.scale(bm,vec=tuple(map(abs,xyz(r))),verts=list(bm.verts))
    return mesh(name,mat,pos,bm,parent=parent)

def rod(name,mat,a,b,r,top=None,parent=None,n=16,edge=0):
    bm=bmesh.new()
    vec=xyz(b)-xyz(a)
    bmesh.ops.create_cone(bm,cap_ends=True,segments=n,radius1=r,radius2=r if top is None else top,depth=vec.length)
    obj=mesh(name,mat,tuple((x+y)/2 for x,y in zip(a,b)),bm,bevel=edge,parent=parent)
    obj.rotation_euler=vec.to_track_quat('Z','Y').to_euler()
    for f in obj.data.polygons: f.use_smooth=len(f.vertices)==4
    return obj

def stroke(name,mat,points,r,parent=None):
    data=bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    data.bevel_depth=r
    data.bevel_resolution=1
    data.resolution_u=3
    spline=data.splines.new('BEZIER')
    spline.bezier_points.add(len(points)-1)
    for pt,v in zip(spline.bezier_points,points):
        pt.co=xyz(v)
        pt.handle_left_type=pt.handle_right_type='AUTO'
    obj=bpy.data.objects.new(name,data)
    data.materials.append(mat)
    collection.objects.link(obj)
    obj.parent=parent
    return obj

def label(text,mat,pos,size):
    data=bpy.data.curves.new(text,'FONT')
    data.body=text
    data.align_x='CENTER'
    data.align_y='CENTER'
    data.size=size
    data.resolution_u=3
    data.materials.append(mat)
    obj=bpy.data.objects.new(text,data)
    obj.location=xyz(pos)
    obj.rotation_euler.x=pi/2
    collection.objects.link(obj)
    return obj

def turn(o,angle):
    o.rotation_euler.z=angle
    return o

def slab(name,mat,pos,w,h,d,r,lip):
    # Rounded footprint with a separate, smaller roll on the upper edge.
    contour=[]
    for i,(a,b) in enumerate([(1,1),(-1,1),(-1,-1),(1,-1)]):
        for j in range(9):
            angle=pi/2*(i+j/8)
            contour.append((a*(w/2-r)+r*cos(angle),b*(d/2-r)+r*sin(angle)))
    n=len(contour)
    verts=[(x,y,z) for z in [-h/2,h/2] for x,y in contour]
    faces=[tuple(reversed(range(n))),tuple(range(n,2*n))]
    faces.extend((i,(i+1)%n,(i+1)%n+n,i+n) for i in range(n))
    data=bpy.data.meshes.new(name)
    data.from_pydata(verts,[],faces)
    return part(name,mat,pos,data,bevel=lip)
