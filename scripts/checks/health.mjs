// Las cifras de las páginas Datos/ de Storybook (docs/adr/011-metricas-de-salud.md). `npm run checks`
// las guarda en metrics/metrics.json, una entrada por fecha. No son un check: no hacen fallar nada.
// De evals/ solo se leen los recuentos de resultados.json, nunca los encargos ni sus checklists.
import { execFileSync } from 'node:child_process'
import { statSync } from 'node:fs'
import { join, posix } from 'node:path'
import { listTokens } from '../token-classes.mjs'
import { RULES } from './accessibility.mjs'
import { components, contracts, exists, list, read, readJson, root } from './lib.mjs'
import { INDEX, indexItems } from './indice.mjs'
import { PASSES, RUNS } from './state.mjs'

/** El commit sobre el que se escribió docs/audit.md, con la pantalla `antes` ya dentro. */
export const AUDIT_COMMIT = 'b331942'
const FROZEN = 'src/screens/antes.tsx'

/** Una nota de 0 a 10 con un decimal; null si no hay nada que comprobar. */
export const score = (passed, total) => (total ? Math.round((passed / total) * 100) / 10 : null)
const area = (passed, total) => ({ score: score(passed, total), passed, total })
const active = (states) => states.filter((item) => item.state !== 'deprecated')

// Accesibilidad -------------------------------------------------------------

/** Cada componente, regla por regla. Lo que no se ha comprobado no cuenta como cumplido. */
export function accessibility(check, states) {
  const components = active(states).map((item) => {
    const own = check.problems.filter((problem) => problem.target === item.name || problem.target === null)
    const rules = Object.fromEntries(
      RULES.map((rule) => {
        const missing = [
          ...new Set(own.filter((problem) => (problem.rules ?? RULES).includes(rule)).map((problem) => problem.message)),
        ]
        if (rule === 'screenReader' && !item.voiceOver) missing.push('Falta anotar la escucha con VoiceOver')
        return [rule, { ok: !missing.length, missing }]
      }),
    )
    const passed = RULES.filter((rule) => rules[rule].ok).length
    return { name: item.name, ...area(passed, RULES.length), rules }
  })
  const rules = Object.fromEntries(
    RULES.map((rule) => [rule, area(components.filter((item) => item.rules[rule].ok).length, components.length)]),
  )
  // Lo que falla en una pantalla o en los tokens no es de ningún componente: se enseña aparte.
  const names = new Set(components.map((item) => item.name))
  const elsewhere = [
    ...new Set(
      check.problems.filter((item) => item.target !== null && !names.has(item.target)).map((item) => item.message),
    ),
  ]
  return { rules, components, elsewhere }
}

// Figma ---------------------------------------------------------------------

/** Cada componente: alineado, desfasado o sin pasar, y en qué difiere. */
export function figma(check, states, saved, syncedAt = null) {
  const components = active(states).map((item) => {
    const entry = saved.find((component) => component.name === item.name)
    if (!entry) return { name: item.name, status: 'missing', compared: 0, differences: [] }
    const differences = [...new Set(item.figma.missing)].map((text) => ({
      property: check.problems.find((problem) => problem.message === text)?.property ?? null,
      text,
    }))
    return { name: item.name, status: item.figma.ok ? 'aligned' : 'outdated', compared: entry.properties.length, differences }
  })
  const tokens = check.problems.filter((item) => item.target === 'tokens').map((item) => item.message)
  return { syncedAt, components, tokens }
}

// Auditoría -----------------------------------------------------------------

/** El comando 1 del ADR-001: valores visuales escritos a mano. */
const HAND_WRITTEN =
  /#[0-9a-fA-F]{3,8}\b|\b[0-9]+px\b|-\[[^\]]+\]|size=\{[0-9]+\}|\b(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-[0-9]{2,3}\b/
const inAudit = (file) => /^src\/(components|screens)\/.*\.tsx$/.test(file) && !file.endsWith('.stories.tsx')

/** Cuántas líneas devuelve el comando en cada archivo. */
export function findings(files) {
  const found = files
    .filter(({ file }) => inAudit(file))
    .map(({ file, text }) => ({ file, lines: text.split('\n').filter((line) => HAND_WRITTEN.test(line)).length }))
    .filter((item) => item.lines)
  const sum = (items) => items.reduce((total, item) => total + item.lines, 0)
  return { total: sum(found), frozen: sum(found.filter((item) => item.file === FROZEN)), files: found }
}

const sources = () =>
  ['src/components', 'src/screens'].flatMap((folder) =>
    list(folder)
      .filter((file) => inAudit(`${folder}/${file}`))
      .map((file) => ({ file: `${folder}/${file}`, text: read(`${folder}/${file}`) })),
  )

