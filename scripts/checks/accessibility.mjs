// Check «accessibility»:
//   1. `npm run contrast`: las parejas de color de tokens/contrast-pairs.json. Reescribe docs/contraste.md.
//   2. Las historias de cada componente y de cada pantalla, en un navegador: sus pasos de teclado
//      (historia `Keyboard`) y el complemento de accesibilidad de Storybook, que aquí hace fallar.
//      Un componente o una pantalla sin historia es un fallo.
// No sustituye la escucha con VoiceOver ni todo lo de docs/accesibilidad.md.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, relative } from 'node:path'
import { listTokens } from '../token-classes.mjs'
import { components, exists, problem, read, readJson, root, screens, stories, tokenUsers } from './lib.mjs'

/** Las cuatro reglas que tienen nota en Datos/Accesibilidad. La zona táctil no la mide ningún check. */
export const RULES = ['contrast', 'keyboard', 'name', 'screenReader']

/** A qué regla pertenece cada comprobación del complemento. Lo que no está aquí es de lectura. */
const AXE = {
  contrast: ['color-contrast', 'color-contrast-enhanced', 'link-in-text-block'],
  keyboard: [
    'accesskeys', 'focus-order-semantics', 'frame-focusable-content', 'nested-interactive',
    'scrollable-region-focusable', 'server-side-image-map', 'tabindex',
  ],
  name: [
    'aria-command-name', 'aria-dialog-name', 'aria-input-field-name', 'aria-meter-name', 'aria-progressbar-name',
    'aria-toggle-field-name', 'aria-tooltip-name', 'aria-treeitem-name', 'button-name', 'frame-title',
    'input-button-name', 'label', 'label-content-name-mismatch', 'label-title-only', 'link-name', 'select-name',
    'summary-name',
  ],
}
export const axeRule = (id) => Object.keys(AXE).find((rule) => AXE[rule].includes(id)) ?? 'screenReader'

/** Un problema de accesibilidad: además de a quién afecta, qué reglas deja sin cumplir. */
const broken = (target, message, rules = RULES) => ({ ...problem(target, message), rules })

