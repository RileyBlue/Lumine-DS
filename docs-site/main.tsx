import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@/fonts'
import './tema/estilos.css'
import { Layout } from './layout/Layout'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Layout />
  </StrictMode>,
)
