// Check «contracts»: cada componente tiene un contrato que cumple contracts/contract.schema.json y
// coincide con el código, usa tokens que existen, está exportado y tiene su prueba de lógica.
import Ajv from 'ajv'
import { listTokens } from '../token-classes.mjs'
import {
  components,
  contracts,
  contractValues,
  declaredProps,
  destructuredProps,
  exists,
  literalValues,
  parse,
  problem,
  read,
  readJson,
  ts,
} from './lib.mjs'

/** Un error del validador, en español. */
function explain({ instancePath, keyword, params, message }) {
  const where = instancePath || 'el contrato'
  if (keyword === 'additionalProperties') return `${where}: el esquema no tiene el campo «${params.additionalProperty}»`
  if (keyword === 'required') return `${where}: falta el campo obligatorio «${params.missingProperty}»`
  if (keyword === 'enum') return `${where}: valor no aceptado; el esquema admite ${params.allowedValues.join(', ')}`
  return `${where}: ${message}`
}

function exportedNames() {
  const source = parse('src/components/index.ts')
  return new Set(
    source.statements
      .filter((node) => ts.isExportDeclaration(node) && !node.isTypeOnly && node.exportClause)
      .flatMap((node) =>
        node.exportClause.elements
          .filter((item) => !item.isTypeOnly && node.moduleSpecifier?.text === `./${item.name.text}`)
          .map((item) => item.name.text),
      ),
  )
}

export function run() {
  // `strict: false`: el esquema usa if/then sin repetir el tipo, y eso es válido.
  const validate = new Ajv({ allErrors: true, strict: false }).compile(readJson('contracts/contract.schema.json'))
  const tokens = new Set(listTokens(readJson('tokens/tokens.json')).map((token) => token.path.join('.')))
  const all = contracts()
  const names = components()
  const exported = exportedNames()
  const problems = []

  for (const { file, data } of all) {
    if (!names.includes(data.name)) problems.push(problem(null, `${file}: no hay un componente «${data.name}»`))
  }

  for (const name of names) {
    const report = (message) => problems.push(problem(name, message))
    const code = `src/components/${name}.tsx`
    const test = `src/components/${name}.test.tsx`

    if (!exported.has(name)) report(`${name} no se exporta en src/components/index.ts`)
    if (!exists(test)) report(`falta su prueba de lógica, ${test}`)
    else if (!/\b(it|test)(\.each\([\s\S]*?\))?\(/.test(read(test))) report(`${test} no tiene ninguna prueba`)

    const matching = all.filter((contract) => contract.data.name === name)
    if (matching.length !== 1) {
      report(matching.length ? `tiene ${matching.length} contratos` : 'no tiene contrato en contracts/')
      continue
    }
    const [{ file, data }] = matching
    if (!validate(data)) {
      for (const error of validate.errors) {
        if (error.keyword !== 'if') report(`${file}: ${explain(error)}`)
      }
      continue
    }
    if (data.file !== code) report(`${file}: «file» tiene que ser ${code}`)

    const source = parse(code)
    const declared = declaredProps(source)
    const destructured = destructuredProps(source, name)
    for (const prop of data.props.filter((item) => !item.inherited)) {
      if (!declared.has(prop.name) && !destructured.has(prop.name)) {
        report(`${file}: la prop \`${prop.name}\` no está en el código`)
        continue
      }
      const values = contractValues(prop.type)
      if (!values) continue
      const inCode = (declared.get(prop.name) ?? []).map((type) => literalValues(source, type)).find(Boolean)
      if (!inCode || [...inCode].sort().join() !== [...values].sort().join()) {
        report(`${file}: los valores de \`${prop.name}\` no son los del código (${inCode?.join(', ') ?? 'no son fijos'})`)
      }
    }
    for (const prop of declared.keys()) {
      if (!data.props.some((item) => item.name === prop)) report(`${file}: falta la prop \`${prop}\`, que está en el código`)
    }
    for (const token of data.tokens) {
      if (!tokens.has(token)) report(`${file}: el token ${token} no existe en tokens/tokens.json`)
    }
  }
  return { problems, notes: [] }
}
