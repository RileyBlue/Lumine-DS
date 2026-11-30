// @vitest-environment node
// docs/indice.json y su lista en AGENTS.md.
import { describe, expect, it } from 'vitest'
import {
  buildIndex,
  commandsFrom,
  END,
  header,
  indexItems,
  indexPaths,
  listedParts,
  partLines,
  PARTS,
  READ_FIRST,
  START,
  withParts,
} from './indice.mjs'
import { components, exists } from './lib.mjs'

const states = components().map((name) => ({ name, state: 'draft' }))
const index = buildIndex(states, '2026-01-01')

describe('el índice', () => {
  it('tiene todos los componentes, con su archivo, contrato, historias, pruebas, import, estado y Figma', () => {
    expect(index.components.map((item) => item.name)).toEqual(components())
    for (const item of index.components) {
      expect(Object.keys(item)).toEqual(['name', 'file', 'contract', 'stories', 'tests', 'import', 'state', 'figmaKey'])
    }
  })

  it('todo lo que nombra existe', () => {
    expect(indexPaths(index).filter((path) => !exists(path))).toEqual([])
  })

  it('nunca se nombra a sí mismo ni nombra AGENTS.md, y no tiene los ADR', () => {
    const text = JSON.stringify(index)
    expect(text).not.toMatch(/indice|índice|AGENTS/i)
    expect(index.locations.some((item) => item.path.startsWith('docs/adr'))).toBe(false)
    expect(index.documents.some((item) => item.file.startsWith('docs/adr'))).toBe(false)
  })

  it('cada parte tiene su frase para la lista de AGENTS.md', () => {
    for (const line of partLines(index)) expect(line).not.toContain('falta su frase')
    expect(Object.keys(PARTS)).toEqual(Object.keys(index).filter((key) => key !== 'generatedAt'))
  })
})

describe('lo que lee de otros archivos', () => {
  it('la cabecera de un archivo de código', () => {
    expect(header('// Check «x»: uno.\n// dos.\nimport a from "b"')).toBe('Check «x»: uno. dos.')
  })

  it('los comandos, también varios en una línea', () => {
    const markdown = '## Comandos\n\n- `npm run a`: abrir; `npm run b`, compilar.\n- `npm test`: pruebas.\n\n## Otro'
    expect(commandsFrom(markdown)).toEqual([
      { command: 'npm run a', purpose: 'abrir' },
      { command: 'npm run b', purpose: 'compilar' },
      { command: 'npm test', purpose: 'pruebas' },
    ])
  })
})

describe('la lista de AGENTS.md', () => {
  const agents = `${READ_FIRST}.\n\n${START}\n- vieja\n${END}\n\nfin`

  it('se escribe entre las marcas y no toca lo demás', () => {
    const written = withParts(agents, index)
    expect(listedParts(written)).toEqual(partLines(index))
    expect(written.endsWith(`${END}\n\nfin`)).toBe(true)
    expect(withParts('sin marcas', index)).toBe('sin marcas')
  })

  it('el punto «Índice» baja si falta un componente, algo no existe, no se lee primero o la lista no coincide', () => {
    const fails = (items) => items.filter((item) => item.missing).map((item) => item.missing)
    const good = withParts(agents, index)
    expect(fails(indexItems(index, good, components(), exists))).toEqual([])
    expect(fails(indexItems(index, good, [...components(), 'Nuevo'], exists))).toEqual(['Al índice le falta el componente Nuevo'])
    expect(fails(indexItems(index, good, components(), (path) => path !== 'README.md'))).toEqual([
      'El índice nombra «README.md», que no existe',
    ])
    expect(fails(indexItems(index, good.replace(READ_FIRST, 'Lee'), components(), exists))).toHaveLength(1)
    expect(fails(indexItems(index, agents, components(), exists))).toEqual(['La lista de AGENTS.md no coincide con las partes del índice'])
    expect(fails(indexItems(null, good, components(), exists))).toEqual(['Falta docs/indice.json'])
  })
})
