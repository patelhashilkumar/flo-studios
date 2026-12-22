import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import App from './App'
import { preloadHomePage } from './pages/homePageLoader'
import './styles/global.css'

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
