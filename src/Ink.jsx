import { useId, useLayoutEffect, useRef, useState } from 'react'

const pen = document.createElement('canvas').getContext('2d')

/** Every word of the text in `box`, with the place and the type the browser gave it. */
const wordsIn = (box) => {
  const origin = box.getBoundingClientRect()
  return [...box.querySelectorAll('h2, p')].flatMap((line) => {
    const type = getComputedStyle(line)
    const style = { fontFamily: type.fontFamily, fontSize: type.fontSize, fontWeight: type.fontWeight, fontStretch: type.fontStretch, letterSpacing: type.letterSpacing }
    pen.font = `${type.fontWeight} ${type.fontSize} ${type.fontFamily}`
    const { fontBoundingBoxAscent: up, fontBoundingBoxDescent: down } = pen.measureText('x')
    const range = document.createRange()
    return [...line.firstChild.data.matchAll(/\S+/g)].map(({ 0: word, index }) => {
      range.setStart(line.firstChild, index)
      range.setEnd(line.firstChild, index + word.length)
      const place = range.getBoundingClientRect()
      return { word, style, x: place.left - origin.left, y: place.top - origin.top + (place.height * up) / (up + down) }
    })
  })
}

/**
 * Text that takes its colour from what lies behind it, letter by letter and live: dark over the
 * bright parts of a model, light over the dark ones. The real text stays in the page for reading
 * and selecting; its letters are cut out of a layer that shows the scene blurred, inverted and
 * pushed to black or white. The children are one h2 and p, with plain text in them.
 */
const Ink = ({ className, children }) => {
  const box = useRef(null)
  const id = useId()
  const [words, setWords] = useState([])

  useLayoutEffect(() => {
    const cut = () => box.current && setWords(wordsIn(box.current))
    const sizes = new ResizeObserver(cut)
    sizes.observe(box.current)
    document.fonts.ready.then(cut)
    return () => sizes.disconnect()
  }, [])

  return (
    <div className={`ink ${className}`} ref={box}>
      <span className="ink__soft" aria-hidden="true" />
      <span className="ink__floor" aria-hidden="true" />
      {children}
      <svg className="ink__cut" width="0" height="0" aria-hidden="true">
        <clipPath id={id}>{words.map(({ word, style, x, y }, i) => <text key={i} x={x} y={y} style={style}>{word}</text>)}</clipPath>
      </svg>
      <span className="ink__live" style={{ clipPath: `url("#${id}")` }} aria-hidden="true" />
    </div>
  )
}

export default Ink
