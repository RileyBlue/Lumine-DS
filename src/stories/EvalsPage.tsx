// La página Datos/Evals. Es documentación de Storybook: sus barras no son un componente (ADR-009).
import { Fragment } from 'react'
import { Badge, Card } from '@/components'
import {
  blockConsistency,
  byModel,
  countAttempts,
  figures,
  formatPercent,
  formatSeconds,
  formatUsd,
  mostFailed,
  type Attempt,
  type Block,
  type Prompt,
  type Results,
} from './evals'

const blocks: { id: Block; name: string; branch: string }[] = [
  { id: 'before', name: 'Antes', branch: 'antes' },
  { id: 'after', name: 'Después', branch: 'main' },
]

type Segment = 'passed' | 'failed' | 'pending'

const segments: Record<Segment, { name: string; look: string }> = {
  passed: { name: 'Acierta', look: 'border-border-success bg-background-success' },
  failed: { name: 'No acierta', look: 'border-border-error bg-background-error-subtle' },
  pending: { name: 'Sin revisar o sin pasar', look: 'border-dashed border-border-neutral-strong bg-background-neutral' },
}

/** Un tramo por intento. Va oculta al lector de pantalla: el texto de al lado dice lo mismo. */
function Bar({ total, passed, reviewed }: { total: number; passed: number; reviewed: number }) {
  return (
    <div aria-hidden="true" className="flex flex-1 gap-space-2xs">
      {Array.from({ length: total }, (_, index) => {
        const segment: Segment = index < passed ? 'passed' : index < reviewed ? 'failed' : 'pending'
        return (
          <span
            key={index}
            data-segment={segment}
            className={`h-4 flex-1 rounded-radius-sm border-width-default ${segments[segment].look}`}
          />
        )
      })}
    </div>
  )
}

/** El texto de un checklist usa `comillas invertidas` para el código. */
function Text({ children }: { children: string }) {
  return children
    .split('`')
    .map((part, index) => (index % 2 ? <code key={index}>{part}</code> : <Fragment key={index}>{part}</Fragment>))
}

/** «∞» es un símbolo: al lector de pantalla se le dice qué significa. */
function Value({ children }: { children: string }) {
  if (children !== '∞') return children
  return (
    <>
      <span aria-hidden="true">∞</span>
      <span className="sr-only">Infinito, porque ningún intento acierta</span>
    </>
  )
}

function PromptCard({ prompt, results }: { prompt: Prompt; results: Results }) {
  const counts = blocks.map((block) => ({ ...block, ...countAttempts(results[block.id], prompt.id) }))
  const total = results.runsPerPrompt

  return (
    <Card title={prompt.title} headingLevel={2} description={prompt.task || undefined}>
      <div className="flex flex-col gap-space-md">
        {counts.every((block) => !block.run) && (
          <p>
            <Badge>Sin pasar</Badge>
          </p>
        )}
        {counts.map((block) => (
          <div key={block.id} className="flex flex-col gap-space-2xs">
            <div className="flex items-center gap-space-md">
              <span className="w-20 text-label">{block.name}</span>
              <Bar total={total} passed={block.passed} reviewed={block.reviewed} />
              <span className="w-20 text-right text-label">
                <span className="sr-only">Aciertos: </span>
                {block.reviewed ? `${block.passed} de ${total}` : '—'}
              </span>
            </div>
            <p className="text-caption text-text-neutral-subtle">
              {block.run
                ? `${block.run} de ${total} pasados · ${block.reviewed} de ${total} revisados`
                : 'No se ha pasado ninguno.'}
            </p>
          </div>
        ))}
      </div>
    </Card>
  )
}

function ModelComparison({ attempts }: { attempts: Attempt[] }) {
  const models = byModel(attempts)
  if (!models.length) return <>—</>
  if (models.length === 1) return <>Solo se ha usado {models[0].model}: no hay con qué comparar.</>
  return (
    <ul className="flex flex-col gap-space-2xs">
      {models.map((item, index) => (
        <li key={item.model}>
          {item.model}
          {index === 0 && ' (el más barato)'}: acierta {item.passed} de {item.reviewed}, {formatUsd(item.meanCost)} por
          intento, <Value>{formatUsd(item.costPerPass)}</Value> por acierto.
        </li>
      ))}
    </ul>
  )
}

