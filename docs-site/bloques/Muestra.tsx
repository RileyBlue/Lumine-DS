// La muestra visual de un token, pintada con su propia variable CSS: nunca con el valor copiado.
import { cssVariable, type Token } from './datos'

export function Muestra({ token }: { token: Token }) {
  const variable = cssVariable(token.path)
  const name = token.path.join('.')
  const box = 'inline-block size-6 shrink-0 rounded-radius-sm border border-border-neutral-strong'
  if (token.type === 'color') return <span aria-hidden="true" className={box} style={{ background: variable }} />
  if (token.type === 'shadow') {
    return <span aria-hidden="true" className={`${box} bg-background-neutral`} style={{ boxShadow: variable }} />
  }
  if (token.type === 'dimension' && /radius/.test(name)) {
    return <span aria-hidden="true" className={`${box} bg-background-neutral-strong`} style={{ borderRadius: variable }} />
  }
  if (token.type === 'dimension' && /font-size/.test(name)) {
    return (
      <span aria-hidden="true" style={{ fontSize: variable }}>
        Aa
      </span>
    )
  }
  if (token.type === 'dimension' && !/line-height|breakpoint/.test(name)) {
    return (
      <span aria-hidden="true" className="inline-block h-3 bg-background-brand" style={{ width: variable }} />
    )
  }
  if (token.type === 'fontWeight') {
    return (
      <span aria-hidden="true" style={{ fontWeight: variable }}>
        Aa
      </span>
    )
  }
  if (token.type === 'fontFamily') {
    return (
      <span aria-hidden="true" style={{ fontFamily: variable }}>
        Aa
      </span>
    )
  }
  return null
}
