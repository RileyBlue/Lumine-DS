// Lo que la skill ds-audit (.claude/skills/ds-audit/SKILL.md) no cuenta a mano.
//   node scripts/ds-audit.mjs                    imprime el inventario: usos, elementos y clases sin efecto
//   node scripts/ds-audit.mjs --save <hallazgos> comprueba los hallazgos, pone las notas y guarda el
//                                                resumen en metrics/metrics.json (`dsAudit`)
// No arregla nada ni decide qué es un hallazgo: eso lo hace quien sigue la skill.
import { execFileSync } from 'node:child_process'
import { readFileSync, realpathSync } from 'node:fs'
import { createRequire } from 'node:module'
import { dirname, join, posix, resolve } from 'node:path'
import { pathToFileURL } from 'node:url'
import { compile } from 'tailwindcss'
import { components, contractOf, exists, line, parse, read, readJson, root, screens, strings, ts, walk, write } from './checks/lib.mjs'
import { bareClass, NEUTRAL, OVERRIDES, STYLE_KEYS } from './checks/raw-values.mjs'
import { today } from './checks/report.mjs'

export const CATEGORIES = ['usage', 'handmade', 'duplicates', 'tokens', 'rules']
export const SEVERITIES = ['critical', 'warning', 'info']
export const FRICTION = ['docs', 'api', 'missing']
const LETTERS = ['F', 'E', 'D', 'C', 'B', 'A']

// Inventario ----------------------------------------------------------------

const CONTROLS = ['button', 'input', 'select', 'textarea', 'summary', 'dialog']

/** De dónde sale cada nombre que importa un archivo: `{ ds, namespaces, icons, other }`. */
function imports(file, source, names) {
  const found = { ds: new Map(), namespaces: new Set(), icons: new Set(), other: new Map() }
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly) continue
    const from = statement.moduleSpecifier.text
    const path = from.startsWith('@/') ? `src/${from.slice(2)}` : from.startsWith('.') ? posix.join(posix.dirname(file), from) : null
    const fromDs = path !== null && /^src\/components(\/|$)/.test(path)
    const clause = statement.importClause
    const bindings = clause?.namedBindings
    if (clause?.name) found.other.set(clause.name.text, from)
    if (!bindings) continue
    if (ts.isNamespaceImport(bindings)) {
      if (fromDs) found.namespaces.add(bindings.name.text)
      else found.other.set(bindings.name.text, from)
      continue
    }
    for (const element of bindings.elements) {
      const local = element.name.text
      const original = (element.propertyName ?? element.name).text
      if (fromDs && names.includes(original)) found.ds.set(local, original)
      else if (from === '@tabler/icons-react') found.icons.add(local)
      else found.other.set(local, from)
    }
  }
  return found
}

/** El valor de un atributo si está escrito; si se calcula, su código entre llaves. */
function attributeValue(source, attribute) {
  const value = attribute.initializer
  if (!value) return true
  return ts.isStringLiteral(value) ? value.text : value.getText(source)
}

const visualClass = (name) => {
  const bare = bareClass(name)
  return (OVERRIDES.test(bare) && !NEUTRAL.test(bare)) || bare.includes('[')
}

/** Por qué un elemento de HTML cuenta como hecho a mano; vacío si solo coloca cosas. */
function reasons(source, tag, attributes) {
  const found = new Set()
  for (const attribute of attributes) {
    const name = attribute.name.getText(source)
    if (name === 'className' && attribute.initializer) {
      if (strings(attribute.initializer).some(({ text }) => text.split(/\s+/).filter(Boolean).some(visualClass))) {
        found.add('aspecto')
      }
    }
    if (name === 'style' && attribute.initializer) {
      walk(attribute.initializer, (node) => {
        if (ts.isPropertyAssignment(node) && STYLE_KEYS.test(node.name.getText(source))) found.add('aspecto')
      })
    }
    if (/^on[A-Z]/.test(name) && name !== 'onSubmit') found.add('interactivo')
  }
  // Un encabezado o un enlace sin aspecto propio no cuentan: no hay componente que los haga.
  if (CONTROLS.includes(tag)) found.add('interactivo')
  return [...found]
}

/**
 * Los elementos que escribe un archivo: del design system (`ds`), hechos a mano (`handmade`), de
 * disposición (`layout`) o que hay que mirar (`review`). Cuenta cada vez que está escrito, no cuántas
 * veces se pinta: una lista recorrida con `.map` cuenta una.
 */
