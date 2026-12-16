import { PROJECTS } from './content.js'

/** The root of the site, such as /ritam-portfolio/. */
export const HOME = import.meta.env.BASE_URL

/** work/<project>/ is a project's page, work/<project>/3d/<design>/ that page with a model open. */
export const address = (project, design) => `${HOME}work/${project}/${design ? `3d/${design}/` : ''}`

/** The project and the design an address stands for; neither is the home page. */
export const read = (path) => {
  const [, id, model] = path.slice(HOME.length).match(/^work\/([^/]+)(?:\/3d\/([^/]+))?\/?$/) ?? []
  const project = PROJECTS.find((one) => one.id === id)
  return { project, design: project?.designs.find((one) => one.id === model) }
}

export const titleOf = (project) => (project ? `${project.title.replace('\u2060', '')} | Ritam Biswas` : 'Ritam Biswas: nanotechnology engineer in Stockholm')
