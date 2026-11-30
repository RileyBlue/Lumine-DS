// Las cifras que puede enseñar el bloque Metrica: cómo se calcula cada una y de dónde sale en metrics/metrics.json.
import { checkFailures, type Entry } from '@/stories/metrics'

export interface Definition {
  name: string
  how: string
  /** El valor de un día; null si ese día no se guardó. */
  value: (entry: Entry) => number | null
  /** El máximo de la escala; sin él, el mayor valor. */
  max?: number
  unit?: string
}

const score = (pick: (entry: Entry) => { score: number | null } | undefined) => (entry: Entry) =>
  pick(entry)?.score ?? null

export const metricas = {
  estado: {
    name: 'Estado de componentes',
    how: 'La parte de los componentes sin retirar que están en beta o stable, sobre 10.',
    value: score((entry) => entry.areas?.state),
    max: 10,
  },
  accesibilidad: {
    name: 'Accesibilidad',
    how: 'Las reglas que cumplen los componentes (contraste, teclado, nombre accesible y lector de pantalla), sobre 10.',
    value: score((entry) => entry.areas?.accessibility),
    max: 10,
  },
  figma: {
    name: 'Figma',
    how: 'La parte de los componentes alineados con Figma, sobre 10.',
    value: score((entry) => entry.areas?.figma),
    max: 10,
  },
  evals: {
    name: 'Evals',
    how: 'Los intentos desde main que aciertan y revisó una persona, entre todos los previstos, sobre 10.',
    value: score((entry) => entry.areas?.evals),
    max: 10,
  },
  ia: {
    name: 'Preparación para IA',
    how: 'La media de AGENTS.md, contratos, mapa de props, skills e índice: lo que nombran existe y está completo, sobre 10.',
    value: score((entry) => entry.areas?.ai),
    max: 10,
  },
  fallos: {
    name: 'Fallos de los checks',
    how: 'Los fallos distintos de los checks en la última ejecución del día. Tiene que bajar.',
    value: (entry) => checkFailures(entry),
  },
  hallazgos: {
    name: 'Valores escritos a mano',
    how: 'Las líneas que devuelve el comando 1 del ADR-001 en los componentes y las pantallas. Tiene que bajar.',
    value: (entry) => entry.audit?.total ?? null,
  },
  marca: {
    name: 'Tokens para cambiar el color de marca',
    how: 'Los tokens de la escala de marca con un color escrito. El objetivo es 1.',
    value: (entry) => entry.brand?.total ?? null,
  },
} satisfies Record<string, Definition>

export type MetricaId = keyof typeof metricas
