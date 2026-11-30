// Bloque Decisiones: los ADR de docs/adr/ que afectan al componente, con su estado.
// Los que lo nombran salen solos, con la frase que lo nombra. Los que le afectan sin nombrarlo, como
// las reglas para todos los componentes, se pasan en `tambien` con el porqué escrito en la página.
import { Badge, type BadgeVariant } from '@/components'
import { Lista, Pendiente, Texto, subtle } from '../layout/piezas'
import { GITHUB, adrInfo, adrs, mentions } from './datos'

const statusVariants: Record<string, BadgeVariant> = {
  Aceptado: 'success',
  Propuesto: 'info',
  Rechazado: 'error',
  Sustituido: 'neutral',
}

export interface Tambien {
  /** El número del ADR, como «001». */
  adr: string
  /** En qué le afecta, en una frase. */
  enQue: string
}

export function Decisiones({ componente, tambien = [] }: { componente: string; tambien?: Tambien[] }) {
  const all = Object.entries(adrs())
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([file, markdown]) => ({ ...adrInfo(file, markdown), lines: mentions(markdown, componente) }))
  const extra = new Map(tambien.map((item) => [item.adr, item.enQue]))
  const shown = all.filter((item) => item.lines.length || extra.has(item.file.slice(0, 3)))
  const unknown = tambien.filter((item) => !all.some((adr) => adr.file.startsWith(item.adr)))

  return (
    <div className="flex flex-col gap-space-sm">
      {!shown.length && <Pendiente>Ningún ADR nombra a {componente} y la página no dice cuáles le afectan.</Pendiente>}
      <Lista etiqueta={`Decisiones que afectan a ${componente}`}>
        {shown.map((item) => (
          <li key={item.file}>
            <span className="flex flex-wrap items-center gap-space-xs">
              <a href={`${GITHUB}/blob/main/docs/adr/${item.file}`} className="text-text-brand underline">
                {item.title}
              </a>
              <Badge size="sm" variant={statusVariants[item.status] ?? 'neutral'}>
                {item.status}
              </Badge>
            </span>
            {extra.has(item.file.slice(0, 3)) && (
              <span className="block">
                <Texto>{extra.get(item.file.slice(0, 3))!}</Texto>
              </span>
            )}
            {item.lines.slice(0, 2).map((line) => (
              <span key={line} className={`block ${subtle}`}>
                «<Texto>{line}</Texto>»
              </span>
            ))}
          </li>
        ))}
      </Lista>
      {unknown.length > 0 && (
        <Pendiente>No existen en docs/adr/: {unknown.map((item) => `ADR-${item.adr}`).join(', ')}.</Pendiente>
      )}
    </div>
  )
}
