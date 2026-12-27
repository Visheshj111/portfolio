"""Build the editable Digital Atelier in Blender 4.5. See studio/README.md."""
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

section('01 | Maple furniture')
slab('Island',base,(0,-1.53,.38),6.58,.29,3.94,.55,.046)
slab('Tufted rug',rug,(-.07,-1.363,1.25),4.4,.065,1.72,.18,.023)
slab('Maple top',wood,(-.29,-.074,0),4.91,.148,1.76,.145,.032)
box('Apron',wood,(-.26,-.25,-.62),(4.43,.24,.15),.025)
for z in [-.61,.61]:
    rod('Splayed leg',wood,(-2.53,-1.39,z*1.16),(-2.38,-.13,z),.082,.132,n=8,edge=.012)
box('Drawer case',wood,(1.43,-.747,-.017),(1.13,1.235,1.49),.045)
box('Kickboard',dark,(1.43,-1.358,-.02),(1,.06,1.25),.014)
for i in range(2):
    y=-.455-i*.574
    box('Inset drawer',wood,(1.43,y,.751),(1.024,.55,.076),.026)
    box('Carved pull',dark,(1.43,y+.074,.79),(.302,.073,.028),.015)
box('Picture ledge',wood,(.08,2.106,-.82),(3.8,.103,.58),.035)
for x in [-1.35,1.51]:
    box('Hidden bracket',wood,(x,2.015,-1.02),(.13,.17,.13),.02)

section('02 | Workstation')
slab('Terminal base',ivory,(-.29,.062,-.21),1.07,.12,.91,.08,.025)
box('Back shell',honey,(-.29,.77,-.498),(1.39,1.08,.73),.185)
box('CRT housing',ivory,(-.29,.81,-.09),(1.58,1.375,.62),.135)
box('Screen recess',honey,(-.29,.895,.216),(1.34,1.035,.078),.039)
box('Glass trim',black,(-.29,.897,.25),(1.268,.957,.058),.029)
box('Monitor glass',teal,(-.29,.898,.276),(1.215,.907,.04),.02)
for i in range(13):
    for j in range(3):
        box('Side slots',honey,(.501,.67+j*.145,-.267+i*.027),(.008,.113,.011),0)
for i in range(5):
    box('Speaker grille',honey,(-.818+i*.027,.279,.223),(.011,.048,.009),0)
for i in range(3):
    x=.013+i*.11
    rod('Control dial',gold if i==2 else ivory,(x,.28,.22),(x,.28,.255),.038,edge=.005)
box('Note',mustard,(.462,1.15,.245),(.198,.235,.008),0).rotation_euler.y=.09
for x in [.419,.50]: ball('Ink',dark,(x,1.18,.252),(.01,.019,.004),n=8)
stroke('Smile',dark,[(.414,1.127,.254),(.461,1.101,.254),(.507,1.131,.254)],.007)

# Lines of syntax highlighting on both emissive screens.
def editor(x,y,z,w,h,count,colors,parent=None):
    for row in range(count):
        yy=y+h*(.45-row*.91/count)
        length=w*rng.uniform(.34,.83)
        xx=x-w*.408+(row%6)*.019
        for k in range(rng.randint(2,5)):
            span=min(length,rng.uniform(.03,.153))
            if span<.016: break
            box('Code',rng.choice(colors),(xx+span/2,yy,z),(span,h/count*.39,.004),0,parent)
            xx+=span+.014
            length-=span+.014
editor(-.29,.898,.299,1.15,.77,15,[mint,code,code])
cursor=empty('Caret',(-.746,.519,.3))
box('Cursor',mint,(0,0,0),(.046,.016,.005),0,cursor)
for i,(x,w) in enumerate([(0,.105),(.126,.17),(.317,.087)]):
    token=empty('Token'+str(i),(-.765+x,.519,.3))
    box('Input',mint if i!=1 else code,(w/2,0,0),(w,.017,.004),0,token)