export function elements(file, source, names) {
  const from = imports(file, source, names)
  const found = []
  walk(source, (node) => {
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return
    const tag = node.tagName.getText(source)
    const attributes = node.attributes.properties.filter(ts.isJsxAttribute)
    const item = { tag, file, line: line(source, node) }
    const [namespace, member] = tag.split('.')
    const component = from.ds.get(tag) ?? (from.namespaces.has(namespace) && names.includes(member) ? member : null)
    if (component) {
      const props = Object.fromEntries(attributes.map((a) => [a.name.getText(source), attributeValue(source, a)]))
      const spread = attributes.length !== node.attributes.properties.length
      found.push({ ...item, kind: 'ds', component, props, ...(spread && { spread }) })
    } else if (/^[a-z]/.test(tag) && !tag.includes('.')) {
      const why = reasons(source, tag, attributes)
      const computed = attributes.some(
        (a) => a.name.getText(source) === 'className' && a.initializer && !strings(a.initializer).length,
      )
      if (why.length) found.push({ ...item, kind: 'handmade', reasons: why })
      else found.push({ ...item, kind: computed || node.attributes.properties.length !== attributes.length ? 'review' : 'layout' })
    } else if (from.icons.has(tag)) {
      const styled = attributes.some((a) => ['size', 'stroke', 'color'].includes(a.name.getText(source)))
      const why = [...new Set([...reasons(source, tag, attributes), ...(styled ? ['aspecto'] : [])])]
      if (why.length) found.push({ ...item, kind: 'handmade', reasons: why })
    } else if (from.other.has(namespace) && namespace !== 'Fragment') {
      found.push({ ...item, kind: 'review', from: from.other.get(namespace) })
    } else if (tag.includes('.')) found.push({ ...item, kind: 'review' })
  })
  return found
}

export const percent = (part, total) => (total ? Math.round((part / total) * 100) : null)

/** Dónde aparece cada componente y en qué pantallas, directamente o dentro de otro. */
export function usage(names, files, scopeOf) {
  const inside = new Map(
    names.map((name) => [
      name,
      new Set(
        (files.find((item) => item.component === name)?.elements ?? [])
          .filter((element) => element.kind === 'ds' && element.component !== name)
          .map((element) => element.component),
      ),
    ]),
  )
  const reached = new Map(
    files
      .filter((item) => item.screen)
      .map((item) => {
        const all = new Set(item.elements.filter((element) => element.kind === 'ds').map((element) => element.component))
        // Un Set se puede recorrer mientras crece: así entran los que van dentro de otros, a cualquier nivel.
        for (const name of all) for (const child of inside.get(name)) all.add(child)
        return [item.screen, all]
      }),
  )
  return names.map((name) => {
    const places = files.flatMap((item) =>
      item.elements
        .filter((element) => element.kind === 'ds' && element.component === name)
        .map(({ file, line }) => ({ file, line, inScreen: Boolean(item.screen) })),
    )
    return {
      name,
      scope: scopeOf(name),
      appearances: places.length,
      inScreens: places.filter((place) => place.inScreen).length,
      insideComponents: places.filter((place) => !place.inScreen).length,
      places: places.map(({ file, line }) => `${file}:${line}`),
      containedBy: names.filter((other) => inside.get(other).has(name)),
      screensDirect: files
        .filter((item) => item.screen && item.elements.some((e) => e.kind === 'ds' && e.component === name))
        .map((item) => item.screen),
      screens: [...reached].filter(([, all]) => all.has(name)).map(([screen]) => screen),
    }
  })
}

const STYLED_PREFIX =
  /^(bg|text|border|rounded|shadow|inset-shadow|drop-shadow|ring|inset-ring|outline|fill|stroke|divide|decoration|accent|caret|from|via|to|font|leading|tracking|opacity|blur|p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|gap|space-x|space-y|w|h|size|min-w|min-h|max-w|max-h)-/

async function tailwind() {
  const require = createRequire(import.meta.url)
  const loadStylesheet = async (id, base) => {
    const path = id.startsWith('.') ? resolve(base, id) : require.resolve(id === 'tailwindcss' ? 'tailwindcss/index.css' : id)
    return { path, base: dirname(path), content: readFileSync(path, 'utf8') }
  }
  return compile(read('src/index.css'), { base: join(root, 'src'), loadStylesheet })
}

/**
 * Clases y variables que parecen de un token y no hacen nada: Tailwind no genera ningún estilo con
 * ellas, o la variable no está en los estilos de los tokens. Tailwind las ignora sin avisar.
 */
