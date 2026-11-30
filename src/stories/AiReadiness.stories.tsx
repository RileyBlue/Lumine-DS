import type { Meta, StoryObj } from '@storybook/react-vite'
import { metrics } from './data'
import { AiReadinessPage } from './AiReadinessPage'

const meta = {
  title: 'Datos/Preparación para IA',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const AiReadiness: Story = {
  name: 'Preparación para IA',
  render: () => <AiReadinessPage metrics={metrics} />,
}
