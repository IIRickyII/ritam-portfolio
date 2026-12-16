import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { flushSync } from 'react-dom'
import '@fontsource-variable/archivo/wdth.css'
import './index.css'
import App from './App.jsx'

const root = createRoot(document.getElementById('root'))

// The design kit's scripts run right after this one and need the page in the DOM.
flushSync(() => {
  root.render(
    <StrictMode>
      <App />
    </StrictMode>,
  )
})
