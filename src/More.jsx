/** Technical detail, folded away until a reader asks for it. */
const More = ({ about, children }) => (
  <details className="more">
    <summary>Read more<span className="sr-only"> about {about}</span>
      <svg width="16" height="16" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h14" /><path d="M10 3v14" /></svg>
    </summary>
    <p>{children}</p>
  </details>
)

export default More
