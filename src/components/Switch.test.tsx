import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { useState } from 'react'
import { describe, expect, it, vi } from 'vitest'
import { Switch } from '@/components'

const control = () => screen.getByRole<HTMLInputElement>('switch')

function Controlled({ onChange }: { onChange: (checked: boolean) => void }) {
  const [checked, setChecked] = useState(false)
  return (
    <Switch
      label="Recordatorios"
      checked={checked}
      onChange={(event) => {
        setChecked(event.target.checked)
        onChange(event.target.checked)
      }}
    />
  )
}

describe('Switch', () => {
  it('label: se ve, está dentro del interruptor y le da nombre', () => {
    const { container } = render(<Switch label="Recordatorios" />)
    expect(control()).toHaveAccessibleName('Recordatorios')
    expect(container.firstElementChild?.tagName).toBe('LABEL')
    expect(container.firstElementChild).toContainElement(screen.getByText('Recordatorios'))
    expect(container.firstElementChild).toContainElement(control())
  })

  it('es un interruptor de tipo checkbox, apagado si no se indica nada', () => {
    render(<Switch label="Recordatorios" />)
    expect(control()).toHaveAttribute('type', 'checkbox')
    expect(control()).not.toBeChecked()
  })

  it('el círculo es decorativo', () => {
    const { container } = render(<Switch label="Recordatorios" />)
    expect(container.querySelector('input + span')).toHaveAttribute('aria-hidden', 'true')
  })

  it('un clic en la pista lo activa y otro lo desactiva', async () => {
    const onChange = vi.fn()
    render(<Switch label="Recordatorios" onChange={onChange} />)
    await userEvent.click(control())
    expect(control()).toBeChecked()
    await userEvent.click(control())
    expect(control()).not.toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('un clic en el texto también lo cambia', async () => {
    render(<Switch label="Recordatorios" />)
    await userEvent.click(screen.getByText('Recordatorios'))
    expect(control()).toBeChecked()
  })

  it('Espacio lo cambia y Enter no', async () => {
    const onChange = vi.fn()
    render(<Switch label="Recordatorios" onChange={onChange} />)
    await userEvent.tab()
    expect(control()).toHaveFocus()
    await userEvent.keyboard(' ')
    expect(control()).toBeChecked()
    await userEvent.keyboard('{Enter}')
    expect(control()).toBeChecked()
    expect(onChange).toHaveBeenCalledTimes(1)
  })

  it('checked: manda quien lo usa; sin cambiar el valor, no se mueve', async () => {
    const onChange = vi.fn()
    render(<Switch label="Recordatorios" checked={false} onChange={onChange} />)
    await userEvent.click(control())
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(control()).not.toBeChecked()
  })

  it('checked con onChange: cambia cuando se guarda el valor nuevo', async () => {
    const onChange = vi.fn()
    render(<Controlled onChange={onChange} />)
    await userEvent.click(control())
    expect(control()).toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(true)
    await userEvent.click(control())
    expect(control()).not.toBeChecked()
    expect(onChange).toHaveBeenLastCalledWith(false)
  })

  it('defaultChecked: empieza activado y se puede cambiar', async () => {
    render(<Switch label="Recordatorios" defaultChecked />)
    expect(control()).toBeChecked()
    await userEvent.click(control())
    expect(control()).not.toBeChecked()
  })

  it('disabled: no se cambia, no avisa y Tab lo salta', async () => {
    const onChange = vi.fn()
    render(<Switch label="Recordatorios" disabled onChange={onChange} />)
    expect(control()).toBeDisabled()
    await userEvent.click(control())
    await userEvent.click(screen.getByText('Recordatorios'))
    await userEvent.tab()
    expect(control()).not.toHaveFocus()
    expect(control()).not.toBeChecked()
    expect(onChange).not.toHaveBeenCalled()
  })

  it('isChecked no existe: no compila y no activa nada', () => {
    // @ts-expect-error: el nombre es `checked`.
    render(<Switch label="Recordatorios" isChecked />)
    expect(control()).not.toBeChecked()
  })

  it('type y role no se pueden cambiar', () => {
    const forced = { type: 'text', role: 'button' }
    render(<Switch label="Recordatorios" {...(forced as object)} />)
    expect(control()).toHaveAttribute('type', 'checkbox')
  })

  it('className: va al contenedor, no a la pista', () => {
    const { container } = render(<Switch label="Recordatorios" className="max-w-sm" />)
    expect(container.firstElementChild).toHaveClass('max-w-sm')
    expect(control()).not.toHaveClass('max-w-sm')
  })

  it('el resto de atributos pasa al interruptor', () => {
    render(<Switch label="Recordatorios" id="recordatorios" name="reminders" value="si" />)
    expect(control()).toHaveAttribute('id', 'recordatorios')
    expect(control()).toHaveAttribute('name', 'reminders')
    expect(control()).toHaveAttribute('value', 'si')
  })
})
