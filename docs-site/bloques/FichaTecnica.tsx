// Bloque FichaTecnica: el estado del componente, sus enlaces, su import y quién lo usa.
import { Badge, Card, type BadgeVariant } from '@/components'
import type { CriterionId, State, StatusEntry } from '@/stories/ComponentStatusPage'
import { Lista, Pendiente, Tabla, cell, subtle } from '../layout/piezas'
import { GITHUB, STORYBOOK, contractOf, figmaComponents, kebab, metrics, relations, storiesOf, storyInfo } from './datos'

const stateVariants: Record<State, BadgeVariant> = {
  draft: 'warning',
  beta: 'info',
  stable: 'success',
  deprecated: 'error',
}

const criteria: { id: CriterionId; name: string }[] = [
  { id: 'contract', name: 'Contrato' },
  { id: 'stories', name: 'Historias y prueba' },
  { id: 'tokens', name: 'Solo tokens' },
  { id: 'accessibility', name: 'Accesibilidad' },
  { id: 'evals', name: 'Evals' },
]

const longDate = (date: string) =>
  new Date(`${date}T00:00`).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })

function Criterio({ name, ok, missing }: { name: string; ok: boolean; missing: string[] }) {
  return (
    <li>
      <span className="text-label">{name}:</span> {ok ? 'cumple' : 'no cumple'}
      {missing.length > 0 && (
        <Lista>
          {missing.map((text) => (
            <li key={text} className={subtle}>
              {text}
            </li>
          ))}
        </Lista>
      )}
    </li>
  )
}

export function FichaTecnica({ componente }: { componente: string }) {
  const contract = contractOf(componente)
  const entry = metrics()?.history.at(-1)
  // Cada entrada del histórico guarda también el estado de cada componente (ADR-010).
  const status = (entry as unknown as StatusEntry | undefined)?.components.find((item) => item.name === componente)
  const keyboard = entry?.accessibility?.components.find((item) => item.name === componente)?.rules.keyboard
  const figma = figmaComponents()
  const inFigma = figma?.components.find((item) => item.name === componente)
  const relation = relations()?.components.find((item) => item.name === componente)
  const title = storyInfo(storiesOf(componente))?.title

  return (
    <Card>
      <div className="flex flex-col gap-space-md">
        <div className="flex flex-wrap items-center gap-space-sm">
          <span className="text-label">Estado:</span>
          {status ? (
            <Badge variant={stateVariants[status.state]}>{status.state}</Badge>
          ) : (
            <Pendiente>metrics/metrics.json no tiene el estado de {componente}.</Pendiente>
          )}
          {entry && <span className={subtle}>Calculado por «npm run checks» el {longDate(entry.date)}.</span>}
        </div>

        <Lista etiqueta="Enlaces">
          <li>
            {inFigma && figma ? (
              <a
                href={`https://www.figma.com/design/${figma.fileKey}/Lumine-DS?node-id=${inFigma.id.replace(':', '-')}`}
                className="text-text-brand underline"
              >
                Figma
              </a>
            ) : (
              <>Figma: no está en Figma (figma/components.json).</>
            )}
          </li>
          <li>
            <a href={`${GITHUB}/blob/main/src/components/${componente}.tsx`} className="text-text-brand underline">
              Código
            </a>
          </li>
          <li>
            {title ? (
              <a href={`${STORYBOOK}?path=/docs/${kebab(title)}--docs`} className="text-text-brand underline">
                Storybook
              </a>
            ) : (
              <>Storybook: no tiene historias.</>
            )}
          </li>
        </Lista>

        {contract ? (
          <p>
            <span className="text-label">Import:</span> <code>{contract.import}</code>
          </p>
        ) : (
          <Pendiente>Import: no hay contrato.</Pendiente>
        )}

        {status && (
          <details className="flex flex-col gap-space-xs">
            <summary className="cursor-pointer text-label">Más detalles del estado</summary>
            <Lista>
              {criteria.map((item) => (
                <Criterio key={item.id} name={item.name} {...status.criteria[item.id]} />
              ))}
              {keyboard ? (
                <Criterio name="Teclado" {...keyboard} />
              ) : (
                <li>
                  <Pendiente>Teclado: metrics/metrics.json no lo separa todavía.</Pendiente>
                </li>
              )}
              <Criterio name="Alineado con Figma" {...status.figma} />
            </Lista>
          </details>
        )}

        {relation ? (
          <Tabla etiqueta={`Relaciones de ${componente}`} columnas={['Relación', 'Cuáles']}>
            <tr>
              <th scope="row" className={`${cell} text-label`}>
                Veces que se usa
              </th>
              <td className={cell}>{relation.appearances}</td>
            </tr>
            <tr>
              <th scope="row" className={`${cell} text-label`}>
                En pantallas
              </th>
              <td className={cell}>{relation.usedBy.screens.join(', ') || 'Ninguna'}</td>
            </tr>
            <tr>
              <th scope="row" className={`${cell} text-label`}>
                Dentro de componentes
              </th>
              <td className={cell}>{relation.usedBy.components.join(', ') || 'Ninguno'}</td>
            </tr>
            <tr>
              <th scope="row" className={`${cell} text-label`}>
                Usa a
              </th>
              <td className={cell}>{relation.uses.join(', ') || 'Ninguno'}</td>
            </tr>
          </Tabla>
        ) : (
          <Pendiente>docs/relaciones.json no tiene a {componente}.</Pendiente>
        )}
      </div>
    </Card>
  )
}
