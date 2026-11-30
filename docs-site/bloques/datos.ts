// Lo que leen los bloques. Todo se lee de los archivos del repositorio al compilar el sitio: nada se
// copia, así que cada publicación está al día. Las funciones de abajo no leen nada: reciben los
// datos, y así se pueden probar.
import type { Metrics } from '@/stories/metrics'

// Archivos -------------------------------------------------------------------

const json = <T>(files: Record<string, T>) =>
  Object.fromEntries(Object.entries(files).map(([path, data]) => [path.slice(path.lastIndexOf('/') + 1), data]))
const raw = (files: Record<string, string>) => json(files)

const contractFiles = json(import.meta.glob<Contract>(['../../contracts/*.json', '!../../contracts/contract.schema.json'], {
    eager: true,
    import: 'default',
  }))
const storyFiles = raw(
  import.meta.glob<string>('../../src/components/*.stories.tsx', { eager: true, query: '?raw', import: 'default' }),
)
const sourceFiles = raw(
  import.meta.glob<string>(['../../src/components/*.tsx', '!../../src/components/*.{stories,test}.tsx'], {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
)
const adrFiles = raw(import.meta.glob<string>('../../docs/adr/*.md', { eager: true, query: '?raw', import: 'default' }))
const docs = raw(
  import.meta.glob<string>(['../../docs/tokens.md', '../../docs/figma-map.md', '../../docs/accesibilidad.md'], {
    eager: true,
    query: '?raw',
    import: 'default',
  }),
)
const agents = Object.values(
  import.meta.glob<string>('../../AGENTS.md', { eager: true, query: '?raw', import: 'default' }),
)[0]
const tokensJson = Object.values(
  import.meta.glob<TokenTree>('../../tokens/tokens.json', { eager: true, import: 'default' }),
)[0]
const figmaFiles = json(
  import.meta.glob<FigmaComponents>('../../figma/components.json', { eager: true, import: 'default' }),
)
const relationsFile = Object.values(
  import.meta.glob<Relations>('../../docs/relaciones.json', { eager: true, import: 'default' }),
)[0]
const metricsFile = Object.values(
  import.meta.glob<Metrics>('../../metrics/metrics.json', { eager: true, import: 'default' }),
)[0]

// Tipos -----------------------------------------------------------------------

export interface Prop {
  name: string
  type: string
  default: unknown
  required: boolean
  description: string
  inherited: boolean
}

export interface Contract {
  name: string
  file: string
  import: string
  purpose: string
  neverUseFor: string[]
  props: Prop[]
  states: { intrinsic: string[]; authored: { name: string; description?: string }[] }
  anatomy: { part: string; element: string; optional: boolean; description: string }[]
  tokens: string[]
  a11y: { role: string; keyboard: { key: string; action: string }[] | string[]; notes: string[] }
  usage: { scope: string; where?: string[] }
  guidelines: { do: string[]; combinations?: { with: string; guidance: string }[] }
  content: { rule: string; correct: string; incorrect: string }[]
}

export type TokenTree = { [key: string]: TokenTree | unknown }

export interface Token {
  path: string[]
  type: string
  value: unknown
  description?: string
}

export interface FigmaComponents {
  fileKey: string
  components: {
    name: string
    id: string
    properties: { order: number; name: string; type: string; values?: string[]; default: unknown }[]
  }[]
}

export interface Relations {
  components: {
    name: string
    uses: string[]
    usedBy: { components: string[]; screens: string[] }
    appearances: number
  }[]
}

// Direcciones -----------------------------------------------------------------

export const GITHUB = 'https://github.com/RileyBlue/Lumine-DS'
/** En local, el Storybook de `npm run storybook`; publicado, el que está un nivel por encima. */
export const STORYBOOK = import.meta.env.DEV ? 'http://localhost:6006/' : '../'

/** La dirección de una historia en Storybook, sin el menú lateral y con el panel abajo. */
export const storyUrl = (id: string, base = STORYBOOK) => `${base}?path=/story/${id}&nav=0&panel=bottom`

// Lo que se lee ---------------------------------------------------------------

export const contractOf = (name: string) =>
  Object.values(contractFiles).find((contract) => contract.name === name) as Contract | undefined
export const componentNames = () => Object.values(contractFiles).map((contract) => contract.name as string)
export const storiesOf = (name: string): string | undefined => storyFiles[`${name}.stories.tsx`]
export const sourceOf = (name: string): string | undefined => sourceFiles[`${name}.tsx`]
export const adrs = () => adrFiles as Record<string, string>
export const tokensDoc = (): string => docs['tokens.md'] ?? ''
export const figmaMap = (): string => docs['figma-map.md'] ?? ''
export const agentsMd = (): string => agents ?? ''
export const tokenTree = () => tokensJson
export const figmaComponents = () => figmaFiles['components.json'] as FigmaComponents | undefined
export const relations = () => relationsFile
export const metrics = () => metricsFile

// Funciones -------------------------------------------------------------------

/** Las letras de un nombre en minúsculas y separadas por guiones, como hace Storybook en sus id. */
export const kebab = (text: string) =>
  text
    .replace(/([a-z0-9])([A-Z])/g, '$1-$2')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** El título y los nombres exportados de un archivo de historias. */
export function storyInfo(source: string | undefined) {
  if (!source) return null
  const title = /title:\s*'([^']+)'/.exec(source)?.[1] ?? null
  const exports = [...source.matchAll(/^export const (\w+)\s*[:=]/gm)].map((match) => match[1])
  return { title, exports }
}

/** El id de Storybook de una historia, como `componentes-button--default`; null si no existe. */
export function storyId(source: string | undefined, story: string) {
  const info = storyInfo(source)
  if (!info?.title || !info.exports.includes(story)) return null
  return `${kebab(info.title)}--${kebab(story)}`
}

