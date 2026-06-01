import { StrictMode, useState, useEffect } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import Landing from './pages/Landing'
import Dashboard from './pages/Dashboard'
import { startMatrix } from './lib/matrix'

function App() {
  const [entered, setEntered] = useState(false)

  useEffect(() => {
    const stop = startMatrix()
    return stop
  }, [])

  return entered ? <Dashboard /> : <Landing onEnter={() => setEntered(true)} />
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>
)
