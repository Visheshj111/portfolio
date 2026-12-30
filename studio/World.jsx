import React, { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { projectStops, stops } from './stops.js'
import { Canvas, extend, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CatmullRomCurve3, Vector3 } from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { screenTexture, screenShader } from './screens.js'
import Letter from './Letter.jsx'
import StudioEffects from './StudioEffects.jsx'

extend({ RoundedBoxGeometry })

gsap.registerPlugin(ScrollTrigger)

const curve = key => new CatmullRomCurve3(stops.map(stop => new Vector3(...stop[key])))
const path = curve('eye')
const focus = curve('target')
const sunOffset = new Vector3(6.3, 5, 3.8)

function CameraRig({ onStop, controls, card, sun }) {
  const { get, size } = useThree()

  useLayoutEffect(() => {
    const { camera, invalidate } = get()
    const aim = new Vector3()
    const playhead = { progress: 0 }
    const offset = { x: 0, y: 0 }
    const portrait = matchMedia('(max-aspect-ratio: 1/1)').matches
    const baseZoom = Math.min(1, size.width / size.height / 1.22)
    const deskZoom = Math.min(1.91, 1.43 * size.width / size.height)
    const fine = matchMedia('(hover: hover) and (pointer: fine)')
    const targets = [
      new Vector3(-.4, 2.47, -.62),
      new Vector3(1.365, 2.535, -.74),
      new Vector3(-1.44, 1.695, -.015),
      new Vector3(-.29, .894, .29),
      new Vector3(-.33, .15, .58),
      new Vector3(1.045, -1.116, 1.52),
    ]
    const point = new Vector3()
    function placeControls() {
      const layer = controls.current
      if (!layer) return
      layer.inert = playhead.progress * (stops.length - 1) > .3
      if (layer.inert) return
      camera.updateMatrixWorld()
      const unit = size.height * camera.zoom / 10.65
      layer.style.setProperty('--unit', unit + 'px')
      layer.classList.toggle('tight', unit < 62)
      targets.forEach((target, i) => {
        point.copy(target).project(camera)
        const button = layer.children[i]
        button.style.left = (point.x + 1) * 50 + '%'
        button.style.top = (1 - point.y) * 50 + '%'
      })
    }
    function renderPose() {
      const segments = stops.length - 1
      const phase = playhead.progress * segments * 2 * Math.PI
      // Glide out of each stop, lift over the gap, then settle square to the next screen.
      const travel = (1 - Math.cos(phase)) / 2
      const t = playhead.progress - 0.83 * Math.sin(phase) / (segments * 2 * Math.PI)
      path.getPoint(t, camera.position)
      const arc = Math.sin(phase * .5) * travel
      camera.position.z += 3.1 * travel
      camera.position.y += .57 * travel + .22 * arc
      focus.getPoint(t, aim)
      if (sun.current) {
        sun.current.target.position.copy(aim)
        sun.current.target.updateMatrixWorld()
        sun.current.position.copy(aim).add(sunOffset)
      }
      aim.y -= .08 * travel
      aim.x += .34 * Math.sin(phase) * travel
      const weight = Math.max(0, 1 - playhead.progress * segments)
      camera.position.x += offset.x * weight
      camera.position.y += offset.y * weight
      // Leave room under the display for the preview button without resizing the canvas.
      const arrival = Math.max(0, 1 - (1 - playhead.progress) * segments * 2)
      const reveal = arrival * arrival * (3 - 2 * arrival)
      card.current?.position.setY(.07 + 1.23 * reveal)
      const framing = portrait ? Math.min(t * segments, 1) * (1 - reveal) : 0
      const intro = Math.max(0, 1 - t * segments)
      camera.zoom = (baseZoom + (deskZoom - baseZoom) * intro) * (1 - .15 * framing)
      const fog = get().scene.fog
      if (fog) {
        fog.near = 8.35 + intro * 6.75 + travel * 2
        fog.far = 12 + intro * 7.5 + travel * 3
      }
      const lift = portrait ? .073 * framing : .047 * (1 - intro) * (1 - reveal)
      camera.setViewOffset(size.width, size.height, 0, size.height * lift, size.width, size.height)
      camera.lookAt(aim)
      camera.rotateZ(.012 * arc)
      placeControls()
      onStop(Math.round(playhead.progress * segments))
      invalidate()
    }

    function move(x, y) {
      gsap.to(offset, { x, y, duration: .55, ease: 'power2.out', overwrite: true, onUpdate: renderPose })
    }
    function follow(event) {
      if (!document.querySelector('dialog[open]') && fine.matches && event.pointerType === 'mouse' && playhead.progress < .25) {
        move((event.clientX / innerWidth - .5) * .58, (.5 - event.clientY / innerHeight) * .38)
      }
    }
    function center() { move(0, 0) }
    window.addEventListener('pointermove', follow)
    document.documentElement.addEventListener('pointerleave', center)

    const tween = gsap.to(playhead, {
      progress: 1,
      ease: 'none',
      onUpdate: renderPose,
      scrollTrigger: { start: 0, end: 'max', scrub: 0.48 },
    })
    renderPose()
    return () => {
      window.removeEventListener('pointermove', follow)
      document.documentElement.removeEventListener('pointerleave', center)
      gsap.killTweensOf(offset)
      tween.scrollTrigger.kill()
      tween.kill()
      ScrollTrigger.clearScrollMemory()
    }
  }, [get, size.width, size.height, onStop, controls, card])

  return null
}

function useDeskMotion(scene, animate, compact, invalidate) {
  const elapsed = useRef(0)
  useLayoutEffect(() => {
    if (!animate) return
    const [chest, plant, shelf, desk, caret, ...words] =
      ['CatChest', 'MonsteraRoot', 'ShelfVine', 'DeskVine', 'Caret', 'Token0', 'Token1', 'Token2']
        .map(name => scene.getObjectByName(name))
    let timer, previous
    function tick() {
      const now = performance.now()
      elapsed.current += Math.min(now - previous, 150) / 1000
      previous = now
      const t = elapsed.current
      chest.scale.y = 1 + .033 * (1 - Math.cos(t * 1.95))
      const breeze = .7 * Math.sin(.91 * t) + .3 * Math.sin(1.71 * t)
      plant.rotation.z = .021 * breeze
      plant.rotation.x = .011 * Math.sin(t * .87)
      shelf.rotation.z = .037 * Math.sin(.94 * t - .6)
      desk.rotation.z = .026 * Math.sin(.87 * t - 1.1)

      // Type in bursts, hold the finished line, then erase it.
      const phase = t % 8
      const typed = Math.min(19, Math.max(0, Math.floor(Math.min((phase - 1) * 6, (7.5 - phase) * 17))))
      const widths = [5, 8, 4]
      let start = 0
      words.forEach((word, i) => {
        word.visible = typed > start
        word.scale.x = Math.min(1, Math.max(.001, (typed - start) / widths[i]))
        start += widths[i] + 1
      })
      caret.position.x = -.734 + typed * .02125
      caret.visible = (typed > 0 && typed < 19) || phase % 1 < .62
      invalidate()
      timer = setTimeout(tick, compact ? 100 : 60)
    }
    function sync() {
      clearTimeout(timer)
      if (document.hidden) return
      previous = performance.now()
      tick()
    }
    sync()
    document.addEventListener('visibilitychange', sync)
    return () => {
      clearTimeout(timer)
      document.removeEventListener('visibilitychange', sync)
    }
  }, [animate, compact, invalidate, scene])
}

function Desk({ awake, animate, compact }) {
  const initialized = useRef(false)
  const invalidate = useThree(state => state.invalidate)
  const { scene } = useLoader(GLTFLoader, '/desk.glb', loader => loader.setMeshoptDecoder(MeshoptDecoder))
  useDeskMotion(scene, animate, compact, invalidate)
  useLayoutEffect(() => {
    scene.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = true
    })
  }, [scene])
  useLayoutEffect(() => {
    const head = scene.getObjectByName('CatHead')
    const eyes = scene.getObjectByName('CatEyes')
    const animation = gsap.timeline({ onUpdate: invalidate })
    animation.to(head.position, { y: awake ? -1.10 : -1.21, duration: .45, ease: 'power2.inOut' }, 0)
      .to(head.rotation, { x: awake ? -.31 : 0, y: awake ? .25 : 0, z: awake ? -.14 : 0, duration: .55 }, 0)
      .to(eyes.scale, { y: awake ? 1 : .22, x: awake ? 1 : 1.45, duration: .2 }, 0)
    if (awake) animation.to(eyes.scale, { y: .15, yoyo: true, repeat: 1, duration: .085 }, .8)
    if (!initialized.current) animation.progress(1)
    initialized.current = true
    return () => animation.kill()
  }, [scene, awake, invalidate])
  return <primitive object={scene} />
}

