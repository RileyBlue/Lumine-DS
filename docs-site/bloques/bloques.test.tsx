// Los bloques con los datos reales del repositorio, y las funciones que usan con datos de ejemplo.
import { render, screen, within } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import {
  a11yRule,
  contractOf,
  figmaMapRows,
  kebab,
  listTokens,
  mentions,
  storyId,
  storyUrl,
  tokenChain,
  tokenTree,
  typicalErrors,
  type Prop,
} from './datos'
import { Decisiones, DelContrato, EjemploEnVivo, FichaTecnica, Metrica, TablaDeTokens, TokensDelComponente } from '.'

describe('funciones', () => {
  it('el id de una historia sale de su título y de su nombre, como en Storybook', () => {
    const source = "const meta = { title: 'Componentes/Switch' }\nexport const Default: Story = {}\nexport const IconOnly: Story = {}"
    expect(storyId(source, 'Default')).toBe('componentes-switch--default')
    expect(storyId(source, 'IconOnly')).toBe('componentes-switch--icon-only')
    expect(storyId(source, 'Open')).toBeNull()
    expect(kebab('Datos/Preparación para IA')).toBe('datos-preparacion-para-ia')
    expect(storyUrl('x--default', 'http://sb/')).toBe('http://sb/?path=/story/x--default&nav=0&panel=bottom')
  })

  it('de un token de componente salen el semántico y el primitivo', () => {
    const chain = tokenChain('component.switch.track.background.brand.default', listTokens(tokenTree()))
    expect(chain.semantic?.path.join('.')).toBe('semantic.color.background.brand.default')
    expect(chain.primitive?.path.join('.')).toBe('primitive.color.brand.800')
  })

  it('los errores típicos que hablan de otro componente o de props que no tiene no le aplican', () => {
    const prop = (name: string) => ({ name }) as Prop
    const contracts = [
      { name: 'Button', props: [prop('iconOnly'), prop('className')] },
      { name: 'Input', props: [prop('className')] },
    ]
    const markdown = [
      '## Errores típicos',
      '',
      '- Usar colores de la paleta.',
      '- Esperar que el `className` de `Input` llegue al campo.',
      '- Esperar que un botón `iconOnly` muestre texto.',
      '',
      '## Mantenimiento',
    ].join('\n')
    expect(typicalErrors(markdown, 'Button', contracts)).toEqual([
      'Usar colores de la paleta.',
      'Esperar que un botón `iconOnly` muestre texto.',
    ])
    expect(typicalErrors(markdown, 'Input', contracts)).toHaveLength(2)
  })

  it('cada nota de accesibilidad va a su regla', () => {
    expect(a11yRule('Contraste (docs/contraste.md): texto, 7:1')).toBe('contrast')
    expect(a11yRule('Foco visible: anillo doble')).toBe('keyboard')
    expect(a11yRule('Nombre accesible: el texto del botón')).toBe('name')
    expect(a11yRule('Los iconos son decorativos y van ocultos con `aria-hidden`.')).toBe('screenReader')
    expect(a11yRule('Zona táctil: 32 por 32 píxeles.')).toBeNull()
  })

  it('lee las propiedades de Figma del mapa y las frases de un ADR que nombran al componente', () => {
    const map = '## Switch\n\n| Prop en el código | Propiedad de Figma | Tipo | Valores |\n| --- |\n| `label` | `label` | `TEXT` | — |\n| `id` | — | — | — |\n'
    expect(figmaMapRows(map, 'Switch')).toEqual([{ prop: 'label', name: 'label', type: 'TEXT', values: [] }])
    expect(figmaMapRows(map, 'Card')).toBeNull()
    expect(mentions('- `Dialog` usa [el ADR](x.md).\n- Otra cosa.', 'Dialog')).toEqual(['`Dialog` usa el ADR.'])
  })
})

