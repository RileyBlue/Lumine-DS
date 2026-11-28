import type { InputHTMLAttributes } from 'react'

export interface SwitchProps extends Omit<InputHTMLAttributes<HTMLInputElement>, 'type' | 'role' | 'size' | 'children'> {
  /** Texto al lado del interruptor y su nombre. */
  label: string
}

export function Switch({ label, className = '', ...props }: SwitchProps) {
  return (
    <label className={['group inline-flex items-center gap-switch-gap has-disabled:cursor-not-allowed', className].join(' ')}>
      <span className="relative inline-flex shrink-0">
        {/* La pista es el propio control. Las alturas y anchos no tienen token (ADR-003). */}
        <input
          {...props}
          type="checkbox"
          role="switch"
          className={[
            'peer h-6 w-11 appearance-none rounded-switch-radius transition-colors disabled:cursor-not-allowed',
            'border-switch-border-width-default border-switch-track-border-neutral-strong bg-switch-track-background-neutral',
            'enabled:group-hover:bg-switch-track-background-neutral-hover',
            'enabled:checked:border-transparent enabled:checked:bg-switch-track-background-brand enabled:checked:group-hover:bg-switch-track-background-brand-hover',
            'disabled:bg-switch-track-background-neutral-disabled',
            'focus-visible:outline-switch-border-width-focus focus-visible:outline-offset-switch-focus-offset focus-visible:outline-switch-border-focus focus-visible:ring-switch-focus-outer focus-visible:ring-switch-border-focus-outer',
          ].join(' ')}
        />
        {/* El círculo cambia de lado y de color según la pista, sin que React tenga que saber su estado. */}
        <span
          aria-hidden="true"
          className={[
            'pointer-events-none absolute top-1/2 left-switch-padding size-4 -translate-y-1/2 rounded-switch-radius bg-current',
            'peer-checked:right-switch-padding peer-checked:left-auto',
            'text-switch-thumb-icon-neutral peer-enabled:peer-checked:text-switch-thumb-icon-brand-inverted peer-disabled:text-switch-thumb-icon-neutral-disabled',
          ].join(' ')}
        />
      </span>
      <span className="text-switch text-switch-text-neutral group-has-disabled:text-switch-text-neutral-disabled">
        {label}
      </span>
    </label>
  )
}