stand=turn(empty('Portrait display',(1.35,0,-.46)),-.25)
slab('Monitor foot',iron,(1.35,.026,-.46),.56,.048,.45,.065,.012)
box('Post',iron,(0,.38,0),(.104,.75,.093),.018,stand)
box('Portrait bezel',black,(0,1.16,0),(1.02,1.71,.097),.046,stand)
box('Editor background',blue,(0,1.17,.05),(.946,1.587,.012),0,stand)
box('Activity bar',iron,(-.405,1.17,.06),(.092,1.565,.008),0,stand)
editor(.049,1.16,.068,.89,1.51,35,[cream,code,pink,mustard],stand)
for i,m in enumerate([orange,mustard,green]):
    ball('Window button',m,(-.407+i*.038,1.926,.068),(.011,.011,.005),stand,8)

slab('Keybed',ivory,(-.33,.061,.567),1.46,.122,.55,.061,.022)
for j in range(5):
    for i in range(15):
        if j==4 and 4<i<10: continue
        space=j==4 and i==4
        x=-.33+(i-7)*.09+(.225 if space else 0)
        box('Keycap',orange if i==14 and j==2 else cream,(x,.146,.38+j*.09),(.531 if space else .08,.067,.08),.012)
        if not space: box('Legend',honey,(x,.181,.38+j*.09),(.019,.002,.009),0)
slab('Mouse pad',black,(.836,.015,.512),.672,.029,.69,.08,.008)
ball('Mouse',cream,(.83,.076,.52),(.138,.089,.204))
box('Mouse wheel',iron,(.83,.163,.47),(.023,.012,.06),.005)

section('03 | Task light and stationery')
rod('Enamel base',orange,(-2.10,.008,-.1),(-2.10,.082,-.1),.31,.27,n=32,edge=.018)
hinges=[(-2.1,.07,-.1),(-2.1,.32,-.1),(-2.51,1.16,-.1),(-1.8,1.78,-.1)]
for a,b in zip(hinges,hinges[1:]):
    for dz in [-.045,.045]:
        rod('Lamp arm',orange,(a[0]+dz,a[1],a[2]),(b[0]+dz,b[1],b[2]),.025)
    x,y,z=b
    rod('Joint',orange,(x,y,z-.05),(x,y,z+.055),.083,edge=.01)
    rod('Bolt',iron,(x,y,z+.055),(x,y,z+.07),.029)
stroke('Cable',black,[(-2.2,.09,-.12),(-2.59,1.13,-.13),(-1.82,1.83,-.13),(-1.7,2.04,-.14),(-1.58,1.95,-.12)],.012)
rod('Socket',orange,(-1.61,1.99,-.13),(-1.46,1.72,-.08),.11,.14,n=24,edge=.022)
rod('Shade',orange,(-1.48,1.76,-.08),(-1.31,1.43,-.019),.14,.367,n=40,edge=.025)
rod('Diffuser',amber,(-1.319,1.44,-.019),(-1.302,1.418,-.016),.344,.345,n=40)
for i,(title,m) in enumerate(zip(['UX','Web Dev','Systems','Design'],[green,dark,orange,ivory])):
    y=.09+i*.17
    box('Hardback',m,(-1.565,y,.144),(.81,.16,.501),.019)
    label(title,cream if i!=3 else dark,(-1.565,y,.398),.097)
for i,m in enumerate([ivory,paper,orange,ivory,dark,cream]):
    x=-.757+i*.141
    h=[.74,.715,.73,.656,.587,.625][i]
    box('Spine',m,(x,2.16+h/2,-.812),(.135,h,.421),.013)
    for j in [.069,h-.086]:
        box('Foil',gold,(x,2.16+j,-.599),(.106,.015,.006),0)
