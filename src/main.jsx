import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { preloadHomePage } from './pages/homePageLoader'
import './styles/global.css'

// Suppress third-party Three.js Clock deprecation notice emitted inside @react-three/fiber
const origWarn = console.warn
console.warn = (...args) => {
  if (typeof args[0] === 'string' && args[0].includes('THREE.Clock')) return
  origWarn(...args)
}

const renderApp = () => {
  ReactDOM.createRoot(document.getElementById('root')).render(
    <React.StrictMode>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </React.StrictMode>,
  )
}

if (window.location.pathname === '/') {
  // On failure the lazy route retries and reports through the error boundary
  preloadHomePage().catch(() => {}).then(renderApp)
} else {
  renderApp()
}
