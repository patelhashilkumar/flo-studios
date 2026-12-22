import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { preloadHomePage } from './pages/homePageLoader'
import './styles/global.css'

// Earlier versions kept copies of enquiries in the browser. Remove any that are still there
try {
  for (const key of ['FLO_STUDIOS_SUBMISSIONS_V1', 'FLO_STUDIOS_JOBS_V1', 'FLO_STUDIOS_ADMIN_AUTH_V1']) localStorage.removeItem(key)
} catch {
  // Storage is blocked, so nothing was ever saved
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