rod('Cork coaster',honey,(1.512,0,.513),(1.512,.041,.513),.246,n=30,edge=.009)
rod('Ceramic mug',cream,(1.512,.042,.513),(1.512,.419,.513),.178,.183,n=36,edge=.015)
rod('Coffee',dark,(1.512,.419,.513),(1.512,.421,.513),.163,n=32)
stroke('Handle',cream,[(1.675,.35,.513),(1.798,.34,.513),(1.809,.192,.513),(1.68,.138,.513)],.026)
label('vj.',dark,(1.521,.239,.699),.151)
rod('Pencil cup',dark,(1.929,0,-.12),(1.929,.28,-.12),.111,.12,edge=.012)
for i,m in enumerate([orange,blue,iron,honey,dark]):
    rod('Pencil',m,(1.929,.15,-.12),(1.799+.067*i,.527+.07*sin(i*4),-.12+.08*cos(i)),.018)

section('04 | Swivel chair')
chair=turn(empty('Swivel',(-.826,-1.322,1.25)),-.41)
rod('Pneumatic lift',ivory,(0,.11,0),(0,.625,0),.073,.052,chair,24,.013)
for i in range(5):
    a=2*pi*i/5
    x,z=.538*cos(a),.538*sin(a)
    rod('Spoke',ivory,(0,.219,0),(x,.15,z),.066,.048,chair,8,.008)
    rod('Stem',black,(x,.076,z),(x,.15,z),.03,parent=chair)
    ball('Castor',black,(x,.071,z),(.075,.074,.063),chair,12)
slab('Seat cushion',cloth,(0,.612,0),1.22,.209,1.02,.248,.091).parent=chair
box('Seat pan',rust,(0,.514,.026),(1.079,.106,.879),.05,chair)
box('Upright',iron,(0,.78,.449),(.168,.47,.056),.026,chair)
back=slab('Padded back',cloth,(0,1.108,.479),1.148,.236,1.123,.206,.102)
back.parent=chair
back.rotation_euler.x=pi/2+.15
# Upholstery piping follows the rolled edges.
stroke('Piping',rust,[(-.494,.65,.521),(-.513,1.415,.648),(-.441,1.589,.677),(0,1.612,.681),(.441,1.589,.677),(.513,1.415,.648),(.494,.65,.521)],.009,chair)

section('05 | Botanicals')
def pot(x,y,z,r,h,m):
    rod('Stoneware',m,(x,y,z),(x,y+h,z),r*.87,r,n=32,edge=r*.16)
    rod('Soil',dark,(x,y+h-.012,z),(x,y+h,z),r*.88,n=24)
    rod('Foot',m,(x,y-.007,z),(x,y+.06,z),r*.71,n=24,edge=.009)

def leaf(root,length,width,angle,tilt,m,split=False):
    # Curved, folded blade with deep alternate cuts along the midrib.
    rows=36 if split else 8
    verts=[]
    faces=[]
    for i in range(rows+1):
        t=i/rows
        for j in range(7):
            u=(j-3)/3
            w=width*(.014+sin(pi*(t**.68))**.61)
            if split:
                distance=min(abs(i-c+(1 if u<0 else 0)) for c in (7,15,22,28))
                w*=1-.71*math.exp(-distance**2/.8)
            verts.append(xyz((u*w,-length*(t-.24*abs(u)**1.8*(1-t)+.07*u*u*t),length*(.23*sin(t*pi)+.18*t)-.29*width*abs(u)**1.7)))
            if i and j:
                n=len(verts)-1
                faces.append((n-8,n-1,n,n-7))
    data=bpy.data.meshes.new('Leaf')
    data.from_pydata(verts,[],faces)
    obj=part('Split leaf' if split else 'Pothos',lime if m==sage else m,root,data)
    uv=data.uv_layers.new()
    for loop in data.loops:
        row,col=divmod(loop.vertex_index,7)
        uv.data[loop.index].uv=(.01+.98*col/6,.01+.98*row/rows)
    obj.rotation_euler=(Matrix.Rotation(tilt,3,'Z') @ Matrix.Rotation(angle,3,'Y')).to_euler()
    stroke('Midrib',sage if m==pine else green,[(0,-length*t,length*(.23*sin(t*pi)+.18*t)+.005) for t in [0,.25,.5,.75,.97]],.006 if split else .003,obj)

