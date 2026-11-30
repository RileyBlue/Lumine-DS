// El estado de cada componente, según docs/adr/010-estado-de-componentes.md.
// Nada se elige a mano: sale de los checks, de las historias, de evals/ y de lo que una persona anota
// en docs/revisiones.json (la escucha con VoiceOver y deprecated). Lo no comprobado no cuenta.
import { execFileSync } from 'node:child_process'
import {
  components,
  contractOf,
  contractValues,
  exists,
  list,
  parse,
  read,
  readJson,
  root,
  stories,
  strings,
  ts,
  walk,
} from './lib.mjs'

export const CRITERIA = [
  { id: 'contract', name: 'Contrato' },
  { id: 'stories', name: 'Historias y prueba' },
  { id: 'tokens', name: 'Solo tokens' },
  { id: 'accessibility', name: 'Accesibilidad' },
  { id: 'evals', name: 'Evals' },
]
export const REVIEWS = 'docs/revisiones.json'
/** De los 5 intentos desde main de un encargo, cuántos tienen que acertar (ADR-010). */
export const RUNS = 5
export const PASSES = 4

const result = (missing) => ({ ok: !missing.length, missing })

/** La regla del ADR-010: el estado sale solo de los criterios, de Figma y de deprecated. */
export function stateOf({ criteria, figma, deprecated }) {
  if (deprecated) return 'deprecated'
  if (!CRITERIA.every(({ id }) => criteria[id].ok)) return 'draft'
  return figma.ok ? 'stable' : 'beta'
}

/** Los encargos cuyo checklist se comprueba contra el contrato del componente. */
export const promptsUsing = (component, prompts) =>
  prompts.filter(({ markdown }) =>
    markdown
      .split('\n')
      .some((row) => /^\|\s*\d+\s*\|/.test(row) && row.split('|').at(-2).includes(`contracts/${component.toLowerCase()}.json`)),
  )

export function evalsCriterion(component, prompts, results) {
  if (!prompts || !results) return result(['No está la carpeta evals/: no se puede comprobar'])
  return result(
    promptsUsing(component, prompts).flatMap(({ id }) => {
      const reviewed = results.after.filter((attempt) => attempt.prompt === id && attempt.humanReviewed)
      const passed = reviewed.filter((attempt) => attempt.passed).length
      if (reviewed.length < RUNS) return [`${id}: hay ${reviewed.length} de ${RUNS} intentos desde main revisados`]
      if (passed / reviewed.length < PASSES / RUNS) {
        return [`${id}: aciertan ${passed} de ${reviewed.length} intentos desde main; hacen falta ${PASSES} de ${RUNS}`]
      }
      return []
    }),
  )
}

/** Los valores que una historia le da a cada prop, en sus `args` o en su JSX. */
function shownProps(file) {
  const found = new Map()
  const add = (name, value) => found.set(name, (found.get(name) ?? new Set()).add(value))
  const { meta, stories: all, source } = stories(file)
  for (const args of [meta, ...all.map((story) => story.args)]) {
    for (const [name, { value }] of Object.entries(args)) add(name, String(value))
  }
  walk(source, (node) => {
    if (!ts.isJsxAttribute(node)) return
    const name = node.name.getText(source)
    if (!node.initializer) add(name, 'true')
    else if (ts.isStringLiteral(node.initializer)) add(name, node.initializer.text)
    else {
      const expression = node.initializer.expression
      add(name, expression?.kind === ts.SyntaxKind.FalseKeyword ? 'false' : 'expression')
      // Los valores de una lista que se recorre, como ['sm', 'md'].map(…)
      for (const { text } of strings(node)) add(name, text)
    }
  })
  return { props: found, names: all.map((story) => story.name) }
}

/**
 * Criterio 2: cada valor de `variant` y `size` y cada estado del contrato aparecen en alguna historia,
 * hay historia Keyboard y hay prueba de lógica. El puntero encima y el pulsado los pone el navegador:
 * se revisan en la historia principal.
 */
