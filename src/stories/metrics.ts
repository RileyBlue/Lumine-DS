// Lo que leen las páginas Datos/ de metrics/metrics.json, que escribe `npm run checks`.
// Los cálculos están en scripts/checks/health.mjs; aquí solo se da forma a los textos.

export interface Area {
  score: number | null
  passed: number
  total: number
}

export type AreaId = 'state' | 'accessibility' | 'figma' | 'evals' | 'ai'
export type RuleId = 'contrast' | 'keyboard' | 'name' | 'screenReader'

export interface Rule {
  ok: boolean
  missing: string[]
}

export interface Counts {
  reviewed: number
  passed: number
}

/** Una entrada del histórico. Las anteriores a estas páginas solo tienen `date` y `checks`. */
export interface Entry {
  date: string
  checks: Record<string, { passed: boolean; problems: number; distinct?: number }>
  areas?: Record<AreaId, Area>
  audit?: { total: number; frozen: number; files: { file: string; lines: number }[] }
  brand?: { total: number; used: number; tokens: { name: string; used: boolean }[]; outside: string[] }
  accessibility?: {
    rules: Record<RuleId, Area>
    components: (Area & { name: string; rules: Record<RuleId, Rule> })[]
    elsewhere: string[]
  }
  figma?: {
    syncedAt: string | null
    components: {
      name: string
      status: 'aligned' | 'outdated' | 'missing'
      compared: number
      differences: { property: string | null; text: string }[]
    }[]
    tokens: string[]
  }
  ai?: {
    readable: { id: string; name: string; passed: number; total: number; missing: string[] }[]
    evals: { runsPerPrompt: number; prompts: { id: string; before: Counts; after: Counts; meets: boolean }[] } | null
  }
}

export type Grade = 'A' | 'B' | 'C' | 'D' | 'E' | 'F'
export type GradeId = 'usage' | 'handmade' | 'tokens' | 'rules' | 'duplicates' | 'global'
export type Severity = 'critical' | 'warning' | 'info'
export type Friction = 'docs' | 'api' | 'missing'

/** Un resumen de la skill ds-audit (scripts/ds-audit.mjs), uno por fecha. */
export interface UsageAudit {
  date: string
  commit: string
  grades: Record<GradeId, Grade | null>
  findings: Record<Severity, number>
  screens: { name: string; ds: number; handmade: number; percent: number | null }[]
  components?: {
    name: string
    scope: 'general' | 'specific' | null
    appearances: number
    inScreens: number
    insideComponents: number
    places: string[]
    screens: string[]
    containedBy: string[]
  }[]
  items: {
    component: string | null
    piece?: string
    category: GradeId
    severity: Severity
    friction: Friction
    file: string
    line: number
    code: string
    problem?: string
  }[]
}

export interface Metrics {
  auditBaseline?: { date: string; commit: string; total: number; frozen: number }
  dsAudit?: UsageAudit[]
  history: Entry[]
}

const asDate = (date: string) => new Date(date.length === 10 ? `${date}T00:00` : date)
export const longDate = (date: string) =>
  asDate(date).toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
export const shortDate = (date: string) => asDate(date).toLocaleDateString('es-ES', { day: 'numeric', month: 'short' })

export const decimal = (value: number) => value.toLocaleString('es-ES', { maximumFractionDigits: 1 })
export const scoreText = (score: number | null | undefined) => (score == null ? 'Sin dato' : `${decimal(score)} de 10`)

/**
 * Los fallos distintos de todos los checks de un día. Una entrada antigua no los trae: vale
 * `problems`, que cuenta uno por componente afectado.
 */
export const checkFailures = (entry: Entry) =>
  Object.values(entry.checks).reduce((total, check) => total + (check.distinct ?? check.problems), 0)

export interface Point {
  label: string
  /** `null`: ese día no se guardó este dato. */
  value: number | null
  text: string
}

/** Un punto por día con la nota de algo. */
export const scorePoints = (history: Entry[], pick: (entry: Entry) => Area | undefined): Point[] =>
  history.map((entry) => {
    const value = pick(entry)?.score ?? null
    return { label: shortDate(entry.date), value, text: value === null ? 'Sin dato' : decimal(value) }
  })

/** Cómo va una cifra que tiene que bajar, comparando los dos últimos datos que hay. */
export function trend(points: Point[]) {
  const known = points.filter((point) => point.value !== null)
  if (known.length < 2) return null
  const [before, now] = known.slice(-2) as { label: string; value: number }[]
  const direction = now.value < before.value ? 'down' : now.value > before.value ? 'up' : 'same'
  return { direction, since: before.label } as const
}
