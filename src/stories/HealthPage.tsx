// La página Datos/Salud del DS.
import { Card } from '@/components'
import { CountCard, DataPage, How, ScoreCard, Section, subtle } from './DataPage'
import { checkFailures, scorePoints, shortDate, type AreaId, type Metrics, type Point } from './metrics'

const areas: { id: AreaId; name: string; unit: string; how: string }[] = [
  {
    id: 'state',
    name: 'Estado de componentes',
    unit: 'componentes en beta o stable',
    how: 'La parte de los componentes sin retirar que están en beta o stable, sobre 10. Es una proporción: tener más componentes no sube la nota.',
  },
  {
    id: 'accessibility',
    name: 'Accesibilidad',
    unit: 'casillas cumplidas',
    how: 'Cada componente tiene cuatro casillas (contraste, teclado, nombre accesible y lector de pantalla). La nota es la parte cumplida, sobre 10.',
  },
  {
    id: 'figma',
    name: 'Figma',
    unit: 'componentes alineados',
    how: 'La parte de los componentes sin retirar que coinciden con lo guardado de Figma, sobre 10. Los que no se han pasado cuentan como no cumplidos.',
  },
  {
    id: 'evals',
    name: 'Evals',
    unit: 'intentos aciertan',
    how: 'Los intentos desde main que aciertan y revisó una persona, entre todos los previstos (5 por encargo), sobre 10. Un intento sin pasar no cuenta como acierto.',
  },
  {
    id: 'ai',
    name: 'Preparación para IA',
    unit: 'comprobaciones superadas',
    how: 'La media de cinco grupos (AGENTS.md, contratos, mapa de props, skills e índice): en cada uno, las comprobaciones superadas entre las hechas, sobre 10. Mide si un agente puede leer el design system; si lo usa bien es la nota de Evals, para no contarlo dos veces.',
  },
]

export function HealthPage({ metrics }: { metrics?: Metrics }) {
  return (
    <DataPage
      title="Salud del DS"
      intro="Cómo está el design system y hacia dónde va. Cada nota va de 0 a 10 y mide una parte cumplida, nunca cuántos componentes hay."
      metrics={metrics}
    >
      {(entry, history) => {
        const failures: Point[] = history.map((item) => ({
          label: shortDate(item.date),
          value: checkFailures(item),
          text: String(checkFailures(item)),
        }))
        const baseline = metrics?.auditBaseline
        const findings: Point[] = [
          ...(baseline
            ? [{ label: shortDate(baseline.date), value: baseline.total, text: String(baseline.total) }]
            : []),
          ...history.map((item) => ({
            label: shortDate(item.date),
            value: item.audit?.total ?? null,
            text: item.audit ? String(item.audit.total) : 'Sin dato',
          })),
        ]
        const brand = entry.brand

        return (
          <>
            <Section id="health-areas" title="Nota por área">
              <div className="grid gap-space-md md:grid-cols-2">
                {areas.map((area) => (
                  <ScoreCard
                    key={area.id}
                    title={area.name}
                    area={entry.areas?.[area.id]}
                    unit={area.unit}
                    how={area.how}
                    points={scorePoints(history, (item) => item.areas?.[area.id])}
                  />
                ))}
              </div>
            </Section>

            <Section id="health-trends" title="Lo que tiene que bajar">
              <div className="grid gap-space-md md:grid-cols-2">
                <CountCard
                  title="Fallos de los checks"
                  value={checkFailures(entry)}
                  points={failures}
                  how="La suma de los fallos distintos que encontraron los checks en la última ejecución de cada día. Un fallo que afecta a varios componentes cuenta una vez."
                />
                <CountCard
                  title="Hallazgos de la auditoría"
                  value={entry.audit?.total}
                  points={findings}
                  how={
                    <>
                      Las líneas con un valor escrito a mano (comando 1 del ADR-001) en los componentes y las pantallas.
                      {baseline &&
                        ` El dato del ${shortDate(baseline.date)} es el día de la auditoría, recontado en el historial.`}{' '}
                      De las de hoy, {entry.audit?.frozen} son de la pantalla «antes», que no se cambia: el recuento no
                      baja de ahí. No cuenta las piezas copiadas ni los nombres que también señala la auditoría.
                    </>
                  }
                />
              </div>
            </Section>

            {brand && (
              <Section id="health-brand" title="Cambiar el color de marca">
                <Card title="Tokens que hay que tocar" headingLevel={3}>
                  <div className="flex flex-col gap-space-sm">
                    <p className="text-heading">{brand.total}</p>
                    <p>El objetivo es 1.</p>
                    <How>
                      Los tokens de la escala de marca (primitive.color.brand) que tienen un color escrito: cambiar de
                      color es cambiar cada uno. De ellos, {brand.used} los usa hoy otro token. Llegar a 1 pide calcular
                      la escala desde un solo color, y eso todavía no está decidido.
                    </How>
                    <ul aria-label="Tokens de marca" className={`flex flex-col gap-space-2xs ${subtle}`}>
                      {brand.tokens.map((token) => (
                        <li key={token.name}>
                          <code>{token.name}</code>
                          {!token.used && ' (ningún token lo usa)'}
                        </li>
                      ))}
                    </ul>
                    {brand.outside.length > 0 && (
                      <p>Además usan el rosa sin pasar por los tokens: {brand.outside.join(', ')}.</p>
                    )}
                  </div>
                </Card>
              </Section>
            )}
          </>
        )
      }}
    </DataPage>
  )
}
