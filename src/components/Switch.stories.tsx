import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, fn, userEvent } from 'storybook/test'
import { expectFocusRing, resetFocus } from '../stories/keyboard'
import { Switch } from '@/components'

const meta = {
  title: 'Componentes/Switch',
  component: Switch,
  tags: ['autodocs'],
  args: { label: 'Recordatorios de las clases', onChange: fn() },
} satisfies Meta<typeof Switch>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}
export const Checked: Story = { args: { defaultChecked: true } }
export const Disabled: Story = { args: { disabled: true } }
export const DisabledChecked: Story = { args: { disabled: true, defaultChecked: true } }

/** Recorre los interruptores con el teclado. El resultado se ve en el panel Interactions. */
export const Keyboard: Story = {
  render: ({ onChange }) => (
    <div className="flex flex-col items-start gap-space-lg p-space-md">
      <Switch label="Recordatorios de las clases" onChange={onChange} />
      <Switch label="Avisos de pagos" defaultChecked onChange={onChange} />
      <Switch label="Mensajes a las familias" disabled onChange={onChange} />
      <Switch label="Resumen semanal" onChange={onChange} />
    </div>
  ),
  play: async ({ canvas, step }) => {
    const switches = canvas.getAllByRole<HTMLInputElement>('switch')
    const enabled = switches.filter((item) => !item.disabled)
    resetFocus()

    await step('Tab recorre los interruptores activos, con foco visible, y Espacio los cambia', async () => {
      for (const item of enabled) {
        const before = item.checked
        await userEvent.tab()
        await expectFocusRing(item, 'switch')
        await userEvent.keyboard(' ')
        await expect(item.checked).toBe(!before)
        await userEvent.keyboard(' ')
        await expect(item.checked).toBe(before)
      }
    })

    await step('Enter no cambia el interruptor, como en una casilla de HTML', async () => {
      const last = enabled[enabled.length - 1]
      const before = last.checked
      await userEvent.keyboard('{Enter}')
      await expect(last.checked).toBe(before)
    })

    await step('Mayús + Tab vuelve al anterior y del último se puede salir', async () => {
      await userEvent.tab({ shift: true })
      await expectFocusRing(enabled[enabled.length - 2], 'switch')
      await userEvent.tab()
      await userEvent.tab()
      await expect(enabled[enabled.length - 1]).not.toHaveFocus()
    })
  },
}
