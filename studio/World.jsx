import React, { Suspense, useLayoutEffect, useState } from 'react'
import { MeshoptDecoder } from 'three/addons/libs/meshopt_decoder.module.js'
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js'
import { stops } from './stops.js'
import { Canvas, extend, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CatmullRomCurve3, Vector3 } from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { screenTexture } from './screens.js'
import StudioEffects from './StudioEffects.jsx'

extend({ RoundedBoxGeometry })

gsap.registerPlugin(ScrollTrigger)

const curve = key => new CatmullRomCurve3(stops.map(stop => new Vector3(...stop[key])))
const path = curve('eye')
const focus = curve('target')

function CameraRig({ onStop }) {
  const { get, size } = useThree()

  useLayoutEffect(() => {
    const { camera, invalidate } = get()
    const aim = new Vector3()
    const playhead = { progress: 0 }
    function renderPose() {
      const segments = stops.length - 1
      const phase = playhead.progress * segments * 2 * Math.PI
      // Slow down near each display without snapping or trapping scroll.
      const t = playhead.progress - 0.65 * Math.sin(phase) / (segments * 2 * Math.PI)
      path.getPoint(t, camera.position)
      camera.position.z += (1 - Math.cos(phase)) * 0.95
      focus.getPoint(t, aim)
      camera.lookAt(aim)
      onStop(Math.round(playhead.progress * segments))
      invalidate()
    }

    // Keep a minimum horizontal field of view on narrow screens.
    camera.zoom = Math.min(1, size.width / size.height / 1.22)
    camera.updateProjectionMatrix()
    const tween = gsap.to(playhead, {
      progress: 1,
      ease: 'none',
      onUpdate: renderPose,
      scrollTrigger: { start: 0, end: 'max', scrub: 0.35 },
    })
    renderPose()
    return () => {
      tween.scrollTrigger.kill()
      tween.kill()
      ScrollTrigger.clearScrollMemory()
    }
  }, [get, size.width, size.height, onStop])

  return null
}

function Desk() {
  const { scene } = useLoader(GLTFLoader, '/desk.glb', loader => loader.setMeshoptDecoder(MeshoptDecoder))
  useLayoutEffect(() => {
    scene.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = true
    })
  }, [scene])
  return <primitive object={scene} />
}

function Display({ stop, compact }) {
  const [width, height, depth] = stop.size
  const [screen] = useState(() => screenTexture(stop.id, width / height, compact))
  useLayoutEffect(() => () => screen.dispose(), [screen])
  return (
    <group position={stop.target}>
      <mesh>
        <roundedBoxGeometry args={[...stop.size, 2, .11]} />
        <meshStandardMaterial color="#ffe4be" />
      </mesh>
      <mesh position={[0, 0, depth / 2]}>
        <roundedBoxGeometry args={[width - .12, height - .12, .065, 2, .03]} />
        <meshStandardMaterial color="#392825" />
      </mesh>
      <mesh position={[0, 0, depth / 2 + .034]}>
        <planeGeometry args={[width - .2, height - .2]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, -height / 2 - .17, 0]}>
        <roundedBoxGeometry args={[.44, .4, .23, 1, .04]} />
        <meshStandardMaterial color="#88543a" />
      </mesh>
      <mesh position={[0, -height / 2 - .39, 0]}>
        <roundedBoxGeometry args={[1.36, .14, .73, 2, .069]} />
        <meshStandardMaterial color="#ee642b" />
      </mesh>
    </group>
  )
}

export default function World({ onStop, onReady }) {
  const [query] = useState(() => matchMedia('(max-width: 800px), (pointer: coarse)'))
  const [compact, setCompact] = useState(query.matches)
  useLayoutEffect(() => {
    const update = () => setCompact(query.matches)
    query.addEventListener('change', update)
    return () => query.removeEventListener('change', update)
  }, [query])
  return (
      <Canvas shadows dpr={[1, compact ? 1.25 : 1.5]} flat frameloop="demand" camera={{ fov: 45 }}>
        <CameraRig onStop={onStop} />
        <fog attach="fog" args={['#ffddb0', 8.35, 12]} />
        <hemisphereLight args={['#ffefdb', '#ffc89a', 1.14]} />
        <pointLight position={[-0.87, 1.08, 0.32]} color="#ff9c42" intensity={0.78} distance={2.4} />
        <directionalLight position={[-4, 6, 4]} color="#ffe9cf" intensity={2.55}
          castShadow key={String(compact)} shadow-mapSize={compact ? [512, 512] : [1024, 1024]} shadow-normalBias={0.012}
          shadow-camera-left={-2.5} shadow-camera-right={2.5}
          shadow-camera-top={2.5} shadow-camera-bottom={-2.5} />
        <directionalLight position={[3, 3, -4]} color="#fff2df" intensity={1.65} />
        <Suspense fallback={null}>
          <Desk />
          <StudioEffects compact={compact} onReady={onReady} />
        </Suspense>
        {stops.slice(1).map(stop => <Display compact={compact} key={stop.id + compact} stop={stop} />)}
      </Canvas>
  )
}
