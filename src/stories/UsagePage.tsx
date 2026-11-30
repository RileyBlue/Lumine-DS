// La página Datos/Uso: el último resumen de la skill ds-audit, que guarda metrics/metrics.json.
// Es documentación de Storybook, no un componente (ADR-009).
import { Badge, Card, type BadgeVariant } from '@/components'
import { Bars, How, Section, Table, cell, subtle } from './DataPage'
import { longDate, type Friction, type Grade, type GradeId, type Metrics, type Severity, type UsageAudit } from './metrics'

const points = 'Cada crítico suma 3 puntos, cada aviso 1 y cada info 0: A con 0 puntos; B, 1–2; C, 3–5; D, 6–9; E, 10–14; F, 15 o más.'

const grades: { id: GradeId; name: string; how: string }[] = [
  {
    id: 'usage',
    name: 'Uso de componentes',
    how: 'Componentes «general» que están en alguna pantalla, directamente o dentro de otro. A con el 90 % o más; B, 75 %; C, 60 %; D, 40 %; E, 20 %; F, menos.',
  },
  {
    id: 'handmade',
    name: 'Componentes frente a HTML a mano',
    how: 'Elementos del design system entre ellos y los hechos a mano de todas las pantallas, con los mismos tramos.',
  },
  {
    id: 'tokens',
    name: 'Tokens',
    how: `Clases y variables que apuntan a un token que no existe. ${points} No cuenta los valores escritos a mano.`,
  },
  {
    id: 'rules',
    name: 'Reglas de uso',
    how: `Lo que pasa los checks y se salta una regla de los contratos o de los tokens. ${points}`,
  },
  {
    id: 'duplicates',
    name: 'Duplicados',
    how: `HTML que hace la función de un componente que existe y componentes con el estilo pisado. ${points}`,
  },
  { id: 'global', name: 'Global', how: 'La media de las cinco (A vale 5 y F, 0), redondeada hacia abajo.' },
]

const gradeVariants: Record<Grade, BadgeVariant> = {
  A: 'success',
  B: 'success',
  C: 'warning',
  D: 'warning',
  E: 'error',
  F: 'error',
}

const severities: { id: Severity; name: string; variant: BadgeVariant; how: string }[] = [
  {
    id: 'critical',
    name: 'Críticos',
    variant: 'error',
    how: 'Afectan a quien usa la plataforma o rompen el design system.',
  },
  { id: 'warning', name: 'Avisos', variant: 'warning', how: 'Se saltan una regla de uso o repiten aspecto, pero funcionan.' },
  { id: 'info', name: 'Info', variant: 'info', how: 'Conviene saberlo y hoy no obliga a nada.' },
]

const frictions: Record<Friction, string> = {
  missing: 'Falta un componente',
  api: 'API confusa',
  docs: 'Falta documentación',
}

const categories: Record<GradeId, string> = {
  usage: 'Uso',
  handmade: 'HTML a mano',
  tokens: 'Tokens',
  rules: 'Reglas de uso',
  duplicates: 'Duplicados',
  global: 'Global',
}

type Item = UsageAudit['items'][number]

const owner = (item: Item) => item.component ?? item.piece ?? 'Sin nombre'
const where = (item: Item) => `${item.file}:${item.line}`
const itemKey = (item: Item) => `${where(item)}-${item.category}`

function GradeBadge({ grade }: { grade: Grade | null }) {
  return grade ? <Badge variant={gradeVariants[grade]}>{grade}</Badge> : <>Sin dato</>
}

/** La fricción: cada componente o pieza que falta, de más a menos hallazgos. */
function friction(items: Item[]) {
  const groups = new Map<string, { missing: boolean; items: Item[] }>()
  for (const item of items) {
    const name = owner(item)
    if (!groups.has(name)) groups.set(name, { missing: item.component === null, items: [] })
    groups.get(name)!.items.push(item)
  }
  return [...groups].sort(([a, x], [b, y]) => y.items.length - x.items.length || a.localeCompare(b))
}

export function UsagePage({ metrics }: { metrics?: Metrics }) {
  const audit = metrics?.dsAudit?.at(-1)

  return (
    // La página pinta su fondo: sin él, en modo oscuro el texto quedaría sobre el fondo del navegador.
    <div className="min-h-screen bg-background-neutral text-body text-text-neutral">
      <main className="mx-auto flex max-w-5xl flex-col gap-space-xl p-space-lg">
        <div className="flex flex-col gap-space-sm">
          <h1 className="text-heading">Uso</h1>
          <p className="text-text-neutral-subtle">
            Cómo se usa el design system en las pantallas, según la última auditoría de la skill ds-audit. El informe
            completo, con cómo se arreglaría cada hallazgo, está en docs/auditoria.md.
          </p>
          {audit && (
            <p className={subtle}>
              Última auditoría: {longDate(audit.date)}, sobre el commit {audit.commit}.
            </p>
          )}
        </div>

        {audit ? (
          <UsageContent audit={audit} />
        ) : (
          <p>No hay datos: todavía no se ha hecho ninguna auditoría con la skill ds-audit.</p>
        )}
      </main>
    </div>
  )
}

