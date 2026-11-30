import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/fonts'
import './estilos.css'
import { Sitio } from './Sitio'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Sitio />
  </StrictMode>,
)
