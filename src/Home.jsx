import { useEffect, useRef } from 'react'
import { address } from './address.js'
import { BUILDS, EDUCATION, EXPERIENCE, NOW, PROJECTS, SKILLS } from './content.js'
import { image, photo } from './image.js'
import More from './More.jsx'
import Rich from './Rich.jsx'

const layer = (name) => ({
  src: image(`${name}-1280.webp`),
  srcSet: [1280, 1920, 2560].map((width) => `${image(`${name}-${width}.webp`)} ${width}w`).join(', '),
  // Phones get the middle file, which is sharp enough there. vite.config.js preloads by the same rule.
  sizes: '(max-width: 639px) and (min-resolution: 2.5dppx) 640px, (max-width: 639px) 960px, max(100vw, 131svh)',
  width: 2560,
  height: 1961,
})

/** The photograph, then the name, then the person again: the name stands in the sky behind them. */
const Intro = () => {
  const frame = useRef(null)

  // The name leans a few pixels away from the pointer, so the depth can be felt.
  useEffect(() => {
    if (!matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)').matches) return
    let goal = 0, now = 0, running = 0
    const step = () => {
      now += (goal - now) * 0.08
      frame.current?.style.setProperty('--lean', `${now.toFixed(2)}px`)
      running = Math.abs(goal - now) > 0.05 ? requestAnimationFrame(step) : 0
    }
    const lean = (event) => {
      goal = (0.5 - event.clientX / innerWidth) * 28
      running ||= requestAnimationFrame(step)
    }
    addEventListener('pointermove', lean, { passive: true })
    return () => { removeEventListener('pointermove', lean); cancelAnimationFrame(running) }
  }, [])

  return (
    <section className="intro" aria-labelledby="intro-h">
      <div className="intro__frame" ref={frame}>
        <div className="intro__scene">
          <img {...layer('me')} alt="Ritam Biswas in a navy suit, leaning on a stone railing by the water" fetchPriority="high" />
          <h1 className="intro__name" id="intro-h"><span>Ritam</span> <span>Biswas</span><b className="sr-only">, nanotechnology engineer in Stockholm</b></h1>
          <img {...layer('me-cut')} alt="" />
        </div>
        <div className="intro__words">
          <p className="intro__role">I am a nanotechnology engineer in Stockholm</p>
          <p>I began my career in software R&amp;D. At KTH I now design, make and test micro and nano devices in silicon.</p>
          <div className="btn-row">
            <a className="btn btn--primary" href="#about">About me</a>
            <a className="intro__more" href="#work">View projects</a>
          </div>
        </div>
      </div>
    </section>
  )
}

const Home = ({ active }) => (
  <>
    <Intro />

    <section className="section about" id="about" aria-labelledby="about-h">
      <div className="wrap">
        <h2 className="about__label" id="about-h">About me</h2>
        <div data-moment="word-highlight" data-moment-opts='{"from": 0.9, "to": 0.45}'>
          <p className="mo-wh__text">
            I began in <strong>software R&amp;D</strong> at BMC, working on product development and <strong>machine learning</strong>.{' '}
            <strong>Nanotechnology</strong> brought me to Stockholm, where I design micro and nano devices, make them in the cleanroom and test them.
            What interests me most is the space between disciplines.
          </p>
        </div>
        <div className="now">
          {NOW.map(({ title, text }) => <div key={title}><h3>{title}</h3><p><Rich text={text} /></p></div>)}
        </div>
      </div>
    </section>

    <section className="section" id="experience" aria-labelledby="experience-h">
      <div className="wrap path">
        <div className="path__head">
          <h2 id="experience-h">Where I have worked</h2>
          <p className="muted">Research at KTH since 2025, after three and a half years of product R&amp;D at BMC Software.</p>
        </div>
        <div>
          {EXPERIENCE.map(({ role, place, period, text, points }) => (
            <details className="job" key={role}>
              <summary>
                <span className="job__role">{role}</span>
                <span className="job__place">{place}</span>
                <span className="job__period">{period}</span>
                <span className="job__text"><Rich text={text} /></span>
                <svg className="job__sign" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14" /><path d="M10 3v14" /></svg>
              </summary>
              <ul>{points.map((point) => <li key={point}><Rich text={point} /></li>)}</ul>
            </details>
          ))}
        </div>
      </div>
    </section>

    <section className="section work" id="work" aria-labelledby="work-h">
      <div className="wrap">
        <div className="work__head">
          <h2 id="work-h">Nanotechnology projects</h2>
          <p className="t-lead muted">Carried out with fellow students at KTH. Every design can be explored in 3D.</p>
          <a className="link" href="#software">Go to software projects</a>
        </div>
        <div className="deck">
          {PROJECTS.map(({ id, title, role, short, designs, image: { name, width, height, alt, at } }) => (
            <article className={`sheet sheet--${id}`} key={id}>
              <div className="sheet__card">
                <div className="sheet__words">
                  <p className="sheet__role">{role}</p>
                  <h3 className="sheet__title"><a href={address(id)}>{title}</a></h3>
                  <p className="sheet__text"><Rich text={short} /></p>
                  <div className="sheet__links">
                    <span className="sheet__open" aria-hidden="true">Open project
                      <svg className="m-arrow" width="18" height="18" viewBox="0 0 18 18"><path d="M3 9h12M10 4l5 5-5 5" /></svg>
                    </span>
                    <a className="sheet__free" href={address(id, designs[0].id)}>Explore in 3D<span className="sr-only">: {title}</span></a>
                  </div>
                </div>
                <div className="sheet__media" style={{ viewTransitionName: active === id ? 'project' : undefined }}>
                  <img {...photo(name)} sizes="(min-width: 1440px) 750px, (min-width: 900px) 54vw, 92vw" width={width} height={height} style={{ objectPosition: at }} alt={alt} loading="lazy" />
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>

    <section className="section further" id="software" aria-labelledby="software-h">
      <div className="wrap">
        <h2 id="software-h">Software and automation projects</h2>
        <div className="builds">
          {BUILDS.map(({ title, field, text, more }) => (
            <div key={title}><h3>{title}</h3><p className="muted">{field}</p><p><Rich text={text} /></p><More about={title}>{more}</More></div>
          ))}
        </div>
      </div>
    </section>

    <section className="section" id="skills" aria-labelledby="skills-h">
      <div className="wrap path">
        <div className="path__head"><h2 id="skills-h">Tools I work with</h2></div>
        <dl className="skills">
          {SKILLS.map(({ stage, tools }) => <div key={stage}><dt>{stage}</dt><dd>{tools}</dd></div>)}
        </dl>
      </div>
    </section>

    <section className="section education" id="education" aria-labelledby="education-h">
      <div className="wrap path">
        <div className="path__head"><h2 id="education-h">Education</h2></div>
        <div>
          {EDUCATION.map(({ degree, school, period, text }) => (
            <div className="degree" key={degree}>
              <h3>{degree}</h3>
              <p>{school}</p>
              <p className="muted">{period}</p>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  </>
)

export default Home
