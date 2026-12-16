import { renderToStaticMarkup } from 'react-dom/server'
import App from './App.jsx'

/** The page at the current address as HTML, for vite.config.js. Not part of the app itself. */
const text = () => renderToStaticMarkup(<App />)

export default text
