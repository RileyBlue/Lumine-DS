// Las páginas de docs-site/paginas/. La dirección de cada una es su archivo
// (paginas/componentes/button.mdx se abre en #/componentes/button) y su carpeta, su grupo del menú.
// Cada página puede exportar `titulo` (el nombre en el menú) y `orden` (su puesto en el grupo).
import type { ComponentType, ReactNode } from 'react'
import { HOME, groups } from './buscar'

export { HOME, groups }

export type Page = ComponentType<{ components?: Record<string, ComponentType<{ children?: ReactNode }>> }>
type Module = { default: Page; titulo?: string; orden?: number }

const modules = import.meta.glob<Module>('../paginas/**/*.mdx', { eager: true })

export const pages = Object.entries(modules)
  .map(([file, module]) => {
    const path = file.replace('../paginas/', '').replace(/\.mdx$/, '')
    const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
    const name = path.slice(path.lastIndexOf('/') + 1)
    return {
      path,
      folder,
      title: module.titulo ?? name[0].toUpperCase() + name.slice(1),
      order: module.orden ?? Number.MAX_SAFE_INTEGER,
      Page: module.default,
    }
  })
  .sort((a, b) => a.order - b.order || a.title.localeCompare(b.title, 'es'))
