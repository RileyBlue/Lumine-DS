// El sitio de documentación: un menú hecho con las páginas de docs-site/paginas/ y la página elegida.
// La dirección de cada página es su archivo: paginas/componentes/button.mdx se abre en #/componentes/button.
import { useSyncExternalStore, type ReactNode } from 'react'
import { groups, pages } from './paginas'
import { Lista } from './piezas'

/** Cómo se pinta el texto escrito en una página: con los estilos de los tokens. */
const text = {
  p: ({ children }: { children?: ReactNode }) => <p>{children}</p>,
  ul: ({ children }: { children?: ReactNode }) => <Lista>{children}</Lista>,
  h3: ({ children }: { children?: ReactNode }) => <h3 className="text-label">{children}</h3>,
  a: (props: { children?: ReactNode }) => <a {...props} className="text-text-brand underline" />,
}

function subscribe(callback: () => void) {
  window.addEventListener('hashchange', callback)
  return () => window.removeEventListener('hashchange', callback)
}
const currentPath = () => window.location.hash.replace(/^#\/?/, '') || 'inicio'

export function Sitio() {
  const path = useSyncExternalStore(subscribe, currentPath)
  const page = pages.find((item) => item.path === path)
  const folders = [...new Set(pages.map((item) => item.folder))]

  return (
    <div className="min-h-screen bg-background-neutral text-body text-text-neutral">
      <header className="flex items-center gap-space-md border-b border-border-neutral px-space-lg py-space-md">
        <a href="#/inicio" className="text-title">
          Lumine-DS
        </a>
        <span className="text-text-neutral-subtle">Documentación</span>
      </header>
      <div className="flex flex-col md:flex-row">
        <nav aria-label="Páginas" className="flex shrink-0 flex-col gap-space-md p-space-lg md:w-64">
          {folders.map((folder) => (
            <div key={folder} className="flex flex-col gap-space-2xs">
              <h2 className="text-caption text-text-neutral-subtle">{groups[folder] ?? folder}</h2>
              <ul className="flex flex-col gap-space-2xs">
                {pages
                  .filter((item) => item.folder === folder)
                  .map((item) => (
                    <li key={item.path}>
                      <a
                        href={`#/${item.path}`}
                        aria-current={item.path === path ? 'page' : undefined}
                        className={[
                          'block rounded-radius-md px-space-sm py-space-2xs',
                          item.path === path ? 'bg-background-brand-subtle text-text-brand' : 'hover:bg-background-neutral-hover',
                        ].join(' ')}
                      >
                        {item.title}
                      </a>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </nav>
        <main className="flex min-w-0 flex-1 flex-col gap-space-lg p-space-lg">
          {page ? (
            <page.Page components={text} />
          ) : (
            <p className="text-text-neutral-subtle">No existe la página «{path}». Elige una del menú.</p>
          )}
        </main>
      </div>
    </div>
  )
}
