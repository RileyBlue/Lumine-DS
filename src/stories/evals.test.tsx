// Con datos de ejemplo, no con los de evals/: así la prueba pasa también en las copias sin esa carpeta.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  blockConsistency,
  byModel,
  countAttempts,
  figures,
  formatPercent,
  formatSeconds,
  formatUsd,
  mostFailed,
  parsePrompt,
  type Attempt,
  type Results,
} from './evals'
import { EvalsPage } from './EvalsPage'

const markdown = `# 01 · Ejemplo

## Encargo

\`\`\`text
Crea una pantalla de ejemplo.
\`\`\`

## Checklist

| Nº | Punto | Se comprueba contra |
| --- | --- | --- |
| 1 | Usa \`Button\`. | [\`contracts/button.json\`](x.json) |
| 2 | Sigue [la guía](guia.md). | [\`docs/accesibilidad.md\`](y.md) |
| 3 | No crea nada. | [\`docs/adr/001-alcance.md\`](z.md) |
`

const prompt = parsePrompt('01-ejemplo', markdown)

const attempt = (run: number, checklistPassed: number[], extra: Partial<Attempt> = {}): Attempt => ({
  prompt: '01-ejemplo',
  run,
  model: 'modelo-a',
  passed: checklistPassed.length === 3,
  checklistPassed,
  durationSeconds: 60,
  costUsd: 0.2,
  humanReviewed: true,
  ...extra,
})

const results: Results = {
  runsPerPrompt: 5,
  prompts: ['01-ejemplo', '02-sin-pasar'],
  before: [attempt(1, []), attempt(2, [3])],
  after: [
    attempt(1, [1, 2, 3], { durationSeconds: 90, costUsd: 0.4 }),
    attempt(2, [3]),
    // Sin revisar: cuenta como pasado y en nada más.
    attempt(3, [1, 2, 3], { humanReviewed: false, costUsd: 99 }),
  ],
}

describe('cálculos de Datos/Evals', () => {
  it('lee el título, el encargo y los puntos, sin enlaces', () => {
    expect(prompt.title).toBe('01 · Ejemplo')
    expect(prompt.task).toBe('Crea una pantalla de ejemplo.')
    expect(prompt.checklist).toEqual([
      { number: 1, text: 'Usa `Button`.' },
      { number: 2, text: 'Sigue la guía.' },
      { number: 3, text: 'No crea nada.' },
    ])
  })

  it('cuenta pasados, revisados y aciertos', () => {
    expect(countAttempts(results.after, '01-ejemplo')).toEqual({ run: 3, reviewed: 2, passed: 1 })
    expect(countAttempts(results.after, '02-sin-pasar')).toEqual({ run: 0, reviewed: 0, passed: 0 })
  })

  it('las medias y el coste por acierto solo usan lo revisado', () => {
    const total = figures(results.after)
    expect(total.meanSeconds).toBe(75)
    expect(total.meanCost).toBeCloseTo(0.3)
    expect(total.costPerPass).toBeCloseTo(0.6)
  })

  it('sin aciertos el coste por acierto es infinito; sin revisados no hay cifra', () => {
    expect(formatUsd(figures(results.before).costPerPass)).toBe('∞')
    expect(formatUsd(figures([]).costPerPass)).toBe('—')
  })

  it('consistencia: media de lo que coinciden los intentos en cada punto', () => {
    // Antes: los puntos 1 y 2 coinciden del todo y el 3, la mitad.
    expect(blockConsistency(results.before, [prompt])).toBeCloseTo((1 + 1 + 0.5) / 3)
    expect(blockConsistency([], [prompt])).toBeNull()
  })

  it('el punto que más falla suma los dos bloques y muestra los empates', () => {
    const failed = mostFailed(results, prompt)
    expect(failed).toMatchObject({ reviewed: 4, fails: 3 })
    expect(failed.points.map((point) => point.number)).toEqual([1, 2])
  })

  it('ordena los modelos del más barato al más caro', () => {
    const models = byModel([attempt(1, [], { model: 'caro', costUsd: 1 }), attempt(2, [], { model: 'barato' })])
    expect(models.map((item) => item.model)).toEqual(['barato', 'caro'])
  })

  it('escribe los números en español', () => {
    expect(formatSeconds(72.9)).toBe('1 min 13 s')
    expect(formatSeconds(47)).toBe('47 s')
    expect(formatUsd(1.1655)).toBe('1,17 USD')
    expect(formatPercent(0.9)).toBe('90 %')
  })
})

describe('página Datos/Evals', () => {
  const card = (title: string) => screen.getByRole('heading', { level: 2, name: title }).closest('div')!.parentElement!
    .parentElement!

  it('enseña todos los encargos, también el que no se ha pasado', () => {
    render(<EvalsPage results={results} prompts={[prompt]} />)
    expect(within(card('01 · Ejemplo')).getByText('1 de 5')).toBeInTheDocument()
    expect(within(card('01 · Ejemplo')).getByText('3 de 5 pasados · 2 de 5 revisados')).toBeInTheDocument()
    expect(within(card('02-sin-pasar')).getByText('Sin pasar')).toBeInTheDocument()
    expect(within(card('02-sin-pasar')).getAllByText('No se ha pasado ninguno.')).toHaveLength(2)
  })

  it('la barra tiene un tramo por intento', () => {
    render(<EvalsPage results={results} prompts={[prompt]} />)
    const drawn = [...card('01 · Ejemplo').querySelectorAll('[data-segment]')].map((item) =>
      item.getAttribute('data-segment'),
    )
    expect(drawn.slice(5)).toEqual(['passed', 'failed', 'pending', 'pending', 'pending'])
  })

  it('muestra ∞, el texto del punto que más falla y que solo hay un modelo', () => {
    render(<EvalsPage results={results} prompts={[prompt]} />)
    expect(screen.getByText('∞')).toHaveAttribute('aria-hidden', 'true')
    expect(screen.getByText('Infinito, porque ningún intento acierta')).toBeInTheDocument()
    expect(screen.getByText('Button').tagName).toBe('CODE')
    expect(screen.getAllByText('Solo se ha usado modelo-a: no hay con qué comparar.')).toHaveLength(2)
  })

  it('con dos modelos, compara con el más barato', () => {
    const two = { ...results, after: [attempt(1, [1, 2, 3], { model: 'caro', costUsd: 1 }), attempt(2, [], { model: 'barato' })] }
    render(<EvalsPage results={two} prompts={[prompt]} />)
    expect(screen.getByText(/barato \(el más barato\): acierta 0 de 1/)).toBeInTheDocument()
    expect(screen.getByText(/caro: acierta 1 de 1/)).toBeInTheDocument()
  })

  it('sin la carpeta evals/, dice que no hay datos', () => {
    render(<EvalsPage prompts={[]} />)
    expect(screen.getByText('No hay datos: falta evals/resultados.json.')).toBeInTheDocument()
  })
})
