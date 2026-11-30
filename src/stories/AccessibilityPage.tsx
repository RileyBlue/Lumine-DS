// La página Datos/Accesibilidad.
import { DataPage, How, ScoreCard, Section, Table, cell, subtle } from './DataPage'
import { scorePoints, scoreText, type Metrics, type RuleId } from './metrics'

const rules: { id: RuleId; name: string; how: string }[] = [
  {
    id: 'contrast',
    name: 'Contraste',
    how: 'Las parejas de color de sus tokens pasan «npm run contrast» y el complemento de Storybook no encuentra contraste insuficiente en sus historias.',
  },
  {
    id: 'keyboard',
    name: 'Teclado',
    how: 'Tiene historia Keyboard, sus pasos pasan en un navegador y el complemento no encuentra fallos de teclado.',
  },
  {
    id: 'name',
    name: 'Nombre accesible',
    how: 'El complemento no encuentra en sus historias ningún control sin nombre accesible.',
  },
  {
    id: 'screenReader',
    name: 'Lector de pantalla',
    how: 'Una persona lo escuchó con VoiceOver (la fecha está en docs/revisiones.json) y el complemento no encuentra otros fallos de lectura, como encabezados desordenados o imágenes sin texto alternativo.',
  },
]

export function AccessibilityPage({ metrics }: { metrics?: Metrics }) {
  return (
    <DataPage
      title="Accesibilidad"
      intro="Cuánto de las reglas de accesibilidad cumple cada componente. Lo que no se ha comprobado no cuenta como cumplido."
      metrics={metrics}
    >
      {(entry, history) => {
        const data = entry.accessibility
        if (!data) return null
        const incomplete = data.components.filter((component) => component.passed < component.total)

        return (
          <>
            <ScoreCard
              title="Nota de accesibilidad"
              headingLevel={2}
              area={entry.areas?.accessibility}
              unit="casillas cumplidas"
              how="Las casillas cumplidas de la tabla de abajo (cuatro por componente), sobre 10."
              points={scorePoints(history, (item) => item.areas?.accessibility)}
            />

            <Section id="a11y-rules" title="Nota por regla">
              <p className={subtle}>
                La quinta regla del proyecto, la zona táctil de 24 por 24 píxeles, no tiene nota porque ningún check la
                mide. Lo automático solo comprueba lo que recorren las historias.
              </p>
              <div className="grid gap-space-md md:grid-cols-2">
                {rules.map((rule) => (
                  <ScoreCard
                    key={rule.id}
                    title={rule.name}
                    area={data.rules[rule.id]}
                    unit="componentes la cumplen"
                    how={rule.how}
                    points={scorePoints(history, (item) => item.accessibility?.rules[rule.id])}
                  />
                ))}
              </div>
            </Section>

            <Section id="a11y-components" title="Nota por componente">
              <How>Las reglas que cumple el componente, de cuatro, sobre 10.</How>
              <Table
                label="Accesibilidad de cada componente, regla por regla"
                columns={['Componente', ...rules.map((rule) => rule.name), 'Nota']}
              >
                {data.components.map((component) => (
                  <tr key={component.name}>
                    <th scope="row" className={`${cell} text-label`}>
                      {component.name}
                    </th>
                    {rules.map((rule) => {
                      const result = component.rules[rule.id]
                      return (
                        <td
                          key={rule.id}
                          title={result.ok ? undefined : `Falta:\n${result.missing.join('\n')}`}
                          className={`${cell} text-center`}
                        >
                          <span aria-hidden="true">{result.ok ? '✅' : '❌'}</span>
                          <span className="sr-only">{result.ok ? 'Cumple' : 'No cumple'}</span>
                        </td>
                      )
                    })}
                    <td className={cell}>{scoreText(component.score)}</td>
                  </tr>
                ))}
              </Table>
            </Section>

            <Section id="a11y-missing" title="Qué falta">
              {!incomplete.length && !data.elsewhere.length && <p>No falta nada de lo que se comprueba.</p>}
              {incomplete.map((component) => (
                <div key={component.name} className="flex flex-col gap-space-xs">
                  <h3 className="text-label">{component.name}</h3>
                  <ul className="flex flex-col gap-space-2xs">
                    {rules.flatMap((rule) =>
                      component.rules[rule.id].missing.map((text) => (
                        <li key={`${rule.id}-${text}`}>
                          <span className="text-text-neutral-subtle">{rule.name}:</span> {text}
                        </li>
                      )),
                    )}
                  </ul>
                </div>
              ))}
              {data.elsewhere.length > 0 && (
                <div className="flex flex-col gap-space-xs">
                  <h3 className="text-label">Fuera de los componentes (no cambia ninguna nota)</h3>
                  <ul className="flex flex-col gap-space-2xs">
                    {data.elsewhere.map((text) => (
                      <li key={text}>{text}</li>
                    ))}
                  </ul>
                </div>
              )}
            </Section>
          </>
        )
      }}
    </DataPage>
  )
}
