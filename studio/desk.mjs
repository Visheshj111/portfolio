import { NodeIO } from '@gltf-transform/core'
import { ALL_EXTENSIONS } from '@gltf-transform/extensions'
import { meshopt } from '@gltf-transform/functions'
import { MeshoptEncoder } from 'meshoptimizer'

await MeshoptEncoder.ready
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder })
const model = await io.read('art/atelier.raw.glb')
const names = model.getRoot().listNodes().map(node => node.getName())
for (const name of ['CatHead', 'CatEyes', 'CatChest', 'MonsteraRoot', 'ShelfVine', 'DeskVine',
  'Caret', 'Token0', 'Token1', 'Token2']) {
  if (!names.includes(name)) throw new Error('Missing pivot ' + name)
}
console.log(names.length, 'nodes;', model.getRoot().listTextures().length, 'textures')
await model.transform(meshopt({ encoder: MeshoptEncoder, level: 'high' }))
await io.write('public/desk.glb', model)
