import { useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'
import Home from './Home.jsx'
import Project from './Project.jsx'
import Viewer from './Viewer.jsx'
import { HOME, address, read, titleOf } from './address.js'
import { CONTACT } from './content.js'

const NAV = [
  ['About', 'about'],
  ['Experience', 'experience'],
  ['Projects', 'work'],
  ['Skills', 'skills'],
]

// Links shared before the pages had addresses of their own: #/work/<project>.
const modernise = () => { if (location.hash.startsWith('#/work/')) history.replaceState(null, '', `${HOME}${location.hash.slice(2)}/`) }
modernise()

let running = null // the view transition on screen, if any

/** Swap the page inside a view transition where the browser has one. */
const swap = (change) => {
  if (!document.startViewTransition || matchMedia('(prefers-reduced-motion: reduce)').matches) return change()
  const transition = running = document.startViewTransition(change)
  const done = () => { if (running === transition) running = null }
  transition.ready.catch(() => {}) // a second swap skips the first, which is fine
  transition.finished.then(done, done)
}

// While a transition runs, its picture of the page lies over everything and takes the clicks.
// A click then ends it, and goes to what is under the pointer.
document.addEventListener('click', ({ target, clientX, clientY }) => {
  if (!running || target !== document.documentElement) return
  const pass = () => document.elementFromPoint(clientX, clientY)?.closest('a, button, summary, label')?.click()
  running.finished.then(pass, pass)
  running.skipTransition()
})

const jump = (top) => window.scrollTo({ top, behavior: 'instant' })

/** The address decides the page; links inside the site change it without loading a new document. */
const useRoute = () => {
  const [{ project, design }, setRoute] = useState(() => read(location.pathname))
  const [active, setActive] = useState(project?.id) // the sheet whose picture grows into the project page
  const here = useRef({ project, home: 0 })

  useEffect(() => {
    history.scrollRestoration = 'manual'
    document.title = titleOf(here.current.project)
    const note = () => { if (!here.current.project) here.current.home = scrollY }
    const go = () => {
      modernise()
      const from = here.current.project, route = read(location.pathname), to = route.project
      if (from === to) {
        if (to) swap(() => flushSync(() => setRoute(route)))
        return
      }
      const { home } = here.current
      here.current.project = to
      flushSync(() => setActive((to ?? from).id))
      swap(() => {
        flushSync(() => setRoute(route))
        document.title = titleOf(to)
        if (to) {
          jump(0)
          document.querySelector('.project h1')?.focus({ preventScroll: true })
          return
        }
        const place = location.hash.length > 1 && location.hash !== '#work' ? document.querySelector(location.hash) : null
        if (place) place.scrollIntoView({ behavior: 'instant' })
        else if (home) jump(home)
        else document.getElementById('work').scrollIntoView({ behavior: 'instant' })
      })
    }
    const follow = (event) => {
      const link = event.target.closest?.('a[href]')
      if (!link || link.target || event.button || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const to = new URL(link.href)
      if (to.origin !== location.origin || !to.pathname.startsWith(HOME)) return
      if (to.pathname === location.pathname && to.hash) return // a place on this page: the browser goes there
      event.preventDefault()
      // Going from one model to the next replaces the step, so Back always leads out of the models.
      if (read(location.pathname).design && read(to.pathname).design) history.replaceState(history.state, '', to)
      else if (to.href !== location.href) history.pushState({ inside: true }, '', to)
      if (link.dataset.top !== undefined) here.current.home = 0
      if (!here.current.project && !read(to.pathname).project) window.scrollTo({ top: 0 })
      else go()
    }
    addEventListener('scroll', note, { passive: true })
    addEventListener('popstate', go)
    document.addEventListener('click', follow)
    return () => { removeEventListener('scroll', note); removeEventListener('popstate', go); document.removeEventListener('click', follow) }
  }, [])

  // Leaves the model for the project page under it: a step back, or in place when the model was opened by its own address.
  const close = () => {
    if (history.state?.inside) return history.back()
    history.replaceState(null, '', address(project.id))
    swap(() => flushSync(() => setRoute({ project })))
  }

  return { project, design, active, close }
}

/** The section of the home page that the middle of the screen is in. */
const useSection = (home) => {
  const [section, setSection] = useState(null)
  useEffect(() => {
    if (!home) return
    const seen = new IntersectionObserver((entries) => entries.forEach(({ isIntersecting, target: { id } }) => setSection((now) => (isIntersecting ? id : now === id ? null : now))), { rootMargin: '-50% 0px -50% 0px' })
    ;[...NAV.map(([, id]) => id), 'software'].forEach((id) => seen.observe(document.getElementById(id)))
    return () => seen.disconnect()
  }, [home])
  return home ? (section === 'software' ? 'work' : section) : null // both kinds of projects are under Projects
}

const Nav = ({ home }) => {
  const section = useSection(home)
  return (
    <header className={`nav nav--centre${home ? ' nav--over' : ''}`}>
      <div className="wrap nav__bar">
        <a className="skip-link" href="#main">Skip to content</a>
        <a className="nav__logo" href={HOME} data-top="">Ritam Biswas</a>
        <nav className="nav__links" aria-label="Main">
          {NAV.map(([word, id]) => (
            <div className="nav__item" key={id}><a className="nav__link" href={`${home ? '' : HOME}#${id}`} aria-current={section === id ? 'true' : undefined}>{word}</a></div>
          ))}
        </nav>
        <div className="nav__actions">
          <a className="btn btn--primary" href="#contact">Contact</a>
        </div>
        <button className="nav__toggle" type="button" aria-expanded="false" aria-label="Menu">
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
            <path d="M2 5h14M2 13h14" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </button>
      </div>
    </header>
  )
}

/** Puts the address on the clipboard: the modern way, then the older one, which some browsers still allow when the first is refused. */
const toClipboard = async (text) => {
  try {
    await navigator.clipboard.writeText(text)
    return true
  } catch {
    // Selecting the text moves the focus, so it goes back to where the visitor was. 16px keeps iOS from zooming in.
    const back = document.activeElement
    const field = Object.assign(document.createElement('textarea'), { value: text, readOnly: true })
    field.style.cssText = 'position: fixed; top: 0; opacity: 0; font-size: 16px'
    document.body.append(field)
    field.select()
    const done = document.execCommand('copy')
    field.remove()
    back?.focus({ preventScroll: true })
    return done
  }
}

const CopyEmail = () => {
  const [copied, setCopied] = useState(null) // null, or the result of the last try
  const timer = useRef(0)
  useEffect(() => () => clearTimeout(timer.current), [])
  const copy = async () => {
    const done = await toClipboard(CONTACT.email)
    setCopied(done)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(null), done ? 2000 : 4000)
  }
  return (
    <>
      <button className="contact__copy" type="button" onClick={copy} aria-label="Copy email address" title="Copy email address">
        <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
          {copied ? <path d="m4 10.5 4 4 8-9" /> : <><rect x="7" y="7" width="10" height="10" rx="2.5" /><path d="M13 4.5A1.5 1.5 0 0 0 11.5 3h-7A1.5 1.5 0 0 0 3 4.5v7A1.5 1.5 0 0 0 4.5 13" /></>}
        </svg>
      </button>
      <span className="contact__copied" role="status">{copied === null ? '' : copied ? 'Copied' : 'Not copied'}</span>
    </>
  )
}

const LINKS = [
  ['GitHub', 'IIRickyII', CONTACT.github],
  ['LinkedIn', 'Ritam Biswas', CONTACT.linkedin],
  ['Instagram', '@ritam.biswas.10', CONTACT.instagram],
]

const Footer = () => (
  <footer className="contact ground-inverse" id="contact" aria-labelledby="contact-h">
    <div className="wrap path">
      <div className="path__head">
        <h2 id="contact-h">Get in touch</h2>
        <p className="muted">I welcome conversations about open positions, research and collaboration.</p>
      </div>
      <div>
        <div className="contact__mail">
          <a className="contact__email" href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a>
          <CopyEmail />
        </div>
        <ul className="contact__links">
          {LINKS.map(([name, handle, href]) => (
            <li key={name}>
              <a href={href} target="_blank" rel="me noreferrer">
                <span>{name}</span><span className="muted">{handle}</span>
                <svg className="m-arrow" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M5 13 13 5M6 5h7v7" /></svg>
              </a>
            </li>
          ))}
          {CONTACT.phones.map((phone) => (
            <li key={phone}><a href={`tel:${phone.replace(/[^+\d]/g, '')}`}><span>{phone.startsWith('+46') ? 'Phone, Sweden' : 'Phone, India'}</span><span className="muted">{phone}</span></a></li>
          ))}
        </ul>
        <p className="contact__legal muted">&copy; {new Date().getFullYear()} Ritam Biswas, Stockholm</p>
      </div>
    </div>
  </footer>
)

const App = () => {
  const { project, design, active, close } = useRoute()
  return (
    <>
      <Nav home={!project} />
      {/* The home page stays mounted, so coming back finds it as it was left. */}
      <main id={project ? undefined : 'main'} tabIndex={-1} hidden={Boolean(project)}><Home active={project ? undefined : active} /></main>
      {project && <main id="main" tabIndex={-1}><Project project={project} /></main>}
      <Footer />
      {design && <Viewer project={project} design={design} onClose={close} />}
    </>
  )
}

export default App
