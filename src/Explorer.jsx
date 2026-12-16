import { useEffect, useRef, useState } from 'react'
import Ink from './Ink.jsx'
import { address } from './address.js'
import { SCENES, readout } from './models.js'

/** A pinned 3D model with one screen of scrolling per chapter and one control. */
const Explorer = ({ project }) => {
  const { id, title, chapters, control, tour } = project
  const canvas = useRef(null)
  const track = useRef(null)
  const stage = useRef(null)
  const shown = useRef(0)
  const [chapter, setChapter] = useState(0)
  const [chosen, setChosen] = useState(null) // what the visitor set in this chapter, over the chapter's own value
  const [state, setState] = useState('loading')
  const value = chosen ?? chapters[chapter].value

  useEffect(() => {
    let gone = false
    const follow = () => {
      const progress = -track.current.getBoundingClientRect().top / innerHeight
      stage.current?.set({ progress })
      // The bar turns dark while it lies over the model.
      const { top, bottom } = track.current.parentElement.getBoundingClientRect()
      document.documentElement.toggleAttribute('data-dark-bar', top < 36 && bottom > 36)
      const next = Math.min(Math.max(Math.round(progress), 0), chapters.length - 1)
      if (next === shown.current) return
      shown.current = next
      setChapter(next)
      setChosen(null)
    }
    Promise.all([import('./scenes/stage.js'), SCENES[id]()])
      .then(async ([{ Stage }, scene]) => {
        const parts = await scene.default(import.meta.env.BASE_URL, tour)
        if (gone) return
        stage.current = new Stage(canvas.current, parts)
        follow()
        setState('ready')
      })
      .catch((error) => { console.error(error); if (!gone) setState('failed') })
    addEventListener('scroll', follow, { passive: true })
    return () => {
      gone = true
      removeEventListener('scroll', follow)
      document.documentElement.removeAttribute('data-dark-bar')
      stage.current?.destroy()
      stage.current = null
    }
  }, [id, tour, chapters.length])

  useEffect(() => { stage.current?.set({ value }) }, [value, state])

  const turn = (event) => {
    if (!stage.current) return
    const { x: dx, y: dy } = stage.current.drag
    const from = { x: event.clientX, y: event.clientY, dx, dy }
    event.currentTarget.setPointerCapture(event.pointerId)
    const move = (next) => stage.current?.set({ drag: { x: from.dx - (next.clientX - from.x) * 0.006, y: from.dy + (event.pointerType === 'mouse' ? (next.clientY - from.y) * 0.004 : 0) } })
    const end = () => {
      stage.current?.set({ drag: { x: 0, y: 0 } })
      canvas.current?.removeEventListener('pointermove', move)
    }
    canvas.current.addEventListener('pointermove', move)
    canvas.current.addEventListener('lostpointercapture', end, { once: true })
  }

  const [amount, result] = control.options ? [] : readout(control, tour, value)

  return (
    <section className="explorer ground-inverse" aria-label={`Model of the ${title}`}>
      <div className="explorer__pin">
        <canvas ref={canvas} className={state === 'ready' ? 'is-ready' : ''} role="img" aria-label={`3D model: ${chapters[chapter].title}`} onPointerDown={turn} />
        {state === 'failed' && <p className="explorer__note">The 3D model could not load in this browser. The text describes the same model.</p>}
        <div className="dock">
          {control.options ? (
            <fieldset className="dock__choices">
              <legend>{control.label}</legend>
              {control.options.map(([label, detail], i) => (
                <label key={label}>
                  <input type="radio" name="loading" checked={value === i} onChange={() => setChosen(i)} />
                  <span>{label}</span><span className="sr-only">, {detail}</span>
                </label>
              ))}
              <output>{control.options[value][1]}</output>
            </fieldset>
          ) : (
            <div className="dock__slide">
              <label htmlFor="drive">{control.label}</label>
              <output htmlFor="drive">{amount}</output>
              <input id="drive" type="range" min={control.min} max={control.max} step={control.step} value={value} aria-valuetext={`${amount}, ${result}`} onChange={(event) => setChosen(Number(event.target.value))}
                style={{ '--from': control.min < 0 ? '50%' : '0%', '--at': `${((value - control.min) / (control.max - control.min)) * 100}%` }} />
              <span className="dock__detail">{result}</span>
            </div>
          )}
          <a className="dock__free" href={address(id, tour ?? project.designs[value].id)}>Open full view</a>
        </div>
      </div>
      <div className="explorer__track" ref={track}>
        {chapters.map(({ title: name, text }, i) => (
          <div className={`chapter${i === chapter ? ' is-on' : ''}`} key={name}>
            <div className="wrap"><Ink className="chapter__words"><h2>{name}</h2><p>{text}</p></Ink></div>
          </div>
        ))}
      </div>
    </section>
  )
}

export default Explorer
