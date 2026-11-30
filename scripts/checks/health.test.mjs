// @vitest-environment node
// Las cifras de las páginas Datos/ (ADR-011), con datos de ejemplo: pasan también sin evals/.
import { describe, expect, it } from 'vitest'
import { axeRule, contrastTargets, RULES, storyFailures } from './accessibility.mjs'
import {
  accessibility,
  brand,
  evalCounts,
  evalScore,
  figma,
  findings,
  readableScore,
  references,
  score,
  unlistedProps,
} from './health.mjs'
import { metrics } from './report.mjs'

const report = (id, text) => `"${text} (${id})"\nhttps://dequeuniversity.com/rules/axe/4.14/${id}?application=axeAPI\n`

describe('a qué regla va cada fallo', () => {
  it('cada comprobación del complemento va a una sola regla', () => {
    expect(axeRule('color-contrast')).toBe('contrast')
    expect(axeRule('tabindex')).toBe('keyboard')
    expect(axeRule('button-name')).toBe('name')
    expect(axeRule('heading-order')).toBe('screenReader')
    expect(axeRule('una-regla-nueva')).toBe('screenReader')
  })

  it('un informe con dos fallos da dos problemas, cada uno en su regla', () => {
    const message = report('button-name', 'Buttons must have discernible text') + report('image-alt', 'Images need alt')
    expect(storyFailures('Default', message)).toEqual([
      { rules: ['name'], reason: 'Buttons must have discernible text (button-name)' },
      { rules: ['screenReader'], reason: 'Images need alt (image-alt)' },
    ])
  })

  it('una pareja de color afecta a quien usa los dos; si nadie, a quien usa el primero', () => {
    const users = new Map([
      ['semantic.color.text.brand.default', new Set(['Badge', 'Button'])],
      ['semantic.color.background.neutral.default', new Set(['Button', 'Card'])],
    ])
    const pair = (background) => `No pasa: color.text.brand.default sobre ${background}: 2:1, mínimo 4.5:1`
    expect(contrastTargets(pair('color.background.neutral.default'), users)).toEqual(['Button'])
    expect(contrastTargets(pair('color.background.info.default'), users)).toEqual(['Badge', 'Button'])
    expect(contrastTargets('El informe no está al día', users)).toEqual([])
  })

  it('un paso que falla en Keyboard es de teclado; en otra historia, nada quedó comprobado', () => {
    expect(storyFailures('Keyboard', 'Error: sin foco')[0].rules).toEqual(['keyboard'])
    expect(storyFailures('Open', 'Error: no abre')[0].rules).toEqual(RULES)
  })
})

describe('accesibilidad por componente', () => {
  const states = [
    { name: 'Badge', state: 'beta', voiceOver: '2026-01-01' },
    { name: 'Card', state: 'draft', voiceOver: null },
    { name: 'Toast', state: 'deprecated', voiceOver: null },
  ]
  const check = {
    problems: [
      { target: 'Badge', message: 'Contraste: mal', rules: ['contrast'] },
      { target: 'screen:antes', message: 'falla la pantalla', rules: ['name'] },
    ],
  }

  it('cuenta las casillas cumplidas y exige la escucha con VoiceOver', () => {
    const result = accessibility(check, states)
    expect(result.components.map((item) => [item.name, item.score])).toEqual([
      ['Badge', 7.5],
      ['Card', 7.5],
    ])
    expect(result.components[1].rules.screenReader.ok).toBe(false)
    expect(result.rules.contrast).toEqual({ score: 5, passed: 1, total: 2 })
    expect(result.elsewhere).toEqual(['falla la pantalla'])
  })

  it('un fallo general afecta a todos los componentes', () => {
    const result = accessibility({ problems: [{ target: null, message: 'todo', rules: RULES }] }, states)
    expect(result.components.every((item) => item.score === 0)).toBe(true)
  })
})

describe('Figma', () => {
  const states = [
    { name: 'Button', state: 'beta', figma: { ok: false, missing: ['Figma: Button: falta «size»', 'X cambió después'] } },
    { name: 'Switch', state: 'beta', figma: { ok: true, missing: [] } },
    { name: 'Card', state: 'beta', figma: { ok: false, missing: ['No está en Figma'] } },
  ]
  const saved = [
    { name: 'Button', properties: [{}, {}] },
    { name: 'Switch', properties: [{}] },
  ]
  const check = { problems: [{ target: 'Button', message: 'Figma: Button: falta «size»', property: 'size' }] }

  it('alineado, desfasado o sin pasar, con la propiedad que difiere', () => {
    const { components } = figma(check, states, saved)
    expect(components.map((item) => item.status)).toEqual(['outdated', 'aligned', 'missing'])
    expect(components[0].differences.map((item) => item.property)).toEqual(['size', null])
    expect(components[2].differences).toEqual([])
  })
})

