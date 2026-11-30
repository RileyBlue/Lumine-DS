import type { Meta, StoryObj } from '@storybook/react-vite'
import { metrics } from './data'
import { UsagePage } from './UsagePage'

const meta = {
  title: 'Datos/Uso',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Usage: Story = {
  name: 'Uso',
  render: () => <UsagePage metrics={metrics} />,
}
