/** A model's data file. A file that does not arrive is an error that names it, never read as data. */
export const data = async (base, name) => {
  const response = await fetch(`${base}data/${name}.json`)
  if (!response.ok) throw new Error(`data/${name}.json: HTTP ${response.status}`)
  return response.json()
}