// Keep the screenshots and navigation available if the optional scenery fails.
class SceneryBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? null : this.props.children }
}

function ProjectWorlds() {
  const { scene } = useLoader(GLTFLoader, '/projects.glb', loader => loader.setMeshoptDecoder(MeshoptDecoder))
  useLayoutEffect(() => {
    for (const stop of projectStops) {
      scene.getObjectByName(stop.id).position.fromArray(stop.target)
    }
    scene.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = true
    })
  }, [scene])
  return <primitive object={scene} />
}

function Display({ stop, ready }) {
  const [width, height, depth] = stop.size
  const [preview, setPreview] = useState(null)
  const invalidate = useThree(state => state.invalidate)
  useLayoutEffect(() => {
    if (!ready) return
    let loaded
    let disposed = false
    screenTexture(stop.id).then(texture => {
      if (disposed) return texture.dispose()
      loaded = texture
      setPreview(texture)
      invalidate()
    }).catch(() => {
      // A missing preview should not block the desk or project links.
      if (!disposed) console.warn('Could not load preview for', stop.id)
    })
    return () => {
      disposed = true
      loaded?.dispose()
    }
  }, [stop.id, ready, invalidate])
  return (
    <group position={[stop.target[0], stop.target[1] + (stop.elevation ?? 0), stop.target[2]]}>
      <mesh castShadow={stop.id !== 'claude'} receiveShadow>
        <roundedBoxGeometry args={[...stop.size, 2, .11]} />
        <meshStandardMaterial color={stop.shell} roughness={.36} />
      </mesh>
      <mesh position={[0, 0, depth / 2]}>
        <roundedBoxGeometry args={[width - .12, height - .12, .065, 2, .03]} />
        <meshStandardMaterial color="#392825" />
      </mesh>
      <mesh position={[0, 0, depth / 2 + .034]}>
        <planeGeometry args={[width - .2, height - .2]} />
        {preview ? <shaderMaterial {...screenShader} uniforms={{ preview: { value: preview } }} /> : <meshBasicMaterial color="#251d1a" />}
      </mesh>
    </group>
  )
}

