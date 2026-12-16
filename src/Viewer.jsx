import { useEffect, useRef, useState } from 'react'
import { address } from './address.js'
import { SCENES, readout } from './models.js'
import More from './More.jsx'

const KEYS = {
  ArrowLeft: { turn: -0.25 }, ArrowRight: { turn: 0.25 }, ArrowUp: { tilt: -0.18 }, ArrowDown: { tilt: 0.18 },
  '+': { zoom: 0.75 }, '=': { zoom: 0.75 }, '-': { zoom: 1.33 },
}

const Slider = ({ id, label, amount, result, value, min, max, step, onChange }) => (
  <div className="dock__slide">
    <label htmlFor={id}>{label}</label>
    <output htmlFor={id}>{amount}</output>
    <input id={id} type="range" min={min} max={max} step={step} value={value} aria-valuetext={[amount, result].filter(Boolean).join(', ')} onChange={(event) => onChange(Number(event.target.value))}
      style={{ '--from': min < 0 ? '50%' : '0%', '--at': `${((value - min) / (max - min)) * 100}%` }} />
    {result && <span className="dock__detail">{result}</span>}
  </div>
)

/** One model in the visitor's hands. Remounted for every design, so each starts from its own first view. */
const Model = ({ project, design }) => {
  const canvas = useRef(null)
  const stage = useRef(null)
  const [state, setState] = useState('loading')
  const [views, setViews] = useState([])
  const [value, setValue] = useState(design.control?.start ?? 0)
  const [open, setOpen] = useState(0)

  useEffect(() => {
    let gone = false
    Promise.all([import('./scenes/stage.js'), SCENES[project.id]()])
      .then(async ([{ FreeStage }, scene]) => {
        const parts = await scene.default(import.meta.env.BASE_URL, design.id)
        if (gone) return
        stage.current = new FreeStage(canvas.current, parts)
        setViews(parts.views)
        setState('ready')
      })
      .catch((error) => { console.error(error); if (!gone) setState('failed') })
    return () => { gone = true; stage.current?.destroy(); stage.current = null }
  }, [project.id, design.id])

  useEffect(() => { stage.current?.set({ value, open }) }, [value, open, state])

  // Arrow keys turn the model from anywhere in the dialog, except on a slider, which needs them itself.
  useEffect(() => {
    const press = (event) => {
      const move = KEYS[event.key]
      if (!move || event.target.matches('input') || event.metaKey || event.ctrlKey) return
      event.preventDefault()
      stage.current?.nudge(move)
    }
    addEventListener('keydown', press)
    return () => removeEventListener('keydown', press)
  }, [])

  const [amount, result] = design.control ? readout(design.control, design.id, value) : []
  return (
    <>
      <canvas ref={canvas} className={state === 'ready' ? 'is-ready' : ''} role="img" aria-label={`3D model: ${design.title}`} />
      {state === 'loading' && <p className="explorer__note" role="status">Loading the model</p>}
      {state === 'failed' && <p className="explorer__note" role="alert">The 3D model could not load in this browser.</p>}
      <div className="viewer__tools">
        <div className="viewer__views" role="group" aria-label="Views">
          {views.map(([name, pose]) => <button type="button" key={name} onClick={() => stage.current?.fly(pose)}>{name}</button>)}
        </div>
        <div className="viewer__zoom" role="group" aria-label="Zoom">
          <button type="button" aria-label="Zoom in" onClick={() => stage.current?.nudge({ zoom: 0.6 })}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14M10 3v14" /></svg></button>
          <button type="button" aria-label="Zoom out" onClick={() => stage.current?.nudge({ zoom: 1.66 })}><svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14" /></svg></button>
        </div>
        {(design.control || design.layers) && (
          <div className="dock">
            {design.control && <Slider id="viewer-drive" {...design.control} amount={amount} result={result} value={value} onChange={setValue} />}
            {design.layers && <Slider id="viewer-layers" label="Separate the layers" amount={`${Math.round(open * 100)}%`} min={0} max={1} step={0.01} value={open} onChange={setOpen} />}
          </div>
        )}
      </div>
    </>
  )
}

/** The full-screen explorer: every design of a project, one at a time. */
const Viewer = ({ project, design, onClose }) => {
  const dialog = useRef(null)
  const list = useRef(null)

  useEffect(() => {
    const box = dialog.current
    box.showModal()
    list.current.querySelector('[aria-current]').focus()
    document.documentElement.classList.add('is-exploring')
    return () => { document.documentElement.classList.remove('is-exploring'); box.close() }
  }, [])
  useEffect(() => { list.current.querySelector('[aria-current]').scrollIntoView({ block: 'nearest', inline: 'center' }) }, [design])

  return (
    <dialog className="viewer ground-inverse" ref={dialog} aria-labelledby="viewer-h" onCancel={(event) => { event.preventDefault(); onClose() }}>
      <Model key={design.id} project={project} design={design} />
      <div className="viewer__info">
        <p className="viewer__project">{project.title}</p>
        <nav className="viewer__list" aria-label="Designs" ref={list}>
          {project.designs.map(({ id, title }) => <a key={id} href={address(project.id, id)} aria-current={id === design.id ? 'true' : undefined}>{title}</a>)}
        </nav>
        <h2 id="viewer-h">{design.title}</h2>
        <p>{design.text}</p>
        {design.more && <More key={design.id} about={design.title}>{design.more}</More>}
        <p className="viewer__help"><span className="for-mouse">Drag to turn, scroll to zoom, right-drag to move. The arrow keys and + − do the same.</span><span className="for-touch">One finger turns, two fingers zoom and move.</span></p>
      </div>
      <button className="viewer__close" type="button" onClick={onClose}>
        Close <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M4 4l10 10M14 4 4 14" /></svg>
      </button>
    </dialog>
  )
}

export default Viewer
