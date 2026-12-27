import { mkdir } from 'node:fs/promises'
import { NodeIO } from '@gltf-transform/core'
import { EXTMeshoptCompression, KHRMeshQuantization } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'
import * as T from 'three'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { mergeGeometries, mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js'
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js'

// GLTFExporter uses the browser FileReader API even for a texture-free GLB.
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer()
    this.onloadend()
  }
}

let parts = new Map()
const ivory = 0xffe4ba, orange = 0xe95420, ink = 0x36251f, wood = 0xd58c52
const mint = 0x70ffcc, glow = 0xffbf64
function add(shape, color, x, y, z, rz = 0, ry = 0) {
  const g = shape.index ? shape.toNonIndexed() : shape
  g.deleteAttribute('uv')
  g.rotateZ(rz).rotateY(ry).translate(x, y, z)
  if (!parts.has(color)) parts.set(color, [])
  parts.get(color).push(g)
}
function box(color, x, y, z, w, h, d, r = 0) {
  add(r ? new RoundedBoxGeometry(w,h,d,1,r) : new T.BoxGeometry(w,h,d), color, x,y,z)
}
function cylinder(color,x,y,z,top,bottom,height,angle=0) {
  add(new T.CylinderGeometry(top,bottom,height,32),color,x,y,z,angle)
}
function oval(color,x,y,z,w,h,d,angle=0,turn=0) {
  add(new T.SphereGeometry(1,12,8).scale(w,h,d),color,x,y,z,angle,turn)
}

// Two tiers of maple framing a woven oval rug.
box(wood,0,-1.57,.48,4.48,.23,3.57,.115)
box(0xebaa67,0,-1.475,.48,4.46,.08,3.55,.04)
for (const [i,color] of [ivory,orange,ivory,0xebaa67,ivory].entries()) {
  add(new T.CylinderGeometry(1,1,.018,56).scale(1.85-i*.14,1,.96-i*.078),color,0,-1.428+i*.009,1.08)
}
box(wood,0,-.15,0,3.65,.16,1.55,.06)
for (const z of [-.53,.53]) box(ink,-1.53,-.84,z,.12,1.25,.12,.025)
box(wood,1.19,-.84,0,.93,1.25,1.27,.05)
for (let i=0;i<3;i++) {
  box(0xebaa67,1.19,-.45-i*.38,.65,.84,.35,.07,.025)
  box(ink,1.19,-.45-i*.38,.7,.24,.035,.05,.015)
}

// Retro terminal, inset display, ventilation and a luminous pixel prompt.
box(0xb49680,0,.01,-.23,1.03,.16,.64,.04)
box(ivory,0,.68,-.24,1.56,1.25,.84,.11)
box(ink,0,.72,.175,1.36,.94,.09,.045)
box(0x103239,0,.72,.22,1.23,.82,.05,.025)
for (let i=0;i<5;i++) box(ink,-.51+i*.067,.16,.18,.03,.07,.018)
box(orange,.54,.16,.19,.15,.06,.04,.015)
for (let i=0;i<5;i++) box(mint,-.34+(.12-Math.abs(i-2)*.06),.88-i*.065,.25,.072,.072,.01)
box(mint,.035,.61,.25,.32,.064,.01)
box(ivory,-.03,-.013,.49,1.27,.11,.42,.035)
for(let i=0;i<3;i++) for(let j=0;j<12;j++)
  box(j===11 ? orange : 0xb8a599,-.57+j*.099,.056,.36+i*.117,.082,.042,.088)
oval(ivory,.86,-.01,.46,.113,.08,.18)

// Articulated lamp and a small planter.
cylinder(orange,-1.36,-.025,0,.24,.26,.09)
cylinder(ink,-1.52,.45,0,.034,.034,1,.34)
cylinder(orange,-1.36,1.21,0,.04,.04,.88,-.85)
oval(orange,-1.69,.925,0,.09,.09,.09)
cylinder(orange,-1.01,1.38,0,.14,.31,.37,.45)
cylinder(glow,-.926,1.206,0,.282,.282,.015,.45)
cylinder(ivory,1.31,.15,-.23,.28,.2,.44)
cylinder(ink,1.31,.37,-.23,.25,.25,.015)
for(let i=0;i<9;i++) {
  const a=i*2.4, s=i%3
  oval([0x42885d,0x78ae58,0x28564a][s],1.31+.15*Math.cos(a),.56+s*.08,-.23-.15*Math.sin(a),.102,.37,.055,-1.05+s*.35,a)
}

// Coffee cup with a curved handle.
cylinder(orange,1.38,.1,.4,.15,.13,.34)
cylinder(ink,1.38,.27,.4,.13,.13,.01)
add(new T.TorusGeometry(.089,.024,8,20),orange,1.53,.11,.4)

