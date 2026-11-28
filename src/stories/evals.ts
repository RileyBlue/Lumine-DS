// Cálculos de la página Datos/Evals. Las fórmulas son las de evals/resultados.md.
// Solo cuentan los intentos revisados por una persona.

export type Block = 'before' | 'after'

export interface Attempt {
  prompt: string
  run: number
  model: string
  passed: boolean
  checklistPassed: number[]
  durationSeconds: number
  costUsd: number
  humanReviewed: boolean
}

export interface Results {
  runsPerPrompt: number
  prompts: string[]
  before: Attempt[]
  after: Attempt[]
}

export interface ChecklistPoint {
  number: number
  text: string
}

export interface Prompt {
  id: string
  title: string
  task: string
  checklist: ChecklistPoint[]
}

/** Lee el título, el encargo y el checklist del archivo de un encargo. */
export function parsePrompt(id: string, markdown: string): Prompt {
  const title = /^# (.+)$/m.exec(markdown)?.[1].trim() ?? id
  const task = /```text\n([\s\S]*?)\n```/.exec(markdown)?.[1].trim() ?? ''
  // Cada punto es una fila de la tabla que empieza por su número: | 1 | texto | archivo |
  const checklist = [...markdown.matchAll(/^\|\s*(\d+)\s*\|(.+)\|[^|]+\|\s*$/gm)].map((row) => ({
    number: Number(row[1]),
    // Los enlaces se quedan en su texto.
    text: row[2].trim().replace(/\[([^\]]+)\]\([^)]*\)/g, '$1'),
  }))
  return { id, title, task, checklist }
}

const reviewedOnly = (attempts: Attempt[]) => attempts.filter((attempt) => attempt.humanReviewed)
const sum = (values: number[]) => values.reduce((total, value) => total + value, 0)
const mean = (values: number[]) => (values.length ? sum(values) / values.length : null)

/** Cuántos intentos de un encargo hay en un bloque: pasados, revisados y que aciertan. */
export function countAttempts(attempts: Attempt[], promptId: string) {
  const run = attempts.filter((attempt) => attempt.prompt === promptId)
  const reviewed = reviewedOnly(run)
  return { run: run.length, reviewed: reviewed.length, passed: reviewed.filter((attempt) => attempt.passed).length }
}

/** Para cada punto, los intentos que coinciden en el resultado más repetido; después, la media. */
function promptConsistency(attempts: Attempt[], checklist: ChecklistPoint[]) {
  return mean(
    checklist.map(({ number }) => {
      const passes = attempts.filter((attempt) => attempt.checklistPassed.includes(number)).length
      return Math.max(passes, attempts.length - passes) / attempts.length
    }),
  )
}

export interface Figures {
  reviewed: number
  passed: number
  meanSeconds: number | null
  meanCost: number | null
  /** `Infinity` si hay intentos revisados y ninguno acierta; `null` si no hay ninguno. */
  costPerPass: number | null
}

export function figures(attempts: Attempt[]): Figures {
  const reviewed = reviewedOnly(attempts)
  const passed = reviewed.filter((attempt) => attempt.passed).length
  const cost = sum(reviewed.map((attempt) => attempt.costUsd))
  return {
    reviewed: reviewed.length,
    passed,
    meanSeconds: mean(reviewed.map((attempt) => attempt.durationSeconds)),
    meanCost: mean(reviewed.map((attempt) => attempt.costUsd)),
    costPerPass: !reviewed.length ? null : passed ? cost / passed : Infinity,
  }
}

/** La consistencia de un bloque es la media de la de sus encargos con intentos revisados. */
export function blockConsistency(attempts: Attempt[], prompts: Prompt[]) {
  return mean(
    prompts.flatMap((prompt) => {
      const reviewed = reviewedOnly(attempts).filter((attempt) => attempt.prompt === prompt.id)
      const value = reviewed.length ? promptConsistency(reviewed, prompt.checklist) : null
      return value === null ? [] : [value]
    }),
  )
}

/** Las cifras de cada modelo usado en un bloque, del más barato por intento al más caro. */
export function byModel(attempts: Attempt[]) {
  const reviewed = reviewedOnly(attempts)
  return [...new Set(reviewed.map((attempt) => attempt.model))]
    .map((model) => ({ model, ...figures(reviewed.filter((attempt) => attempt.model === model)) }))
    .sort((a, b) => (a.meanCost ?? 0) - (b.meanCost ?? 0))
}

/** Los puntos de un encargo que más fallan, sumando los dos bloques. Con empate salen todos. */
export function mostFailed(results: Results, prompt: Prompt) {
  const reviewed = reviewedOnly([...results.before, ...results.after]).filter(
    (attempt) => attempt.prompt === prompt.id,
  )
  const fails = prompt.checklist.map((point) => ({
    ...point,
    fails: reviewed.filter((attempt) => !attempt.checklistPassed.includes(point.number)).length,
  }))
  const most = Math.max(0, ...fails.map((point) => point.fails))
  return { reviewed: reviewed.length, fails: most, points: most ? fails.filter((point) => point.fails === most) : [] }
}

const decimal = (value: number) => value.toFixed(2).replace('.', ',')

export function formatSeconds(value: number | null) {
  if (value === null) return '—'
  const total = Math.round(value)
  const minutes = Math.floor(total / 60)
  return minutes ? `${minutes} min ${total % 60} s` : `${total} s`
}

export function formatUsd(value: number | null) {
  if (value === null) return '—'
  return value === Infinity ? '∞' : `${decimal(value)} USD`
}

export function formatPercent(value: number | null) {
  return value === null ? '—' : `${Math.round(value * 100)} %`
}
