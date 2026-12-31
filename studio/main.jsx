import React, { Suspense, useLayoutEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { profile, projects } from '../lib/portfolio.ts'
import resume from '../public/resume.pdf?url'
import '@fontsource-variable/fraunces/index.css'
import '@fontsource-variable/manrope/index.css'
import { projectStops, stops, previews, previewUrl } from './stops.js'
import { roles } from './experience.js'
import StudioPanel from './StudioPanel.jsx'
import './studio.css'

const World = React.lazy(() => import('./World.jsx'))

class SceneBoundary extends React.Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() {
    return this.state.failed ? <a className="loader" href="#projects">3D unavailable · View projects →</a> : this.props.children
  }
}

function Scene({ onStop, night, toggleNight, openPanel, active, showCards }) {
  const controls = useRef(null)
  const pins = useRef(null)
  const [selected, select] = useState(null)
  const [awake, setAwake] = useState(false)
  const [ready, setReady] = useState(false)
  return (
    <SceneBoundary>
      <div className="stage" data-ready={ready}>
        <Suspense fallback={null}>
          <World ready={ready} onStop={onStop} onReady={setReady} controls={controls} awake={awake}
            night={night} active={active} pins={pins} selected={selected} />
        </Suspense>
        {showCards && <div className="hotspots" ref={pins} role="group" aria-label="Olivier contact cards">
          {['left', 'right'].map((side, i) => (
            <button key={side} hidden className="spot contact-pin" aria-label={`Pin ${side} contact card`}
              aria-pressed={selected === i} data-hint={selected === i ? 'Unpin' : 'Pin card'}
              onClick={() => select(selected === i ? null : i)} />
          ))}
        </div>}
        <div className="hotspots" ref={controls} hidden={!ready} role="group" aria-label="Desk controls">
          <button className="spot shelf" aria-label="Skills" aria-haspopup="dialog"
            data-hint="Skills" onClick={() => openPanel('skills')} />
          <button className="spot print" aria-label="About me" aria-haspopup="dialog"
            data-hint="About me" onClick={() => openPanel('about')} />
          <button className="spot lamp" aria-label="Night mode" aria-pressed={night}
            data-hint={night ? 'Daylight' : 'Night mode'} onClick={toggleNight} />
          <button className="spot monitor" aria-label="Explore projects on the monitor"
            data-hint="Projects" onClick={() => goTo(1)} />
          <button className="spot keyboard" aria-label="Terminal" aria-haspopup="dialog"
            data-hint="Terminal" onClick={() => openPanel('terminal')} />
          <button className="spot cat" aria-label={awake ? 'Let the cat sleep' : 'Wake the cat'}
            data-hint={awake ? 'Let me sleep' : 'Wake me up'} onClick={() => setAwake(!awake)} />
        </div>
      </div>
      {!ready && <div className="loader" role="status"><span className="mark">vj<b>.</b></span>Loading studio</div>}
    </SceneBoundary>
  )
}

const lastStop = stops.length - 1
const featured = projectStops.map(stop => projects.find(project => project.id === stop.id))

function External({ href, children, className }) {
  return <a className={className} href={href} target="_blank" rel="noreferrer">{children} <span aria-hidden="true">↗</span></a>
}

function Header({ plain, staticOnly }) {
  return (
    <header className={plain ? "solid" : undefined}>
      <a className="mark" href="#home" onClick={() => window.scrollTo(0, 0)} aria-label="Vishesh Jangid home">vj<b>.</b></a>
      <nav aria-label="Portfolio">
        <a href={plain ? '#work' : '#projects'}>Projects</a>
        {!staticOnly && (plain ? <a className="contact-nav" href="#contact">Contact</a> :
          <button className="contact-nav" onClick={() => goTo(lastStop)}>Contact</button>)}
        <External href={profile.github}>GitHub</External>
        <External href={resume}>Résumé</External>
      </nav>
      {staticOnly ? <a className="toggle" href="#contact">Contact</a> :
      <a className="toggle" href={plain ? '#home' : '#projects'}>{plain ? 'View 3D' : 'Skip 3D'}</a>}
    </header>
  )
}

