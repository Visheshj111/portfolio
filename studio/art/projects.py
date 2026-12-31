"""Build four editable miniatures. Local origin is the center of each preview."""
from pathlib import Path
import sys
sys.path.insert(0, str(Path(__file__).resolve().parent))
from kit import *

petrol=material('Petrol','175060',.34,.17)
steel=material('Storm blue','406776',.36,.24)
aqua=material('Signal','3dffe4',.3,0,1.6)
coral=material('Persimmon','d4572f',.36)
sand=material('Sandstone','e9ad6c')
spruce=material('Fir','226454')
leaf=material('Juniper','549268')
lavender=material('Iris','9988c9')
ink=material('Indigo','413b65')
brass=material('Satin gold','f1ac4f',.3,.38)
glass=material('Glacier','75c4ca',.2,.18)

def start(name):
    section(name)
    return empty(name,(0,0,0))

def finish(root,index):
    rig_since(root)
    root.location.x=7*index

def disc(name,m,x,y,z,r,d=.05):
    return rod(name,m,(x,y,z-d/2),(x,y,z+d/2),r,n=48,edge=min(.018,d*.2))

def ring(name,m,x,y,z,r,gauge):
    p=stroke(name,m,[(x+r*cos(i*pi/16),y+r*sin(i*pi/16),z) for i in range(32)],gauge)
    p.data.splines[0].use_cyclic_u=True

# Stacked edge routers, patch cords and a traffic indicator above the console.
root=start('queueshield')
slab('Network floor',petrol,(0,-1.77,0),5.65,.27,2.16,.32,.055)
slab('Light strip',aqua,(0,-1.88,0),5.54,.044,2.12,.31,.018)
slab('Lower shell',black,(0,-1.96,0),5.48,.13,2.06,.3,.044)
for side in [-1,1]:
    x=side*2.21
    pulse=empty('Incoming' if side<0 else 'Outgoing',(x,0,.35))
    ball('Packet',mint,(0,0,0),(.034,.052,.043),pulse)
    box('Rack',steel,(x,-.04,-.33),(.91,3.2,1.02),.096)
    box('Faceplate',black,(x,-.04,.18),(.803,3.02,.07),.04)
    for i in range(9):
        y=1.22-i*.312
        box('Router',petrol,(x,y,.235),(.732,.259,.117),.03)
        for k in range(5):
            box('Vent',black,(x-.26+k*.067,y,.298),(.034,.133,.02),.009)
        for k in range(2):
            disc('Link',amber if (i+k)%4==0 else aqua,x+.15+k*.117,y,.303,.033,.023)
    for i,m in enumerate([aqua,orange,steel]):
        stroke('Patch',m,[(x-.15*side,-1.3,.32),(x-.25*side,-1.53,.83-i*.13),
               (side*(1.38-i*.23),-1.58,.87-i*.12),(side*(1.12-i*.22),-1.35,.12)],.032)
    for i in range(2):
        stroke('Uplink',steel if i else orange,[(x+i*.12,1.52,-.25),(x,1.91-i*.14,-.26),
               (1.46*side,1.91-i*.14,-.25),(1.12*side,1.21,-.21)],.045)
box('Console foot',petrol,(0,-1.45,0),(2.63,.4,.62),.056)
box('Status rail',black,(0,1.53,-.18),(2.1,.53,.37),.11)
for i in range(15):
    box('Budget',aqua if i<11 else coral,((i-7)*.117,1.55,.02),(.068,.24,.045),.015)
finish(root,0)

# A time dial, token stacks and a brass hourglass surrounding the usage meter.
root=start('claude')
disc('Dial',coral,0,.08,-.58,2.18,.25)
disc('Enamel',paper,0,.08,-.43,2.04,.09)
ring('Rim',brass,0,.08,-.36,2.04,.048)
ring('Inner track',sand,0,.08,-.35,1.63,.016)
for i in range(60):
    a=i*pi/30
    major=i%5==0
    rod('Minute',rust if major else sand,(1.94*sin(a),.08+1.94*cos(a),-.34),
        ((1.71 if major else 1.83)*sin(a),.08+(1.71 if major else 1.83)*cos(a),-.34),.031 if major else .015)
