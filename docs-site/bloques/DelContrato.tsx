// Bloque DelContrato: un campo del contrato de un componente, leído de contracts/ al compilar.
import type { ReactNode } from 'react'
import { Card } from '@/components'
import { Lista, Numero, Pendiente, Tabla, Texto, cell, subtle } from '../layout/piezas'
import {
  a11yRule,
  agentsMd,
  componentNames,
  contractOf,
  figmaComponents,
  figmaMapRows,
  figmaMap,
  sourceOf,
  typicalErrors,
  type A11yRule,
  type Contract,
} from './datos'

export type Campo =
  | 'purpose'
  | 'usar'
  | 'anatomy'
  | 'props'
  | 'guidelines'
  | 'buenasPracticas'
  | 'content'
  | 'a11y'

const GUIDE = 'https://github.com/RileyBlue/Lumine-DS/blob/main/docs/accesibilidad.md'
const rules: { id: A11yRule; name: string; anchor: string }[] = [
  { id: 'contrast', name: 'Contraste', anchor: '1-contraste' },
  { id: 'keyboard', name: 'Teclado y foco visible', anchor: '2-navegación-por-teclado' },
  { id: 'name', name: 'Nombre accesible', anchor: '3-nombre-accesible' },
  { id: 'screenReader', name: 'Lector de pantalla', anchor: '4-lectura-con-lector-de-pantalla' },
]

const show = (value: unknown) => (value === null || value === undefined || value === '' ? '—' : String(value))

function Purpose({ contract }: { contract: Contract }) {
  return (
    <div className="flex flex-col gap-space-sm rounded-radius-lg bg-background-brand-subtle p-space-lg">
      <h1 className="text-display">{contract.name}</h1>
      <p className="text-title">
        <Texto>{contract.purpose}</Texto>
      </p>
    </div>
  )
}

function Usar({ contract }: { contract: Contract }) {
  return (
    <div className="grid gap-space-lg md:grid-cols-2">
      <div className="flex flex-col gap-space-xs">
        <h3 className="text-label">Úsalo para</h3>
        <Lista>
          <li>{contract.purpose}</li>
        </Lista>
      </div>
      <div className="flex flex-col gap-space-xs">
        <h3 className="text-label">Nunca lo uses para</h3>
        {contract.neverUseFor.length ? (
          <Lista>
            {contract.neverUseFor.map((text) => (
              <li key={text}>
                <Texto>{text}</Texto>
              </li>
            ))}
          </Lista>
        ) : (
          <Pendiente>El contrato no tiene `neverUseFor`.</Pendiente>
        )}
      </div>
    </div>
  )
}

function Anatomy({ contract }: { contract: Contract }) {
  const marked = /data-part=/.test(sourceOf(contract.name) ?? '')
  return (
    <div className="flex flex-col gap-space-md">
      {!marked && (
        <Pendiente>
          El componente en vivo con el número de cada parte encima: su código no marca dónde está cada parte (con un
          atributo como data-part).
        </Pendiente>
      )}
      <Tabla etiqueta={`Partes de ${contract.name}`} columnas={['N.º', 'Parte', 'Descripción']}>
        {contract.anatomy.map((part, index) => (
          <tr key={part.part}>
            <td className={cell}>
              <Numero n={index + 1} />
              <span className="sr-only">{index + 1}</span>
            </td>
            <th scope="row" className={`${cell} text-label`}>
              <code>{part.part}</code>
              <span className={`block ${subtle}`}>
                {part.element}
                {part.optional ? ' · opcional' : ''}
              </span>
            </th>
            <td className={cell}>
              <Texto>{part.description}</Texto>
            </td>
          </tr>
        ))}
      </Tabla>
    </div>
  )
}

