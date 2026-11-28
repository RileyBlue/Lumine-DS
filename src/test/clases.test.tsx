import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeAll, describe, expect, it } from 'vitest'
import ClassesScreen from '../screens/clases'

// jsdom no trae `showModal()` ni `close()` de `<dialog>`.
beforeAll(() => {
  HTMLDialogElement.prototype.showModal = function () {
    this.open = true
  }
  HTMLDialogElement.prototype.close = function () {
    this.open = false
    this.dispatchEvent(new Event('close'))
  }
})

const buttonName = 'Cancelar clase: Ballet clásico, nivel 1'

describe('Pantalla de clases', () => {
  it('pide confirmación y no cancela si se mantiene la clase', async () => {
    const user = userEvent.setup()
    render(<ClassesScreen />)

    await user.click(screen.getByRole('button', { name: buttonName }))
    expect(screen.getByRole('dialog', { name: '¿Cancelar la clase?' })).toBeVisible()
    await user.click(screen.getByRole('button', { name: 'Mantener clase' }))

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    expect(screen.getAllByText('Programada')).toHaveLength(3)
  })

  it('cancela solo la clase elegida, avisa y lleva el foco a ella', async () => {
    const user = userEvent.setup()
    render(<ClassesScreen />)

    await user.click(screen.getByRole('button', { name: buttonName }))
    await user.click(screen.getByRole('button', { name: 'Cancelar clase' }))

    expect(screen.queryByRole('button', { name: buttonName })).not.toBeInTheDocument()
    expect(screen.getByText('Cancelada')).toBeInTheDocument()
    expect(screen.getAllByText('Programada')).toHaveLength(2)
    expect(screen.getAllByRole('listitem')[0]).toHaveFocus()
    expect(await screen.findByText(/Se canceló la clase/)).toBeInTheDocument()

    await user.click(screen.getByRole('button', { name: 'Cerrar' }))
    expect(screen.queryByText(/Se canceló la clase/)).not.toBeInTheDocument()
    expect(screen.getAllByRole('listitem')[0]).toHaveFocus()
  })
})
