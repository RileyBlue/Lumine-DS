// Check «drift»: lo guardado de Figma coincide con el código.
//   1. tokens/tokens.json frente a figma/variables.json, con las reglas de la skill tokens-to-figma.
//   2. Cada componente que está en figma/components.json frente a docs/figma-map.md.
// No lee Figma: compara con lo que se guardó en la última sincronización (ADR-008).
import { execFileSync } from 'node:child_process'
import { listTokens } from '../token-classes.mjs'
import { contractOf, contracts, problem, read, readJson, root, stories, tokenUsers, withoutDefault } from './lib.mjs'

const COLLECTIONS = { primitive: 'Primitives', semantic: 'Semantic', component: 'Component' }
const TYPES = { color: 'COLOR', dimension: 'FLOAT', fontWeight: 'FLOAT', fontFamily: 'STRING' }

/** Un color del token en sRGB, de 0 a 1, como lo guarda Figma. Lo que queda fuera se recorta. */
function toSrgb({ colorSpace, components, alpha = 1 }) {
  const clamp = (x) => Math.min(Math.max(x, 0), 1)
  let channels = components
  if (colorSpace === 'oklch') {
    const [L, C, H] = components
    const a = C * Math.cos((H * Math.PI) / 180)
    const b = C * Math.sin((H * Math.PI) / 180)
    const l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    const m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    const s = (L - 0.0894841775 * a - 1.291485548 * b) ** 3
    channels = [
      4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
      -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
    ].map((x) => {
      const v = clamp(x)
      return v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055
    })
  } else if (colorSpace !== 'srgb') {
    throw new Error(`Espacio de color sin regla: ${colorSpace}`)
  }
  const [r, g, b] = channels.map(clamp)
  return { r, g, b, a: alpha }
}

function pixels(value) {
  if (typeof value === 'number') return value
  if (typeof value === 'object') return value.unit === 'rem' ? value.value * 16 : value.value
  return value.endsWith('rem') ? parseFloat(value) * 16 : parseFloat(value)
}

const isAlias = (value) => typeof value === 'string' && value.startsWith('{')
const figmaName = (path) => withoutDefault(path.slice(1)).join('/')

/** Dónde se ofrece cada variable (tabla del paso 4 de tokens-to-figma). */
function scopes({ path, type }) {
  if (path[0] === 'primitive') return []
  const parts = path.slice(1)
  const has = (name) => parts.includes(name)
  if (type === 'color') {
    if (has('background')) return ['FRAME_FILL', 'SHAPE_FILL']
    if (has('text')) return ['TEXT_FILL']
    if (has('icon')) return ['STROKE_COLOR']
    if (has('border')) return has('focus-outer') ? ['EFFECT_COLOR', 'STROKE_COLOR'] : ['STROKE_COLOR']
    return null
  }
  if (has('focus-offset')) return []
  if (has('border-width')) return ['STROKE_FLOAT']
  for (const [key, scope] of [['font-family', 'FONT_FAMILY'], ['font-size', 'FONT_SIZE'], ['line-height', 'LINE_HEIGHT'], ['font-weight', 'FONT_WEIGHT']]) {
    if (has(key)) return [scope]
  }
  if (has('radius')) return ['CORNER_RADIUS']
  if (['space', 'padding', 'padding-x', 'padding-y', 'gap'].some(has)) return ['GAP']
  return null
}