describe('hallazgos de la auditoría', () => {
  it('cuenta líneas con valores a mano, sin historias, y separa la pantalla antes', () => {
    const files = [
      { file: 'src/components/A.tsx', text: 'a bg-rose-600 text-white\nb bg-background-brand\nsize={48}' },
      { file: 'src/components/A.stories.tsx', text: '#ffffff' },
      { file: 'src/screens/antes.tsx', text: 'max-w-[85%]' },
      { file: 'src/App.tsx', text: '#ffffff' },
    ]
    expect(findings(files)).toMatchObject({ total: 3, frozen: 1 })
  })
})

describe('color de marca', () => {
  const tokens = [
    { path: ['primitive', 'color', 'brand', '100'], value: { hex: '#FDE6EA' } },
    { path: ['primitive', 'color', 'brand', '800'], value: { hex: '#812D45' } },
    { path: ['primitive', 'color', 'gray', '900'], value: { hex: '#000000' } },
    { path: ['semantic', 'color', 'text', 'brand'], value: '{primitive.color.brand.800}' },
  ]

  it('cuenta los colores de marca escritos y dice cuáles se usan', () => {
    const result = brand(tokens, [
      { file: 'a.tsx', text: 'color: #812d45' },
      { file: 'b.tsx', text: 'bg-rose-600' },
      { file: 'c.tsx', text: '#000000' },
    ])
    expect(result).toMatchObject({ total: 2, used: 1, outside: ['a.tsx', 'b.tsx'] })
  })
})

describe('preparación para IA', () => {
  it('saca las rutas, los enlaces y los comandos de un documento, sin ejemplos ni evals/', () => {
    const markdown = [
      '[guía](../../../docs/a.md#parte) [web](https://x.es) [e](../../../evals/README.md)',
      '`src/test/` `src/components/<Componente>.tsx` `evals/prompts/` `Button`',
      '`npm run tokens -- --check`',
      '```bash',
      'cat `docs/no.md`',
      '```',
    ].join('\n')
    expect(references('.claude/skills/x/SKILL.md', markdown)).toEqual({
      paths: ['docs/a.md', 'src/test'],
      commands: ['tokens'],
    })
  })

  it('dice qué props de los contratos no están en el mapa, sin las heredadas', () => {
    const contracts = [{ data: { props: [{ name: 'size' }, { name: 'extra' }, { name: 'id', inherited: true }] } }]
    expect(unlistedProps(contracts, '| `size` |')).toEqual([
      { name: 'extra', listed: false },
      { name: 'size', listed: true },
    ])
  })

  it('cada grupo pesa lo mismo', () => {
    expect(readableScore([{ passed: 100, total: 100 }, { passed: 0, total: 2 }]).score).toBe(5)
  })
})

describe('evals', () => {
  const attempt = (passed, humanReviewed = true) => ({ prompt: '01', passed, humanReviewed, notes: 'no se guarda' })
  const results = {
    runsPerPrompt: 5,
    prompts: ['01', '02'],
    before: [attempt(false)],
    after: [attempt(true), attempt(true, false), attempt(false)],
  }

  it('solo guarda recuentos de lo revisado', () => {
    const counts = evalCounts(results)
    expect(counts.prompts[0]).toEqual({
      id: '01',
      before: { reviewed: 1, passed: 0 },
      after: { reviewed: 2, passed: 1 },
      meets: false,
    })
    expect(JSON.stringify(counts)).not.toContain('no se guarda')
  })

  it('lo que no se ha pasado no cuenta como acierto', () => {
    expect(evalScore(evalCounts(results))).toEqual({ score: 1, passed: 1, total: 10 })
  })

  it('sin la carpeta evals/ no hay nota, que no es un cero', () => {
    expect(evalScore(evalCounts(null)).score).toBeNull()
    expect(score(0, 0)).toBeNull()
  })
})

describe('histórico', () => {
  it('guarda las cifras del día y conserva el recuento de la auditoría si no se puede rehacer', () => {
    const baseline = { date: '2026-01-01', total: 9 }
    const first = metrics(null, '2026-01-02', {}, [], { areas: {}, baseline })
    const next = metrics(first, '2026-01-03', {}, [], { baseline: null })
    expect(next.auditBaseline).toEqual(baseline)
    expect(next.history[0].areas).toEqual({})
    expect(next.history[0].baseline).toBeUndefined()
  })
})