export async function ghosts(sources) {
  const compiler = await tailwind()
  const variables = read('src/styles/tokens.css')
  const checked = new Map()
  let css = compiler.build([])
  const works = (name) => {
    if (!checked.has(name)) {
      const next = compiler.build([name])
      checked.set(name, next !== css)
      css = next
    }
    return checked.get(name)
  }
  const found = []
  for (const { file, source } of sources) {
    for (const { node, text } of strings(source)) {
      const at = { file, line: line(source, node) }
      // Un trozo que acaba en guion se completa al calcularse, como `padding-x-${size}`: no se juzga.
      for (const name of text.split(/\s+/).filter((item) => item && !item.endsWith('-'))) {
        for (const [, variable] of name.matchAll(/(--(?:primitive|semantic|component)-[a-z0-9-]+)/g)) {
          if (!variable.endsWith('-') && !variables.includes(`${variable}:`)) found.push({ ...at, name: variable })
        }
        if (STYLED_PREFIX.test(bareClass(name)) && !works(name)) found.push({ ...at, name })
      }
    }
  }
  return found
}

export async function inventory() {
  const names = components()
  const files = [
    ...names.map((name) => ({ component: name, file: `src/components/${name}.tsx` })),
    ...screens().map((name) => ({ screen: name, file: `src/screens/${name}.tsx` })),
  ].map((item) => {
    const source = parse(item.file)
    return { ...item, source, elements: elements(item.file, source, names) }
  })
  return {
    components: usage(names, files, (name) => contractOf(name)?.data.usage?.scope ?? null),
    screens: files
      .filter((item) => item.screen)
      .map((item) => {
        const of = (kind) => item.elements.filter((element) => element.kind === kind)
        const ds = of('ds').length
        const handmade = of('handmade').length
        return {
          name: item.screen,
          file: item.file,
          ds,
          handmade,
          percent: percent(ds, ds + handmade),
          layout: of('layout').length,
          elements: item.elements.filter((element) => element.kind !== 'layout'),
        }
      }),
    // Dentro de los componentes: los otros componentes que usan y sus controles de HTML, para ver
    // si alguno repite uno que ya existe.
    insideComponents: files
      .filter((item) => item.component)
      .flatMap((item) => item.elements.filter((e) => e.kind === 'ds' || e.reasons?.includes('interactivo'))),
    ghosts: await ghosts(files),
  }
}

// Notas ---------------------------------------------------------------------

/** La letra de un porcentaje de cosas bien hechas. */
export function percentLetter(value) {
  if (value === null) return null
  return value >= 90 ? 'A' : value >= 75 ? 'B' : value >= 60 ? 'C' : value >= 40 ? 'D' : value >= 20 ? 'E' : 'F'
}

/** La letra según los hallazgos: un crítico suma 3 puntos, un aviso 1 y una información 0. */
export function pointsLetter(items) {
  const points = items.reduce((total, item) => total + { critical: 3, warning: 1, info: 0 }[item.severity], 0)
  return points === 0 ? 'A' : points <= 2 ? 'B' : points <= 5 ? 'C' : points <= 9 ? 'D' : points <= 14 ? 'E' : 'F'
}

export function grades(data, items) {
  const general = data.components.filter((component) => component.scope === 'general')
  const ds = data.screens.reduce((total, screen) => total + screen.ds, 0)
  const all = ds + data.screens.reduce((total, screen) => total + screen.handmade, 0)
  const of = (category) => pointsLetter(items.filter((item) => item.category === category))
  const result = {
    usage: percentLetter(percent(general.filter((component) => component.screens.length).length, general.length)),
    handmade: percentLetter(percent(ds, all)),
    tokens: of('tokens'),
    rules: of('rules'),
    duplicates: of('duplicates'),
  }
  // La media de las notas que hay, redondeada hacia abajo.
  const values = Object.values(result).filter(Boolean)
  const mean = values.reduce((total, value) => total + LETTERS.indexOf(value), 0) / values.length
  return { ...result, global: LETTERS[Math.floor(mean)] }
}

// Hallazgos -----------------------------------------------------------------

/** Lo que identifica un hallazgo entre dos auditorías: la línea no, porque se mueve. */
export const key = (item) => `${item.file} · ${item.category} · ${item.code}`