function differences(token, variable) {
  const found = []
  const type = TYPES[token.type]
  if (variable.type !== type) found.push(`el tipo es ${variable.type} y tiene que ser ${type}`)
  const css = `var(--${token.path.join('-')})`
  if (variable.codeSyntax !== css) found.push(`el nombre de código es «${variable.codeSyntax}» y tiene que ser «${css}»`)
  const expected = scopes(token)
  if (!expected || [...variable.scopes].sort().join() !== [...expected].sort().join()) {
    found.push(`se ofrece en [${variable.scopes.join(', ')}] y tiene que ser [${expected?.join(', ') ?? 'sin regla'}]`)
  }
  if (token.path[0] !== 'primitive') {
    const target = isAlias(token.value) ? figmaName(token.value.slice(1, -1).split('.')) : null
    if (variable.alias !== target) found.push(`apunta a «${variable.alias}» y tiene que apuntar a «${target}»`)
    return found
  }
  const { value } = variable
  let same
  if (token.type === 'color') {
    const color = toSrgb(token.value)
    same = value && Object.keys(color).every((key) => Math.abs(color[key] - value[key]) < 0.002)
  } else if (token.type === 'dimension') same = Math.abs(pixels(token.value) - value) < 0.001
  else if (token.type === 'fontWeight') same = Number(token.value) === value
  else same = [token.value].flat().some((family) => String(family).split(',').map((item) => item.trim().replace(/['"]/g, '')).includes(value))
  if (!same) found.push('el valor no es el del token')
  return found
}

function tokenDrift() {
  const tokens = listTokens(readJson('tokens/tokens.json'))
  const figma = readJson('figma/variables.json')
  const users = tokenUsers(tokens)
  const problems = []
  /** Un fallo de un token afecta a los componentes que lo usan; si ninguno, es general. */
  const report = (key, message, owner, property) => {
    const targets = [...new Set([...(users.get(key) ?? []), ...(owner ? [owner] : [])])]
    for (const target of targets.length ? targets : ['tokens']) problems.push({ ...problem(target, message), property })
  }
  const ownerOf = (name) => contracts().find((item) => item.data.name.toLowerCase() === name)?.data.name

  for (const [layer, collectionName] of Object.entries(COLLECTIONS)) {
    const variables = new Map(
      (figma.collections.find((item) => item.name === collectionName)?.variables ?? []).map((item) => [item.name, item]),
    )
    const expected = tokens.filter(
      (token) => token.path[0] === layer && token.type !== 'shadow' && token.path[1] !== 'breakpoint',
    )
    for (const token of expected) {
      const name = figmaName(token.path)
      const key = token.path.join('.')
      const owner = layer === 'component' ? ownerOf(token.path[1]) : undefined
      const variable = variables.get(name)
      if (!variable) report(key, `Figma: falta la variable ${collectionName} «${name}»`, owner, name)
      else {
        for (const difference of differences(token, variable)) {
          report(key, `Figma: ${collectionName} «${name}»: ${difference}`, owner, name)
        }
      }
      variables.delete(name)
    }
    for (const name of variables.keys()) {
      problems.push(problem('tokens', `Figma: sobra la variable ${collectionName} «${name}»: no hay token`))
    }
  }

  const styles = (kind, prefix, saved) => {
    const expected = Object.keys(readJson('tokens/tokens.json').semantic[kind]).filter((key) => !key.startsWith('$'))
    const found = saved.map((style) => style.name)
    for (const name of expected) {
      if (!found.includes(`${prefix}/${name}`)) problems.push(problem('tokens', `Figma: falta el estilo ${prefix}/${name}`))
    }
    for (const name of found) {
      if (!expected.includes(name.slice(prefix.length + 1))) problems.push(problem('tokens', `Figma: sobra el estilo ${name}`))
    }
  }
  styles('typography', 'typography', figma.textStyles)
  styles('elevation', 'elevation', figma.effectStyles)
  return problems
}

/** Las propiedades que el mapa da a un componente, en el orden en que Figma las puede guardar. */
function mapProperties(markdown, component) {
  const section = markdown.split(/^## /m).find((part) => part.split('\n')[0] === component)
  if (!section) return null
  const rows = section
    .split('\n')
    .filter((text) => text.startsWith('| ') && !text.startsWith('| ---') && !text.startsWith('| Prop '))
    .map((text) => text.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim().replace(/`/g, '')))
    .filter((cells) => cells[1] !== '—')
    .map(([prop, name, type, values]) => ({ prop, name, type, values: values === '—' ? [] : values.split(', ') }))
  // Figma pone primero las de texto, intercambio y sí o no, y después las variantes; no deja cambiarlo.
  return [...rows.filter((row) => row.type !== 'VARIANT'), ...rows.filter((row) => row.type === 'VARIANT')]
}

/**
 * El valor por defecto que tiene que tener una propiedad, según la tabla de components-to-figma:
 * sale de la historia principal y, si no, del contrato. `undefined` si no se puede saber sin pintarla.
 */
function expectedDefault(component, row) {
  const { meta, stories: all } = stories(`src/components/${component}.stories.tsx`)
  const main = all.find((story) => story.name === 'Default') ?? all[0]
  const args = { ...meta, ...main?.args }
  const prop = contractOf(component)?.data.props.find((item) => item.name === row.prop)
  const firstWith = [args, ...all.map((story) => ({ ...meta, ...story.args }))].find((item) => item[row.prop])

  if (row.name === 'state') return 'default'
  if (row.type === 'VARIANT') {
    const value = args[row.prop] ? args[row.prop].value : prop?.default
    return value === null || value === undefined ? undefined : String(value)
  }
  if (row.type === 'TEXT') return typeof firstWith?.[row.prop].value === 'string' ? firstWith[row.prop].value : undefined
  if (row.type === 'INSTANCE_SWAP') {
    return firstWith?.[row.prop].identifier ? firstWith[row.prop].value.replace(/^Icon/, '') : undefined
  }
  // Un sí o no con punto muestra u oculta una prop opcional. Los huecos (sin punto) hay que verlos.
  if (row.name === `${row.prop}.`) {
    const arg = args[row.prop]
    if (arg) return arg.value !== false && arg.value !== null
    return prop?.default ? true : false
  }
  return undefined
}

function componentDrift() {
  const markdown = read('docs/figma-map.md')
  const saved = readJson('figma/components.json').components
  const problems = []
  const notes = []

  try {
    execFileSync('node', ['scripts/figma-map.mjs', '--check'], { cwd: root, stdio: 'pipe' })
  } catch (error) {
    problems.push(problem(null, String(error.stderr).trim() || 'docs/figma-map.md no está al día'))
  }

  const known = contracts().map((item) => item.data.name)
  for (const name of known.filter((item) => !saved.some((entry) => entry.name === item))) {
    notes.push(`${name} no está en Figma: no hay nada que comparar`)
  }

  for (const entry of saved) {
    const report = (message, property) =>
      problems.push({ ...problem(entry.name, `Figma: ${entry.name}: ${message}`), property })
    const expected = known.includes(entry.name) && mapProperties(markdown, entry.name)
    if (!expected) {
      problems.push(problem(null, `figma/components.json tiene «${entry.name}», que no es un componente del mapa`))
      continue
    }
    const properties = [...entry.properties].sort((a, b) => a.order - b.order)
    for (const row of expected) {
      if (!properties.some((item) => item.name === row.name)) report(`falta la propiedad «${row.name}»`, row.name)
    }
    for (const item of properties) {
      if (!expected.some((row) => row.name === item.name)) report(`sobra la propiedad «${item.name}»: el mapa no la tiene`, item.name)
    }
    const shared = expected.filter((row) => properties.some((item) => item.name === row.name))
    const order = properties.map((item) => item.name).filter((name) => shared.some((row) => row.name === name))
    if (order.join() !== shared.map((row) => row.name).join()) {
      report(`el orden es ${order.join(', ')} y según el mapa es ${shared.map((row) => row.name).join(', ')}`)
    }
    if (properties.some((item, index) => item.order !== index + 1)) report('los números de «order» no van seguidos desde 1')

    for (const row of shared) {
      const item = properties.find((property) => property.name === row.name)
      if (item.type !== row.type) report(`«${row.name}» es ${item.type} y según el mapa es ${row.type}`, row.name)
      if (row.type === 'VARIANT') {
        if ((item.values ?? []).join() !== row.values.join()) {
          report(`«${row.name}» tiene los valores ${(item.values ?? []).join(', ')} y según el mapa son ${row.values.join(', ')}`, row.name)
        }
        if (!row.values.includes(item.default)) report(`«${row.name}»: el valor por defecto «${item.default}» no está entre sus valores`, row.name)
      } else if (item.values) report(`«${row.name}» no es una variante y tiene valores`, row.name)
      if (item.default === undefined) {
        report(`«${row.name}» no tiene valor por defecto`, row.name)
        continue
      }
      if (row.type === 'BOOLEAN' && typeof item.default !== 'boolean') report(`«${row.name}»: el valor por defecto tiene que ser true o false`, row.name)
      const wanted = expectedDefault(entry.name, row)
      if (wanted !== undefined && item.default !== wanted) {
        report(`«${row.name}» tiene por defecto «${item.default}» y por su historia o su contrato es «${wanted}»`, row.name)
      }
    }
  }
  return { problems, notes }
}

export function run() {
  const compared = componentDrift()
  return { problems: [...tokenDrift(), ...compared.problems], notes: compared.notes }
}