function Props({ contract }: { contract: Contract }) {
  const rows = figmaMapRows(figmaMap(), contract.name) ?? []
  const saved = figmaComponents()?.components.find((item) => item.name === contract.name)
  return (
    <div className="flex flex-col gap-space-md">
      <Tabla
        etiqueta={`Props y propiedades de Figma de ${contract.name}`}
        columnas={['Nombre', 'Tipo o valores', 'Por defecto', 'Descripción', 'De dónde sale']}
      >
        {contract.props.map((prop) => (
          <tr key={`code-${prop.name}`}>
            <th scope="row" className={`${cell} text-label`}>
              <code>{prop.name}</code>
              {prop.required && <span className={`block ${subtle}`}>obligatoria</span>}
            </th>
            <td className={cell}>
              <code>{prop.type}</code>
            </td>
            <td className={cell}>
              <code>{show(prop.default)}</code>
            </td>
            <td className={cell}>
              <Texto>{prop.description}</Texto>
              {prop.inherited && <span className={`block ${subtle}`}>Heredada de HTML</span>}
            </td>
            <td className={`${cell} ${subtle}`}>contracts/{contract.name.toLowerCase()}.json</td>
          </tr>
        ))}
        {rows.map((row) => {
          const property = saved?.properties.find((item) => item.name === row.name)
          return (
            <tr key={`figma-${row.name}-${row.type}`}>
              <th scope="row" className={`${cell} text-label`}>
                <code>{row.name}</code>
                <span className={`block ${subtle}`}>Figma · {row.type}</span>
              </th>
              <td className={cell}>{row.values.length ? <code>{row.values.join(' | ')}</code> : '—'}</td>
              <td className={cell}>{property ? <code>{show(property.default)}</code> : '—'}</td>
              <td className={cell}>{row.prop === '—' ? 'Solo existe en Figma.' : <>De la prop <code>{row.prop}</code>.</>}</td>
              <td className={`${cell} ${subtle}`}>
                docs/figma-map.md{property ? ' y figma/components.json' : ''}
              </td>
            </tr>
          )
        })}
      </Tabla>
      {!rows.length && <Pendiente>docs/figma-map.md no tiene las propiedades de Figma de {contract.name}.</Pendiente>}
      {rows.length > 0 && !saved && (
        <Pendiente>
          {contract.name} no está en Figma todavía: sus propiedades salen del mapa y no tienen valor por defecto
          (figma/components.json).
        </Pendiente>
      )}
    </div>
  )
}

function Guidelines({ contract }: { contract: Contract }) {
  return (
    <div className="flex flex-col gap-space-md">
      <div className="grid gap-space-md md:grid-cols-2">
        {contract.guidelines.do.map((text) => (
          <Card key={text}>
            <div className="flex flex-col gap-space-sm">
              <Pendiente>Ejemplo visual de esta pauta.</Pendiente>
              <div className="flex flex-col gap-space-2xs rounded-radius-md bg-background-success-subtle p-space-sm text-text-success">
                <strong className="text-label">Do</strong>
                <span>
                  <Texto>{text}</Texto>
                </span>
              </div>
            </div>
          </Card>
        ))}
      </div>
      <Pendiente>
        Don&apos;t: las guidelines del contrato solo tienen lo que sí se hace (`do`). Lo que no se hace está en «Cuándo
        usarlo y cuándo no».
      </Pendiente>
    </div>
  )
}

function BuenasPracticas({ contract }: { contract: Contract }) {
  const contracts = componentNames().map((name) => contractOf(name)!)
  const errors = typicalErrors(agentsMd(), contract.name, contracts)
  const combinations = contract.guidelines.combinations ?? []
  return (
    <div className="grid gap-space-lg md:grid-cols-2">
      <div className="flex flex-col gap-space-xs">
        <h3 className="text-label">Con otros componentes</h3>
        {combinations.length ? (
          <Lista>
            {combinations.map((item) => (
              <li key={item.with}>
                <strong>{item.with}:</strong> <Texto>{item.guidance}</Texto>
              </li>
            ))}
          </Lista>
        ) : (
          <Pendiente>El contrato no dice cómo se combina con otros componentes.</Pendiente>
        )}
      </div>
      <div className="flex flex-col gap-space-xs">
        <h3 className="text-label">Errores típicos</h3>
        {errors.length ? (
          <Lista>
            {errors.map((text) => (
              <li key={text}>
                <Texto>{text}</Texto>
              </li>
            ))}
          </Lista>
        ) : (
          <p>Ninguno de AGENTS.md le aplica.</p>
        )}
      </div>
    </div>
  )
}

