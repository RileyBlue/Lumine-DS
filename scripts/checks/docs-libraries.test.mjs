// @vitest-environment node
// El check «docs-libraries»: shadcn/ui y Radix solo en docs-site/ (ADR-014).
import { describe, expect, it } from 'vitest'
import { forbidden, imports, run } from './docs-libraries.mjs'

describe('qué cuenta como shadcn/ui o Radix', () => {
  it('Radix, el paquete de shadcn/ui y sus componentes copiados', () => {
    for (const specifier of ['@radix-ui/react-dialog', 'radix-ui', 'shadcn', '@docs/ui/table', '@/components/ui/button']) {
      expect(forbidden(specifier, 'src/App.tsx')).toBe(true)
    }
    expect(forbidden('../../docs-site/ui/table', 'src/components/Card.tsx')).toBe(true)
  })

  it('los componentes de Lumine-DS y otras librerías no', () => {
    for (const specifier of ['@/components', '@/components/Button', '@tabler/icons-react', 'react', './ui']) {
      expect(forbidden(specifier, 'src/App.tsx')).toBe(false)
    }
  })
})

describe('dónde lo encuentra', () => {
  it('en import, export, import() y require, con su línea; no en un texto cualquiera', () => {
    const code = [
      "import { Button } from '@/components'",
      "import * as Dialog from '@radix-ui/react-dialog'",
      "export { Table } from '@docs/ui/table'",
      "const x = await import('radix-ui')",
      "const y = require('shadcn')",
      "const z = 'import from @radix-ui/react-popover'",
    ].join('\n')
    expect(imports('src/a.tsx', code).filter(({ specifier }) => forbidden(specifier, 'src/a.tsx')).map((item) => item.line)).toEqual([
      2, 3, 4, 5,
    ])
  })

  it('en las páginas MDX', () => {
    expect(imports('src/stories/A.mdx', "import { Meta } from '@storybook/addon-docs/blocks'\nimport { X } from '@radix-ui/react-tabs'")[1]).toEqual({
      specifier: '@radix-ui/react-tabs',
      line: 2,
    })
  })

  it('hoy ningún archivo fuera de docs-site/ lo importa', () => {
    expect(run().problems).toEqual([])
  })
})
