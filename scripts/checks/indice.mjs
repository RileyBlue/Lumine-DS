// docs/indice.json: el índice de todo el design system, el primer archivo que se lee. Lo escribe
// `npm run checks`, como docs/relaciones.json, y nadie lo edita a mano. También escribe en AGENTS.md,
// entre dos marcas, la lista de sus partes.
//
// Las descripciones de «locations» y las frases de cada parte se escriben aquí, una sola vez. Las demás
// salen de su propio archivo (título, $description o cabecera) o de «Comandos» de AGENTS.md.
// El índice nunca se nombra a sí mismo ni nombra AGENTS.md.
import { components, contractOf, exists, list, read, readJson, write } from './lib.mjs'

export const INDEX = 'docs/indice.json'
const AGENTS = 'AGENTS.md'
export const START = '<!-- indice:inicio -->'
export const END = '<!-- indice:fin -->'
export const READ_FIRST = 'Lee primero `docs/indice.json`'

/** Cada carpeta y archivo del DS y para qué sirve. Una carpeta o un archivo nuevo se añade aquí. */
export const LOCATIONS = [
  ['README.md', 'Qué es Lumine-DS, para quién es, cómo empezar y los enlaces a la documentación.'],
  ['src/components/', 'Los componentes, con sus historias de Storybook y sus pruebas.'],
  ['src/components/index.ts', 'Lo que se importa: cada componente y sus tipos.'],
  ['src/screens/', 'Las pantallas. antes.tsx es la foto de partida y no se cambia (ADR-001).'],
  ['src/styles/', 'Los estilos generados desde los tokens con npm run tokens: no se editan.'],
  ['src/stories/', 'Las páginas Datos/ de Storybook y la ayuda para las pruebas de teclado.'],
  ['src/test/', 'La preparación de las pruebas.'],
  ['src/App.tsx', 'La aplicación que abre npm run dev: un menú con cada pantalla.'],
  ['src/index.css', 'Los estilos de la aplicación: Tailwind y los generados desde los tokens.'],
  ['src/fonts.ts', 'La letra Inter, alojada en el proyecto (ADR-004).'],
  ['contracts/', 'El contrato de cada componente y su esquema, contract.schema.json.'],
  ['tokens/tokens.json', 'Los tokens, en tres niveles: primitivos, semánticos y de componente.'],
  ['tokens/README.md', 'Cómo se construye y se usa un token, con sus reglas de uso.'],
  ['tokens/contrast-pairs.json', 'Qué colores se comprueban entre sí.'],
  ['docs/revisiones.json', 'Lo que anota una persona de cada componente: aprobación, escucha con VoiceOver y deprecated.'],
  ['docs/relaciones.json', 'El mapa del DS: quién usa a quién. Lo genera npm run checks.'],
  ['docs/componentes.md', 'El estado de cada componente y qué le falta. Lo genera npm run checks.'],
  ['docs/prop-map.md', 'Los nombres de las props y de los valores de variant.'],
  ['docs/accesibilidad.md', 'Las reglas de accesibilidad y sus checklists.'],
  ['docs/tokens.md', 'La clase de Tailwind de cada token. Lo genera npm run tokens.'],
  ['docs/contraste.md', 'El informe de contraste. Lo genera npm run contrast.'],
  ['docs/figma-map.md', 'La propiedad de Figma de cada prop. Lo genera npm run figma-map.'],
  ['docs/audit.md', 'La auditoría inicial del design system.'],
  ['docs/auditoria.md', 'La auditoría de uso del design system, de la skill ds-audit.'],
  [
    'metrics/metrics.json',
    'Las cifras de cada día: checks, estado de los componentes y notas de salud. Lo genera npm run checks; dsAudit, la skill ds-audit.',
  ],
  ['figma/reglas.json', 'Cómo se convierte cada prop del código en una propiedad de Figma.'],
  ['figma/components.json', 'Los componentes de Figma, como quedaron en la última sincronización.'],
  ['figma/variables.json', 'Las variables y los estilos de Figma, como quedaron en la última sincronización.'],
  [
    'scripts/',
    'Los generadores de tokens, contraste y mapa de Figma, el recuento de la skill ds-audit y el arranque de npm run docs:dev.',
  ],
  ['scripts/checks/', 'Los checks de npm run checks, el estado de los componentes y los archivos que generan.'],
  [
    'docs-site/',
    'La web de documentación: tema, layout, plantillas, bloques, ui y páginas. npm run docs la genera en docs-web/, que no se edita ni se sube.',
  ],
  ['docs-site/paginas/', 'Un archivo .mdx por página de la web, que se puede editar a mano.'],
  ['docs-site/plantillas/', 'Las plantillas de las páginas de componente, de tokens y de métricas.'],
  ['docs-site/bloques/', 'Los bloques que leen los datos del repositorio y los pintan en las páginas.'],
  ['docs-site/ui/', 'Los componentes de shadcn/ui, solo para la web (ADR-014).'],
  ['evals/', 'Las pruebas que miden cuántas veces acierta el asistente: encargos, resultados y cómo se pasan.'],
  ['.claude/skills/', 'Las tareas guiadas para el asistente.'],
  ['.storybook/', 'La configuración de Storybook.'],
  ['.github/', 'La plantilla de PR y lo que GitHub ejecuta solo.'],
  ['package.json', 'Las versiones y los comandos.'],
  ['vite.config.ts', 'La configuración de Vite y de las pruebas de lógica.'],
]