/** Qué impide guardar los hallazgos. Cada uno tiene que citar código que está en su línea. */
export function validate(items, data, readFile = (file) => (exists(file) ? read(file) : null)) {
  const names = data.components.map((component) => component.name)
  const errors = []
  const seen = new Set()
  items.forEach((item, index) => {
    const report = (message) => errors.push(`Hallazgo ${index + 1}: ${message}`)
    if (!CATEGORIES.includes(item.category)) report(`categoría «${item.category}»; son ${CATEGORIES.join(', ')}`)
    if (!SEVERITIES.includes(item.severity)) report(`gravedad «${item.severity}»; son ${SEVERITIES.join(', ')}`)
    if (!FRICTION.includes(item.friction)) report(`fricción «${item.friction}»; son ${FRICTION.join(', ')}`)
    if (item.component === null ? !item.piece : !names.includes(item.component)) {
      report('«component» es un componente que existe, o null con la pieza que falta en «piece»')
    }
    if (!item.problem || !item.fix) report('faltan «problem» o «fix»')
    const text = readFile(item.file)
    if (text === null) report(`no existe ${item.file}`)
    else if (!item.code || !text.split('\n')[item.line - 1]?.includes(item.code)) {
      report(`${item.file}:${item.line} no contiene «${item.code}»`)
    }
    if (seen.has(key(item))) report(`está repetido: ${key(item)}`)
    seen.add(key(item))
  })
  for (const component of data.components.filter((item) => item.scope === 'general' && !item.screens.length)) {
    if (!items.some((item) => item.category === 'usage' && item.component === component.name)) {
      errors.push(`Falta el hallazgo de uso de ${component.name}: es general y no está en ninguna pantalla`)
    }
  }
  return errors
}

export function summary(data, items, date, commit) {
  return {
    date,
    commit,
    grades: grades(data, items),
    findings: Object.fromEntries(SEVERITIES.map((id) => [id, items.filter((item) => item.severity === id).length])),
    screens: data.screens.map(({ name, ds, handmade, percent }) => ({ name, ds, handmade, percent })),
    // Dónde se usa cada componente: lo enseña la página Datos/Uso.
    components: data.components.map((component) => ({
      name: component.name,
      scope: component.scope,
      appearances: component.appearances ?? 0,
      inScreens: component.inScreens ?? 0,
      insideComponents: component.insideComponents ?? 0,
      places: component.places ?? [],
      screens: component.screens,
      containedBy: component.containedBy ?? [],
    })),
    // Sin `fix`: el arreglo está en docs/auditoria.md.
    items: items.map(({ component, piece, category, severity, friction, file, line, code, problem }) => ({
      component,
      ...(piece && { piece }),
      category,
      severity,
      friction,
      file,
      line,
      code,
      problem,
    })),
  }
}

/** Qué cambió desde la auditoría anterior; null si no hay ninguna de otro día. */
export function compare(history, entry) {
  const previous = history.filter((item) => item.date < entry.date).at(-1)
  if (!previous) return null
  const before = new Set(previous.items.map(key))
  const now = new Set(entry.items.map(key))
  return {
    date: previous.date,
    grades: previous.grades,
    findings: previous.findings,
    screens: previous.screens,
    added: entry.items.filter((item) => !before.has(key(item))),
    resolved: previous.items.filter((item) => !now.has(key(item))),
    kept: entry.items.filter((item) => before.has(key(item))).length,
  }
}

/** Añade el resumen al histórico; si ya hay uno de ese día, lo sustituye. */
export const withAudit = (metrics, entry) => ({
  ...metrics,
  dsAudit: [...(metrics.dsAudit ?? []).filter((item) => item.date !== entry.date), entry].sort((a, b) =>
    a.date.localeCompare(b.date),
  ),
})

async function main([option, file, ...rest]) {
  const data = await inventory()
  if (!option) return console.log(JSON.stringify(data, null, 2))
  if (option !== '--save' || !file || rest.length) throw new Error('Uso: node scripts/ds-audit.mjs [--save <hallazgos.json>]')
  const items = JSON.parse(readFileSync(file, 'utf8'))
  const errors = validate(items, data)
  if (errors.length) throw new Error(`No se guarda nada:\n${errors.join('\n')}`)
  const commit = execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: root, encoding: 'utf8' }).trim()
  const entry = summary(data, items, today(), commit)
  const metrics = readJson('metrics/metrics.json')
  const comparison = compare(metrics.dsAudit ?? [], entry)
  write('metrics/metrics.json', `${JSON.stringify(withAudit(metrics, entry), null, 2)}\n`)
  console.log(JSON.stringify({ ...entry, items: undefined, comparison }, null, 2))
}

if (process.argv[1] && import.meta.url === pathToFileURL(realpathSync(process.argv[1])).href) {
  main(process.argv.slice(2)).catch((error) => {
    console.error(error.message)
    process.exit(1)
  })
}
