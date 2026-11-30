// `npm run docs:dev`: arranca Storybook en el puerto 6006 y la web de documentación en el 4000, a la
// vez. Los ejemplos en vivo de la web cargan ese Storybook. Ctrl+C cierra los dos.
import { spawn } from 'node:child_process'

const run = (name, args) => {
  const child = spawn(process.execPath, args, { stdio: 'inherit' })
  child.on('exit', (code) => {
    if (code && !closing) console.error(`\n${name} se cerró con un error (código ${code}).`)
  })
  return child
}

let closing = false
const children = [
  run('Storybook', ['node_modules/storybook/dist/bin/dispatcher.js', 'dev', '-p', '6006', '--exact-port', '--no-open']),
  run('La web', ['node_modules/vite/bin/vite.js', '--config', 'docs-site/vite.config.mjs']),
]
console.log('\nStorybook: http://localhost:6006 · Documentación: http://localhost:4000\n')

for (const signal of ['SIGINT', 'SIGTERM']) {
  process.on(signal, () => {
    closing = true
    for (const child of children) child.kill(signal)
    process.exit(0)
  })
}
