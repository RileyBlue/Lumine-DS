// Bloque GaleriaDeComponentes: una vista previa de cada componente, con su nombre, que lleva a su página.
import { Card } from '@/components'
import { Pendiente } from '../layout/piezas'
import { STORYBOOK, componentNames, storiesOf, storyId } from './datos'

/** La historia sola, sin los paneles de Storybook: solo para mirarla. */
const previewUrl = (id: string) => `${STORYBOOK}iframe.html?id=${id}&viewMode=story`

export function GaleriaDeComponentes() {
  const names = [...componentNames()].sort((a, b) => a.localeCompare(b))
  return (
    <ul aria-label="Componentes" className="grid gap-docs-dentro sm:grid-cols-2">
      {names.map((name) => {
        const id = storyId(storiesOf(name), 'Default')
        return (
          <li key={name}>
            <Card
              headingLevel={2}
              title={
                <a href={`#/componentes/${name.toLowerCase()}`} className="text-text-brand underline">
                  {name}
                </a>
              }
            >
              {id ? (
                // La vista previa es decorativa: el nombre de arriba es el enlace.
                <iframe
                  title={`Vista previa de ${name}`}
                  src={previewUrl(id)}
                  loading="lazy"
                  tabIndex={-1}
                  aria-hidden="true"
                  className="pointer-events-none h-40 w-full rounded-radius-md border border-docs-linea"
                />
              ) : (
                <Pendiente>{name} no tiene la historia «Default».</Pendiente>
              )}
            </Card>
          </li>
        )
      })}
    </ul>
  )
}
