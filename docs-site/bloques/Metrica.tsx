// Bloque Metrica: una cifra de metrics/metrics.json, su valor de hoy y cómo ha cambiado (ADR-011 y ADR-013).
import { Card } from '@/components'
import { Bars } from '@/stories/DataPage'
import { decimal, shortDate } from '@/stories/metrics'
import { Pendiente, subtle } from '../layout/piezas'
import { metrics } from './datos'
import { metricas, type Definition, type MetricaId } from './metricas'

export function Metrica({ metrica }: { metrica: MetricaId }) {
  const definition: Definition = metricas[metrica]
  const history = metrics()?.history ?? []
  if (!definition) return <Pendiente>No existe la métrica «{metrica}».</Pendiente>
  if (!history.length) return <Pendiente>No hay datos: falta metrics/metrics.json.</Pendiente>
  const points = history.map((entry) => {
    const value = definition.value(entry)
    return { label: shortDate(entry.date), value, text: value === null ? 'Sin dato' : decimal(value) }
  })
  const today = points.at(-1)!

  return (
    <Card title={definition.name} headingLevel={3}>
      <div className="flex flex-col gap-space-sm">
        <p className="text-heading">
          {today.value === null ? 'Sin dato' : `${today.text}${definition.max ? ` de ${definition.max}` : ''}`}
        </p>
        <p className={subtle}>
          <strong>Cómo se calcula: </strong>
          {definition.how}
        </p>
        <Bars label={`${definition.name}: cada día`} points={points} max={definition.max} />
      </div>
    </Card>
  )
}