function storiesCriterion(name) {
  const file = `src/components/${name}.stories.tsx`
  const test = `src/components/${name}.test.tsx`
  const missing = []
  if (!exists(test) || !parse(test).statements.length) missing.push('Falta la prueba de lógica')
  if (!exists(file)) return result([...missing, 'No tiene historias en Storybook'])
  const contract = contractOf(name)?.data
  if (!contract) return result([...missing, 'Sin contrato no se sabe qué variantes y estados tiene'])
  const { props, names } = shownProps(file)
  if (!names.length) missing.push('No tiene ninguna historia')
  for (const prop of contract.props.filter((item) => item.name === 'variant' || item.name === 'size')) {
    for (const value of contractValues(prop.type) ?? []) {
      // El valor por defecto se ve en las historias que no indican la prop.
      if (value !== String(prop.default) && !props.get(prop.name)?.has(value)) {
        missing.push(`Ninguna historia enseña ${prop.name}="${value}"`)
      }
    }
  }
  const states = [...contract.states.authored.map((item) => item.name), ...contract.states.intrinsic]
  for (const state of states) {
    if (state === 'hover' || state === 'pressed') continue
    if (state === 'focus') {
      if (!names.includes('Keyboard')) missing.push('Falta la historia Keyboard, que enseña el foco')
      continue
    }
    const story = state[0].toUpperCase() + state.slice(1)
    const set = [...(props.get(state) ?? [])].some((value) => value !== 'false')
    if (!set && !names.includes(story)) missing.push(`Ninguna historia enseña el estado ${state}`)
  }
  return result(missing)
}

const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] })

/**
 * Qué cambió en el código desde la última vez que el componente se pasó a Figma: la primera versión
 * de figma/components.json que ya lo tenía tal como está ahora.
 */
function changedSinceFigma(name, entry) {
  const wanted = JSON.stringify(entry)
  let synced = null
  for (const commit of git('log', '--format=%H', '--', 'figma/components.json').split('\n').filter(Boolean)) {
    const then = JSON.parse(git('show', `${commit}:figma/components.json`)).components.find((item) => item.name === name)
    if (JSON.stringify(then) !== wanted) break
    synced = commit
  }
  // Sin ningún commit igual, se acaba de pasar y todavía no está guardado.
  if (!synced) return []
  const files = [`src/components/${name}.tsx`, `contracts/${name.toLowerCase()}.json`]
  return git('diff', '--name-only', synced, '--', ...files).split('\n').filter(Boolean)
}

/** Los fallos de un check que afectan a un componente: los suyos y los generales. */
const from = (check, name) =>
  check.problems.filter((item) => item.target === name || item.target === null).map((item) => item.message)

function figmaStatus(name, drift) {
  const entry = readJson('figma/components.json').components.find((item) => item.name === name)
  if (!entry) return result(['No está en Figma'])
  const missing = from(drift, name)
  try {
    for (const file of changedSinceFigma(name, entry)) missing.push(`${file} cambió después de pasarlo a Figma`)
  } catch (error) {
    missing.push(`No se pudo mirar en el historial si cambió después de pasarlo a Figma: ${error.message.split('\n')[0]}`)
  }
  return result(missing)
}

function evalFiles() {
  if (!exists('evals/resultados.json')) return {}
  const prompts = list('evals/prompts')
    .filter((file) => file.endsWith('.md'))
    .map((file) => ({ id: file.slice(0, -'.md'.length), markdown: read(`evals/prompts/${file}`) }))
  return { prompts, results: readJson('evals/resultados.json') }
}

/** El estado de todos los componentes a partir de los resultados de los checks. */
export function componentStates(checks) {
  const reviews = readJson(REVIEWS).components
  const { prompts, results } = evalFiles()
  return components().map((name) => {
    const review = reviews.find((item) => item.name === name)
    const accessibility = from(checks.accessibility, name)
    if (!review?.voiceOver) accessibility.push(`Falta anotar la escucha con VoiceOver en ${REVIEWS}`)
    const criteria = {
      contract: result(from(checks.contracts, name)),
      stories: storiesCriterion(name),
      tokens: result(from(checks['raw-values'], name)),
      accessibility: result(accessibility),
      evals: evalsCriterion(name, prompts, results),
    }
    const figma = figmaStatus(name, checks.drift)
    const deprecated = review?.deprecated === true
    return {
      name,
      state: stateOf({ criteria, figma, deprecated }),
      criteria,
      figma,
      voiceOver: review?.voiceOver ?? null,
      approval: review?.approval ?? null,
    }
  })
}
