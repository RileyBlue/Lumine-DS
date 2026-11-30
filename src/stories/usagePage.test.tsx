import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import type { Metrics, UsageAudit } from './metrics'
import { UsagePage } from './UsagePage'

type Item = UsageAudit['items'][number]

const item = (over: Partial<Item>): Item => ({
  component: 'Card',
  category: 'usage',
  severity: 'warning',
  friction: 'docs',
  file: 'contracts/card.json',
  line: 1,
  code: 'general',
  problem: 'Ninguna pantalla lo usa.',
  ...over,
})

const audit: UsageAudit = {
  date: '2026-01-02',
  commit: 'abc1234',
  grades: { usage: 'E', handmade: 'D', tokens: 'A', rules: 'A', duplicates: 'A', global: 'C' },
  findings: { critical: 1, warning: 2, info: 0 },
  screens: [{ name: 'inicio', ds: 3, handmade: 1, percent: 75 }],
  components: [
    {
      name: 'Button',
      scope: 'general',
      appearances: 2,
      inScreens: 1,
      insideComponents: 1,
      places: ['a.tsx:1', 'b.tsx:2'],
      screens: ['inicio'],
      containedBy: ['Dialog'],
    },
    {
      name: 'Card',
      scope: 'general',
      appearances: 0,
      inScreens: 0,
      insideComponents: 0,
      places: [],
      screens: [],
      containedBy: [],
    },
  ],
  items: [
    item({}),
    item({ component: null, piece: 'Burbuja', category: 'handmade', friction: 'missing', file: 'x.tsx', line: 5 }),
    item({ category: 'rules', severity: 'critical', file: 'y.tsx', line: 9, problem: 'Pisa el color.' }),
  ],
}
const metrics: Metrics = { history: [], dsAudit: [{ ...audit, date: '2026-01-01' }, audit] }

const region = (name: string) => screen.getByRole('region', { name })

describe('Datos/Uso', () => {
  it('enseña la última auditoría con su fecha y sus notas', () => {
    render(<UsagePage metrics={metrics} />)
    expect(screen.getByText(/2 de enero de 2026/)).toBeInTheDocument()
    expect(within(screen.getByRole('row', { name: /^Global/ })).getByText('C')).toBeInTheDocument()
    expect(screen.getByText('75 %')).toBeInTheDocument()
  })

  it('dónde se usa cada componente y cuáles no', () => {
    render(<UsagePage metrics={metrics} />)
    const table = region('Apariciones de cada componente')
    const button = within(table).getByRole('row', { name: /^Button/ })
    expect(within(button).getByText('1 (Dialog)')).toBeInTheDocument()
    expect(within(button).getByText('b.tsx:2')).toBeInTheDocument()
    expect(within(within(table).getByRole('row', { name: /^Card/ })).getByText('En ningún sitio')).toBeInTheDocument()
    const unused = screen.getByRole('heading', { name: 'Componentes que no se usan' }).closest('div')!.parentElement!
    expect(within(unused).getByText('Card')).toBeInTheDocument()
  })

  it('la fricción va de más a menos hallazgos y nombra las piezas que faltan', () => {
    render(<UsagePage metrics={metrics} />)
    const rows = within(region('Fricción de cada componente o pieza')).getAllByRole('row').slice(1)
    expect(rows.map((row) => within(row).getByRole('rowheader').textContent)).toEqual(['Card', 'Falta: Burbuja'])
    expect(within(rows[1]).getByText('Falta un componente')).toBeInTheDocument()
  })

  it('agrupa los hallazgos por gravedad', () => {
    render(<UsagePage metrics={metrics} />)
    const critical = screen.getByRole('heading', { name: 'Críticos: 1' }).closest('div')!.parentElement!
    expect(within(critical).getByText('Pisa el color.')).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Info: 0' })).toBeInTheDocument()
  })

  it('sin auditoría lo dice', () => {
    render(<UsagePage metrics={{ history: [] }} />)
    expect(screen.getByText(/No hay datos/)).toBeInTheDocument()
  })
})
