// Check «raw-values»: nada de valores escritos a mano.
//   1. En src/components y src/App.tsx: colores hex, píxeles entre corchetes y colores de la paleta
//      de Tailwind.
//   2. En src/components: todo lo que da color, letra, espaciado, radio, borde o sombra sale de un
//      token de componente (ADR-003). Las clases de disposición y las alturas siguen permitidas.
//   3. En src/screens: los componentes del design system no llevan estilos pisados.
import { themeEntries } from '../token-classes.mjs'
import { components, dsElements, line, parse, problem, readJson, screens, strings, ts, walk } from './lib.mjs'

const HEX = /#[0-9a-fA-F]{3,8}\b/
const PIXELS = /\[[^\]\s]*\d(\.\d+)?px[^\]\s]*\]/
const PALETTE =
  /^(bg|text|border(-[trblxyse])?|ring(-offset)?|inset-ring|outline|fill|stroke|shadow|inset-shadow|divide|decoration|accent|caret|placeholder|from|via|to)-(white|black|(red|orange|amber|yellow|lime|green|emerald|teal|cyan|sky|blue|indigo|violet|purple|fuchsia|pink|rose|slate|gray|zinc|neutral|stone)-\d{2,3})(\/.+)?$/

/** Clases que dan aspecto: en un componente solo pueden salir de sus tokens. */
const STYLED =
  /^(bg|text|border|rounded|shadow|inset-shadow|drop-shadow|ring|inset-ring|outline|fill|stroke|divide|decoration|accent|caret|from|via|to|font|leading|tracking|opacity|p|px|py|pt|pr|pb|pl|ps|pe|gap|gap-x|gap-y|space-x|space-y|left|blur)(-|$)/
/** En una pantalla, el relleno y la separación son disposición (ADR-001, principio 3). */
export const OVERRIDES =
  /^((bg|text|border|rounded|shadow|inset-shadow|drop-shadow|ring|inset-ring|outline|fill|stroke|divide|decoration|accent|caret|from|via|to|font|leading|tracking|opacity|blur)(-|$)|(underline|overline|line-through|uppercase|lowercase|capitalize|italic)$)/
/** Con estos prefijos, pero sin aspecto: alineación, tipo de línea o «ninguno de los de fuera». */
export const NEUTRAL =
  /^(text-(left|center|right|justify|start|end|wrap|nowrap|balance|pretty|ellipsis|clip)|border-(solid|dashed|collapse|separate)|[a-z-]+-(transparent|current|inherit)|left-(auto|full|\d+\/\d+))$/
export const STYLE_KEYS = /^(color|background|border|outline|boxShadow|font|lineHeight|letterSpacing|opacity|textTransform|textDecoration|fill|stroke|filter)/

/** La clase sin sus variantes (`hover:`, `disabled:`) ni los signos `!` y `-`. */
export function bareClass(name) {
  let depth = 0
  let start = 0
  for (let index = 0; index < name.length; index++) {
    if ('[('.includes(name[index])) depth++
    else if ('])'.includes(name[index])) depth--
    else if (name[index] === ':' && !depth) start = index + 1
  }
  return name.slice(start).replace(/^[!-]+|!$/g, '')
}

const classNames = (text) => text.split(/\s+/).filter(Boolean)
/** Un texto suelto como "text" no es una clase: para serlo lleva guion o es una de estas. */
// «outline» a secas no está: es también el nombre de una variante de Button.
const looksLikeClass = (name) => name.includes('-') || /^(border|rounded|shadow|ring)$/.test(name)

/**
 * Las clases que salen de un token de componente. Valen también para un solo lado (`border-t-…`) y,
 * si el token es de espacio, para separar o colocar con él (`left-…`, `right-…`).
 */
function tokenClasses() {
  const entries = themeEntries(readJson('tokens/tokens.json')).filter((entry) => entry.token.path[0] === 'component')
  const classes = new Set(entries.flatMap((entry) => entry.classes))
  const spaces = new Set(
    entries.filter((entry) => entry.key.startsWith('--spacing-')).map((entry) => entry.key.slice('--spacing-'.length)),
  )
  return {
    has(name) {
      if (classes.has(name) || classes.has(name.replace(/^(border|rounded)-(t|r|b|l|x|y|s|e|tl|tr|bl|br)-/, '$1-'))) return true
      const placed = /^(left|right|top|bottom)-(.+)$/.exec(name)
      return Boolean(placed && spaces.has(placed[2]))
    },
  }
}

function rawValues(file, target, componentClasses) {
  const source = parse(file)
  const problems = []
  for (const { node, text } of strings(source)) {
    const at = `${file}:${line(source, node)}`
    const hex = HEX.exec(text)
    if (hex) problems.push(problem(target, `${at}: color escrito a mano «${hex[0]}»`))
    for (const name of classNames(text)) {
      const bare = bareClass(name)
      if (PIXELS.test(name)) problems.push(problem(target, `${at}: píxeles entre corchetes «${name}»`))
      if (PALETTE.test(bare)) problems.push(problem(target, `${at}: color de la paleta de Tailwind «${name}»`))
      else if (
        componentClasses &&
        looksLikeClass(bare) &&
        STYLED.test(bare) &&
        !NEUTRAL.test(bare) &&
        !componentClasses.has(bare)
      ) {
        problems.push(problem(target, `${at}: «${name}» no sale de un token de componente`))
      }
    }
  }
  return problems
}

function overrides(screen) {
  const file = `src/screens/${screen}.tsx`
  const source = parse(file)
  const problems = []
  for (const { component, attributes } of dsElements(file, source)) {
    for (const attribute of attributes) {
      const name = attribute.name.getText(source)
      const value = attribute.initializer
      const at = `${file}:${line(source, attribute)}: <${component} ${name}>`
      const report = (message) => problems.push(problem(`screen:${screen}`, `${at} ${message}`))
      if (!value || (name !== 'className' && name !== 'style')) continue
      const expression = ts.isJsxExpression(value) ? value.expression : value

      if (name === 'className') {
        const written = strings(value)
        // Un nombre o una llamada sin ningún texto dentro no se pueden revisar.
        if (!written.length) report('se calcula fuera y no se puede revisar')
        for (const { text } of written) {
          for (const item of classNames(text)) {
            const bare = bareClass(item)
            if ((OVERRIDES.test(bare) && !NEUTRAL.test(bare)) || bare.includes('[')) report(`pisa su estilo con «${item}»`)
          }
        }
      } else if (!expression || !ts.isObjectLiteralExpression(expression)) {
        report('se calcula fuera y no se puede revisar')
      } else {
        walk(expression, (node) => {
          if (!ts.isPropertyAssignment(node) && !ts.isShorthandPropertyAssignment(node)) return
          const key = node.name.getText(source).replace(/['"]/g, '')
          if (STYLE_KEYS.test(key)) report(`pisa su estilo con «${key}»`)
        })
      }
    }
  }
  return problems
}

export function run() {
  const componentClasses = tokenClasses()
  return {
    problems: [
      ...components().flatMap((name) => rawValues(`src/components/${name}.tsx`, name, componentClasses)),
      ...rawValues('src/App.tsx', 'app'),
      ...screens().flatMap(overrides),
    ],
    notes: [],
  }
}
