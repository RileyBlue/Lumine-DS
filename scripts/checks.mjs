// Los seis checks del design system y el estado de cada componente.
//   npm run checks
// Escribe docs/componentes.md, metrics/metrics.json, docs/relaciones.json, docs/indice.json (y su lista
// en AGENTS.md) y docs/contraste.md.
// Falla si algún check no pasa. Que un componente esté en draft no es un fallo.
import * as accessibility from './checks/accessibility.mjs'
import * as contracts from './checks/contracts.mjs'
import * as docsLibraries from './checks/docs-libraries.mjs'
import * as drift from './checks/drift.mjs'
import * as propMap from './checks/prop-map.mjs'
import * as rawValues from './checks/raw-values.mjs'
import { problem } from './checks/lib.mjs'
import { writeReports } from './checks/report.mjs'
import { componentStates } from './checks/state.mjs'

const all = {
  'raw-values': rawValues,
  'prop-map': propMap,
  contracts,
  accessibility,
  drift,
  // De todo el repositorio: no cuenta para el estado de los componentes (ADR-014).
  'docs-libraries': docsLibraries,
}

if (process.argv.length > 2) {
  console.error('npm run checks no admite opciones.')
  process.exit(1)
}

const checks = {}
let broken = false
for (const [id, check] of Object.entries(all)) {
  try {
    checks[id] = await check.run()
  } catch (error) {
    broken = true
    checks[id] = { problems: [problem(null, `No se pudo ejecutar: ${error.message}`)], notes: [] }
  }
  // Un mismo mensaje puede afectar a varios componentes: se muestra una vez.
  const messages = [...new Set(checks[id].problems.map((item) => item.message))]
  console.log(`${messages.length ? '❌' : '✅'} ${id}`)
  for (const message of messages) console.log(`   ${message}`)
  for (const note of checks[id].notes) console.log(`   Nota: ${note}`)
}

if (broken) {
  console.error('\nUn check no se pudo ejecutar: no se escribe ningún archivo.')
  process.exit(1)
}

const states = componentStates(checks)
writeReports(checks, states)
console.log(`\n${states.map((item) => `${item.name}: ${item.state}`).join('\n')}`)
console.log('\nEscritos docs/componentes.md, metrics/metrics.json, docs/relaciones.json y docs/indice.json.')

const failed = Object.entries(checks).filter(([, check]) => check.problems.length)
if (failed.length) {
  console.error(`\nNo pasan: ${failed.map(([id]) => id).join(', ')}.`)
  process.exit(1)
}
console.log('Los seis checks pasan.')