pot(2.654,-1.37,-.16,.387,.775,ivory)
plant=empty('MonsteraRoot',(2.654,-.62,-.16))
for i,(x,y,z,angle) in enumerate([(2.62,1.62,-.37,1.12),(2.61,1.22,-.07,-.87),(2.82,.88,.078,1.04),(2.67,.81,.16,-.43),(2.77,.41,.07,1.29),(2.62,.33,.22,-.68),(2.66,.15,.13,.28)]):
    stroke('Petiole',green,[(2.64+.06*cos(i),-.62,-.18),(2.64+.09*sin(i),y*.55-.25,-.146),(x,y,z)],.019)
    leaf((x,y,z),.89 if i<4 else .69,.382 if i<4 else .291,angle,-.3+.2*sin(i*3.8),pine if i%3 else green,True)
rig_since(plant)
for x,y,z,r in [(-1.25,2.63,-.803,.38),(-2.454,.266,.466,.275)]:
    pot(x,y-r*.88,z,r,r*.88,honey if y>1 else cream)
    vine=empty('ShelfVine' if y>1 else 'DeskVine',(x,y,z))
    for i in range(17):
        a=i*2.4
        leaf((x+r*.6*cos(a),y+.09*sin(i*4.1),z+r*.59*sin(a)),r*rng.uniform(.97,1.48),r*.42,rng.uniform(-1.4,1.4),a,[sage,green,pine][i%3])
    for j in range(3):
        start=x+(j-1)*.192
        h=[1.65,1.16,.86][j] if y<1 else [.74,1.14,.68][j]
        endZ=z+r+.28
        stroke('Runner',green,[(x,y,z),(start,y+.07,endZ-.126),(start-.125,y-h*.44,endZ),(start-.144,y-h,endZ+.044)],.009)
        for i in range(6):
            t=i/6
            leaf((start-.156*sqrt(t),y-h*t,endZ-.06+.09*t),r*.82,r*.32,(-1)**i*.61,.21*cos(i*4),sage if (i+j)%2 else green)

    rig_since(vine)

section('06 | Shelf keepsakes')
box('Frame',wood,(1.365,2.535,-.821),(.667,.754,.081),.021)
box('Mat',paper,(1.365,2.535,-.769),(.571,.656,.028),.01)
for i in range(4):
    a=pi*.25+i*pi*.5
    petal=ball('Marigold',orange,(1.365+.125*cos(a),2.535+.125*sin(a),-.75),(.116,.078,.012))
    petal.rotation_euler.y=-a

# Little studio mascot, in a ribbed cap and the owner's monogram.
for x in [.311,.519]:
    ball('Shoes',dark,(x,2.206,-.742),(.105,.056,.12))
    rod('Leg',black,(x,2.205,-.771),(x,2.338,-.77),.075)
    ball('Sleeve',ivory,(.415+(x-.415)*1.96,2.396,-.774),(.074,.093,.09))
    ball('Hands',honey,(.415+(x-.415)*2.08,2.345,-.704),(.051,.059,.05))
rod('Hoodie',cream,(.415,2.284,-.773),(.415,2.516,-.773),.178,.148,n=20,edge=.04)
label('vj.',dark,(.415,2.385,-.602),.092)
ball('Face',honey,(.415,2.647,-.757),(.25,.222,.21),n=24)
for x in [.332,.498]:
    ball('Eyes',black,(x,2.634,-.557),(.024,.044,.016))
stroke('Grin',dark,[(.387,2.58,-.555),(.413,2.57,-.555),(.442,2.58,-.555)],.006)
ball('Beanie',cloth,(.415,2.78,-.757),(.27,.176,.226),n=24)
rod('Hat cuff',orange,(.415,2.725,-.757),(.415,2.801,-.757),.276,.269,n=24,edge=.02)
for i in range(19):
    a=pi*i/18
    stroke('Rib',rust,[(.415+.26*cos(a),2.798,-.757+.222*sin(a)),(.415+.21*cos(a),2.872,-.757+.18*sin(a)),(.415+.06*cos(a),2.948,-.757+.051*sin(a))],.005)