export default function World({ onStop, onReady, ready, controls, night, awake, animate }) {
  const card = useRef(null)
  const sun = useRef(null)
  const [query] = useState(() => matchMedia('(max-width: 800px), (pointer: coarse)'))
  const [compact, setCompact] = useState(query.matches)
  useLayoutEffect(() => {
    const update = () => setCompact(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [query])
  return (
      <Canvas shadows="percentage" dpr={[1, compact ? 1.25 : 1.5]} flat frameloop="demand" camera={{ fov: 45 }}>
        <CameraRig onStop={onStop} controls={controls} card={card} sun={sun} />
        <fog attach="fog" args={[night ? '#24233d' : '#ffddb0', 8.35, 12]} />
        <hemisphereLight args={night ? ['#91a6ff', '#c38266', .87] : ['#fff5e5', '#ffc597', 1.14]} />
        <pointLight position={[-1.19, 1.17, .19]} color="#ffaf52" intensity={night ? 2.1 : .24} distance={3.5} />
        <directionalLight ref={sun} color={night ? '#afbdff' : '#fff0d5'} intensity={night ? .8 : 3.05}
          shadow-radius={compact ? 1.8 : 3.6}
          castShadow key={String(compact)} shadow-mapSize={compact ? [512, 512] : [1024, 1024]} shadow-normalBias={0.012}
          shadow-camera-left={-4} shadow-camera-right={4}
          shadow-camera-top={4} shadow-camera-bottom={-4} />
        <directionalLight position={[-3, 3, -4]} color={night ? "#869cff" : "#ffe2b0"} intensity={night ? 2.9 : 1.4} />
        <Suspense fallback={null}>
          <Desk awake={awake} animate={animate} compact={compact} />
          <StudioEffects compact={compact} night={night} onReady={onReady} />
        </Suspense>
        <Letter position={stops.at(-1).target} card={card} night={night} />
        {ready && <SceneryBoundary><Suspense fallback={null}><ProjectWorlds /></Suspense></SceneryBoundary>}
        {projectStops.map(stop => <Display ready={ready} key={stop.id} stop={stop} />)}
      </Canvas>
  )
}
