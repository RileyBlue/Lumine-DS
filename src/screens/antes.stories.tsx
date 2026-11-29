import type { Meta, StoryObj } from '@storybook/react-vite'
import { expect, userEvent } from 'storybook/test'
import { expectFocusRing, resetFocus } from '../stories/keyboard'
import Antes from './antes'

// La pantalla es la foto de partida y no se cambia (ADR-001): la historia solo la comprueba.
const meta = {
  title: 'Pantallas/Antes',
  component: Antes,
  parameters: { layout: 'fullscreen' },
} satisfies Meta<typeof Antes>

export default meta
type Story = StoryObj<typeof meta>

export const Default: Story = {}

/** Con una pregunta enviada, para comprobar también la conversación. */
export const Conversation: Story = {
  play: async ({ canvas }) => {
    await userEvent.click(canvas.getByRole('button', { name: '¿Qué clases tengo hoy?' }))
    await expect(canvas.getByText(/respuesta de ejemplo/)).toBeVisible()
  },
}

/** Recorre la pantalla con el teclado. El resultado se ve en el panel Interactions. */
export const Keyboard: Story = {
  play: async ({ canvas, step }) => {
    const send = canvas.getByRole('button', { name: 'Enviar' })
    const suggestions = canvas.getAllByRole('button').filter((button) => button !== send)
    const field = canvas.getByRole('textbox', { name: 'Mensaje' })
    resetFocus()

    await step('Tab recorre las preguntas y el campo, en orden y con foco visible', async () => {
      for (const button of suggestions) {
        await userEvent.tab()
        await expectFocusRing(button, 'button')
      }
      await userEvent.tab()
      await expectFocusRing(field, 'input')
    })

    await step('Con el campo vacío, «Enviar» no se puede pulsar y se puede salir de la pantalla', async () => {
      await expect(send).toBeDisabled()
      await userEvent.tab()
      await expect(field).not.toHaveFocus()
    })

    await step('Escribir y pulsar Enter envía el mensaje', async () => {
      await userEvent.type(field, 'Hola{Enter}')
      await expect(canvas.getByText('Hola')).toBeVisible()
      await expect(field).toHaveValue('')
    })

    await step('«Enviar» se activa con Espacio', async () => {
      await userEvent.type(field, 'Adiós')
      await userEvent.tab()
      await expectFocusRing(send, 'button')
      await userEvent.keyboard(' ')
      await expect(canvas.getByText('Adiós')).toBeVisible()
    })
  },
}
