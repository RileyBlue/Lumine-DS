// @vitest-environment node
// Las reglas del ADR-010, con datos de ejemplo: así la prueba pasa también sin la carpeta evals/.
import { describe, expect, it } from 'vitest'
import { metrics, today } from './report.mjs'
import { CRITERIA, evalsCriterion, promptsUsing, stateOf } from './state.mjs'

const ok = { ok: true, missing: [] }
const fail = { ok: false, missing: ['algo'] }
const criteria = Object.fromEntries(CRITERIA.map(({ id }) => [id, ok]))

const prompts = [
  { id: '01', markdown: '| 1 | Usa `Badge`. | [`contracts/badge.json`](x) |' },
  { id: '02', markdown: '| 1 | Nombra todos. | [`contracts/`](x) |\n| 2 | Menciona contracts/card.json) | [`adr`](x) |' },
]
const attempts = (passed, reviewed = 5) =>
  Array.from({ length: reviewed }, (_, index) => ({ prompt: '01', passed: index < passed, humanReviewed: true }))

describe('estado de un componente', () => {
  it('draft si falla un criterio, aunque esté en Figma', () => {
    for (const { id } of CRITERIA) {
      expect(stateOf({ criteria: { ...criteria, [id]: fail }, figma: ok, deprecated: false })).toBe('draft')
    }
  })

  it('beta con los cinco criterios y stable si además Figma está alineado', () => {
    expect(stateOf({ criteria, figma: fail, deprecated: false })).toBe('beta')
    expect(stateOf({ criteria, figma: ok, deprecated: false })).toBe('stable')
  })

  it('deprecated prevalece', () => {
    expect(stateOf({ criteria, figma: ok, deprecated: true })).toBe('deprecated')
  })
})

describe('criterio de evals', () => {
  const check = (after) => evalsCriterion('Badge', prompts, { after, before: attempts(0) }).ok

  it('un encargo usa un componente solo si un punto se comprueba contra su contrato', () => {
    expect(promptsUsing('Badge', prompts).map((item) => item.id)).toEqual(['01'])
    expect(promptsUsing('Card', prompts)).toEqual([])
  })

  it('acierta con 4 de 5 intentos desde main, no con 3', () => {
    expect(check(attempts(4))).toBe(true)
    expect(check(attempts(3))).toBe(false)
  })

  it('sin 5 intentos revisados no cumple', () => {
    expect(check(attempts(4, 4))).toBe(false)
    expect(check(attempts(5).map((item) => ({ ...item, humanReviewed: false })))).toBe(false)
  })

  it('si ningún encargo lo usa, cumple; sin la carpeta evals/, no', () => {
    expect(evalsCriterion('Card', prompts, { after: [] }).ok).toBe(true)
    expect(evalsCriterion('Card', undefined, undefined).ok).toBe(false)
  })
})

describe('histórico de cifras', () => {
  const states = [{ name: 'Badge', state: 'beta', criteria, figma: fail }]

  it('el mismo día sustituye la entrada y otro día añade una', () => {
    const first = metrics(null, '2026-01-01', {}, states)
    expect(metrics(first, '2026-01-01', {}, states).history).toHaveLength(1)
    const next = metrics(first, '2026-01-02', {}, states)
    expect(next.history.map((item) => item.date)).toEqual(['2026-01-01', '2026-01-02'])
    expect(next.history[1].summary).toEqual({ draft: 0, beta: 1, stable: 0, deprecated: 0 })
  })

  it('la fecha es la del reloj local', () => {
    expect(today(new Date(2026, 0, 5, 23, 59))).toBe('2026-01-05')
  })
})