function BlockCard({ block, results, prompts }: { block: (typeof blocks)[number]; results: Results; prompts: Prompt[] }) {
  const attempts = results[block.id]
  const total = figures(attempts)
  const planned = results.runsPerPrompt * results.prompts.length
  const rows = [
    ['Aciertos', total.reviewed ? `${total.passed} de ${total.reviewed} revisados` : 'Ninguno revisado'],
    ['Intentos revisados', `${total.reviewed} de ${planned}`],
    ['Tiempo medio', formatSeconds(total.meanSeconds)],
    ['Coste medio (estimado)', formatUsd(total.meanCost)],
    ['Coste por intento que acierta (estimado)', formatUsd(total.costPerPass)],
    ['Consistencia', formatPercent(blockConsistency(attempts, prompts))],
  ]

  return (
    <Card title={`${block.name} · rama ${block.branch}`} headingLevel={3}>
      <dl className="flex flex-col gap-space-sm">
        {rows.map(([term, value]) => (
          <div key={term} className="flex justify-between gap-space-md">
            <dt className="text-text-neutral-subtle">{term}</dt>
            <dd className="text-right">
              <Value>{value}</Value>
            </dd>
          </div>
        ))}
        <div className="flex flex-col gap-space-2xs">
          <dt className="text-text-neutral-subtle">Comparación con el modelo más barato</dt>
          <dd>
            <ModelComparison attempts={attempts} />
          </dd>
        </div>
      </dl>
    </Card>
  )
}

export interface EvalsPageProps {
  /** Lo que hay en evals/resultados.json. Falta en las copias sin la carpeta evals/. */
  results?: Results
  /** Los archivos de evals/prompts/. */
  prompts: Prompt[]
}

export function EvalsPage({ results, prompts }: EvalsPageProps) {
  // Salen todos los encargos de los resultados, tengan o no archivo y se hayan pasado o no.
  const all = (results?.prompts ?? []).map(
    (id) => prompts.find((prompt) => prompt.id === id) ?? { id, title: id, task: '', checklist: [] },
  )

  return (
    // La página pinta su fondo: sin él, en modo oscuro el texto quedaría sobre el fondo del navegador.
    <div className="min-h-screen bg-background-neutral text-body text-text-neutral">
      <main className="mx-auto flex max-w-3xl flex-col gap-space-xl p-space-lg">
        <div className="flex flex-col gap-space-sm">
          <h1 className="text-heading">Evals</h1>
          <p className="text-text-neutral-subtle">
            Cuántas veces acierta Claude con Lumine-DS, antes y después del design system. Solo cuentan los intentos
            revisados por una persona.
          </p>
        </div>

        {!results ? (
          <p>No hay datos: falta evals/resultados.json.</p>
        ) : (
          <>
            <ul aria-label="Leyenda de las barras" className="flex flex-wrap gap-space-lg text-caption">
              {Object.entries(segments).map(([id, segment]) => (
                <li key={id} className="flex items-center gap-space-xs">
                  <span aria-hidden="true" className={`size-4 rounded-radius-sm border-width-default ${segment.look}`} />
                  {segment.name}
                </li>
              ))}
            </ul>

            {all.map((prompt) => (
              <PromptCard key={prompt.id} prompt={prompt} results={results} />
            ))}

            <section aria-labelledby="evals-totals" className="flex flex-col gap-space-md">
              <h2 id="evals-totals" className="text-title">
                Total de cada bloque
              </h2>
              {blocks.map((block) => (
                <BlockCard key={block.id} block={block} results={results} prompts={all} />
              ))}
            </section>

            <section aria-labelledby="evals-failures" className="flex flex-col gap-space-md">
              <h2 id="evals-failures" className="text-title">
                Punto que más falla en cada encargo
              </h2>
              <dl className="flex flex-col gap-space-lg">
                {all.map((prompt) => {
                  const failed = mostFailed(results, prompt)
                  return (
                    <div key={prompt.id} className="flex flex-col gap-space-xs">
                      <dt className="text-label">{prompt.title}</dt>
                      {!failed.reviewed && <dd className="text-text-neutral-subtle">Sin intentos revisados.</dd>}
                      {failed.reviewed > 0 && !failed.points.length && (
                        <dd className="text-text-neutral-subtle">
                          {prompt.checklist.length ? 'Ningún punto ha fallado.' : 'Falta el checklist de este encargo.'}
                        </dd>
                      )}
                      {failed.points.map((point) => (
                        <dd key={point.number}>
                          <span className="text-text-neutral-subtle">
                            Punto {point.number}, falla en {failed.fails} de {failed.reviewed} intentos:{' '}
                          </span>
                          <Text>{point.text}</Text>
                        </dd>
                      ))}
                    </div>
                  )
                })}
              </dl>
            </section>
          </>
        )}
      </main>
    </div>
  )
}