function PreviewButton({ project, openPanel, thumbnail }) {
  return (
    <button className={thumbnail ? 'thumbnail' : 'enlarge'} aria-haspopup="dialog"
      aria-label={`Enlarge ${project.name} preview`} onClick={() => openPanel(project.id)}>
      {thumbnail && <img src={previewUrl(project.id)} alt={previews[project.id]} loading="lazy" />}
      <span>Enlarge preview ⤢</span>
    </button>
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

function Closing({ openPanel }) {
  return (
    <section className="closing" id="contact" aria-labelledby="closing-title">
      <div className="label">Experience · {profile.location}</div>
      <h2 id="closing-title">Let’s talk<b>.</b></h2>
      <ul>
        {roles.map(role => <li key={role.title}>
          <strong>{role.title}</strong>
          <span>{role.company}</span>
        </li>)}
      </ul>
      <button className="role-details" aria-haspopup="dialog" onClick={() => openPanel('experience')}>
        View experience <span aria-hidden="true">→</span>
      </button>
      <div className="actions">
        <a className="primary" href={`mailto:${profile.email}`}>Email me ↗</a>
        <External href={profile.linkedin}>LinkedIn</External>
      </div>
      <a className="address" href={`mailto:${profile.email}`}>{profile.email}</a>
    </section>
  )
}

function goTo(index) {
  const distance = document.documentElement.scrollHeight - window.innerHeight
  window.scrollTo({ top: distance * index / (stops.length - 1), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' })
}

function Gallery({ openPanel, panel }) {
  const [paused, setPaused] = useState(false)
  const [night, setNight] = useState(false)
  const [index, setIndex] = useState(0)
  const project = featured[index - 1]
  const closing = index === lastStop
  return (
    <main style={{ height: `${stops.length * 100}dvh` }}>
      <div className="viewport" id="home" data-night={night} data-project={project?.id}>
        <div className="project-light" aria-hidden="true" />
        <Scene openPanel={openPanel} onStop={setIndex} night={night} toggleNight={() => setNight(!night)}
          active={!closing && !paused && !panel && stops[index].id} showCards={project?.id === 'olivier'} />
        {project && <PreviewButton project={project} openPanel={openPanel} />}
        <div className="copy" aria-live="polite" aria-atomic="true">
          <div className="caption" key={index}>
            {closing ? <Closing openPanel={openPanel} /> : project ? <ProjectCopy project={project} /> : <Intro />}
          </div>
        </div>
        <footer>
          <div className="steps" aria-label="Scene navigation">
            {[profile, ...featured, { name: 'Experience and contact' }].map((item, i) => (
              <button key={item.name} aria-label={item.name} title={item.name}
                aria-current={index === i ? 'step' : undefined} onClick={() => goTo(i)}>
                {String(i).padStart(2, '0')}
              </button>
            ))}
          </div>
          {!closing && <button className="motion-control" onClick={() => setPaused(!paused)}
            aria-label={paused ? 'Resume animation' : 'Pause animation'}>
            <svg width="14" height="14" viewBox="0 0 16 16" fill="currentColor" aria-hidden="true">
              <path d={paused ? 'M4 2L14 8L4 14Z' : 'M3 2h3v12H3zM10 2h3v12h-3z'} />
            </svg>
            <span>{paused ? 'Resume' : 'Pause'}</span>
          </button>}
          <button className="advance" data-short={index === lastStop - 1 ? 'Contact ↓' : index ? 'Next ↓' : 'Scroll ↓'}
            onClick={() => goTo(closing ? 0 : index + 1)}>
            {closing ? 'Back to top ↑' : index === lastStop - 1 ? 'Contact ↓' : index ? 'Next project ↓' : 'Scroll to explore ↓'}
          </button>
        </footer>
      </div>
    </main>
  )
}

const motion = matchMedia('(prefers-reduced-motion: reduce)')
let webglAvailable

function viewMode() {
  if (motion.matches || webglAvailable === false) return 'static'
  if (location.hash === '#projects' || location.hash === '#work' || location.hash === '#contact') return 'directory'
  if (webglAvailable === undefined) {
    const context = document.createElement('canvas').getContext('webgl2')
    webglAvailable = Boolean(context)
    context?.getExtension('WEBGL_lose_context')?.loseContext()
  }
  return webglAvailable ? 'studio' : 'static'
}

function Portfolio() {
  const [panel, setPanel] = useState(null)
  const [mode, setMode] = useState(viewMode)
  const plain = mode !== 'studio'
  useLayoutEffect(() => {
    if (plain && ['#work', '#contact'].includes(location.hash)) {
      document.getElementById(location.hash.slice(1))?.scrollIntoView()
    }
  }, [plain])
  useLayoutEffect(() => {
    function changeView() {
      setMode(viewMode())
      if (!['#work', '#contact'].includes(location.hash)) window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', changeView)
    motion.addEventListener('change', changeView)
    return () => {
      motion.removeEventListener('change', changeView)
      window.removeEventListener('hashchange', changeView)
    }
  }, [])
  return (
    <>
      <Header plain={plain} staticOnly={mode === 'static'} />
      {plain ? (
        <main className="directory">
          <Intro plain />
          <div className="directory-info">
            <button aria-haspopup="dialog" onClick={() => setPanel('terminal')}>Terminal</button>
            <button aria-haspopup="dialog" onClick={() => setPanel('skills')}>Skills</button>
            <button aria-haspopup="dialog" onClick={() => setPanel('about')}>About me</button>
          </div>
          <div className="grid" id="work">
            {featured.map(project => <article key={project.id}>
              <PreviewButton project={project} openPanel={setPanel} thumbnail />
              <ProjectCopy project={project} />
            </article>)}
          </div>
          <Closing openPanel={setPanel} />
        </main>
      ) : <Gallery openPanel={setPanel} panel={panel} />}
      {panel && <StudioPanel panel={panel} onClose={() => setPanel(null)} />}
    </>
  )
}

createRoot(document.getElementById('root')).render(<Portfolio />)
