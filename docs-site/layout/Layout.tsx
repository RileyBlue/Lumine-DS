// La estructura común de todas las páginas: la barra de arriba con el nombre y el buscador, el menú
// de la izquierda y la página elegida. Lo que se cambia aquí cambia en toda la web.
import { useId, useState, useSyncExternalStore, type ReactNode } from 'react'
import { Input } from '@/components'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table'
import { search } from './buscar'
import { HOME, groups, pages } from './paginas'
import { Lista } from './piezas'

/** Cómo se pinta el texto escrito en una página o en un .md: con los estilos de los tokens. */
const text = {
  h2: ({ children }: { children?: ReactNode }) => <h2 className="pt-docs-dentro text-title">{children}</h2>,
  h3: ({ children }: { children?: ReactNode }) => <h3 className="text-label">{children}</h3>,
  h4: ({ children }: { children?: ReactNode }) => <h4 className="text-label">{children}</h4>,
  p: ({ children }: { children?: ReactNode }) => <p>{children}</p>,
  ul: ({ children }: { children?: ReactNode }) => <Lista>{children}</Lista>,
  ol: ({ children }: { children?: ReactNode }) => (
    <ol className="flex list-decimal flex-col gap-space-2xs ps-space-lg">{children}</ol>
  ),
  a: (props: { children?: ReactNode }) => <a {...props} className="text-text-brand underline" />,
  // Un bloque de código ancho se desplaza; con tabIndex, también con el teclado.
  pre: ({ children }: { children?: ReactNode }) => (
    <pre
      tabIndex={0}
      className="max-w-full overflow-x-auto rounded-radius-md bg-docs-codigo p-docs-celda text-caption focus-visible:outline-width-focus focus-visible:outline-border-focus"
    >{children}</pre>
  ),
  blockquote: ({ children }: { children?: ReactNode }) => (
    <blockquote className="border-l-width-strong border-docs-linea ps-space-md text-text-neutral-subtle">{children}</blockquote>
  ),
  // Las casillas de una lista de comprobación: solo se leen, no se marcan.
  input: () => <span aria-hidden="true">☐ </span>,
  // Una tabla ancha se desplaza dentro de su marco, también con el teclado.
  table: ({ children }: { children?: ReactNode }) => (
    <div
      tabIndex={0}
      className="max-w-full overflow-x-auto rounded-radius-md border border-docs-linea focus-visible:outline-width-focus focus-visible:outline-border-focus"
    >
      <Table>{children}</Table>
    </div>
  ),
  thead: TableHeader,
  tbody: TableBody,
  tr: TableRow,
  th: TableHead,
  td: TableCell,
}

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
const currentPath = () => window.location.hash.replace(/^#\/?/, '') || HOME

function Buscador() {
  const [query, setQuery] = useState('')
  const status = useId()
  const results = search(query, pages)
  const go = (path: string) => {
    window.location.assign(`#/${path}`)
    setQuery('')
  }

  return (
    <form
      role="search"
      className="relative w-full md:w-docs-buscador"
      onSubmit={(event) => {
        event.preventDefault()
        if (results[0]) go(results[0].path)
      }}
    >
      <Input
        type="search"
        size="sm"
        aria-label="Buscar en la documentación"
        aria-describedby={status}
        placeholder="Buscar…"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        onKeyDown={(event) => event.key === 'Escape' && setQuery('')}
      />
      <p id={status} role="status" className="sr-only">
        {query.trim() ? `${results.length} resultados` : ''}
      </p>
      {query.trim() && (
        <ul className="absolute inset-x-0 top-full z-10 mt-space-2xs flex flex-col gap-space-2xs rounded-radius-md border border-docs-linea bg-docs-fondo p-space-xs shadow-elevation-md">
          {results.length ? (
            results.map((page) => (
              <li key={page.path}>
                <a
                  href={`#/${page.path}`}
                  onClick={() => setQuery('')}
                  className="block rounded-radius-sm px-space-sm py-space-2xs hover:bg-background-neutral-hover"
                >
                  {page.title}
                </a>
              </li>
            ))
          ) : (
            <li className="px-space-sm py-space-2xs text-text-neutral-subtle">No hay ninguna página con ese nombre.</li>
          )}
        </ul>
      )}
    </form>
  )
}

function Menu({ path }: { path: string }) {
  return (
    <nav aria-label="Páginas" className="flex flex-col gap-docs-dentro bg-docs-menu p-docs-pagina md:w-docs-menu md:shrink-0">
      {groups.map((group) => {
        const list = pages.filter((page) => page.folder === group.folder)
        if (!list.length) return null
        return (
          <div key={group.folder} className="flex flex-col gap-space-2xs">
            <h2 className="text-caption text-text-neutral-subtle">{group.name}</h2>
            <ul className="flex flex-col gap-space-2xs">
              {list.map((page) => (
                <li key={page.path}>
                  <a
                    href={`#/${page.path}`}
                    aria-current={page.path === path ? 'page' : undefined}
                    className={[
                      'block rounded-radius-md px-space-sm py-space-2xs',
                      page.path === path ? 'bg-background-brand-subtle text-text-brand' : 'hover:bg-background-neutral-hover',
                    ].join(' ')}
                  >
                    {page.title}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        )
      })}
    </nav>
  )
}

export function Layout() {
  const path = useSyncExternalStore(subscribe, currentPath)
  const page = pages.find((item) => item.path === path)

  return (
    <div className="min-h-screen bg-docs-fondo text-body text-text-neutral">
      <header className="flex flex-col gap-docs-dentro border-b border-docs-linea px-docs-pagina py-docs-barra md:flex-row md:items-center md:justify-between">
        <a href={`#/${HOME}`} className="text-title">
          Lumine-DS
        </a>
        <Buscador />
      </header>
      <div className="flex flex-col md:flex-row">
        <Menu path={path} />
        <main className="min-w-0 flex-1 p-docs-pagina">
          <div className="mx-auto flex max-w-docs-contenido flex-col gap-docs-secciones">
            {page ? (
              <page.Page components={text} />
            ) : (
              <p className="text-text-neutral-subtle">No existe la página «{path}». Elige una del menú.</p>
            )}
          </div>
        </main>
      </div>
    </div>
  )
}
