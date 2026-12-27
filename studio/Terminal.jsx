import React, { useLayoutEffect, useRef, useState } from 'react'
import { profile, projects } from '../lib/portfolio.ts'
import resume from '../public/resume.pdf?url'

const commands = ['help', 'about', 'projects', 'skills', 'resume', 'contact', 'clear']
const stack = [...new Set(projects.flatMap(project => project.stack))]

function Link({ href, children }) {
  return <a href={href} target="_blank" rel="noreferrer">{children}&nbsp;↗</a>
}

function Result({ command }) {
  switch (command.toLowerCase()) {
    case 'help':
      return <>Type a command or tap one below. Use ↑ and ↓ for history, clear to reset the screen, and Esc to close.</>
    case 'about':
      return <>{profile.name} · Full-stack developer in {profile.location}. I study computer applications at Indira College of Commerce and Science and build web apps, developer tools and browser extensions.</>
    case 'projects':
      return projects.map(project => (
        <div key={project.id}>{project.number} <Link href={project.repository}>{project.name}</Link>
          {project.live && <> · <Link href={project.live.href}>{project.live.label}</Link></>}
        </div>
      ))
    case 'skills':
      return stack.join(' · ')
    case 'resume':
    case 'résumé':
      return <Link href={resume}>Open {profile.name}’s résumé (PDF)</Link>
    case 'contact':
      return <><a href={`mailto:${profile.email}`}>{profile.email}</a><br />
        <Link href={profile.linkedin}>LinkedIn</Link> · <Link href={profile.github}>GitHub</Link></>
    default:
      return <>Unknown command. Try help.</>
  }
}

export default function Terminal() {
  const [lines, setLines] = useState([{ id: 0, command: 'help' }])
  const [draft, setDraft] = useState('')
  const [cursor, setCursor] = useState(0)
  const history = useRef([])
  const pending = useRef('')
  const nextId = useRef(1)
  const log = useRef(null)
  const input = useRef(null)

  useLayoutEffect(() => {
    const output = log.current
    const latest = output.lastElementChild
    if (latest) output.scrollTop = output.scrollHeight - Math.max(output.clientHeight, latest.offsetHeight)
  }, [lines])

  function run(value) {
    const command = value.trim()
    if (!command) return
    history.current = [command, ...history.current].slice(0, 50)
    const entry = { id: nextId.current++, command }
    setLines(previous => command.toLowerCase() === 'clear' ? [] : [...previous.slice(-49), entry])
    setDraft('')
    setCursor(0)
    if (matchMedia('(pointer: fine)').matches) input.current.focus()
  }

  function recall(event) {
    if (event.key !== 'ArrowUp' && event.key !== 'ArrowDown') return
    event.preventDefault()
    if (!cursor) pending.current = draft
    const offset = event.key === 'ArrowUp' ? 1 : -1
    const index = Math.max(0, Math.min(history.current.length, cursor + offset))
    setCursor(index)
    setDraft(index ? history.current[index - 1] : pending.current)
  }

  return (
    <div className="terminal">
      <div className="terminal-log" ref={log} role="log" aria-label="Command output" tabIndex={0}>
        {lines.map(({ id, command }) => (
          <div key={id} className="terminal-line">
            <div className="prompt">vj ~ $ {command}</div>
            <Result command={command} />
          </div>
        ))}
      </div>
      <form onSubmit={event => { event.preventDefault(); run(draft) }}>
        <span className="prompt" aria-hidden="true">vj ~ $</span>
        <input aria-label="Command" ref={input} value={draft} maxLength={80}
          autoComplete="off" autoCapitalize="none" spellCheck={false} enterKeyHint="send"
          onChange={event => { setDraft(event.target.value); setCursor(0) }} onKeyDown={recall} />
        <button type="submit" aria-label="Run command">↵</button>
      </form>
      <div className="command-list">
        {commands.map(command => <button key={command} onClick={() => run(command)}>{command}</button>)}
      </div>
    </div>
  )
}