for a in [-1.04,1.25]:
    hand=empty('Hour' if a<0 else 'MinuteArm',(0,.08,-.27))
    rod('Hand',coral,(0,.08,-.27),(1.66*sin(a),.08+1.66*cos(a),-.27),.043)
    disc('Tip',brass,1.66*sin(a),.08+1.66*cos(a),-.25,.093)
    rig_since(hand)
slab('Clock base',rust,(0,-1.81,.08),4.82,.24,1.94,.54,.075)
slab('Trim',brass,(0,-1.695,.08),4.7,.05,1.81,.5,.02)
box('Cradle',coral,(0,-1.55,0),(2.24,.26,.67),.09)
for x,z,count in [(-1.77,.13,7),(-1.36,.52,4),(-1.96,.61,2)]:
    for i in range(count):
        y=-1.66+i*.115
        rod('Token',brass if i%3 else coral,(x,y,z),(x,y+.112,z),.288,n=32,edge=.021)
        rod('Coin edge',sand,(x,y+.047,z),(x,y+.065,z),.291,n=32)
for y in [-1.66,-.36]:
    rod('Cap',brass,(1.64,y,.33),(1.64,y+.095,.33),.426,n=32,edge=.025)
for i in range(3):
    x,z=1.64+.36*cos(2*pi*i/3),.33+.36*sin(2*pi*i/3)
    rod('Column',brass,(x,-1.62,z),(x,-.32,z),.031)
for sign in [-1,1]:
    rod('Sand bulb',glass,(1.64,-.96,.33),(1.64,-.96+sign*.58,.33),.053,.315,n=32,edge=.035)
rod('Sand',sand,(1.64,-1.53,.33),(1.64,-1.27,.33),.321,.21,n=32)
finish(root,1)

# Roadside log board and a tractor trailer passing through alpine foothills.
root=start('eld')
slab('Earth',rust,(0,-1.8,.05),5.98,.32,2.62,.44,.09)
slab('Verge',leaf,(0,-1.64,.05),6,.16,2.64,.44,.05)
slab('Highway',black,(0,-1.545,.73),5.89,.067,.91,.17,.021)
lane=empty('Lane',(0,0,0))
for i in range(-7,8):
    box('Lane stripe',paper,(i*.372,-1.506,1.034),(.2,.012,.038),0,lane)
for x in [-1.5,1.5]:
    box('Timber',wood,(x,-1.17,0),(.21,.82,.29),.031)
disc('Sun',material('Sunset','ffac42',.6,0,.55),1.33,1.54,-1.46,.73,.13)
for x,y,r,m in [(-1.66,2.06,1.42,spruce),(-.45,2.53,1.58,steel),(.66,1.88,1.24,leaf)]:
    rod('Mountain',m,(x,-.71,-1.38),(x,y,-1.38),r,0,n=7)
    rod('Snow',cream,(x,y-(y+.71)*.27,-1.38),(x,y+.02,-1.38),r*.279,0,n=7)
for x,y,z in [(-2.42,1.06,-.52),(-2.59,.16,.12),(2.43,.82,-.62),(2.6,-.1,-.12),(2.24,-.48,.16)]:
    rod('Trunk',dark,(x,-1.59,z),(x,-.87,z),.069)
    for i in range(3):
        rod('Pine',spruce if i!=1 else leaf,(x,-1.18+i*(y+1.18)*.24,z),(x,-1.18+(i*.24+.52)*(y+1.18),z),.431-.064*i,0,n=9)
truck=empty('Truck',(0,0,0))
box('Trailer',cream,(-.56,-1.105,.711),(1.38,.505,.496),.052)
for i in range(13):
    box('Rib',ivory,(-1.17+i*.1,-1.1,.962),(.022,.402,.014),.005)
