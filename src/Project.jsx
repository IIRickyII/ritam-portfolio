import Explorer from './Explorer.jsx'
import { HOME, address } from './address.js'
import { PROJECTS } from './content.js'
import { image, photo } from './image.js'
import Rich from './Rich.jsx'

const Project = ({ project }) => {
  const next = PROJECTS[(PROJECTS.indexOf(project) + 1) % PROJECTS.length]
  return (
    <article className="project">
      <header className="wrap project__head">
        <a className="back" href={`${HOME}#work`}>
          <svg className="m-arrow" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M15 9H3M8 4 3 9l5 5" /></svg>
          All projects
        </a>
        <h1 tabIndex={-1}>{project.title}</h1>
        <p className="muted">{project.role}</p>
        <p className="t-lead"><Rich text={project.lead} /></p>
        <div className="btn-row project__open">
          <a className="btn btn--primary" href={address(project.id, project.designs[0].id)}>Explore in 3D</a>
          <a className="link" href="#detail">Read the technical detail</a>
        </div>
        <img className="project__image" {...photo(project.image.name)} sizes="(min-width: 1440px) 1280px, 92vw" width={project.image.width} height={project.image.height} style={{ objectPosition: project.image.at }} alt={project.image.alt} />
      </header>
      <Explorer key={project.id} project={project} />
      <section className="wrap designs" aria-labelledby="designs-h">
        <h2 id="designs-h">{project.designsTitle}</h2>
        <p className="t-lead muted">{project.designsText}</p>
        <ul>
          {project.designs.map(({ id, title }) => (
            <li key={id}>
              <a href={address(project.id, id)}>
                <span className="designs__media"><img src={image(`3d/${project.id}-${id}.webp`)} width="800" height="600" alt="" loading="lazy" /></span>
                <span className="designs__name">{title}</span>
                <span className="designs__open">Explore in 3D <svg className="m-arrow" width="18" height="18" viewBox="0 0 18 18" aria-hidden="true"><path d="M3 9h12M10 4l5 5-5 5" /></svg></span>
              </a>
            </li>
          ))}
        </ul>
      </section>
      {project.results && (
        <section className="wrap project__results" aria-labelledby="results-h">
          <h2 id="results-h">{project.resultsTitle}</h2>
          <dl>
            {project.results.map(({ value, text }) => <div key={value}><dt className="t-stat">{value}</dt><dd>{text}</dd></div>)}
          </dl>
          {project.note && <p className="muted">{project.note}</p>}
        </section>
      )}
      <section className="wrap path detail" id="detail" aria-labelledby="detail-h">
        <div className="path__head">
          <h2 id="detail-h">Technical detail</h2>
          <p className="muted">{project.formal}</p>
          {project.link && <a className="link" href={project.link.href} target="_blank" rel="noreferrer">{project.link.text}</a>}
        </div>
        <div>
          {project.detail.map(({ title, text }) => (
            <details className="job" key={title}>
              <summary>
                <span className="job__role">{title}</span>
                <svg className="job__sign" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14" /><path d="M10 3v14" /></svg>
              </summary>
              <p>{text}</p>
            </details>
          ))}
        </div>
      </section>
      <nav className="wrap project__next" aria-label="Next project">
        <a href={address(next.id)}>
          <span><span className="muted">Next project</span><span className="project__next-title">{next.title}</span></span>
          <img {...photo(next.image.name)} sizes="(min-width: 640px) 50vw, 92vw" width="1500" height="1500" alt="" loading="lazy" />
        </a>
      </nav>
    </article>
  )
}

export default Project
