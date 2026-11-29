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

const node = (args) => spawnSync(process.execPath, args, { cwd: root, encoding: 'utf8', maxBuffer: 2 ** 27 })
const plain = (text) => text.replace(/\u001b\[[0-9;]*m/g, '')

function contrast() {
  const written = node(['scripts/contrast.mjs'])
  if (written.status !== 0) return [problem(null, `npm run contrast falló: ${plain(written.stderr).trim()}`)]
  // Con --check, el script falla y dice qué parejas no pasan.
  const checked = node(['scripts/contrast.mjs', '--check'])
  if (checked.status === 0) return []
  const users = tokenUsers(listTokens(readJson('tokens/tokens.json')))
  return plain(checked.stderr)
    .trim()
    .split('\n')
    .flatMap((message) => {
      const targets = new Set(
        [...message.matchAll(/color\.[a-z0-9.-]*[a-z0-9]/g)].flatMap(([name]) => [...(users.get(`semantic.${name}`) ?? [])]),
      )
      const text = `Contraste: ${message}`
      return targets.size ? [...targets].map((target) => problem(target, text)) : [problem('tokens', text)]
    })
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
    problems.push(problem(null, ".storybook/preview.ts: el complemento de accesibilidad tiene que estar en test: 'error'"))
  }
  for (const { target, label, file } of all) {
    if (!exists(file)) {
      problems.push(problem(target, `${label} no tiene historia en Storybook (${file})`))
      continue
    }
    if (!stories(file).stories.some((story) => story.name === 'Keyboard') || !/\bplay\b/.test(read(file))) {
      problems.push(problem(target, `${file}: falta la historia Keyboard con sus pasos`))
    }
    // Nada puede aflojar la comprobación desde una historia.
    if (/\ba11y\s*:|['"]!test['"]/.test(read(file))) {
      problems.push(problem(target, `${file}: una historia cambia las reglas de accesibilidad o se salta la prueba`))
    }
  }
  return problems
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
        const reason = plain(test.failureMessages.join('\n'))
          .split('\n')
          .map((text) => text.trim())
          .filter((text) => text && !text.startsWith('Click to debug') && !text.startsWith('at '))
          .slice(0, 4)
          .join(' ')
        problems.push(problem(target, `${file}, historia ${test.title}: ${reason}`))
      }
      if (result?.status === 'failed' && !tests.some((item) => item.status === 'failed')) {
        problems.push(problem(target, `${file}: ${plain(result.message ?? 'no se pudo cargar')}`))
      }
      if (!tests.some((item) => item.title === 'Keyboard' && ['passed', 'failed'].includes(item.status))) {
        problems.push(problem(target, `La historia Keyboard de ${label} no se ejecutó`))
      }
    }
    // Un fallo que no es de ningún archivo no puede pasar en silencio.
    if (!report.success && !problems.length) problems.push(problem(null, 'Las pruebas de Storybook no pasaron'))
    return problems
  } finally {
    rmSync(folder, { recursive: true, force: true })
  }
}

export function run() {
  const all = targets()
  return { problems: [...contrast(), ...requirements(all), ...runStories(all)], notes: [] }
}