function Content({ contract }: { contract: Contract }) {
  if (!contract.content.length) return <Pendiente>El contrato no tiene reglas de escritura (`content`).</Pendiente>
  return (
    <div className={contract.content.length > 2 ? 'grid gap-space-md md:grid-cols-3' : 'flex flex-col gap-space-md'}>
      {contract.content.map((item) => (
        <div key={item.rule} className="flex flex-col gap-space-xs">
          <p className="text-label">
            <Texto>{item.rule}</Texto>
          </p>
          <Lista>
            <li>
              <span className="text-text-success">Así sí:</span> «{item.correct}»
            </li>
            <li>
              <span className="text-text-error">Así no:</span> «{item.incorrect}»
            </li>
          </Lista>
        </div>
      ))}
    </div>
  )
}

function A11y({ contract }: { contract: Contract }) {
  const keyboard = (contract.a11y.keyboard as ({ key: string; action: string } | string)[]).map((item) =>
    typeof item === 'string' ? item : `${item.key}: ${item.action}`,
  )
  const grouped = Object.fromEntries(rules.map((rule) => [rule.id, [] as string[]])) as Record<A11yRule, string[]>
  grouped.keyboard.push(...keyboard)
  const others: string[] = []
  for (const note of contract.a11y.notes) {
    const rule = a11yRule(note)
    if (rule) grouped[rule].push(note)
    else others.push(note)
  }
  return (
    <div className="flex flex-col gap-space-sm">
      <p className={subtle}>
        Rol: <code>{contract.a11y.role}</code>. Las reglas están en la{' '}
        <a href={GUIDE} className="text-text-brand underline">
          guía de accesibilidad
        </a>
        .
      </p>
      <Tabla etiqueta={`Accesibilidad de ${contract.name}`} columnas={['Regla', 'Qué dice el contrato']}>
        {rules.map((rule) => (
          <tr key={rule.id}>
            <th scope="row" className={`${cell} text-label`}>
              <a href={`${GUIDE}#${rule.anchor}`} className="text-text-brand underline">
                {rule.name}
              </a>
            </th>
            <td className={cell}>
              {grouped[rule.id].length ? (
                <Lista>
                  {grouped[rule.id].map((note) => (
                    <li key={note}>
                      <Texto>{note}</Texto>
                    </li>
                  ))}
                </Lista>
              ) : (
                <Pendiente>El contrato no dice nada de esta regla.</Pendiente>
              )}
            </td>
          </tr>
        ))}
        {others.length > 0 && (
          <tr>
            <th scope="row" className={`${cell} text-label`}>
              Otras notas
            </th>
            <td className={cell}>
              <Lista>
                {others.map((note) => (
                  <li key={note}>
                    <Texto>{note}</Texto>
                  </li>
                ))}
              </Lista>
            </td>
          </tr>
        )}
      </Tabla>
    </div>
  )
}

const views: Record<Campo, (props: { contract: Contract }) => ReactNode> = {
  purpose: Purpose,
  usar: Usar,
  anatomy: Anatomy,
  props: Props,
  guidelines: Guidelines,
  buenasPracticas: BuenasPracticas,
  content: Content,
  a11y: A11y,
}

export function DelContrato({ componente, campo }: { componente: string; campo: Campo }) {
  const contract = contractOf(componente)
  if (!contract) return <Pendiente>No hay contrato de {componente} en contracts/.</Pendiente>
  const View = views[campo]
  return <View contract={contract} />
}
