// Lo que escribe `npm run checks`: la tabla de componentes, el histórico de cifras y el mapa del DS.
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
import { auditBaseline, health } from './health.mjs'
import { writeIndex } from './indice.mjs'
import { components, contractOf, dsElements, dsImports, exists, readJson, root, screens, write } from './lib.mjs'
import { CRITERIA, REVIEWS } from './state.mjs'

const GITHUB = 'https://github.com/RileyBlue/Lumine-DS'
const link = (text, file) => `[${text}](${GITHUB}/blob/main/${file})`
const mark = (item) => (item.ok ? '✅' : '❌')
const cell = (text) => String(text).replaceAll('|', '\\|')

function approval(value) {
  if (value === 'before-rule') return 'Anterior a la regla'
  const issue = /\/issues\/(\d+)$/.exec(value ?? '')
  return issue ? `[#${issue[1]}](${value})` : 'Falta'
}

export function table(states) {
  const reviews = readJson(REVIEWS)
  const header = ['Componente', 'Estado', ...CRITERIA.map((item) => item.name), 'Figma', 'VoiceOver', 'Aprobación']
  const rows = states.map((item) => [
    item.name,
    `\`${item.state}\``,
    ...CRITERIA.map(({ id }) => mark(item.criteria[id])),
    mark(item.figma),
    item.voiceOver ?? 'Falta',
    approval(item.approval),
  ])
  const missing = states
    .map((item) => {
      const lines = [...CRITERIA.map(({ id, name }) => ({ name, ...item.criteria[id] })), { name: 'Figma', ...item.figma }]
        .flatMap(({ name, missing }) => missing.map((text) => `- **${name}:** ${text}`))
      return `### ${item.name} · ${item.state}\n\n${lines.join('\n') || 'No falta nada.'}\n`
    })
    .join('\n')

  return `<!-- Generado con \`npm run checks\`. No editar a mano: lo que anota una persona va en ${REVIEWS}. -->

# Estado de los componentes

El estado (\`draft\`, \`beta\`, \`stable\` o \`deprecated\`) lo calcula \`npm run checks\` según el
${link('ADR-010', 'docs/adr/010-estado-de-componentes.md')}.

| ${header.join(' | ')} |
| ${header.map(() => '---').join(' | ')} |
${rows.map((row) => `| ${row.map(cell).join(' | ')} |`).join('\n')}

## Qué falta

${missing}
## Qué mira cada columna

- **Contrato:** la ficha de ${link('`contracts/`', 'contracts/contract.schema.json')} cumple el esquema, coincide con las props del código, nombra tokens que existen, y el componente se exporta y tiene prueba.
- **Historias y prueba:** hay historias de sus variantes, tallas y estados, historia \`Keyboard\` y prueba de lógica.
- **Solo tokens:** el color, la letra, el espaciado, el radio, el borde y la sombra salen de sus tokens. Las alturas y los tamaños de icono no tienen token (${link('ADR-003', 'docs/adr/003-clases-de-tokens.md')}).
- **Accesibilidad:** pasan el contraste, las historias \`Keyboard\` y el complemento de accesibilidad, y una persona lo escuchó con VoiceOver (${link('guía', 'docs/accesibilidad.md')}).
- **Evals:** los encargos que lo usan aciertan al menos 4 de 5 veces desde \`main\`.
- **Figma:** está en el [archivo de Figma](https://www.figma.com/design/AnNYIBhMWsMimOzOKaTrEx/Lumine-DS), sus propiedades y sus tokens coinciden con lo guardado y el código no ha cambiado después.
- **Aprobación:** el issue que aprobó el componente (${link('ADR-001', 'docs/adr/001-alcance.md')}, principio 2). Los anteriores a esa regla no lo necesitan.

## VoiceOver

${reviews.voiceOverLog}
`
}

/** Añade las cifras de hoy al histórico; si ya hay una entrada de hoy, la sustituye. */
export function metrics(previous, date, checks, states, { baseline = null, ...figures } = {}) {
  const count = (state) => states.filter((item) => item.state === state).length
  const entry = {
    date,
    checks: Object.fromEntries(
      // Un mismo fallo se apunta a cada componente al que afecta: `distinct` lo cuenta una vez.
      Object.entries(checks).map(([id, { problems }]) => [
        id,
        { passed: !problems.length, problems: problems.length, distinct: new Set(problems.map((item) => item.message)).size },
      ]),
    ),
    summary: Object.fromEntries(['draft', 'beta', 'stable', 'deprecated'].map((state) => [state, count(state)])),
    components: states.map(({ name, state, criteria, figma }) => ({ name, state, criteria, figma })),
    ...figures,
  }
  const history = [...(previous?.history ?? []).filter((item) => item.date !== date), entry]
  // Sin historial (una copia), se conserva el recuento del día de la auditoría que ya estaba.
  const auditBaseline = baseline ?? previous?.auditBaseline ?? null
  // `dsAudit` lo escribe la skill ds-audit (scripts/ds-audit.mjs): los checks lo conservan.
  return {
    ...(auditBaseline && { auditBaseline }),
    ...(previous?.dsAudit && { dsAudit: previous.dsAudit }),
    history: history.sort((a, b) => a.date.localeCompare(b.date)),
  }
}

/** El mapa del design system: quién usa a quién, cuántas veces y con qué tokens. */
export function relations(date) {
  const files = [
    ...components().map((name) => ({ kind: 'component', name, file: `src/components/${name}.tsx` })),
    ...screens().map((name) => ({ kind: 'screen', name, file: `src/screens/${name}.tsx` })),
  ].map((item) => ({
    ...item,
    uses: [...new Set(dsImports(item.file).values())].filter((used) => used !== item.name).sort(),
    elements: dsElements(item.file).map((element) => element.component),
  }))
  const users = (name, kind) =>
    files.filter((item) => item.kind === kind && item.uses.includes(name)).map((item) => item.name)

  return {
    generatedAt: date,
    components: components().map((name) => ({
      name,
      uses: files.find((item) => item.kind === 'component' && item.name === name).uses,
      usedBy: { components: users(name, 'component'), screens: users(name, 'screen') },
      appearances: files.flatMap((item) => item.elements).filter((used) => used === name).length,
      tokens: contractOf(name)?.data.tokens ?? [],
    })),
    screens: files.filter((item) => item.kind === 'screen').map(({ name, uses }) => ({ name, uses })),
  }
}

/** La fecha de hoy en el reloj de este equipo: 2026-01-31. */
export function today(now = new Date()) {
  return [now.getFullYear(), now.getMonth() + 1, now.getDate()].map((part) => String(part).padStart(2, '0')).join('-')
}

const json = (value) => `${JSON.stringify(value, null, 2)}\n`

export function writeReports(checks, states) {
  const date = today()
  const file = 'metrics/metrics.json'
  const previous = exists(file) ? readJson(file) : null
  mkdirSync(join(root, 'metrics'), { recursive: true })
  write('docs/componentes.md', table(states))
  // Primero el índice y su lista en AGENTS.md: la nota de Preparación para IA los lee.
  writeIndex(states, date)
  write(file, json(metrics(previous, date, checks, states, { ...health(checks, states), baseline: auditBaseline() })))
  write('docs/relaciones.json', json(relations(date)))
}