/** Todos los tokens del árbol, con su tipo heredado del grupo. */
export function listTokens(tree: TokenTree, path: string[] = [], type?: string): Token[] {
  const groupType = typeof tree.$type === 'string' ? tree.$type : type
  if ('$value' in tree) {
    return [{ path, type: groupType ?? '', value: tree.$value, description: tree.$description as string | undefined }]
  }
  return Object.entries(tree)
    .filter(([key]) => !key.startsWith('$'))
    .flatMap(([key, child]) => listTokens(child as TokenTree, [...path, key], groupType))
}

const aliasOf = (value: unknown) =>
  typeof value === 'string' && value.startsWith('{') ? value.slice(1, -1) : null

/** De un token de componente, el semántico al que apunta y el primitivo del que sale. */
export function tokenChain(name: string, tokens: Token[]) {
  const byName = new Map(tokens.map((token) => [token.path.join('.'), token]))
  const chain: Token[] = []
  let current = byName.get(name)
  while (current) {
    chain.push(current)
    const next = aliasOf(current.value)
    current = next ? byName.get(next) : undefined
  }
  return {
    component: chain.find((token) => token.path[0] === 'component') ?? null,
    semantic: chain.find((token) => token.path[0] === 'semantic') ?? null,
    primitive: chain.find((token) => token.path[0] === 'primitive') ?? null,
  }
}

/** La clase de Tailwind de cada token, de la tabla de docs/tokens.md. */
export function tokenClasses(markdown: string) {
  const found = new Map<string, string[]>()
  for (const [, name, cell] of markdown.matchAll(/^\| `([a-z0-9.-]+)` \| (.+) \|$/gm)) {
    found.set(name, [...cell.matchAll(/`([^`]+)`/g)].map((match) => match[1]))
  }
  return found
}

/** Un valor escrito en `primitive`, en texto: un color, una medida, una familia o un peso. */
export function showValue(value: unknown): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value)
  if (Array.isArray(value)) return value.join(', ')
  if (value && typeof value === 'object') {
    const item = value as Record<string, unknown>
    if (item.hex) return `${item.hex}${item.alpha !== undefined && item.alpha !== 1 ? ` · ${Number(item.alpha) * 100} %` : ''}`
    if ('value' in item && 'unit' in item) return `${item.value}${item.unit}`
    if ('offsetX' in item) return 'Sombra'
  }
  return JSON.stringify(value)
}

/** La variable CSS de un token: la misma ruta unida con guiones. */
export const cssVariable = (path: string[]) => `var(--${path.join('-')})`

/** Las propiedades que docs/figma-map.md da a un componente. */
export function figmaMapRows(markdown: string, component: string) {
  const section = markdown.split(/^## /m).find((part) => part.split('\n')[0].trim() === component)
  if (!section) return null
  return section
    .split('\n')
    .filter((line) => line.startsWith('| ') && !line.startsWith('| ---') && !line.startsWith('| Prop '))
    .map((line) => line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim().replace(/`/g, '')))
    .filter((cells) => cells[1] !== '—')
    .map(([prop, name, type, values]) => ({ prop, name, type, values: values === '—' ? [] : values.split(', ') }))
}

/** El título y el estado de un ADR. */
export function adrInfo(file: string, markdown: string) {
  const title = /^# (.+)$/m.exec(markdown)?.[1].trim() ?? file
  const status = /\*\*Estado:\*\*\s*([^\n]+)/.exec(markdown)?.[1].trim() ?? 'Sin estado'
  return { file, title, status }
}

/** Las frases de un ADR que nombran al componente, sin las de su tabla de índice. */
export function mentions(markdown: string, component: string) {
  const name = new RegExp(`(^|[^\\w])\`?${component}\`?([^\\w]|$)`)
  return markdown
    .split('\n')
    .map((line) => line.replace(/^[-*>\s|#]+/, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').trim())
    .filter((line) => line && name.test(line))
}

/** Los errores típicos de AGENTS.md que le aplican: los que no hablan solo de otros componentes o props. */
export function typicalErrors(markdown: string, component: string, contracts: { name: string; props: Prop[] }[]) {
  const section = /## Errores típicos\n([\s\S]*?)(\n## |$)/.exec(markdown)?.[1] ?? ''
  const own = contracts.find((contract) => contract.name === component)
  const ownProps = new Set(own?.props.map((prop) => prop.name) ?? [])
  const allProps = new Set(contracts.flatMap((contract) => contract.props.map((prop) => prop.name)))
  const names = new Set(contracts.map((contract) => contract.name))
  return section
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .map((line) => line.slice(2))
    .filter((line) => {
      const quoted = [...line.matchAll(/`([A-Za-z]+)/g)].map((match) => match[1])
      const others = quoted.filter((word) => names.has(word))
      if (others.length && !others.includes(component)) return false
      const props = quoted.filter((word) => allProps.has(word))
      return !props.length || props.some((prop) => ownProps.has(prop))
    })
}

export type A11yRule = 'contrast' | 'keyboard' | 'name' | 'screenReader'

/** Cada nota de accesibilidad del contrato, en la regla a la que pertenece; null si no encaja en ninguna. */
export function a11yRule(note: string): A11yRule | null {
  if (/contraste/i.test(note)) return 'contrast'
  if (/voiceover|lector|encabezado|aria-hidden|anuncia|texto alternativo|decorativ/i.test(note)) return 'screenReader'
  if (/nombre|aria-label|label/i.test(note)) return 'name'
  if (/tab\b|teclado|foco|enter|espacio|esc\b/i.test(note)) return 'keyboard'
  return null
}
