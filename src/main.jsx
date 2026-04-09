import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import CalculadoraAdmin from './CalculadoraAdmin.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <CalculadoraAdmin />
  </StrictMode>,
)
