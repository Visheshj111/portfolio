import { useLayoutEffect, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { HalfFloatType, Vector2, WebGLRenderTarget } from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

// Keep R3F's on-demand loop. Only composite when the camera or assets change.
export default function StudioEffects({ onReady, compact, night }) {
  const composer = useRef(null)
  const glow = useRef(null)
  const rendered = useRef(false)
  const { gl, scene, camera, size, viewport, invalidate } = useThree()

  useLayoutEffect(() => {
    if (compact || !gl.extensions.has('EXT_color_buffer_float')) return
    const target = new WebGLRenderTarget(1, 1, {
      type: HalfFloatType,
      samples: Math.min(4, gl.capabilities.maxSamples),
    })
    const pipeline = new EffectComposer(gl, target)
    const render = new RenderPass(scene, camera)
    const bloom = new UnrealBloomPass(new Vector2(1, 1), 0.16, 0.31, 1.32)
    const output = new OutputPass()
    pipeline.addPass(render)
    pipeline.addPass(bloom)
    pipeline.addPass(output)
    composer.current = pipeline
    glow.current = bloom
    return () => {
      glow.current = null
      composer.current = null
      bloom.dispose()
      output.dispose()
      pipeline.dispose()
    }
  }, [gl, scene, camera, compact])

  useLayoutEffect(() => {
    if (glow.current) glow.current.strength = night ? .16 : .065
    invalidate()
  }, [night, compact, invalidate])

  useLayoutEffect(() => {
    composer.current?.setPixelRatio(Math.min(viewport.dpr, 1.5))
    composer.current?.setSize(size.width, size.height)
    invalidate()
  }, [size.width, size.height, viewport.dpr, invalidate, compact])

  useFrame((state, delta) => {
    if (composer.current) composer.current.render(delta)
    else state.gl.render(state.scene, state.camera)
    if (!rendered.current) {
      rendered.current = true
      onReady(true)
    }
  }, 1)
  return null
}
