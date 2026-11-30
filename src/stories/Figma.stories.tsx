import type { Meta, StoryObj } from '@storybook/react-vite'
import { metrics } from './data'
import { FigmaPage } from './FigmaPage'

const meta = {
  title: 'Datos/Figma',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Figma: Story = {
  name: 'Figma',
  render: () => <FigmaPage metrics={metrics} />,
}
