import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '../index.css'
import '../theme.css'
import '@fontsource-variable/inter'
import './v2.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
