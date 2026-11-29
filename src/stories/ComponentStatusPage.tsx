// La página Datos/Estado de componentes. Es documentación de Storybook, no un componente (ADR-009).
import { Badge, type BadgeVariant } from '@/components'

export type State = 'draft' | 'beta' | 'stable' | 'deprecated'
export type CriterionId = 'contract' | 'stories' | 'tokens' | 'accessibility' | 'evals'

export interface Result {
  ok: boolean
  missing: string[]
}

/** Una entrada del histórico de metrics/metrics.json, que escribe `npm run checks`. */
export interface StatusEntry {
  date: string
  components: { name: string; state: State; criteria: Record<CriterionId, Result>; figma: Result }[]
}

const criteria: { id: CriterionId; name: string }[] = [
  { id: 'contract', name: 'Contrato' },
  { id: 'stories', name: 'Historias y prueba' },
  { id: 'tokens', name: 'Solo tokens' },
  { id: 'accessibility', name: 'Accesibilidad' },
  { id: 'evals', name: 'Evals' },
]

const stateVariants: Record<State, BadgeVariant> = {
  draft: 'warning',
  beta: 'info',
  stable: 'success',
  deprecated: 'error',
}

/** Los criterios y Figma de un componente, con el nombre de su columna. */
const columns = (component: StatusEntry['components'][number]) => [
  ...criteria.map(({ id, name }) => ({ name, ...component.criteria[id] })),
  { name: 'Figma', ...component.figma },
]

const longDate = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

const cell = 'border-t border-border-neutral p-space-sm'

export interface ComponentStatusPageProps {
  /** La última entrada del histórico. Falta en las copias sin metrics/metrics.json. */
  entry?: StatusEntry
}

export function ComponentStatusPage({ entry }: ComponentStatusPageProps) {
  const incomplete = (entry?.components ?? []).filter((component) => columns(component).some((column) => !column.ok))

  return (
    // La página pinta su fondo: sin él, en modo oscuro el texto quedaría sobre el fondo del navegador.
    <div className="min-h-screen bg-background-neutral text-body text-text-neutral">
      <main className="mx-auto flex max-w-5xl flex-col gap-space-xl p-space-lg">
        <div className="flex flex-col gap-space-sm">
          <h1 className="text-heading">Estado de componentes</h1>
          <p className="text-text-neutral-subtle">
            {entry
              ? `Calculado por «npm run checks» el ${longDate(entry.date)}. Pasa el ratón por una casilla para ver qué falta; está escrito también debajo de la tabla.`
              : 'No hay datos: falta metrics/metrics.json. Se crea con «npm run checks».'}
          </p>
        </div>

        {entry && (
          <>
            {/* En pantallas estrechas la tabla se desplaza, también con el teclado. Con `relative`, los
                textos para el lector de pantalla se quedan dentro y no ensanchan la página. */}
            <div role="region" aria-label="Tabla de estado" tabIndex={0} className="relative overflow-x-auto">
              <table className="w-full text-left">
                <caption className="sr-only">Estado de cada componente, criterio por criterio</caption>
                <thead>
                  <tr>
                    {['Componente', 'Estado', ...criteria.map((item) => item.name), 'Figma'].map((name) => (
                      <th key={name} scope="col" className="p-space-sm align-bottom text-label">
                        {name}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {entry.components.map((component) => (
                    <tr key={component.name}>
                      <th scope="row" className={`${cell} text-label`}>
                        {component.name}
                      </th>
                      <td className={cell}>
                        <Badge variant={stateVariants[component.state]}>{component.state}</Badge>
                      </td>
                      {columns(component).map((column) => (
                        <td
                          key={column.name}
                          title={column.ok ? undefined : `Falta:\n${column.missing.join('\n')}`}
                          className={`${cell} text-center`}
                        >
                          <span aria-hidden="true">{column.ok ? '✅' : '❌'}</span>
                          <span className="sr-only">{column.ok ? 'Cumple' : 'No cumple'}</span>
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <section aria-labelledby="status-missing" className="flex flex-col gap-space-md">
              <h2 id="status-missing" className="text-title">
                Qué falta
              </h2>
              {!incomplete.length && <p>No falta nada.</p>}
              {incomplete.map((component) => (
                <div key={component.name} className="flex flex-col gap-space-xs">
                  <h3 className="text-label">{component.name}</h3>
                  <ul className="flex flex-col gap-space-2xs">
                    {columns(component).flatMap((column) =>
                      column.missing.map((text) => (
                        <li key={`${column.name}-${text}`}>
                          <span className="text-text-neutral-subtle">{column.name}:</span> {text}
                        </li>
                      )),
                    )}
                  </ul>
                </div>
              ))}
            </section>
          </>
        )}
      </main>
    </div>
  )
}