describe('bloques de la página de componente', () => {
  it('DelContrato enseña el nombre y la definición, y lo que no hay lo marca como pendiente', () => {
    render(<DelContrato componente="Switch" campo="purpose" />)
    expect(screen.getByRole('heading', { level: 1, name: 'Switch' })).toBeInTheDocument()
    expect(screen.getByText(contractOf('Switch')!.purpose)).toBeInTheDocument()
  })

  it('DelContrato sin contrato dice que falta', () => {
    render(<DelContrato componente="NoExiste" campo="props" />)
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
  })

  it('cada campo del contrato se pinta sin fallar', () => {
    for (const campo of ['usar', 'anatomy', 'props', 'guidelines', 'buenasPracticas', 'content', 'a11y'] as const) {
      const { unmount } = render(<DelContrato componente="Button" campo={campo} />)
      unmount()
    }
  })

  it('la tabla de props tiene las del código y al final las de Figma, con su archivo', () => {
    render(<DelContrato componente="Switch" campo="props" />)
    const rows = within(screen.getByRole('region', { name: /Props y propiedades/ })).getAllByRole('row')
    expect(within(rows.at(-1)!).getByText('docs/figma-map.md y figma/components.json')).toBeInTheDocument()
    expect(within(rows[1]).getByText('contracts/switch.json')).toBeInTheDocument()
  })

  it('EjemploEnVivo incrusta la historia Default y, si no existe, la marca como pendiente', () => {
    const { unmount } = render(<EjemploEnVivo componente="Switch" historia="Default" />)
    expect(screen.getByTitle(/Switch: historia Default/).getAttribute('src')).toContain(
      '?path=/story/componentes-switch--default&nav=0&panel=bottom',
    )
    unmount()
    render(<EjemploEnVivo componente="Button" historia="NoExiste" />)
    expect(screen.getByText('Pendiente')).toBeInTheDocument()
  })

  it('TokensDelComponente tiene una fila por token del contrato', () => {
    render(<TokensDelComponente componente="Switch" />)
    const rows = within(screen.getByRole('region', { name: 'Tokens de Switch' })).getAllByRole('row')
    expect(rows).toHaveLength(contractOf('Switch')!.tokens.length + 1)
  })

  it('Decisiones enseña los ADR que lo nombran y los que se le pasan, con su estado', () => {
    render(<Decisiones componente="Dialog" tambien={[{ adr: '001', enQue: 'Sus valores salen de tokens.' }]} />)
    expect(screen.getByRole('link', { name: /ADR-007/ })).toBeInTheDocument()
    expect(screen.getByText('Sus valores salen de tokens.')).toBeInTheDocument()
    expect(screen.getAllByText('Aceptado').length).toBeGreaterThan(1)
  })

  it('FichaTecnica enseña el estado, el import y las relaciones', () => {
    render(<FichaTecnica componente="Button" />)
    expect(screen.getByText("import { Button } from '@/components'")).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Figma' })).toBeInTheDocument()
    expect(within(screen.getByRole('region', { name: 'Relaciones de Button' })).getByText('Dialog, Toast')).toBeInTheDocument()
  })
})

describe('otros bloques', () => {
  it('TablaDeTokens enseña los tokens de un nivel con su clase', () => {
    render(<TablaDeTokens nivel="semantic" grupo="color.background" />)
    const table = screen.getByRole('region', { name: 'Tokens semánticos de color.background' })
    expect(within(table).getByText('semantic.color.background.brand.default')).toBeInTheDocument()
    expect(within(table).getByText('bg-background-brand')).toBeInTheDocument()
  })

  it('Metrica enseña el valor de hoy y cómo se calcula', () => {
    render(<Metrica metrica="estado" />)
    expect(screen.getByRole('heading', { name: 'Estado de componentes' })).toBeInTheDocument()
    expect(screen.getByText(/de 10$/)).toBeInTheDocument()
    expect(screen.getByText('Cómo se calcula:')).toBeInTheDocument()
  })
})