function UsageContent({ audit }: { audit: UsageAudit }) {
  const unused = (audit.components ?? []).filter((component) => !component.screens.length)

  return (
    <>
      <Section id="usage-grades" title="Nota por categoría">
        <Table label="Nota de cada categoría" columns={['Categoría', 'Nota', 'Cómo se calcula']}>
          {grades.map((grade) => (
            <tr key={grade.id}>
              <th scope="row" className={`${cell} text-label`}>
                {grade.name}
              </th>
              <td className={cell}>
                <GradeBadge grade={audit.grades[grade.id]} />
              </td>
              <td className={`${cell} text-text-neutral-subtle`}>{grade.how}</td>
            </tr>
          ))}
        </Table>
      </Section>

      <Section id="usage-screens" title="Uso por pantalla">
        <How>
          Los elementos del design system entre ellos y los hechos a mano. Es hecha a mano una etiqueta con color,
          borde, radio, sombra o letra propios, un control o algo que responde al ratón o al teclado, y un icono con
          color o medidas propias. Lo que solo coloca no cuenta. Cada etiqueta cuenta las veces que está escrita, no las
          que se pinta.
        </How>
        <Bars
          label="Porcentaje de cada pantalla hecho con el design system"
          max={100}
          points={audit.screens.map((screen) => ({
            label: screen.name,
            value: screen.percent,
            text: screen.percent === null ? 'Sin dato' : `${screen.percent} %`,
          }))}
        />
        <ul className="flex flex-col gap-space-2xs">
          {audit.screens.map((screen) => (
            <li key={screen.name}>
              <span className="text-label">{screen.name}:</span> {screen.ds} del design system y {screen.handmade}{' '}
              hechos a mano.
            </li>
          ))}
        </ul>
      </Section>

      <Section id="usage-components" title="Dónde se usa cada componente">
        {audit.components ? (
          <>
            <How>
              Cada vez que un componente está escrito en una pantalla o dentro de otro componente. Uno que va dentro de
              otro cuenta como usado en las pantallas que usan a ese otro. Las historias de Storybook no cuentan.
            </How>
            <Table
              label="Apariciones de cada componente"
              columns={['Componente', 'Veces', 'En pantallas', 'Dentro de otros', 'Dónde']}
            >
              {audit.components.map((component) => (
                <tr key={component.name}>
                  <th scope="row" className={`${cell} text-label`}>
                    {component.name}
                  </th>
                  <td className={cell}>{component.appearances}</td>
                  <td className={cell}>{component.inScreens}</td>
                  <td className={cell}>
                    {component.insideComponents}
                    {component.containedBy.length > 0 && ` (${component.containedBy.join(', ')})`}
                  </td>
                  <td className={cell}>
                    {component.places.length ? (
                      <ul className="flex flex-col gap-space-2xs">
                        {component.places.map((place) => (
                          <li key={place}>
                            <code>{place}</code>
                          </li>
                        ))}
                      </ul>
                    ) : (
                      'En ningún sitio'
                    )}
                  </td>
                </tr>
              ))}
            </Table>

            <Card title="Componentes que no se usan" headingLevel={3}>
              <div className="flex flex-col gap-space-sm">
                <How>
                  Los que no están en ninguna pantalla, ni directamente ni dentro de otro. Uno «general» sin usar es un
                  aviso; uno «specific», solo si falta en las pantallas para las que se pensó.
                </How>
                {unused.length ? (
                  <ul className="flex flex-wrap gap-space-sm">
                    {unused.map((component) => (
                      <li key={component.name}>
                        <Badge>{component.name}</Badge> <span className={subtle}>{component.scope ?? 'sin dato'}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p>Todos se usan en alguna pantalla.</p>
                )}
              </div>
            </Card>
          </>
        ) : (
          <p>Sin dato: esta auditoría no guardó dónde se usa cada componente.</p>
        )}
      </Section>

      <Section id="usage-severity" title="Hallazgos por gravedad">
        <How>
          Cada hallazgo se comprobó abriendo su archivo. La gravedad no baja porque esté en una pantalla que no se
          cambia.
        </How>
        {severities.map((severity) => {
          const items = audit.items.filter((item) => item.severity === severity.id)
          return (
            <Card
              key={severity.id}
              title={`${severity.name}: ${audit.findings[severity.id]}`}
              headingLevel={3}
              description={severity.how}
            >
              {items.length ? (
                <ul className="flex flex-col gap-space-sm">
                  {items.map((item) => (
                    <li key={itemKey(item)} className="flex flex-col gap-space-2xs">
                      <span>
                        <Badge variant={severity.variant} size="sm">
                          {categories[item.category]}
                        </Badge>{' '}
                        <span className="text-label">{owner(item)}</span> · <code>{where(item)}</code>
                      </span>
                      {item.problem && <span className="text-text-neutral-subtle">{item.problem}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p>Ninguno.</p>
              )}
            </Card>
          )
        })}
      </Section>

      <Section id="usage-friction" title="Fricción">
        <How>
          Los componentes y las piezas que faltan, de más a menos hallazgos. Cada hallazgo dice por qué pasó: falta un
          componente que haga esa función, la API del componente es confusa o falta documentación sobre cuándo y cómo
          usarlo.
        </How>
        <Table label="Fricción de cada componente o pieza" columns={['Componente o pieza', 'Hallazgos', 'Tipo de cada uno']}>
          {friction(audit.items).map(([name, group]) => (
            <tr key={name}>
              <th scope="row" className={`${cell} text-label`}>
                {group.missing ? `Falta: ${name}` : name}
              </th>
              <td className={cell}>{group.items.length}</td>
              <td className={cell}>
                <ul className="flex flex-col gap-space-2xs">
                  {group.items.map((item) => (
                    <li key={itemKey(item)}>
                      {frictions[item.friction]} <span className={subtle}>({where(item)})</span>
                    </li>
                  ))}
                </ul>
              </td>
            </tr>
          ))}
        </Table>
      </Section>
    </>
  )
}
