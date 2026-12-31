import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'

await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const projects = process.argv.includes('--projects')
const model = await io.read(projects ? 'art/projects.raw.glb' : 'art/atelier.raw.glb')
const names = model.getRoot().listNodes().map(node => node.getName())
const pivots = projects
  ? ['queueshield', 'claude', 'eld', 'olivier', 'Incoming', 'Outgoing', 'Hour', 'MinuteArm',
    'Lane', 'Truck', 'Wheel0', 'Wheel1', 'Wheel2', 'Wheel3', 'LeftContact', 'RightContact']
  : ['CatHead', 'CatEyes', 'CatChest', 'MonsteraRoot', 'ShelfVine', 'DeskVine',
    'Caret', 'Token0', 'Token1', 'Token2']
for (const name of pivots) {
  if (!names.includes(name)) throw new Error('Missing pivot ' + name)
}
console.log(names.length, 'nodes;', model.getRoot().listTextures().length, 'textures')
await model.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
await io.write(projects ? 'public/projects.glb' : 'public/desk.glb', model)
