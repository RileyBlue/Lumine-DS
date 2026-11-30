// @vitest-environment node
// El recuento de la skill ds-audit, con ejemplos escritos aquí.
import { describe, expect, it } from 'vitest'
import { ts } from './checks/lib.mjs'
import { compare, elements, ghosts, grades, percentLetter, pointsLetter, summary, usage, validate, withAudit } from './ds-audit.mjs'

const names = ['Button', 'Dialog']
const parse = (code) => ts.createSourceFile('src/screens/x.tsx', code, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

describe('elementos de una pantalla', () => {
  const code = `
    import { IconX, IconY } from '@tabler/icons-react'
    import { Button as Boton } from '../components'
    import * as DS from '@/components'
    export default () => (
      <div className="flex gap-2">
        <Boton className="flex-1" />
        <DS.Dialog title="a" />
        <button className="bg-red-500" />
        <h2 className="text-title">Título</h2>
        <span onClick={() => 1} />
        <h1>Título</h1>
        <a href="#/otra">Ir</a>
        <a href="#/otra" className="rounded-full">Ir</a>
        <p className="mt-1 text-center">texto</p>
        <IconX size={48} />
        <IconY />
      </div>
    )
  `
  const found = elements('src/screens/x.tsx', parse(code), names)
  const tags = (kind) => found.filter((item) => item.kind === kind).map((item) => item.tag)

  it('cuenta los componentes, también con otro nombre o con * as', () => {
    expect(found.filter((item) => item.kind === 'ds').map((item) => item.component)).toEqual(['Button', 'Dialog'])
  })

  it('a mano es lo que tiene aspecto propio o es un control; un encabezado o un enlace sin aspecto, no', () => {
    expect(tags('handmade')).toEqual(['button', 'h2', 'span', 'a', 'IconX'])
    expect(tags('layout')).toEqual(['div', 'h1', 'a', 'p'])
  })
})

describe('uso', () => {
  const element = (component, file) => ({ kind: 'ds', component, file, line: 1 })
  const files = [
    { component: 'Dialog', elements: [element('Button', 'src/components/Dialog.tsx')] },
    { component: 'Button', elements: [] },
    { screen: 'x', elements: [element('Dialog', 'src/screens/x.tsx')] },
  ]

  it('un componente dentro de otro cuenta como usado en la pantalla', () => {
    const [button] = usage(names, files, () => 'general')
    expect(button).toMatchObject({ appearances: 1, inScreens: 0, insideComponents: 1, containedBy: ['Dialog'] })
    expect([button.screens, button.screensDirect]).toEqual([['x'], []])
  })
})

describe('clases sin efecto', () => {
  it('marca las que parecen de un token y no existen, no las de Tailwind ni las que sí existen', async () => {
    const source = parse(
      `const a = 'bg-background-brand hover:bg-background-brandd text-sm flex-1 outline'
       const b = 'var(--semantic-color-no-existe)'
       const c = \`calc(var(--component-input-padding-x-\${size}))\``,
    )
    const found = await ghosts([{ file: 'x.tsx', source }])
    expect(found.map((item) => item.name)).toEqual(['hover:bg-background-brandd', '--semantic-color-no-existe'])
  })
})

const data = {
  components: [
    { name: 'Button', scope: 'general', screens: ['x'] },
    { name: 'Dialog', scope: 'general', screens: [] },
  ],
  screens: [{ name: 'x', ds: 4, handmade: 5, percent: 44 }],
}
const finding = {
  component: 'Dialog',
  category: 'usage',
  severity: 'warning',
  friction: 'docs',
  file: 'a.json',
  line: 2,
  code: 'general',
  problem: 'p',
  fix: 'f',
}
const readFile = (file) => (file === 'a.json' ? '{\n "scope": "general"\n}' : null)

describe('notas', () => {
  it('salen de las tablas de la skill', () => {
    expect([90, 75, 60, 40, 20, 19].map(percentLetter)).toEqual(['A', 'B', 'C', 'D', 'E', 'F'])
    const items = (critical) => Array.from({ length: critical }, () => ({ severity: 'critical' }))
    expect([0, 1, 2, 4, 5].map((n) => pointsLetter(items(n)))).toEqual(['A', 'C', 'D', 'E', 'F'])
    expect(pointsLetter([{ severity: 'info' }])).toBe('A')
  })

  it('la global es la media, hacia abajo', () => {
    // uso D (50 %), a mano D (44 %), tokens A, reglas A, duplicados A: media 3,8, o sea C.
    expect(grades(data, [])).toEqual({ usage: 'D', handmade: 'D', tokens: 'A', rules: 'A', duplicates: 'A', global: 'C' })
  })
})

describe('hallazgos', () => {
  it('solo se guardan si el código está en su línea', () => {
    expect(validate([finding], data, readFile)).toEqual([])
    expect(validate([{ ...finding, line: 1 }], data, readFile)).toHaveLength(1)
    expect(validate([{ ...finding, file: 'no.tsx' }], data, readFile)).toHaveLength(1)
    expect(validate([finding, finding], data, readFile)[0]).toContain('repetido')
  })

  it('un componente general sin usar necesita su hallazgo', () => {
    expect(validate([], data, readFile)[0]).toContain('Dialog')
  })

  it('el resumen cuenta por gravedad, guarda qué pasa y dónde se usa cada componente, no el arreglo', () => {
    const entry = summary(data, [finding], '2026-01-02', 'abc')
    expect(entry.findings).toEqual({ critical: 0, warning: 1, info: 0 })
    expect(entry.items[0].problem).toBe('p')
    expect(entry.items[0]).not.toHaveProperty('fix')
    expect(entry.components[1]).toMatchObject({ name: 'Dialog', appearances: 0, screens: [] })
  })

  it('compara con la auditoría de otro día aunque las líneas se muevan', () => {
    const before = summary(data, [finding, { ...finding, code: 'viejo' }], '2026-01-01', 'a')
    const now = summary(data, [{ ...finding, line: 9 }, { ...finding, code: 'nuevo' }], '2026-01-02', 'b')
    const result = compare([before, now], now)
    expect([result.kept, result.added.map((i) => i.code), result.resolved.map((i) => i.code)]).toEqual([
      1,
      ['nuevo'],
      ['viejo'],
    ])
    expect(compare([now], now)).toBeNull()
    expect(withAudit({ history: [], dsAudit: [before, now] }, now).dsAudit).toHaveLength(2)
  })
})
