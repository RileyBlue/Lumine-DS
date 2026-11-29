import type { Meta, StoryObj } from '@storybook/react-vite'
import { ComponentStatusPage, type StatusEntry } from './ComponentStatusPage'

// Con `glob`, si el archivo no está, la página lo dice en vez de fallar al compilar.
const files = import.meta.glob<{ history: StatusEntry[] }>('../../metrics/metrics.json', {
  eager: true,
  import: 'default',
})
const latest = Object.values(files)[0]?.history.at(-1)

const meta = {
  title: 'Datos/Estado de componentes',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const ComponentStatus: Story = {
  name: 'Estado de componentes',
  render: () => <ComponentStatusPage entry={latest} />,
}
