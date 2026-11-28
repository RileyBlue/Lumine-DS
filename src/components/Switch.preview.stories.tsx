// Vista previa provisional de Switch, para aprobar su aspecto antes de construirlo.
// Se borra al construir el componente (skill ds-component-creator, paso 6).
import type { Meta, StoryObj } from '@storybook/react-vite'

const meta = {
  title: 'Vista previa/Switch',
} satisfies Meta

export default meta
type Story = StoryObj<typeof meta>

type State = 'rest' | 'hover' | 'focus' | 'disabled'

const columns: { state: State; name: string }[] = [
  { state: 'rest', name: 'Reposo' },
  { state: 'hover', name: 'Puntero encima' },
  { state: 'focus', name: 'Foco' },
  { state: 'disabled', name: 'Desactivado' },
]

const border = 'border-switch-border-width-default border-switch-track-border-neutral-strong'

// Cada estado se pinta fijo, con las clases que usará el componente, sin sus prefijos.
const track: Record<'off' | 'on', Record<State, string>> = {
  off: {
    rest: `${border} bg-switch-track-background-neutral`,
    hover: `${border} bg-switch-track-background-neutral-hover`,
    focus: `${border} bg-switch-track-background-neutral`,
    disabled: `${border} bg-switch-track-background-neutral-disabled`,
  },
  on: {
    rest: 'border-switch-border-width-default border-transparent bg-switch-track-background-brand',
    hover: 'border-switch-border-width-default border-transparent bg-switch-track-background-brand-hover',
    focus: 'border-switch-border-width-default border-transparent bg-switch-track-background-brand',
    disabled: `${border} bg-switch-track-background-neutral-disabled`,
  },
}

const focusRing =
  'outline-switch-border-width-focus outline-offset-switch-focus-offset outline-switch-border-focus ring-switch-focus-outer ring-switch-border-focus-outer'

function Mock({ checked, state }: { checked: boolean; state: State }) {
  const disabled = state === 'disabled'
  const thumbColor = disabled
    ? 'text-switch-thumb-icon-neutral-disabled'
    : checked
      ? 'text-switch-thumb-icon-brand-inverted'
      : 'text-switch-thumb-icon-neutral'

  return (
    <label className="inline-flex items-center gap-switch-gap">
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          role="switch"
          checked={checked}
          disabled={disabled}
          readOnly
          tabIndex={-1}
          className={[
            'pointer-events-none h-6 w-11 appearance-none rounded-switch-radius',
            track[checked ? 'on' : 'off'][state],
            state === 'focus' ? focusRing : '',
          ].join(' ')}
        />
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute top-1/2 size-4 -translate-y-1/2 rounded-switch-radius bg-current',
            checked ? 'right-switch-padding' : 'left-switch-padding',
            thumbColor,
          ].join(' ')}
        />
      </span>
      <span className={['text-switch', disabled ? 'text-switch-text-neutral-disabled' : 'text-switch-text-neutral'].join(' ')}>
        Recordatorios de las clases
      </span>
    </label>
  )
}

export const States: Story = {
  render: () => (
    <div className="grid w-max grid-cols-5 items-center gap-space-xl p-space-lg">
      <span />
      {columns.map((column) => (
        <span key={column.state} className="text-caption text-text-neutral-subtle">
          {column.name}
        </span>
      ))}
      {[false, true].map((checked) => (
        <div key={String(checked)} className="contents">
          <span className="text-caption text-text-neutral-subtle">{checked ? 'Activado' : 'Apagado'}</span>
          {columns.map((column) => (
            <Mock key={column.state} checked={checked} state={column.state} />
          ))}
        </div>
      ))}
    </div>
  ),
}