/** El mismo recuento en el día de la auditoría, leído del historial; null si no está (una copia). */
export function auditBaseline() {
  const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] })
  try {
    const files = git('ls-tree', '-r', '--name-only', AUDIT_COMMIT, '--', 'src/components', 'src/screens')
      .split('\n')
      .filter(inAudit)
      .map((file) => ({ file, text: git('show', `${AUDIT_COMMIT}:${file}`) }))
    const date = git('log', '-1', '--format=%ad', '--date=short', AUDIT_COMMIT).trim()
    const { total, frozen } = findings(files)
    return { date, commit: AUDIT_COMMIT, total, frozen }
  } catch {
    return null
  }
}

// Color de marca ------------------------------------------------------------

/**
 * Cuántos tokens hay que tocar para cambiar el color de marca: los de la escala de marca que tienen
 * un color escrito. Además, cuáles de ellos usa hoy otro token y qué archivos usan la marca por fuera.
 */
export function brand(tokens, files = []) {
  const name = (token) => token.path.join('.')
  const aliases = (value) => [...JSON.stringify(value).matchAll(/\{([^{}"]+)\}/g)].map((match) => match[1])
  const referenced = new Set(tokens.filter((token) => token.path[0] !== 'primitive').flatMap((token) => aliases(token.value)))
  const written = tokens.filter(
    (token) => name(token).startsWith('primitive.color.brand.') && !aliases(token.value).length,
  )
  const hexes = written.map((token) => token.value.hex).filter(Boolean)
  const outside = new RegExp(['\\brose-[0-9]{2,3}\\b', ...hexes].join('|'), 'i')
  return {
    total: written.length,
    used: written.filter((token) => referenced.has(name(token))).length,
    tokens: written.map((token) => ({ name: name(token), used: referenced.has(name(token)) })),
    outside: files.filter(({ text }) => outside.test(text)).map(({ file }) => file),
  }
}

/** El código de la aplicación que no son los estilos generados desde los tokens. */
const appFiles = (folder = 'src') =>
  list(folder).flatMap((entry) => {
    const file = `${folder}/${entry}`
    if (statSync(join(root, file)).isDirectory()) {
      return ['src/styles', 'src/stories', 'src/test'].includes(file) ? [] : appFiles(file)
    }
    return /\.(tsx?|css)$/.test(file) && !/\.(stories|test)\.tsx?$/.test(file) ? [{ file, text: read(file) }] : []
  })

// Preparación para IA -------------------------------------------------------

/** Las carpetas del proyecto: un texto entre comillas invertidas que empieza por una es una ruta. */
const FOLDERS = /^(src|docs|scripts|contracts|tokens|figma|metrics|\.claude|\.github|\.storybook)\/[\w./-]*$/
/** `evals/` falta a propósito en las copias de un intento y `node_modules/` se instala. */
const SKIPPED = /(^|\/)(evals|node_modules)(\/|$)/

/** Los archivos que nombra un documento (sus enlaces y sus rutas) y los comandos que pide. */
export function references(file, markdown) {
  const prose = markdown.replace(/```[\s\S]*?```/g, '')
  const links = [...prose.matchAll(/\]\(([^)\s]+)\)/g)]
    .map((match) => match[1].split('#')[0])
    .filter((target) => target && !/^([a-z]+:|<)/i.test(target))
    .map((target) => posix.join(posix.dirname(file), target))
  const paths = [...prose.matchAll(/`([^`\n]+)`/g)].map((match) => match[1]).filter((text) => FOLDERS.test(text))
  const commands = [...markdown.matchAll(/\bnpm run ([a-z][\w:-]*)/g)].map((match) => match[1])
  return {
    paths: [...new Set([...links, ...paths].map((path) => path.replace(/\/$/, '')))].filter((path) => !SKIPPED.test(path)),
    commands: [...new Set(commands)],
  }
}

const group = (id, name, items) => ({
  id,
  name,
  passed: items.filter((item) => !item.missing).length,
  total: items.length,
  missing: items.flatMap((item) => item.missing ?? []),
})
const item = (ok, missing) => ({ missing: ok ? null : missing })

function documentItems(file, scripts) {
  const { paths, commands } = references(file, read(file))
  return [
    ...paths.map((path) => item(exists(path), `${file} nombra «${path}», que no existe`)),
    ...commands.map((name) => item(name in scripts, `${file} pide «npm run ${name}», que no está en package.json`)),
  ]
}

/** Las props que declaran los contratos y no aparecen en el mapa. */
export function unlistedProps(contractList, map) {
  const listed = new Set([...map.matchAll(/`([^`]+)`/g)].map((match) => match[1]))
  const names = contractList.flatMap(({ data }) => data.props.filter((prop) => !prop.inherited).map((prop) => prop.name))
  return [...new Set(names)].sort().map((name) => ({ name, listed: listed.has(name) }))
}

/** ¿Puede un agente leer el design system? Cuatro grupos de comprobaciones. */
function readable(checks) {
  const { scripts } = readJson('package.json')
  const agents = exists('AGENTS.md')
    ? [
        item(true),
        ...documentItems('AGENTS.md', scripts),
        ...list('docs/adr')
          .filter((file) => file.endsWith('.md'))
          .map((file) => item(read('AGENTS.md').includes(`docs/adr/${file}`), `AGENTS.md no recoge docs/adr/${file}`)),
      ]
    : [item(false, 'Falta AGENTS.md')]

  const all = contracts()
  const contractItems = components().map((name) => {
    if (!all.some((contract) => contract.data.name === name)) return item(false, `${name} no tiene contrato`)
    const messages = checks.contracts.problems
      .filter((problem) => problem.target === name || problem.target === null)
      .map((problem) => problem.message)
    return { missing: messages.length ? messages : null }
  })

  const map = exists('docs/prop-map.md')
    ? [
        ...unlistedProps(all, read('docs/prop-map.md')).map(({ name, listed }) =>
          item(listed, `La prop «${name}» está en un contrato y no en docs/prop-map.md`),
        ),
        ...checks['prop-map'].problems.map((problem) => item(false, problem.message)),
      ]
    : [item(false, 'Falta docs/prop-map.md')]

  const skills = list('.claude/skills').filter((name) => exists(`.claude/skills/${name}/SKILL.md`))
  const skillItems = skills.length
    ? skills.flatMap((name) => {
        const file = `.claude/skills/${name}/SKILL.md`
        const header = /^---\n([\s\S]*?)\n---/.exec(read(file))?.[1] ?? ''
        const complete = /^name: *\S/m.test(header) && /^description: *\S/m.test(header)
        return [item(complete, `${file}: le falta el nombre o la descripción`), ...documentItems(file, scripts)]
      })
    : [item(false, 'No hay ninguna skill en .claude/skills/')]

  return [
    group('agents', 'AGENTS.md', agents),
    group('contracts', 'Contratos', contractItems),
    group('propMap', 'Mapa de props', map),
    group('skills', 'Skills', skillItems),
    group(
      'index',
      'Índice',
      indexItems(exists(INDEX) ? readJson(INDEX) : null, exists('AGENTS.md') ? read('AGENTS.md') : '', components(), exists),
    ),
  ]
}

/** Los recuentos de evals/resultados.json por encargo. Solo cuentan los intentos revisados. */
export function evalCounts(results) {
  if (!results) return null
  const runsPerPrompt = results.runsPerPrompt
  const prompts = results.prompts.map((id) => {
    const count = (attempts) => {
      const reviewed = attempts.filter((attempt) => attempt.prompt === id && attempt.humanReviewed)
      return { reviewed: reviewed.length, passed: reviewed.filter((attempt) => attempt.passed).length }
    }
    const after = count(results.after)
    const meets = after.reviewed >= RUNS && after.passed / after.reviewed >= PASSES / RUNS
    return { id, before: count(results.before), after, meets }
  })
  return { runsPerPrompt, prompts }
}

/** La nota de evals: aciertos desde main sobre todos los intentos previstos. Sin pasar no es acierto. */
export function evalScore(evals) {
  if (!evals) return area(0, 0)
  const passed = evals.prompts.reduce((total, prompt) => total + Math.min(prompt.after.passed, evals.runsPerPrompt), 0)
  return area(passed, evals.prompts.length * evals.runsPerPrompt)
}

/** Cada grupo pesa lo mismo, tenga muchas o pocas comprobaciones. */
export function readableScore(groups) {
  const mean = groups.reduce((total, item) => total + item.passed / item.total, 0) / groups.length
  return {
    score: Math.round(mean * 100) / 10,
    passed: groups.reduce((total, item) => total + item.passed, 0),
    total: groups.reduce((total, item) => total + item.total, 0),
  }
}

// Todo junto ----------------------------------------------------------------

/** Lo que se añade a la entrada de hoy en metrics/metrics.json. */
export function health(checks, states) {
  const byRule = accessibility(checks.accessibility, states)
  const inFigma = figma(
    checks.drift,
    states,
    readJson('figma/components.json').components,
    readJson('figma/variables.json').syncedAt ?? null,
  )
  const evals = evalCounts(exists('evals/resultados.json') ? readJson('evals/resultados.json') : null)
  const groups = readable(checks)
  const current = active(states)
  const cells = byRule.components.length * RULES.length
  return {
    areas: {
      state: area(current.filter((item) => item.state === 'beta' || item.state === 'stable').length, current.length),
      accessibility: area(
        byRule.components.reduce((total, item) => total + item.passed, 0),
        cells,
      ),
      figma: area(inFigma.components.filter((item) => item.status === 'aligned').length, inFigma.components.length),
      evals: evalScore(evals),
      ai: readableScore(groups),
    },
    audit: findings(sources()),
    brand: brand(listTokens(readJson('tokens/tokens.json')), appFiles()),
    accessibility: byRule,
    figma: inFigma,
    ai: { readable: groups, evals },
  }
}
