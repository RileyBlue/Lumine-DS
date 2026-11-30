import type { Meta, StoryObj } from '@storybook/react-vite'
import { metrics } from './data'
import { HealthPage } from './HealthPage'

const meta = {
  title: 'Datos/Salud del DS',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Health: Story = {
  name: 'Salud del DS',
  render: () => <HealthPage metrics={metrics} />,
}
