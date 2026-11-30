// Las piezas que comparten las páginas y los bloques de la web. Son documentación, no componentes del
// design system (ADR-013): usan sus componentes, los tokens del tema y, donde Lumine-DS no tiene un
// componente que sirva, los de shadcn/ui de docs-site/ui/ (ADR-014).
import type { ReactNode } from 'react'
import { Badge, Card } from '@/components'
import { Table, TableCaption, TableHead, TableHeader, TableRow } from '../ui/table'

export const subtle = 'text-caption text-text-neutral-subtle'
export const cell = 'border-t border-docs-linea p-docs-celda align-top'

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

/** El banner de arriba de cada página: su título y, si la hay, una frase que la presenta. */
export function Banner({ titulo, children }: { titulo: string; children?: ReactNode }) {
  return (
    <div className="flex flex-col gap-space-sm rounded-radius-lg bg-docs-banner p-docs-pagina">
      <h1 className="text-display">{titulo}</h1>
      {children && <div className="text-title">{children}</div>}
    </div>
  )
}

/** Una sección de la página: una tarjeta con su subtítulo. */
export function Seccion({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <Card title={titulo} headingLevel={2}>
      <div className="flex flex-col gap-docs-dentro">{children}</div>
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

/** Una tabla con cabecera, filas separadas y aire en cada celda. En pantallas estrechas se desplaza
 * dentro de su marco, también con el teclado, y no se sale de la página. */
export function Tabla({ etiqueta, columnas, children }: { etiqueta: string; columnas: string[]; children: ReactNode }) {
  return (
    <div
      role="region"
      aria-label={etiqueta}
      tabIndex={0}
      className="relative max-w-full overflow-x-auto rounded-radius-md border border-docs-linea focus-visible:outline-width-focus focus-visible:outline-border-focus"
    >
      <Table>
        <TableCaption>{etiqueta}</TableCaption>
        <TableHeader>
          <TableRow>
            {columnas.map((name) => (
              <TableHead key={name} scope="col">
                {name}
              </TableHead>
            ))}
          </TableRow>
        </TableHeader>
        <tbody>{children}</tbody>
      </Table>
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
