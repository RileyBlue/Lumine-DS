// La página Datos/Preparación para IA.
import { Badge, Card } from '@/components'
import { DataPage, How, ScoreCard, Section, Table, cell } from './DataPage'
import { scorePoints, type Counts, type Metrics } from './metrics'

const groups: Record<string, string> = {
  agents:
    'AGENTS.md existe, las rutas y los enlaces que nombra existen, sus comandos están en package.json y recoge todos los ADR.',
  contracts:
    'Cada componente tiene un contrato sin fallos en el check «contracts»: cumple el esquema y coincide con el código.',
  propMap:
    'Cada prop propia de los contratos aparece en docs/prop-map.md y el check «prop-map» no encuentra nombres prohibidos.',
  skills:
    'Cada skill tiene nombre y descripción, las rutas y los enlaces que nombra existen y sus comandos están en package.json.',
  index:
    'docs/indice.json tiene todos los componentes y todo lo que nombra existe; AGENTS.md dice que se lee primero y su lista coincide con las partes del índice.',
}

const counted = ({ reviewed, passed }: Counts) => (reviewed ? `${passed} de ${reviewed}` : 'Sin pasar')

export function AiReadinessPage({ metrics }: { metrics?: Metrics }) {
  return (
    <DataPage
      title="Preparación para IA"
      intro="Dos preguntas: si un agente como Claude puede leer el design system y si, al hacer un encargo, lo usa bien."
      metrics={metrics}
    >
      {(entry, history) => {
        const data = entry.ai
        if (!data) return null

        return (
          <>
            <Section id="ai-readable" title="¿Puede leer el design system?">
              <ScoreCard
                title="Nota de lectura"
                area={entry.areas?.ai}
                unit="comprobaciones superadas"
                how="La media de los cinco grupos de abajo, sobre 10: cada grupo pesa lo mismo, tenga muchas comprobaciones o pocas. «Al día» quiere decir que lo que nombran existe; no se comprueba que lo que explican siga siendo cierto."
                points={scorePoints(history, (item) => item.areas?.ai)}
              />
              <div className="grid gap-space-md md:grid-cols-2">
                {data.readable.map((group) => (
                  <Card key={group.id} title={group.name} headingLevel={3}>
                    <div className="flex flex-col gap-space-sm">
                      <p className="text-heading">
                        {group.passed} de {group.total}
                      </p>
                      <How>{groups[group.id]}</How>
                      {group.missing.length ? (
                        <ul aria-label={`Qué falta en ${group.name}`} className="flex flex-col gap-space-2xs">
                          {group.missing.map((text) => (
                            <li key={text}>{text}</li>
                          ))}
                        </ul>
                      ) : (
                        <p>No falta nada.</p>
                      )}
                    </div>
                  </Card>
                ))}
              </div>
            </Section>

            <Section id="ai-usage" title="¿Lo usa bien?">
              {!data.evals ? (
                <p>Sin dato: falta evals/resultados.json.</p>
              ) : (
                <>
                  <ScoreCard
                    title="Nota de uso"
                    area={entry.areas?.evals}
                    unit="intentos aciertan"
                    how="Sale de evals/resultados.json: los intentos desde main que aciertan y revisó una persona, entre todos los previstos, sobre 10. Es la nota de Evals de la página de salud."
                    points={scorePoints(history, (item) => item.areas?.evals)}
                  />
                  <How>
                    En cada columna, los intentos que aciertan entre los revisados. Un encargo acierta con al menos 4 de
                    sus {data.evals.runsPerPrompt} intentos desde main (ADR-010). El detalle está en Datos › Evals.
                  </How>
                  <Table label="Resultado de cada encargo" columns={['Encargo', 'Antes', 'Desde main', 'Situación']}>
                    {data.evals.prompts.map((prompt) => (
                      <tr key={prompt.id}>
                        <th scope="row" className={`${cell} text-label`}>
                          {prompt.id}
                        </th>
                        <td className={cell}>{counted(prompt.before)}</td>
                        <td className={cell}>{counted(prompt.after)}</td>
                        <td className={cell}>
                          <Badge variant={prompt.meets ? 'success' : 'neutral'}>
                            {prompt.meets ? 'Acierta' : 'Todavía no'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </Table>
                </>
              )}
            </Section>
          </>
        )
      }}
    </DataPage>
  )
}
