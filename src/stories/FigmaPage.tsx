// La página Datos/Figma.
import { Badge, Card } from '@/components'
import { DataPage, How, ScoreCard, Section, Table, cell } from './DataPage'
import { longDate, scorePoints, type Entry, type Metrics } from './metrics'

type Component = NonNullable<Entry['figma']>['components'][number]

const statuses = {
  aligned: {
    name: 'Alineado',
    plural: 'Alineados',
    variant: 'success',
    how: 'Está en Figma, sus propiedades y sus tokens coinciden con lo guardado y el código no ha cambiado después de pasarlo.',
  },
  outdated: {
    name: 'Desfasado',
    plural: 'Desfasados',
    variant: 'warning',
    how: 'Está en Figma, pero alguna propiedad o algún token difiere, o su código o su contrato cambiaron después.',
  },
  missing: {
    name: 'Sin pasar',
    plural: 'Sin pasar',
    variant: 'neutral',
    how: 'No está en la lista de componentes guardada de Figma (figma/components.json).',
  },
} as const

function Differences({ component }: { component: Component }) {
  if (component.status === 'missing') return <>No está en Figma: no hay nada que comparar.</>
  if (component.status === 'aligned') return <>Sin diferencias en sus {component.compared} propiedades.</>
  return (
    <div className="flex flex-col gap-space-xs">
      {component.differences.every((difference) => !difference.property) && (
        <p>No se sabe qué propiedades difieren hasta volver a pasarlo a Figma.</p>
      )}
      <ul className="flex flex-col gap-space-2xs">
        {component.differences.map((difference) => (
          <li key={difference.text}>
            {difference.property && <strong className="text-label">{difference.property}: </strong>}
            {difference.text}
          </li>
        ))}
      </ul>
    </div>
  )
}

export function FigmaPage({ metrics }: { metrics?: Metrics }) {
  return (
    <DataPage
      title="Figma"
      intro="Qué componentes están en Figma y si coinciden con el código. Se compara con lo guardado la última vez que se leyó Figma: un cambio hecho solo en Figma no se ve aquí."
      metrics={metrics}
    >
      {(entry, history) => {
        const data = entry.figma
        if (!data) return null

        return (
          <>
            <ScoreCard
              title="Nota de Figma"
              headingLevel={2}
              area={entry.areas?.figma}
              unit="componentes alineados"
              how={
                <>
                  La parte de los componentes sin retirar que están alineados, sobre 10.
                  {data.syncedAt && ` Las variables de Figma se guardaron el ${longDate(data.syncedAt)}.`}
                </>
              }
              points={scorePoints(history, (item) => item.areas?.figma)}
            />

            <Section id="figma-summary" title="Cuántos hay en cada situación">
              <div className="grid gap-space-md md:grid-cols-3">
                {Object.entries(statuses).map(([id, status]) => (
                  <Card key={id} title={status.plural} headingLevel={3}>
                    <div className="flex flex-col gap-space-sm">
                      <p className="text-heading">{data.components.filter((item) => item.status === id).length}</p>
                      <How>{status.how}</How>
                    </div>
                  </Card>
                ))}
              </div>
            </Section>

            <Section id="figma-components" title="Componente por componente">
              <How>
                El número de propiedades es el guardado de Figma. Cada diferencia la encuentra el check «drift», que
                nombra la propiedad o la variable que no coincide.
              </How>
              <Table label="Situación de cada componente en Figma" columns={['Componente', 'Situación', 'En qué difiere']}>
                {data.components.map((component) => (
                  <tr key={component.name}>
                    <th scope="row" className={`${cell} text-label`}>
                      {component.name}
                    </th>
                    <td className={`${cell} whitespace-nowrap`}>
                      <Badge variant={statuses[component.status].variant}>{statuses[component.status].name}</Badge>
                    </td>
                    <td className={cell}>
                      <Differences component={component} />
                    </td>
                  </tr>
                ))}
              </Table>
            </Section>

            {data.tokens.length > 0 && (
              <Section id="figma-tokens" title="Diferencias en tokens que no usa ningún componente">
                <ul className="flex flex-col gap-space-2xs">
                  {data.tokens.map((text) => (
                    <li key={text}>{text}</li>
                  ))}
                </ul>
              </Section>
            )}
          </>
        )
      }}
    </DataPage>
  )
}
