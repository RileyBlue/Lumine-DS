// Check «prop-map»: ningún nombre de los que docs/prop-map.md prohíbe, en los contratos, en las props
// que declaran los componentes y en las que les pasan las pantallas y otros componentes.
import {
  components,
  contracts,
  contractValues,
  declaredProps,
  dsElements,
  line,
  literalValues,
  parse,
  problem,
  read,
  screens,
  ts,
  variantTypes,
} from './lib.mjs'

/** Son atributos de HTML que el mapa conserva: no cuentan. */
const IGNORED = ['type', 'name', 'title']

/** De cada fila de una tabla del mapa: los nombres prohibidos y el correcto. */
function forbidden(markdown, heading) {
  const section = markdown.split(/^## /m).find((part) => part.startsWith(heading))
  if (!section) throw new Error(`docs/prop-map.md no tiene la sección «${heading}»`)
  const found = new Map()
  for (const [, correct, cell] of section.matchAll(/^\| `([^`]+)` \| ([^|]*) \|/gm)) {
    for (const [, name] of cell.matchAll(/`([^`]+)`/g)) {
      if (!IGNORED.includes(name)) found.set(name, [...(found.get(name) ?? []), correct])
    }
  }
  if (!found.size) throw new Error(`docs/prop-map.md: la sección «${heading}» no prohíbe ningún nombre`)
  return found
}

export function run() {
  const markdown = read('docs/prop-map.md')
  const names = forbidden(markdown, '1. Vocabulario')
  const values = forbidden(markdown, '2. Valores')
  const problems = []
  const use = (list) => list.map((item) => `\`${item}\``).join(' o ')

  const checkName = (target, at, name) => {
    if (names.has(name)) problems.push(problem(target, `${at}: nombre prohibido \`${name}\`; se usa ${use(names.get(name))}`))
  }
  const checkValue = (target, at, value) => {
    if (values.has(value)) {
      problems.push(problem(target, `${at}: valor prohibido de \`variant\` «${value}»; se usa ${use(values.get(value))}`))
    }
  }

  for (const { file, data } of contracts()) {
    for (const prop of data.props ?? []) {
      checkName(data.name, `${file}: ${prop.name}`, prop.name)
      if (prop.name === 'variant') for (const value of contractValues(prop.type) ?? []) checkValue(data.name, file, value)
    }
  }

  for (const name of components()) {
    const file = `src/components/${name}.tsx`
    const source = parse(file)
    for (const prop of declaredProps(source).keys()) checkName(name, `${file}: ${prop}`, prop)
    for (const declaration of variantTypes(source)) {
      for (const value of literalValues(source, declaration.type) ?? []) checkValue(name, file, value)
    }
  }

  const files = [
    ...components().map((name) => ({ file: `src/components/${name}.tsx`, target: name })),
    ...screens().map((name) => ({ file: `src/screens/${name}.tsx`, target: `screen:${name}` })),
    { file: 'src/App.tsx', target: 'app' },
  ]
  for (const { file, target } of files) {
    const source = parse(file)
    for (const { attributes, component } of dsElements(file, source)) {
      for (const attribute of attributes) {
        const name = attribute.name.getText(source)
        const at = `${file}:${line(source, attribute)}: <${component}>`
        checkName(target, at, name)
        if (name === 'variant' && attribute.initializer && ts.isStringLiteral(attribute.initializer)) {
          checkValue(target, at, attribute.initializer.text)
        }
      }
    }
  }
  return { problems, notes: [] }
}
