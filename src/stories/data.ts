import type { Metrics } from './metrics'

// Con `glob`, si metrics/metrics.json no está, no falla: llega vacío.
const files = import.meta.glob<Metrics>('../../metrics/metrics.json', { eager: true, import: 'default' })

export const metrics: Metrics | undefined = Object.values(files)[0]
