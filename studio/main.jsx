import React, { Suspense, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { Canvas, useLoader, useThree } from '@react-three/fiber'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { CatmullRomCurve3, Vector3 } from 'three'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

import { profile, projects } from '../lib/portfolio.ts'
import resume from '../public/resume.pdf?url'
import '@fontsource-variable/fraunces/index.css'
import '@fontsource-variable/manrope/index.css'
import { screenTexture } from './screens.js'
import StudioEffects from './StudioEffects.jsx'
import './studio.css'

gsap.registerPlugin(ScrollTrigger)

const stops = [
  { id: 'intro', target: [0, 0, 0], eye: [2.7, 2.05, 6.2] },
  { id: 'queueshield', target: [7, 0, -2], eye: [5.6, 0.7, 3], size: [3.6, 2, 0.42], color: '#90afff' },
  { id: 'claude', target: [14, 0.3, -3], eye: [15.6, 0, 2.8], size: [1.8, 2.9, 0.4], color: '#ff956a' },
  { id: 'eld', target: [21, 0, -1], eye: [19.4, 1.3, 4.5], size: [4, 1.9, 0.45], color: '#90afff' },
  { id: 'olivier', target: [28, 0, 0], eye: [28, 0, 5], size: [3, 2.2, 0.5], color: '#ff8554' },
]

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
    }
  }, [get, size.width, size.height, onStop])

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
  const [screen] = useState(() => screenTexture(stop.id, width / height))
  useLayoutEffect(() => () => screen.dispose(), [screen])
  return (
    <group position={stop.target}>
      <mesh>
        <boxGeometry args={stop.size} />
        <meshLambertMaterial color={stop.color} />
      </mesh>
      <mesh position={[0, 0, depth / 2 + 0.005]}>
        <planeGeometry args={[width - .13, height - .13]} />
        <meshBasicMaterial map={screen} toneMapped={false} />
      </mesh>
      <mesh position={[0, -height / 2 - 0.25, 0]}>
        <boxGeometry args={[width + 0.35, 0.5, depth + 0.45]} />
        <meshLambertMaterial color="#414b65" />
      </mesh>
    </group>
  )
}

class SceneBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <a className="loader" href="#projects">3D unavailable · View projects →</a> : this.props.children
  }
}

function Scene({ onStop }) {
  const [ready, setReady] = useState(false)
  return (
    <SceneBoundary>
      <div className="stage" aria-hidden="true" data-ready={ready}>
        <World onStop={onStop} onReady={setReady} />
      </div>
      {!ready && <div className="loader" role="status"><span className="mark">vj<b>.</b></span>Loading studio</div>}
    </SceneBoundary>
  )
}

function World({ onStop, onReady }) {
  return (
      <Canvas shadows flat frameloop="demand" camera={{ fov: 45 }}>
        <CameraRig onStop={onStop} />
        <fog attach="fog" args={['#39282a', 6.7, 12]} />
        <hemisphereLight args={['#ffefdb', '#9a8eb0', 0.76]} />
        <pointLight position={[-0.87, 1.08, 0.32]} color="#ff9c42" intensity={0.78} distance={2.4} />
        <directionalLight position={[-4, 6, 4]} color="#ffdfb5" intensity={2.65}
          castShadow shadow-mapSize={[1024, 1024]} shadow-normalBias={0.012}
          shadow-camera-left={-2.5} shadow-camera-right={2.5}
          shadow-camera-top={2.5} shadow-camera-bottom={-2.5} />
        <directionalLight position={[3, 3, -4]} color="#82b6ff" intensity={2.55} />
        <Suspense fallback={null}>
          <Desk />
          <StudioEffects onReady={onReady} />
        </Suspense>
        {stops.slice(1).map(stop => <Display key={stop.id} stop={stop} />)}
      </Canvas>
  )
}
const featured = stops.slice(1).map(stop => projects.find(project => project.id === stop.id))

function External({ href, children, className }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children} <span aria-hidden="true">↗</span></a>
}

function Header({ plain }) {
  return (
    <header>
      <a className="mark" href="#home" onClick={() => window.scrollTo(0, 0)} aria-label="Vishesh Jangid home">vj<b>.</b></a>
      <nav aria-label="Portfolio">
        <a href="#projects">Projects</a>
        <External href={profile.github}>GitHub</External>
        <External href={resume}>Résumé</External>
      </nav>
      <a className="toggle" href={plain ? '#home' : '#projects'}>{plain ? 'View 3D' : 'Skip 3D'}</a>
    </header>
  )
}

function ProjectCopy({ project }) {
  return (
    <>
      <div className="label">Project {project.number} / {project.category}</div>
      <h2>{project.name}<b>.</b></h2>
      <p>{project.description}</p>
      <div className="stack">{project.stack.join(' · ')}</div>
      <div className="actions">
        <External className="primary" href={project.repository}>Source code</External>
        {project.live && <External href={project.live.href}>{project.live.label}</External>}
      </div>
    </>
  )
}

function Intro({ plain }) {
  return (
    <>
      <div className="label">Full-stack developer · {profile.location}</div>
      <h1>{profile.name}<b>.</b></h1>
      <div className="actions">
        {!plain && <button className="primary" onClick={() => goTo(1)}>Explore work <span>↓</span></button>}
        <a href={`mailto:${profile.email}`}>Get in touch <span aria-hidden="true">↗</span></a>
      </div>
    </>
  )
}

function goTo(index) {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  window.scrollTo({ top: distance * index / (stops.length - 1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

function Gallery() {
  const [index, setIndex] = useState(0)
  const project = featured[index - 1]
  return (
    <main style={{ height: `${stops.length * 100}dvh` }}>
      <div className="viewport" id="home">
        <Scene onStop={setIndex} />
        <div className="copy" aria-live="polite" aria-atomic="true">
          <div className="caption" key={index}>
            {project ? <ProjectCopy project={project} /> : <Intro />}
          </div>
        </div>
        <footer>
          <div className="steps" aria-label="Scene navigation">
            {[profile, ...featured].map((item, i) => (
              <button key={item.name} aria-label={item.name} title={item.name}
                aria-current={index === i ? 'step' : undefined} onClick={() => goTo(i)}>
                {String(i).padStart(2, '0')}
              </button>
            ))}
          </div>
          <button className="advance" onClick={() => goTo(index === featured.length ? 0 : index + 1)}>
            {index === featured.length ? 'Back to top ↑' : index ? 'Next project ↓' : 'Scroll to explore ↓'}
          </button>
        </footer>
      </div>
    </main>
  )
}

function Portfolio() {
  const [plain, setPlain] = useState(location.hash === '#projects')
  useLayoutEffect(() => {
    function changeView() {
      ScrollTrigger.clearScrollMemory()
      setPlain(location.hash === '#projects')
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', changeView)
    return () => window.removeEventListener('hashchange', changeView)
  }, [])
  return (
    <>
      <Header plain={plain} />
      {plain ? (
        <main className="directory">
          <Intro plain />
          <div className="grid">
            {featured.map(project => <article key={project.id}><ProjectCopy project={project} /></article>)}
          </div>
        </main>
      ) : <Gallery />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<Portfolio />)
