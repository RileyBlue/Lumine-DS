// Tabla de shadcn/ui (https://ui.shadcn.com/docs/components/table), copiada aquí y adaptada: sus
// clases son las del tema de la documentación y de los tokens de Lumine-DS, no las de shadcn/ui.
// Solo se usa en docs-site/ (ADR-014): Lumine-DS no tiene un componente de tabla.
import type { ComponentProps } from 'react'

const join = (...classes: (string | undefined)[]) => classes.filter(Boolean).join(' ')

export function Table({ className, ...props }: ComponentProps<'table'>) {
  return <table className={join('w-full caption-bottom text-left', className)} {...props} />
}

export function TableHeader({ className, ...props }: ComponentProps<'thead'>) {
  return <thead className={join('bg-docs-cabecera-tabla', className)} {...props} />
}

export function TableBody(props: ComponentProps<'tbody'>) {
  return <tbody {...props} />
}

export function TableRow({ className, ...props }: ComponentProps<'tr'>) {
  return <tr className={join('border-t border-docs-linea first:border-t-0', className)} {...props} />
}

export function TableHead({ className, ...props }: ComponentProps<'th'>) {
  return <th className={join('p-docs-celda align-bottom text-label', className)} {...props} />
}

export function TableCell({ className, ...props }: ComponentProps<'td'>) {
  return <td className={join('p-docs-celda align-top', className)} {...props} />
}

export function TableCaption({ className, ...props }: ComponentProps<'caption'>) {
  return <caption className={join('sr-only', className)} {...props} />
}