const node = (args) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 27 })
const plain = (text) => text.replace(/\u001b\[[0-9;]*m/g, '')

function contrast() {
  const written = node(['scripts/contrast.mjs'])
  if (written.status !== 0) return [broken(null, `npm run contrast falló: ${plain(written.stderr).trim()}`, ['contrast'])]
  // Con --check, el script falla y dice qué parejas no pasan.
  const checked = node(['scripts/contrast.mjs', '--check'])
  if (checked.status === 0) return []
  const users = tokenUsers(listTokens(readJson('tokens/tokens.json')))
  return plain(checked.stderr)
    .trim()
    .split('\n')
    .flatMap((message) => {
      const text = `Contraste: ${message}`
      const targets = contrastTargets(message, users)
      return (targets.length ? targets : ['tokens']).map((target) => broken(target, text, ['contrast']))
    })
}

/**
 * A qué componentes afecta una pareja que no pasa: a los que usan sus dos colores; si ninguno usa
 * los dos, a los que usan el primero, que es el texto, el icono o el borde.
 */
export function contrastTargets(message, users) {
  const [first = [], second] = [...message.matchAll(/color\.[a-z0-9.-]*[a-z0-9]/g)].map(([name]) => [
    ...(users.get(`semantic.${name}`) ?? []),
  ])
  const both = first.filter((name) => second?.includes(name))
  return both.length ? both : first
}

/** Cada componente y cada pantalla, con el archivo de historias que le toca. */
const targets = () => [
  ...components().map((name) => ({ target: name, label: name, file: `src/components/${name}.stories.tsx` })),
  ...screens().map((name) => ({
    target: `screen:${name}`,
    label: `la pantalla ${name}`,
    file: `src/screens/${name}.stories.tsx`,
  })),
]

function requirements(all) {
  const problems = []
  if (!/\ba11y:\s*\{[^{]*?\btest:\s*'error'/.test(read('.storybook/preview.ts'))) {
    problems.push(broken(null, ".storybook/preview.ts: el complemento de accesibilidad tiene que estar en test: 'error'"))
  }
  for (const { target, label, file } of all) {
    if (!exists(file)) {
      problems.push(broken(target, `${label} no tiene historia en Storybook (${file})`))
      continue
    }
    if (!stories(file).stories.some((story) => story.name === 'Keyboard') || !/\bplay\b/.test(read(file))) {
      problems.push(broken(target, `${file}: falta la historia Keyboard con sus pasos`, ['keyboard']))
    }
    // Nada puede aflojar la comprobación desde una historia.
    if (/\ba11y\s*:|['"]!test['"]/.test(read(file))) {
      problems.push(broken(target, `${file}: una historia cambia las reglas de accesibilidad o se salta la prueba`))
    }
  }
  return problems
}

/**
 * Qué reglas incumple una historia que falló y por qué. Si el complemento da su informe, cada
 * comprobación va a su regla. Si falla un paso, la historia no llega a pasar por el complemento:
 * en `Keyboard` cuenta como fallo de teclado; en otra, no se comprobó ninguna regla.
 */
export function storyFailures(title, message) {
  const found = [...new Set([...message.matchAll(/rules\/axe\/[\d.]+\/([a-z0-9-]+)/g)].map((match) => match[1]))]
  if (found.length) {
    return found.map((id) => ({
      rules: [axeRule(id)],
      reason: new RegExp(`"([^"\\n]+ \\(${id}\\))"`).exec(message)?.[1] ?? id,
    }))
  }
  const reason = message
    .split('\n')
    .map((text) => text.trim())
    .filter((text) => text && !text.startsWith('Click to debug') && !text.startsWith('at '))
    .slice(0, 4)
    .join(' ')
  return [{ rules: title === 'Keyboard' ? ['keyboard'] : RULES, reason }]
}

function runStories(all) {
  const present = all.filter((item) => exists(item.file))
  const folder = mkdtempSync(join(tmpdir(), 'lumine-checks-'))
  const output = join(folder, 'stories.json')
  try {
    const run = node([
      'node_modules/vitest/vitest.mjs',
      'run',
      '--config',
      'scripts/checks/vitest.storybook.config.mjs',
      '--reporter=json',
      `--outputFile=${output}`,
      ...present.map((item) => item.file),
    ])
    let report
    try {
      report = JSON.parse(readFileSync(output, 'utf8'))
    } catch {
      throw new Error(`no se pudieron ejecutar las historias.\n${plain(run.stderr || run.stdout).trim()}`)
    }
    const problems = []
    for (const { target, label, file } of present) {
      const result = report.testResults.find((item) => relative(root, item.name) === file)
      const tests = result?.assertionResults ?? []
      for (const test of tests.filter((item) => item.status === 'failed')) {
        for (const { rules, reason } of storyFailures(test.title, plain(test.failureMessages.join('\n')))) {
          problems.push(broken(target, `${file}, historia ${test.title}: ${reason}`, rules))
        }
      }
      if (result?.status === 'failed' && !tests.some((item) => item.status === 'failed')) {
        problems.push(broken(target, `${file}: ${plain(result.message ?? 'no se pudo cargar')}`))
      }
      if (!tests.some((item) => item.title === 'Keyboard' && ['passed', 'failed'].includes(item.status))) {
        problems.push(broken(target, `La historia Keyboard de ${label} no se ejecutó`, ['keyboard']))
      }
    }
    // Un fallo que no es de ningún archivo no puede pasar en silencio.
    if (!report.success && !problems.length) problems.push(broken(null, 'Las pruebas de Storybook no pasaron'))
    return problems
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

export function run() {
  const all = targets()
  return { problems: [...contrast(), ...requirements(all), ...runStories(all)], notes: [] }
}
