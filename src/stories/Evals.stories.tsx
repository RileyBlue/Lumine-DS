import type { Meta, StoryObj } from '@storybook/react-vite'
import { parsePrompt, type Results } from './evals'
import { EvalsPage } from './EvalsPage'

// Con `glob`, si la carpeta evals/ no está (como en la copia de un intento), no falla: llega vacío.
const resultFiles = import.meta.glob<Results>('../../evals/resultados.json', { eager: true, import: 'default' })
const promptFiles = import.meta.glob<string>('../../evals/prompts/*.md', {
  eager: true,
  query: '?raw',
  import: 'default',
})

const results = Object.values(resultFiles)[0]
const prompts = Object.entries(promptFiles).map(([path, markdown]) =>
  parsePrompt(path.slice(path.lastIndexOf('/') + 1, -'.md'.length), markdown),
)

const meta = {
  title: 'Datos/Evals',
  parameters: { layout: 'fullscreen', controls: { disable: true } },
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

export const Evals: Story = {
  render: () => <EvalsPage results={results} prompts={prompts} />,
}
