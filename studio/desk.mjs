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

const parts = new Map()
const ivory = 0xffe4ba, orange = 0xe95420, ink = 0x242337, wood = 0xc77d49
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
  add(new T.SphereGeometry(1,16,10).scale(w,h,d),color,x,y,z,angle,turn)
}

// Circular plinth, walnut desktop, drawer unit and legs.
cylinder(ink,0,-1.53,0,2.18,2.12,.14)
cylinder(0x515370,0,-1.47,0,2.15,2.17,.04)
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

const scene = new T.Scene()
for (const [color, list] of parts) {
  const material = new T.MeshStandardMaterial({ color, roughness:.72 })
  if ([mint,glow].includes(color)) material.emissive.setHex(color)
  scene.add(new T.Mesh(mergeVertices(mergeGeometries(list)), material))
}
const data = await new GLTFExporter().parseAsync(scene, { binary:true })
await mkdir('public', { recursive:true })
await MeshoptEncoder.ready
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const model = await io.readBinary(new Uint8Array(data))
await model.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
await io.write('public/desk.glb', model)