box('Chassis',iron,(-.19,-1.33,.71),(2.04,.133,.443),.034)
box('Cab',orange,(.463,-1.12,.71),(.524,.553,.513),.063)
box('Window',petrol,(.506,-1.027,.719),(.38,.226,.534),.031)
box('Hood',orange,(.802,-1.223,.71),(.306,.239,.495),.036)
box('Bumper',ivory,(.945,-1.317,.71),(.083,.094,.536),.022)
disc('Headlight',amber,.89,-1.212,.963,.039)
box('Door handle',iron,(.397,-1.218,.974),(.09,.022,.013),.006)
box('Exhaust',iron,(.184,-1.003,.918),(.052,.421,.051),.015)
for i in range(6):
    box('Reflector',orange,(-1.15+i*.23,-1.316,.971),(.114,.029,.014),.005)
for i,x in enumerate([-1.04,-.76,.225,.743]):
    wheel=empty('Wheel'+str(i),(x,-1.38,.727))
    disc('Tire',black,x,-1.38,.727,.134,.56)
    disc('Hubcap',ivory,x,-1.38,1.012,.068,.025)
    box('Spoke',iron,(x,-1.38,1.027),(.108,.025,.012),.005)
    rig_since(wheel)
rig_since(truck)
finish(root,2)

# A portable lead-management office with index cards, tabs and a pencil cup.
root=start('olivier')
slab('Writing desk',wood,(0,-1.54,.03),5.74,.256,2.53,.41,.067)
slab('Blotter',ink,(0,-1.398,.24),4.02,.047,1.94,.18,.019)
slab('Notebook',lavender,(0,-1.29,.5),3.62,.132,1.4,.105,.045)
for row in range(4):
    for i in range(14):
        box('Key',paper if i!=13 else coral,((i-6.5)*.215,-1.201,.354+.138*row),(.19,.047,.112),.017)
box('Touchpad',ink,(0,-1.223,1.019),(.94,.012,.286),.005)
for x,y,m in [(-1.37,1.45,coral),(-.46,1.74,lavender),(.48,1.51,leaf),(1.38,1.67,sand)]:
    box('Folder',m,(x,y-.56,-.65),(.964,1.16,.087),.049)
    box('Index tab',m,(x-.23,y,-.65),(.482,.25,.086),.044)
    box('Tab label',paper,(x-.23,y+.024,-.6),(.289,.046,.017),.008)
for i,m in enumerate([ink,lavender,coral]):
    box('Archive',m,(-2.219,-1.19+i*.419,-.39),(.848,.416,1.12),.046)
    box('Label holder',brass,(-2.219,-1.19+i*.419,.194),(.47,.197,.054),.016)
    box('File label',paper,(-2.219,-1.19+i*.419,.225),(.382,.118,.016),.007)
    label(['01','02','03'][i],dark,(-2.219,-1.19+i*.419,.24),.099)
for x,y,s in [(-2.09,.67,.15),(2.101,.51,-.16)]:
    card=empty('LeftContact' if x<0 else 'RightContact',(x,y,.18))
    box('Card',paper,(0,0,0),(1.055,.7,.068),.033,card)
    ball('Avatar',lavender,(-.25,.077,.04),(.097,.097,.017),card)
    ball('Avatar',ink,(-.25,-.101,.04),(.16,.086,.017),card)
    for i in range(3):
        box('Details',ink if not i else lavender,(.171,.107-i*.108,.04),(.407-i*.044,.042,.012),.005,card)
    card.rotation_euler.y=s
rod('Pencil pot',coral,(2.271,-1.411,.15),(2.271,-.69,.15),.291,.335,n=32,edge=.027)
rod('Opening',dark,(2.271,-.695,.15),(2.271,-.68,.15),.283,n=32)
for i,m in enumerate([lavender,brass,spruce,ink]):
    x=2.27+(i-1.5)*.202
    y=-.127+.115*(i%2)
    rod('Pencil',m,(2.27+(i-1.5)*.087,-.82,.12),(x,y,.12),.053,n=6)
    rod('Point',ivory,(x,y,.12),(x+.038*(i-1.5),y+.127,.12),.053,0,n=6)
finish(root,3)

bpy.context.preferences.filepaths.save_version=0
bpy.context.view_layer.update()
bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'Project Worlds.blend'),compress=True)
