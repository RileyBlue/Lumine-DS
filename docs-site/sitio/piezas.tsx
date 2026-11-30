// Las piezas que comparten las páginas y los bloques del sitio. Son documentación, no componentes del
// design system (ADR-013): usan sus componentes y solo clases de sus tokens.
import type { ReactNode } from 'react'
import { Badge, Card } from '@/components'

export const subtle = 'text-caption text-text-neutral-subtle'
export const cell = 'border-t border-border-neutral p-space-sm align-top'

/** Un dato que no está en el sistema: se dice qué falta y dónde tendría que estar. */
export function Pendiente({ children }: { children: ReactNode }) {
  return (
    <p className="flex flex-wrap items-center gap-space-xs">
      <Badge variant="warning" size="sm">
        Pendiente
      </Badge>
      <span className="text-text-neutral-subtle">{children}</span>
    </p>
  )
}

/** Una sección de la página: una tarjeta con su título. */
export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Card title={titulo} headingLevel={2}>
      <div className="flex flex-col gap-space-md">{children}</div>
    </Card>
  )
}

/** El número de una parte: un círculo oscuro con borde claro y el número en claro. */
export function Numero({ n }: { n: number }) {
  return (
    <span aria-hidden="true" className="inline-flex rounded-radius-full bg-background-neutral p-space-2xs">
      <span className="inline-flex size-6 items-center justify-center rounded-radius-full bg-background-neutral-inverted text-caption text-text-neutral-inverted">
        {n}
      </span>
    </span>
  )
}

/** Una tabla con la cabecera gris que en pantallas estrechas se desplaza, también con el teclado. */
export function Tabla({ etiqueta, columnas, children }: { etiqueta: string; columnas: string[]; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={etiqueta}
      tabIndex={0}
      className="relative overflow-x-auto rounded-radius-md border border-border-neutral focus-visible:outline-width-focus focus-visible:outline-border-focus"
    >
      <table className="w-full text-left">
        <caption className="sr-only">{etiqueta}</caption>
        <thead className="bg-background-neutral-subtle">
          <tr>
            {columnas.map((name) => (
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

/** Una lista con viñetas. */
export function Lista({ children, etiqueta }: { children: ReactNode; etiqueta?: string }) {
  return (
    <ul aria-label={etiqueta} className="flex list-disc flex-col gap-space-2xs ps-space-lg">
      {children}
    </ul>
  )
}

/** Un texto con `comillas invertidas` para el código, como en los contratos. */
export function Texto({ children }: { children: string }) {
  return children
    .split('`')
    .map((part, index) => (index % 2 ? <code key={index}>{part}</code> : <span key={index}>{part}</span>))
}