/** Dónde está publicado. */
export const PUBLISHED = [
  ['Web de documentación', 'https://rileysainz.com/Lumine-DS/docs/'],
  ['Storybook', 'https://rileysainz.com/Lumine-DS/'],
]

/** Qué tiene cada parte del índice. Si el índice gana una parte, se añade aquí su frase. */
export const PARTS = {
  locations: 'cada carpeta y archivo del design system y para qué sirve.',
  components: 'cada componente con su archivo, su contrato, sus historias, sus pruebas, su import, su estado y su clave de Figma.',
  tokens: 'el archivo de los tokens, con los grupos de cada nivel.',
  skills: 'cada skill, con su archivo y cuándo usarla.',
  checks: 'cada check de `npm run checks`, con su archivo y qué revisa.',
  documents: 'los documentos de `docs/`, con su título.',
  commands: 'cada comando y para qué sirve.',
  published: 'dónde están publicadas la web de documentación y Storybook.',
}

/** Lo que no puede salir en el índice: ni él mismo ni AGENTS.md. */
const SELF = /indice\.json|índice|indice\.mjs|AGENTS(\.md)?/i
const clean = (text) =>
  text
    .split(/(?<=\.)\s+/)
    .filter((sentence) => !SELF.test(sentence))
    .join(' ')
    .trim()

/** Lo que hay entre los guiones del principio de un SKILL.md. */
function frontMatter(markdown) {
  const block = /^---\n([\s\S]*?)\n---/.exec(markdown)?.[1] ?? ''
  return Object.fromEntries([...block.matchAll(/^(\w+):\s*(.*)$/gm)].map((match) => [match[1], match[2].trim()]))
}

/** El comentario del principio de un archivo de código, sin las barras. */
export function header(code) {
  const lines = []
  for (const line of code.split('\n')) {
    if (!line.startsWith('//')) break
    lines.push(line.replace(/^\/\/\s?/, '').trim())
  }
  return lines.join(' ').replace(/\s+/g, ' ').trim()
}

/**
 * Los comandos de la sección «Comandos» de AGENTS.md. Cada línea tiene uno o varios:
 * `- \`npm run a\`: para qué; \`npm run b\`, para qué.`
 */
