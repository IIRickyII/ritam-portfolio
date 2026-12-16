/** A text from content.js, with its **keywords** set in bold. */
const Rich = ({ text }) => text.split('**').map((part, i) => (i % 2 ? <strong key={i}>{part}</strong> : part))

export default Rich
