// La estructura común de la web: el menú, el buscador y los enlaces de un .md del repositorio.
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { groups, search } from './buscar'
import { enlacesDesde } from './enlaces'
import { Layout } from './Layout'

// Las pruebas no compilan los .mdx: unas páginas de ejemplo, con la misma forma.
const { pages } = vi.hoisted(() => ({
  pages: [
    { path: 'inicio', folder: '', title: 'Portada', order: 0 },
    { path: 'tokens/semanticos', folder: 'tokens', title: 'Semánticos', order: 3 },
    { path: 'componentes/todos', folder: 'componentes', title: 'Todos los componentes', order: 0 },
    { path: 'componentes/button', folder: 'componentes', title: 'Button', order: 99 },
    { path: 'metricas/figma', folder: 'metricas', title: 'Figma', order: 3 },
  ].map((page) => ({ ...page, Page: () => null })),
}))
vi.mock('./paginas', async () => ({ ...(await import('./buscar')), pages }))

describe('páginas', () => {
  it('los grupos del menú van en su orden', () => {
    expect(groups.map((group) => group.name)).toEqual(['Inicio', 'Tokens', 'Componentes', 'Métricas'])
  })

  it('el buscador encuentra por título o grupo, sin tener en cuenta las tildes', () => {
    expect(search('semanti', pages).map((page) => page.path)).toEqual(['tokens/semanticos'])
    expect(search('metricas', pages).map((page) => page.path)).toEqual(['metricas/figma'])
    expect(search('   ', pages)).toEqual([])
  })
})

describe('Layout', () => {
  it('tiene la barra con el nombre que lleva a la portada, el buscador con su nombre y el menú', async () => {
    render(<Layout />)
    expect(screen.getByRole('link', { name: 'Lumine-DS' })).toHaveAttribute('href', '#/inicio')
    const field = screen.getByRole('searchbox', { name: 'Buscar en la documentación' })
    expect(within(screen.getByRole('navigation', { name: 'Páginas' })).getByRole('link', { name: 'Button' })).toBeInTheDocument()

    await userEvent.type(field, 'figma')
    expect(screen.getByRole('status')).toHaveTextContent('1 resultados')
    await userEvent.keyboard('{Enter}')
    expect(window.location.hash).toBe('#/metricas/figma')
  })
})

describe('enlaces de un .md del repositorio', () => {
  it('las rutas relativas se abren en GitHub y las demás no cambian', () => {
    const Enlace = enlacesDesde('tokens/')
    const { rerender } = render(<Enlace href="../docs/adr/001-alcance.md">ADR</Enlace>)
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://github.com/RileyBlue/Lumine-DS/blob/main/docs/adr/001-alcance.md')
    rerender(<Enlace href="https://www.designtokens.org/">DTCG</Enlace>)
    expect(screen.getByRole('link')).toHaveAttribute('href', 'https://www.designtokens.org/')
  })
})
