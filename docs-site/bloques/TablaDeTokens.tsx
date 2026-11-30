// Bloque TablaDeTokens: todos los tokens de un nivel, con su valor, su descripción, su clase y una muestra.
import { Pendiente, Tabla, Texto, cell, subtle } from '../layout/piezas'
import { listTokens, showValue, tokenClasses, tokenTree, tokensDoc } from './datos'
import { Muestra } from './Muestra'

export type Nivel = 'primitive' | 'semantic' | 'component'

const names: Record<Nivel, string> = { primitive: 'primitivos', semantic: 'semánticos', component: 'de componente' }

export function TablaDeTokens({ nivel, grupo }: { nivel: Nivel; grupo?: string }) {
  const classes = tokenClasses(tokensDoc())
  const prefix = [nivel, ...(grupo ? grupo.split('.') : [])].join('.')
  const tokens = listTokens(tokenTree()).filter((token) => `${token.path.join('.')}.`.startsWith(`${prefix}.`))
  if (!tokens.length) return <Pendiente>No hay tokens en {prefix} (tokens/tokens.json).</Pendiente>

  return (
    <Tabla
      etiqueta={`Tokens ${names[nivel]}${grupo ? ` de ${grupo}` : ''}`}
      columnas={['Token', 'Valor', 'Descripción', 'Clase de Tailwind', 'Muestra']}
    >
      {tokens.map((token) => {
        const name = token.path.join('.')
        const value = showValue(token.value)
        return (
          <tr key={name}>
            <th scope="row" className={`${cell} text-body`}>
              <code>{name}</code>
            </th>
            <td className={cell}>
              <code>{value}</code>
            </td>
            <td className={cell}>{token.description ? <Texto>{token.description}</Texto> : '—'}</td>
            <td className={cell}>
              {classes.get(name)?.length ? (
                <code>{classes.get(name)!.join(', ')}</code>
              ) : (
                <span className={subtle}>{nivel === 'primitive' ? 'No tiene: se usa a través de otros' : '—'}</span>
              )}
            </td>
            <td className={cell}>
              <Muestra token={token} />
            </td>
          </tr>
        )
      })}
    </Tabla>
  )
}