// Upholstered swivel chair, turned toward the keyboard.
const chairX = -.54, chairZ = 1.17
cylinder(ink,chairX,-1.02,chairZ,.052,.062,.59)
for (let i=0;i<5;i++) {
  const a=i*2*Math.PI/5, dx=Math.cos(a), dz=-Math.sin(a)
  add(new T.BoxGeometry(.49,.058,.065),ink,chairX+.23*dx,-1.26,chairZ+.23*dz,0,a)
  oval(ink,chairX+.45*dx,-1.327,chairZ+.45*dz,.073,.068,.07)
}
add(new RoundedBoxGeometry(1.07,.24,.88,3,.118),orange,chairX,-.665,chairZ,0,-.42)
add(new RoundedBoxGeometry(.12,.65,.08,1,.035),ink,-.73,-.43,1.595,0,-.42)
add(new RoundedBoxGeometry(1.02,.81,.225,2,.112),orange,-.737,-.15,1.575,0,-.42)
for (const dx of [-.24,.24]) oval(0xb63f12,-.787+dx*.91,-.1,1.686+dx*.41,.033,.033,.018,0,-.42)

// Floating shelf, books with foil details, trailing ivy and framed print.
box(wood,-.04,1.77,-.83,3.48,.1,.52,.04)
for (const [i,color] of [orange,ivory,0x28564a,0xebaa67,ink,orange].entries()) {
  const x=-.72+i*.143, h=[.61,.55,.74,.69,.66,.5][i]
  box(color,x,1.82+h/2,-.8,.137,h,.36,.018)
  for(const y of [.08,h-.075]) box(wood,x,1.82+y,-.616,.119,.019,.009)
}
box(ink,.978,2.245,-.89,.86,.85,.075,.03)
box(ivory,.978,2.245,-.845,.79,.78,.03,.012)
for(let i=0;i<6;i++) {
  const a=i*Math.PI/3
  oval(orange,.978+.16*Math.cos(a),2.245+.16*Math.sin(a),-.823,.145,.073,.015,a)
}
cylinder(ivory,-1.29,1.985,-.81,.25,.2,.33)
for(let i=0;i<10;i++) {
  const a=i*2.4
  oval(i%2?0x42885d:0x78ae58,-1.29+.17*Math.cos(a),2.22+.08*Math.cos(a*3),-.81-.17*Math.sin(a),.095,.235,.06,-1.04,a)
}
for(let i=0;i<8;i++)
  oval(i%2?0x42885d:0x78ae58,-1.49+.065*Math.cos(i*3),2.1-.115*i,-.541,.078,.14,.045,i%2?.6:-.6)

// A curled-up ginger cat. Face the viewer and tuck the paws under the chin.
const ginger=0xe08a43
oval(ginger,1.185,-1.193,1.24,.47,.219,.314)
for(const dx of [-1,1]) oval(ivory,.90+dx*.12,-1.337,1.585,.103,.058,.087)
const furniture = parts
const head = parts = new Map()
oval(ginger,.884,-1.178,1.42,.243,.212,.218)
for (const dx of [-1,1]) {
  add(new T.ConeGeometry(.102,.215,12),ginger,.884+.147*dx,-.971,1.421,-dx*.235)
  oval(ivory,.9+dx*.042,-1.248,1.626,.057,.048,.026)
}
oval(ink,.9,-1.221,1.653,.026,.016,.014)
const eyes = parts = new Map()
for(const dx of [-1,1]) oval(ink,.895+dx*.092,-1.184,1.621,.029,.042,.019)
parts = furniture
for (let i=0;i<3;i++) oval(0xb63f12,1.17+i*.118,-1.025,1.29,.024,.05,.134)
const tail = new T.CatmullRomCurve3([[1.53,-1.19,1.15],[1.64,-1.234,1.42],[1.46,-1.292,1.595],[1.19,-1.312,1.62]].map(v=>new T.Vector3(...v)))
add(new T.TubeGeometry(tail,14,.075,10),ginger,0,0,0)
oval(ivory,1.19,-1.312,1.62,.091,.074,.075)

const scene = new T.Scene()
function assemble(parent, pieces, origin = new T.Vector3()) {
  for (const [color, list] of pieces) {
    const material = new T.MeshStandardMaterial({ color, roughness: color===wood ? .53 : .78 })
    if ([mint,glow].includes(color)) material.emissive.setHex(color).multiplyScalar(1.9)
    const geometry = mergeVertices(mergeGeometries(list))
    geometry.translate(-origin.x, -origin.y, -origin.z)
    parent.add(new T.Mesh(geometry, material))
  }
}
assemble(scene, furniture)
// Keep the neck and eyelids in local coordinates so they can move independently.
const neck = new T.Group()
neck.name = 'CatHead'
neck.position.set(1.01,-1.21,1.32)
scene.add(neck)
assemble(neck, head, neck.position)
const lids = new T.Group()
lids.name = 'CatEyes'
const center = new T.Vector3(.895,-1.184,1.621)
lids.position.copy(center).sub(neck.position)
neck.add(lids)
assemble(lids, eyes, center)
const data = await new GLTFExporter().parseAsync(scene, { binary:true })
await mkdir('public', { recursive:true })
await MeshoptEncoder.ready
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const model = await io.readBinary(new Uint8Array(data))
await model.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
await io.write('public/desk.glb', model)
