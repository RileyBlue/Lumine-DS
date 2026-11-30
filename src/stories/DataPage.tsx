// Las piezas que comparten las páginas Datos/. Son documentación de Storybook, no componentes del
// design system: sus barras se dibujan aquí, con tokens (ADR-009).
import type { ReactNode } from 'react'
import { Badge, Card } from '@/components'
import { longDate, scoreText, trend, type Area, type Entry, type Metrics, type Point } from './metrics'

export const subtle = 'text-caption text-text-neutral-subtle'
export const cell = 'border-t border-border-neutral p-space-sm align-top'

/** La página con su título. Sin datos, lo dice en vez de enseñar ceros. */
export function DataPage({
  title,
  intro,
  metrics,
  children,
}: {
  title: string
  intro: string
  metrics?: Metrics
  children: (entry: Entry, history: Entry[]) => ReactNode
}) {
  const history = metrics?.history ?? []
  const entry = history.at(-1)

  return (
    // La página pinta su fondo: sin él, en modo oscuro el texto quedaría sobre el fondo del navegador.
    <div className="min-h-screen bg-background-neutral text-body text-text-neutral">
      <main className="mx-auto flex max-w-5xl flex-col gap-space-xl p-space-lg">
        <div className="flex flex-col gap-space-sm">
          <h1 className="text-heading">{title}</h1>
          <p className="text-text-neutral-subtle">{intro}</p>
          {entry?.areas && <p className={subtle}>Calculado por «npm run checks» el {longDate(entry.date)}.</p>}
        </div>
        {entry?.areas ? (
          children(entry, history)
        ) : (
          <p>No hay datos: falta metrics/metrics.json o es antiguo. Se crea con «npm run checks».</p>
        )}
      </main>
    </div>
  )
}

export function Section({ id, title, children }: { id: string; title: string; children: ReactNode }) {
  return (
    <section aria-labelledby={id} className="flex flex-col gap-space-md">
      <h2 id={id} className="text-title">
        {title}
      </h2>
      {children}
    </section>
  )
}

/** La explicación que acompaña a cada número. */
export function How({ children }: { children: ReactNode }) {
  return (
    <p className={subtle}>
      <strong>Cómo se calcula: </strong>
      {children}
    </p>
  )
}

/**
 * Una barra por día, de izquierda a derecha. El valor va escrito al lado, así que la barra se oculta
 * al lector de pantalla. Un día sin dato no dibuja barra: no es un cero.
 */
export function Bars({ label, points, max }: { label: string; points: Point[]; max?: number }) {
  const top = max ?? Math.max(1, ...points.map((point) => point.value ?? 0))
  return (
    <ul aria-label={label} className="flex flex-col gap-space-2xs">
      {points.map((point) => (
        <li key={point.label} title={`${point.label}: ${point.text}`} className="flex items-center gap-space-sm">
          <span className={`w-20 shrink-0 ${subtle}`}>{point.label}</span>
          <span aria-hidden="true" className="flex h-3 flex-1 bg-background-neutral-subtle">
            {point.value !== null && (
              <span
                data-bar={point.value}
                className="rounded-r-radius-sm bg-background-brand"
                style={{ width: `${(point.value / top) * 100}%` }}
              />
            )}
          </span>
          <span className="w-20 shrink-0 text-right text-label">{point.text}</span>
        </li>
      ))}
    </ul>
  )
}

/** Una nota de 0 a 10: el número, de dónde sale hoy, cómo se calcula y su evolución. */
export function ScoreCard({
  title,
  area,
  unit,
  how,
  points,
  headingLevel = 3,
}: {
  title: string
  area: Area | undefined
  /** Qué se cuenta, como «componentes listos». */
  unit: string
  how: ReactNode
  points: Point[]
  headingLevel?: 2 | 3
}) {
  return (
    <Card title={title} headingLevel={headingLevel}>
      <div className="flex flex-col gap-space-sm">
        <p className="text-heading">{scoreText(area?.score)}</p>
        {area && area.total > 0 && (
          <p>
            {area.passed} de {area.total} {unit}.
          </p>
        )}
        <How>{how}</How>
        <Bars label={`${title}: nota de cada día`} points={points} max={10} />
      </div>
    </Card>
  )
}

const trends = {
  down: { variant: 'success', name: 'Baja' },
  same: { variant: 'neutral', name: 'Sin cambios' },
  up: { variant: 'error', name: 'Sube' },
} as const

/** Una cifra que tiene que bajar: el valor de hoy, hacia dónde va y su evolución. */
export function CountCard({
  title,
  value,
  how,
  points,
}: {
  title: string
  value: number | undefined
  how: ReactNode
  points: Point[]
}) {
  const direction = trend(points)
  const goal = value === 0 ? 'Está en cero, que es el objetivo.' : 'Tiene que bajar.'
  return (
    <Card title={title} headingLevel={3}>
      <div className="flex flex-col gap-space-sm">
        <p className="text-heading">{value ?? 'Sin dato'}</p>
        <p>
          {direction ? (
            <>
              <Badge variant={trends[direction.direction].variant}>{trends[direction.direction].name}</Badge> desde el{' '}
              {direction.since}. {goal}
            </>
          ) : (
            `Con un solo dato todavía no hay tendencia. ${goal}`
          )}
        </p>
        <How>{how}</How>
        <Bars label={`${title}: cada día`} points={points} />
      </div>
    </Card>
  )
}

/** Una tabla que en pantallas estrechas se desplaza, también con el teclado. */
export function Table({ label, columns, children }: { label: string; columns: string[]; children: ReactNode }) {
  return (
    // Con `relative`, los textos para el lector de pantalla se quedan dentro y no ensanchan la página.
    <div
      role="region"
      aria-label={label}
      tabIndex={0}
      className="relative overflow-x-auto focus-visible:outline-width-focus focus-visible:outline-border-focus"
    >
      <table className="w-full text-left">
        <caption className="sr-only">{label}</caption>
        <thead>
          <tr>
            {columns.map((name) => (
              <th key={name} scope="col" className="p-space-sm align-bottom text-label">
                {name}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  )
}
