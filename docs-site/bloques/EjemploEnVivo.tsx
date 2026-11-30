// Bloque EjemploEnVivo: la historia del componente en Storybook, incrustada con su panel de controles.
import { Pendiente } from '../layout/piezas'
import { storiesOf, storyId, storyUrl } from './datos'

export function EjemploEnVivo({ componente, historia }: { componente: string; historia: string }) {
  const id = storyId(storiesOf(componente), historia)
  if (!id) {
    return (
      <Pendiente>
        {componente} no tiene la historia «{historia}» en src/components/{componente}.stories.tsx.
      </Pendiente>
    )
  }
  const url = storyUrl(id)
  return (
    <div className="flex flex-col gap-space-sm">
      <iframe
        title={`${componente}: historia ${historia} en Storybook`}
        src={url}
        loading="lazy"
        className="h-150 w-full rounded-radius-md border border-border-neutral"
      />
      <a href={url.replace('&nav=0&panel=bottom', '')} target="_blank" rel="noreferrer" className="text-text-brand underline">
        Abrir en Storybook<span className="sr-only"> (se abre en otra pestaña)</span>
      </a>
    </div>
  )
}
