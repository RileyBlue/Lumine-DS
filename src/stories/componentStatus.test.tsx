// Con datos de ejemplo, no con los de metrics/: así la prueba no depende de la última pasada.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { ComponentStatusPage, type StatusEntry } from './ComponentStatusPage'

const ok = { ok: true, missing: [] }
const entry: StatusEntry = {
  date: '2026-01-31',
  components: [
    {
      name: 'Badge',
      state: 'beta',
      criteria: { contract: ok, stories: ok, tokens: ok, accessibility: ok, evals: ok },
      figma: { ok: false, missing: ['No está en Figma'] },
    },
  ],
}

describe('página Datos/Estado de componentes', () => {
  it('una fila por componente, con su estado y un resultado por criterio y por Figma', () => {
    render(<ComponentStatusPage entry={entry} />)
    const row = screen.getByRole('row', { name: /Badge/ })
    expect(within(row).getByText('beta')).toBeInTheDocument()
    expect(within(row).getAllByText('Cumple')).toHaveLength(5)
    expect(within(row).getAllByText('No cumple')).toHaveLength(1)
  })

  it('dice qué falta al pasar el ratón y también por escrito', () => {
    render(<ComponentStatusPage entry={entry} />)
    expect(screen.getByTitle(/No está en Figma/)).toHaveTextContent('❌')
    expect(screen.getByRole('listitem')).toHaveTextContent('Figma: No está en Figma')
  })

  it('sin metrics.json, dice que no hay datos', () => {
    render(<ComponentStatusPage />)
    expect(screen.getByText(/No hay datos/)).toBeInTheDocument()
  })
})
