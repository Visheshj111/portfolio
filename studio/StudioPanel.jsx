import React, { useLayoutEffect, useRef } from 'react'
import { profile, projects } from '../lib/portfolio.ts'
import { roles } from './experience.js'
import Terminal from './Terminal.jsx'
import { previews, previewUrl } from './stops.js'

const panels = {
  experience: { title: 'Experience', Content: Experience },
  skills: { title: 'Skills', Content: Skills },
  about: { title: 'About me', Content: About },
  terminal: { title: 'Terminal', Content: Terminal },
}

const examples = {
  queueshield: 'I used Redis Lua scripts to check and update a shared request budget in one operation, even when several API servers receive requests at once.',
  claude: 'I built a Manifest V3 service worker to coordinate usage updates, the dashboard and notifications. Usage history stays in the browser.',
  eld: 'I separated the Python scheduling engine from the Django API. React and Leaflet show the route alongside daily driving and rest periods.',
  olivier: 'I used Electron to keep lead records available offline and send deadline reminders from the Windows system tray.',
}

function Skills() {
  return (
    <div className="books">
      {projects.map((project, index) => (
        <details key={project.id} name="skill-example" open={index === 0}>
          <summary>
            <span aria-hidden="true">{project.number}</span>
            <strong>{project.name}</strong>
            <small>{project.stack.join(' · ')}</small>
          </summary>
          <p>{examples[project.id]}</p>
          <a href={project.repository} target="_blank" rel="noreferrer">View code ↗</a>
        </details>
      ))}
    </div>
  )
}

function Experience() {
  return roles.map(role => (
    <section className="experience-role" key={role.title}>
      <strong>{role.title}</strong>
      <small>{role.company}</small>
      <p>{role.detail}</p>
    </section>
  ))
}

function About() {
  return (
    <>
      <div className="portrait">
        <svg viewBox="0 0 100 100" aria-hidden="true">
          {[0, 60, 120, 180, 240, 300].map(angle =>
            <ellipse key={angle} transform={`rotate(${angle} 50 50)`} cx="73" cy="50" rx="21" ry="10" />
          )}
        </svg>
        <div><strong>{profile.name}</strong><small>Full-stack developer · {profile.location}</small></div>
      </div>
      <p>I like working on both sides of a feature. For my trip planner, I wrote the Python rules for when a driver needs a break, then built the map and daily logs that show where those breaks fit.</p>
      <p>As a full-stack intern at Codemetron, I built a Node.js pipeline that distributes email verification jobs across Docker containers. I also test software as a freelancer.</p>
      <div className="education">
        <strong>Bachelor of Computer Applications</strong>
        <small>Indira College of Commerce and Science · SPPU</small>
        <small>2024–2027 · 8.96 CGPA</small>
      </div>
      <div className="actions">
        <a className="primary" href={`mailto:${profile.email}`}>Get in touch ↗</a>
        <a href={profile.linkedin} target="_blank" rel="noreferrer">LinkedIn ↗</a>
      </div>
    </>
  )
}

export default function StudioPanel({ panel, onClose }) {
  const dialog = useRef(null)
  useLayoutEffect(() => {
    dialog.current.showModal()
    if (panel === 'terminal' && matchMedia('(pointer: fine)').matches) {
      dialog.current.querySelector('input').focus()
    }
  }, [panel])
  const project = projects.find(item => item.id === panel)
  const { title, Content } = project ? { title: project.name } : panels[panel]
  return (
    <dialog className={project ? 'studio-panel preview-panel' : 'studio-panel'} ref={dialog} aria-labelledby="panel-title" onClose={onClose}
      onClick={event => { if (event.target === dialog.current) dialog.current.close() }}>
      <div className="panel-body">
        <div className="panel-heading">
          <h2 id="panel-title">{title}<b>.</b></h2>
          <button aria-label="Close panel" onClick={() => dialog.current.close()}>×</button>
        </div>
        {project ? (
          <figure>
            <a href={previewUrl(panel)} target="_blank" rel="noreferrer" aria-label="Open full-size screenshot">
              <img src={previewUrl(panel)} alt={previews[panel]} />
            </a>
            <figcaption>{previews[panel]} <a href={project.repository} target="_blank" rel="noreferrer">View code ↗</a></figcaption>
          </figure>
        ) : <Content />}
      </div>
    </dialog>
  )
}
