// Las páginas de docs-site/paginas/: la dirección de cada una es su archivo.
import type { ComponentType, ReactNode } from 'react'

export type Page = ComponentType<{ components?: Record<string, ComponentType<{ children?: ReactNode }>> }>
type Module = { default: Page; titulo?: string }

const modules = import.meta.glob<Module>('../paginas/**/*.mdx', { eager: true })

export const groups: Record<string, string> = { '': 'Inicio', componentes: 'Componentes', tokens: 'Tokens', metricas: 'Métricas' }

export const pages = Object.entries(modules)
  .map(([file, module]) => {
    const path = file.replace('../paginas/', '').replace(/\.mdx$/, '')
    const folder = path.includes('/') ? path.slice(0, path.lastIndexOf('/')) : ''
    const name = path.slice(path.lastIndexOf('/') + 1)
    return { path, folder, title: module.titulo ?? name[0].toUpperCase() + name.slice(1), Page: module.default }
  })
  .sort((a, b) => a.folder.localeCompare(b.folder) || a.title.localeCompare(b.title))
