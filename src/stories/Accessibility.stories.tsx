import type { Meta, StoryObj } from '@storybook/react-vite'
import { metrics } from './data'
import { AccessibilityPage } from './AccessibilityPage'

const meta = {
  title: 'Datos/Accesibilidad',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Accessibility: Story = {
  name: 'Accesibilidad',
  render: () => <AccessibilityPage metrics={metrics} />,
}