section('07 | Ginger cat')
ginger=material('Tabby markings','b9662e',.89)
chest=empty('CatChest',(1.19,-1.33,1.43))
ball('Haunch',fur,(1.194,-1.119,1.431),(.465,.239,.334),n=28)
ball('Shoulder',fur,(.896,-1.116,1.416),(.292,.196,.259),n=20)
for i in range(4):
    x=1.02+.126*i
    d=sqrt(1-((x-1.194)/.465)**2)
    stroke('Stripe',ginger,[(x-.017,-1.119+.236*d,1.431),(x+.033,-1.119+.19*d,1.431+.191*d),(x,-1.119+.104*d,1.431+.297*d)],.016)
rig_since(chest)
for x in [.657,.875]: ball('Sock',cream,(x,-1.284,1.652),(.139,.067,.091))
stroke('Tail',fur,[(1.52,-1.161,1.26),(1.655,-1.205,1.529),(1.483,-1.253,1.763),(1.054,-1.262,1.807)],.074)
for i in range(3):
    ball('Tail ring',ginger,(1.153+.128*i,-1.261,1.809-i*.012),(.027,.074,.074))
ball('Tail tip',cream,(1.025,-1.262,1.808),(.106,.077,.075))
head=empty('CatHead',(.871,-1.21,1.472))
ball('Head',fur,(-.119,.118,.099),(.235,.195,.208),head,24)
for side in [-1,1]:
    x=-.119+side*.146
    rod('Ear',fur,(x,.232,.095),(x+side*.065,.391,.066),.084,.011,head,12,.01)
    rod('Ear lining',pink,(x,.255,.146),(x+side*.057,.364,.098),.046,.007,head,10)
    ball('Cheek',cream,(-.119+side*.053,.055,.286),(.07,.06,.039),head)
    for j in range(2):
        stroke('Whisker',cream,[(-.119+side*.082,.059+j*.015,.317),(-.119+side*.164,.068+j*.027,.324),(-.119+side*.25,.051+j*.033,.31)],.0025,head)
    stroke('Brow stripe',ginger,[(-.119+side*.084,.269,.223),(-.119+side*.042,.196,.286)],.012,head)
ball('Nose',pink,(-.119,.085,.322),(.031,.021,.015),head)
eyes=empty('CatEyes',(-.119,.129,.29),head)
for side in [-1,1]: ball('Eye',dark,(side*.095,0,0),(.028,.043,.018),eyes)

section('08 | Studio lights and camera')
def look_at(obj,point):
    obj.rotation_euler=(xyz(point)-obj.location).to_track_quat('-Z','Y').to_euler()

for name,point,power,size,color in [
    ('Window',(4,6,4),830,4,(1,.78,.51)),
    ('Bounce',(-4,2,3),310,5,(1,.84,.65)),
    ('Edge',(1,4,-3),520,3,(1,.89,.65))]:
    data=bpy.data.lights.new(name,'AREA')
    data.energy=power
    data.shape='DISK'
    data.size=size
    data.color=color
    light=bpy.data.objects.new(name,data)
    collection.objects.link(light)
    light.location=xyz(point)
    look_at(light,(0,0,0))

camera=bpy.data.objects.new('Atelier portrait',bpy.data.cameras.new('Portrait lens'))
collection.objects.link(camera)
camera.location=xyz((4.33,2.74,12.65))
camera.data.lens=65
look_at(camera,(0,.62,.31))
scene.camera=camera
scene.render.resolution_x=1400
scene.render.resolution_y=1160
scene.render.film_transparent=True
scene.render.engine='CYCLES'
scene.cycles.samples=32
scene.cycles.use_denoising=True
scene.world=bpy.data.worlds.new('Daylight')
scene.world.color=(.4,.32,.24)
bpy.context.preferences.filepaths.save_version=0
bpy.context.view_layer.update()
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            area.spaces.active.region_3d.view_perspective='CAMERA'
            area.spaces.active.overlay.show_overlays=False
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Digital Atelier.blend'),compress=True)