export function commandsFrom(markdown) {
  const section = /## Comandos\n([\s\S]*?)(\n## |$)/.exec(markdown)?.[1] ?? ''
  return section
    .split('\n')
    .filter((line) => line.startsWith('- '))
    .flatMap((line) => {
      const found = [...line.matchAll(/`(npm [^`]+)`[:,]\s*/g)]
      return found.map((match, index) => {
        const end = found[index + 1]?.index ?? line.length
        const purpose = line.slice(match.index + match[0].length, end).replace(/[;\s]+$/, '')
        return { command: match[1], purpose: clean(purpose.replace(/\.$/, '')) }
      })
    })
}

/** Los checks de npm run checks, en su orden. */
function checkIds() {
  const source = read('scripts/checks.mjs')
  return [...source.matchAll(/^import \* as \w+ from '\.\/checks\/([\w-]+)\.mjs'/gm)].map((match) => match[1])
}

/** El índice entero. `states` es el estado de cada componente que calcula npm run checks. */
export function buildIndex(states, date) {
  const figma = exists('figma/components.json') ? readJson('figma/components.json').components : []
  const tree = readJson('tokens/tokens.json')
  const groups = (layer) => Object.keys(tree[layer] ?? {}).filter((key) => !key.startsWith('$'))
  const fileIf = (file) => (exists(file) ? file : null)

  return {
    generatedAt: date,
    locations: LOCATIONS.map(([path, purpose]) => ({ path, purpose })),
    components: components().map((name) => {
      const contract = contractOf(name)
      return {
        name,
        file: `src/components/${name}.tsx`,
        contract: contract?.file ?? null,
        stories: fileIf(`src/components/${name}.stories.tsx`),
        tests: fileIf(`src/components/${name}.test.tsx`),
        import: contract?.data.import ?? null,
        state: states.find((item) => item.name === name)?.state ?? null,
        figmaKey: figma.find((item) => item.name === name)?.key ?? null,
      }
    }),
    tokens: {
      file: 'tokens/tokens.json',
      levels: ['primitive', 'semantic', 'component'].map((level) => ({ level, groups: groups(level) })),
    },
    skills: list('.claude/skills')
      .filter((name) => exists(`.claude/skills/${name}/SKILL.md`))
      .map((name) => {
        const file = `.claude/skills/${name}/SKILL.md`
        return { name, file, description: clean(frontMatter(read(file)).description ?? '') }
      }),
    checks: checkIds().map((id) => {
      const file = `scripts/checks/${id}.mjs`
      return { id, file, description: clean(header(read(file)).replace(/^Check «[^»]+»:\s*/, '')) }
    }),
    documents: list('docs')
      .filter((name) => name.endsWith('.md'))
      .map((name) => {
        const file = `docs/${name}`
        return { file, title: clean(/^# (.+)$/m.exec(read(file))?.[1] ?? '') }
      }),
    commands: commandsFrom(read(AGENTS)),
    published: PUBLISHED.map(([name, url]) => ({ name, url })),
  }
}

/** La lista de AGENTS.md: una línea por parte del índice, con su frase. */
export function partLines(index) {
  return Object.keys(index)
    .filter((key) => key !== 'generatedAt')
    .map((key) => `- \`${key}\`: ${PARTS[key] ?? 'falta su frase en scripts/checks/indice.mjs.'}`)
}

/** AGENTS.md con la lista entre las marcas puesta al día; igual si no tiene las marcas. */
export function withParts(markdown, index) {
  const start = markdown.indexOf(START)
  const end = markdown.indexOf(END)
  if (start === -1 || end < start) return markdown
  return `${markdown.slice(0, start + START.length)}\n${partLines(index).join('\n')}\n${markdown.slice(end)}`
}

/** Lo que hay entre las marcas de AGENTS.md, línea a línea; null si faltan las marcas. */
export function listedParts(markdown) {
  const start = markdown.indexOf(START)
  const end = markdown.indexOf(END)
  if (start === -1 || end < start) return null
  return markdown.slice(start + START.length, end).trim().split('\n').filter(Boolean)
}

/** Escribe el índice y la lista de AGENTS.md. Devuelve el índice. */
export function writeIndex(states, date) {
  const index = buildIndex(states, date)
  write(INDEX, `${JSON.stringify(index, null, 2)}\n`)
  write(AGENTS, withParts(read(AGENTS), index))
  return index
}

/** Las rutas de archivos y carpetas que nombra el índice. */
export function indexPaths(index) {
  return [
    ...index.locations.map((item) => item.path),
    ...index.components.flatMap((item) => [item.file, item.contract, item.stories, item.tests].filter(Boolean)),
    index.tokens.file,
    ...index.skills.map((item) => item.file),
    ...index.checks.map((item) => item.file),
    ...index.documents.map((item) => item.file),
  ].map((path) => path.replace(/\/$/, ''))
}

/**
 * Lo que comprueba el punto «Índice» de Preparación para IA. No es un check: no hace fallar nada.
 * Cada elemento es `{ missing: null }` si está bien o `{ missing: 'qué falla' }`.
 */
export function indexItems(index, agents, names, pathExists) {
  const item = (ok, missing) => ({ missing: ok ? null : missing })
  if (!index) return [item(false, `Falta ${INDEX}`)]
  const listed = new Set(index.components.map((component) => component.name))
  const expected = partLines(index)
  const written = listedParts(agents)
  return [
    ...names.map((name) => item(listed.has(name), `Al índice le falta el componente ${name}`)),
    ...indexPaths(index).map((path) => item(pathExists(path), `El índice nombra «${path}», que no existe`)),
    item(agents.includes(READ_FIRST), `AGENTS.md no dice «${READ_FIRST}»`),
    item(
      written !== null && written.join('\n') === expected.join('\n'),
      written === null
        ? 'AGENTS.md no tiene la lista de las partes del índice entre sus marcas'
        : 'La lista de AGENTS.md no coincide con las partes del índice',
    ),
  ]
}
