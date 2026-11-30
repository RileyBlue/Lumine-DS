// Bloque TokensDelComponente: cada token del contrato, el semántico al que apunta y el primitivo del que sale.
import { Pendiente, Tabla, cell, subtle } from '../layout/piezas'
import { contractOf, listTokens, showValue, tokenChain, tokenClasses, tokenTree, tokensDoc, type Token } from './datos'
import { Muestra } from './Muestra'

function Nombre({ token, clase }: { token: Token | null; clase?: string[] }) {
  if (!token) return <>—</>
  return (
    <span className="flex flex-col gap-space-2xs">
      <code className="text-caption">{token.path.join('.')}</code>
      {clase?.length ? <span className={subtle}>Clase: {clase.join(', ')}</span> : null}
    </span>
  )
}

export function TokensDelComponente({ componente }: { componente: string }) {
  const contract = contractOf(componente)
  if (!contract) return <Pendiente>No hay contrato de {componente} en contracts/.</Pendiente>
  if (!contract.tokens.length) return <Pendiente>El contrato de {componente} no nombra ningún token.</Pendiente>
  const tokens = listTokens(tokenTree())
  const classes = tokenClasses(tokensDoc())
  const missing = contract.tokens.filter((name) => !tokenChain(name, tokens).component)

  return (
    <div className="flex flex-col gap-space-sm">
      <Tabla
        etiqueta={`Tokens de ${componente}`}
        columnas={['Token de componente', 'Token semántico', 'Token primitivo y valor']}
      >
        {contract.tokens
          .filter((name) => !missing.includes(name))
          .map((name) => {
            const chain = tokenChain(name, tokens)
            const last = chain.primitive ?? chain.semantic
            return (
              <tr key={name}>
                <th scope="row" className={`${cell} text-body`}>
                  <Nombre token={chain.component} clase={classes.get(name)} />
                </th>
                <td className={cell}>
                  <Nombre token={chain.semantic} />
                </td>
                <td className={cell}>
                  <span className="flex items-center gap-space-sm">
                    {last && <Muestra token={last} />}
                    <span className="flex flex-col gap-space-2xs">
                      <Nombre token={chain.primitive} />
                      {last && !String(last.value).startsWith('{') && (
                        <span className={subtle}>{showValue(last.value)}</span>
                      )}
                    </span>
                  </span>
                </td>
              </tr>
            )
          })}
      </Tabla>
      {missing.length > 0 && (
        <Pendiente>El contrato nombra tokens que no están en tokens/tokens.json: {missing.join(', ')}.</Pendiente>
      )}
    </div>
  )
}
