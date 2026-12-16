export const image = (name) => `${import.meta.env.BASE_URL}images/${name}`

/** A project photograph in three widths, so a phone does not load the desktop one. */
export const photo = (name) => ({
  src: image(`${name}.webp`),
  srcSet: `${image(`${name}-640.webp`)} 640w, ${image(`${name}-1080.webp`)} 1080w, ${image(`${name}.webp`)} 1500w`,
})
