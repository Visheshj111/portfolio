import React, { Suspense, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CatmullRomCurve3, Vector3 } from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

const stops = [
  { id: 'intro', target: [0, 0, 0], eye: [2.7, 2.05, 6.2] },
  { id: 'queueshield', target: [7, 0, -2], eye: [5.6, 0.7, 3], size: [3.6, 2, 0.42], color: '#90afff' },
  { id: 'claude', target: [14, 0.3, -3], eye: [15.6, 0, 2.8], size: [1.8, 2.9, 0.4], color: '#ff956a' },
  { id: 'uptime', target: [21, 0, -1], eye: [19.4, 1.3, 4.5], size: [4, 1.9, 0.45], color: '#90afff' },
  { id: 'candle', target: [28, 0, 0], eye: [28, 0, 5], size: [3, 2.2, 0.5], color: '#ff8554' },
]

const curve = key => new CatmullRomCurve3(stops.map(stop => new Vector3(...stop[key])))
const path = curve('eye')
const focus = curve('target')

function CameraRig() {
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
    }
  }, [get, size.width, size.height])

  return null
}

function Desk() {
  const { scene } = useLoader(GLTFLoader, '/desk.glb')
  useLayoutEffect(() => {
    scene.traverse(object => {
      if (object.isMesh) object.castShadow = object.receiveShadow = true
    })
  }, [scene])
  return <primitive object={scene} />
}

function Display({ stop }) {
  const [width, height, depth] = stop.size
  return (
    <group position={stop.target}>
      <mesh>
        <boxGeometry args={stop.size} />
        <meshLambertMaterial color={stop.color} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.25, 0]}>
        <boxGeometry args={[width + 0.35, 0.5, depth + 0.45]} />
        <meshLambertMaterial color="#414b65" />
      </mesh>
    </group>
  )
}

createRoot(document.getElementById('root')).render(
  <main style={{ height: `${stops.length * 100}dvh` }}>
    <div style={{ position: 'sticky', top: 0, height: '100dvh' }}>
      <Canvas shadows frameloop="demand" camera={{ fov: 45 }}>
        <CameraRig />
        <ambientLight intensity={0.65} />
        <directionalLight position={[-4, 6, 4]} color="#ffdfb5" intensity={3.5}
          castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.012}
          shadow-camera-left={-2.5} shadow-camera-right={2.5}
          shadow-camera-top={2.5} shadow-camera-bottom={-2.5} />
        <directionalLight position={[3, 3, -4]} color="#82b6ff" intensity={3} />
        <Suspense fallback={null}><Desk /></Suspense>
        {stops.slice(1).map(stop => <Display key={stop.id} stop={stop} />)}
      </Canvas>
    </div>
  </main>,
)
