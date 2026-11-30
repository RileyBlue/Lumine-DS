import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { AccessibilityPage } from './AccessibilityPage'
import { AiReadinessPage } from './AiReadinessPage'
import { FigmaPage } from './FigmaPage'
import { HealthPage } from './HealthPage'
import { trend, type Area, type Entry, type Metrics } from './metrics'

const area = (passed: number, total: number): Area => ({ score: (passed / total) * 10, passed, total })
const old: Entry = { date: '2026-01-01', checks: { drift: { passed: false, problems: 4 } } }
const ok = { ok: true, missing: [] }
const today: Entry = {
  date: '2026-01-02',
  checks: { drift: { passed: false, problems: 8, distinct: 1 } },
  areas: { state: area(1, 2), accessibility: area(7, 8), figma: area(0, 2), evals: area(1, 20), ai: area(9, 10) },
  audit: { total: 5, frozen: 5, files: [] },
  brand: { total: 11, used: 6, tokens: [{ name: 'primitive.color.brand.800', used: true }], outside: [] },
  accessibility: {
    rules: { contrast: area(1, 1), keyboard: area(0, 1), name: area(1, 1), screenReader: area(1, 1) },
    components: [
      {
        name: 'Badge',
        ...area(3, 4),
        rules: { contrast: ok, keyboard: { ok: false, missing: ['Falta Keyboard'] }, name: ok, screenReader: ok },
      },
    ],
    elsewhere: [],
  },
  figma: {
    syncedAt: null,
    components: [
      { name: 'Button', status: 'outdated', compared: 2, differences: [{ property: 'size', text: 'sin «lg»' }] },
      { name: 'Switch', status: 'outdated', compared: 1, differences: [{ property: null, text: 'cambió después' }] },
      { name: 'Card', status: 'missing', compared: 0, differences: [] },
    ],
    tokens: [],
  },
  ai: {
    readable: [{ id: 'propMap', name: 'Mapa de props', passed: 1, total: 2, missing: ['Falta «extra»'] }],
    evals: {
      runsPerPrompt: 5,
      prompts: [{ id: '01', before: { reviewed: 0, passed: 0 }, after: { reviewed: 5, passed: 4 }, meets: true }],
    },
  },
}
const metrics: Metrics = {
  auditBaseline: { date: '2025-12-01', commit: 'abc', total: 29, frozen: 5 },
  history: [old, today],
}

const card = (name: string) => screen.getByRole('heading', { name }).closest('div')!.parentElement!

describe('Datos/Salud del DS', () => {
  it('enseña las cinco notas y no dibuja barra el día sin dato', () => {
    render(<HealthPage metrics={metrics} />)
    expect(screen.getAllByText('Cómo se calcula:')).toHaveLength(8)
    const state = card('Estado de componentes')
    expect(within(state).getByText('5 de 10')).toBeInTheDocument()
    expect(within(state).getByText('Sin dato')).toBeInTheDocument()
    expect(state.querySelectorAll('[data-bar]')).toHaveLength(1)
  })

  it('dice si los fallos y los hallazgos bajan, desde el día de la auditoría', () => {
    render(<HealthPage metrics={metrics} />)
    const failures = card('Fallos de los checks')
    expect(within(failures).getByText('Baja')).toBeInTheDocument()
    expect([...failures.querySelectorAll('[data-bar]')].map((bar) => bar.getAttribute('data-bar'))).toEqual(['4', '1'])
    const audit = card('Hallazgos de la auditoría')
    expect(within(audit).getByText('Baja')).toBeInTheDocument()
    expect([...audit.querySelectorAll('[data-bar]')].map((bar) => bar.getAttribute('data-bar'))).toEqual(['29', '5'])
    expect(within(card('Tokens que hay que tocar')).getByText('11')).toBeInTheDocument()
  })

  it('sin datos lo dice', () => {
    render(<HealthPage metrics={{ history: [old] }} />)
    expect(screen.getByText(/No hay datos/)).toBeInTheDocument()
  })
})

describe('las otras páginas', () => {
  it('Accesibilidad: cada regla de cada componente y qué falta', () => {
    render(<AccessibilityPage metrics={metrics} />)
    const row = screen.getByRole('row', { name: /^Badge/ })
    expect(within(row).getAllByText('Cumple')).toHaveLength(3)
    expect(within(row).getByText('7,5 de 10')).toBeInTheDocument()
    expect(screen.getByText('Falta Keyboard')).toBeInTheDocument()
  })

  it('Figma: la propiedad que difiere, o que no se sabe', () => {
    render(<FigmaPage metrics={metrics} />)
    expect(within(screen.getByRole('row', { name: /^Button/ })).getByText('size:')).toBeInTheDocument()
    expect(within(screen.getByRole('row', { name: /^Switch/ })).getByText(/No se sabe/)).toBeInTheDocument()
    expect(within(screen.getByRole('row', { name: /^Card/ })).getByText('Sin pasar')).toBeInTheDocument()
  })

  it('Preparación para IA: lo que falta y el resultado de cada encargo', () => {
    render(<AiReadinessPage metrics={metrics} />)
    expect(screen.getByText('Falta «extra»')).toBeInTheDocument()
    const row = screen.getByRole('row', { name: /^01/ })
    expect(within(row).getByText('4 de 5')).toBeInTheDocument()
    expect(within(row).getByText('Acierta')).toBeInTheDocument()
  })
})

describe('tendencia', () => {
  it('compara los dos últimos datos que hay', () => {
    const point = (value: number | null) => ({ label: String(value), value, text: '' })
    expect(trend([point(3), point(null), point(5)])?.direction).toBe('up')
    expect(trend([point(3)])).toBeNull()
  })
})
