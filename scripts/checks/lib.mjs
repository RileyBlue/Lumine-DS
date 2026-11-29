// Lo que comparten los checks: leer archivos del proyecto y entender el código con TypeScript.
import { existsSync, readdirSync, readFileSync, writeFileSync } from 'node:fs'
import { dirname, join, posix } from 'node:path'
import { fileURLToPath } from 'node:url'
import ts from 'typescript'

export { ts }
export const root = join(dirname(fileURLToPath(import.meta.url)), '..', '..')
export const exists = (file) => existsSync(join(root, file))
export const read = (file) => readFileSync(join(root, file), 'utf8')
export const readJson = (file) => JSON.parse(read(file))
export const write = (file, text) => writeFileSync(join(root, file), text)
export const list = (folder) => (exists(folder) ? readdirSync(join(root, folder)).sort() : [])

/** Un problema encontrado. `target`: un componente, `screen:<nombre>`, `app` o null si afecta a todo. */
export const problem = (target, message) => ({ target, message })

const isSource = (file) => /\.tsx?$/.test(file) && !/\.(stories|test|d)\.tsx?$/.test(file)

/** Los nombres de los componentes: los archivos de src/components que no son historias ni pruebas. */
export const components = () =>
  list('src/components')
    .filter((file) => file.endsWith('.tsx') && isSource(file))
    .map((file) => file.slice(0, -'.tsx'.length))

export const screens = () =>
  list('src/screens')
    .filter((file) => file.endsWith('.tsx') && isSource(file))
    .map((file) => file.slice(0, -'.tsx'.length))

/** Los contratos, con el archivo de cada uno. */
export const contracts = () =>
  list('contracts')
    .filter((file) => file.endsWith('.json') && file !== 'contract.schema.json')
    .map((file) => ({ file: `contracts/${file}`, data: readJson(`contracts/${file}`) }))

export const contractOf = (name) => contracts().find((contract) => contract.data.name === name)

export const parse = (file) =>
  ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)

export function walk(node, visit) {
  visit(node)
  node.forEachChild((child) => walk(child, visit))
}

export const line = (source, node) => source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1

/** Los textos escritos en el código, sin los comentarios ni las rutas de los `import`. */
export function strings(node) {
  const found = []
  walk(node, (child) => {
    if (ts.isImportDeclaration(child.parent ?? child) || ts.isExportDeclaration(child.parent ?? child)) return
    if (ts.isStringLiteralLike(child) || ts.isTemplateHead(child) || ts.isTemplateMiddle(child) || ts.isTemplateTail(child)) {
      found.push({ node: child, text: child.text })
    }
  })
  return found
}

/** Qué componentes del design system importa un archivo: nombre local → nombre del componente. */
export function dsImports(file, source = parse(file)) {
  const names = new Set(components())
  const found = new Map()
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement) || statement.importClause?.isTypeOnly) continue
    const from = statement.moduleSpecifier.text
    const path = from.startsWith('@/')
      ? `src/${from.slice(2)}`
      : from.startsWith('.')
        ? posix.join(posix.dirname(file), from)
        : null
    if (!path || !/^src\/components(\/|$)/.test(path)) continue
    const bindings = statement.importClause?.namedBindings
    if (!bindings || !ts.isNamedImports(bindings)) continue
    for (const item of bindings.elements) {
      const original = (item.propertyName ?? item.name).text
      if (!item.isTypeOnly && names.has(original)) found.set(item.name.text, original)
    }
  }
  return found
}

/** Cada vez que un archivo usa un componente del design system en su JSX. */
export function dsElements(file, source = parse(file)) {
  const imported = dsImports(file, source)
  const found = []
  walk(source, (node) => {
    if (!ts.isJsxOpeningElement(node) && !ts.isJsxSelfClosingElement(node)) return
    const component = imported.get(node.tagName.getText(source))
    if (component) found.push({ node, component, attributes: node.attributes.properties.filter(ts.isJsxAttribute) })
  })
  return found
}

/** Las declaraciones cuyo nombre acaba en Props o Variant. */
function declarations(source, suffix) {
  return source.statements.filter(
    (node) => (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) && node.name.text.endsWith(suffix),
  )
}

/** Las props que un componente declara él mismo (no las que hereda de HTML) y su tipo. */
export function declaredProps(source) {
  const found = new Map()
  for (const declaration of declarations(source, 'Props')) {
    walk(declaration, (node) => {
      if (!ts.isPropertySignature(node)) return
      const name = node.name.text
      if (!found.has(name)) found.set(name, [])
      if (node.type) found.get(name).push(node.type)
    })
  }
  return found
}

/** Los nombres que el componente recoge de sus props al declararse: `function X({ a, b: c })`. */
export function destructuredProps(source, component) {
  const found = new Set()
  for (const node of source.statements) {
    if (!ts.isFunctionDeclaration(node) || node.name?.text !== component) continue
    const pattern = node.parameters[0]?.name
    if (!pattern || !ts.isObjectBindingPattern(pattern)) continue
    for (const element of pattern.elements) {
      if (!element.dotDotDotToken) found.add((element.propertyName ?? element.name).text)
    }
  }
  return found
}

/** Los valores fijos de un tipo, siguiendo los alias del mismo archivo; null si no son fijos. */
export function literalValues(source, type) {
  if (ts.isLiteralTypeNode(type)) {
    const { literal } = type
    if (ts.isStringLiteralLike(literal) || ts.isNumericLiteral(literal)) return [literal.text]
    return null
  }
  if (ts.isUnionTypeNode(type)) {
    const parts = type.types.map((part) => literalValues(source, part))
    return parts.every(Boolean) ? parts.flat() : null
  }
  if (ts.isTypeReferenceNode(type)) {
    const alias = source.statements.find(
      (node) => ts.isTypeAliasDeclaration(node) && node.name.text === type.typeName.getText(source),
    )
    return alias ? literalValues(source, alias.type) : null
  }
  return null
}

export const variantTypes = (source) => declarations(source, 'Variant')

/** Los valores fijos de un tipo escrito en un contrato, como "'sm' | 'md'"; null si no lo son. */
export function contractValues(type) {
  const parts = type.split('|').map((part) => part.trim())
  if (parts.length < 2 || !parts.every((part) => /^('[^']*'|\d+)$/.test(part))) return null
  return parts.map((part) => part.replace(/^'|'$/g, ''))
}

/** El valor de una expresión sencilla de una historia: texto, número, sí o no, o el nombre de algo. */
function simpleValue(node) {
  if (ts.isStringLiteralLike(node)) return { value: node.text }
  if (ts.isNumericLiteral(node)) return { value: Number(node.text) }
  if (node.kind === ts.SyntaxKind.TrueKeyword) return { value: true }
  if (node.kind === ts.SyntaxKind.FalseKeyword) return { value: false }
  if (node.kind === ts.SyntaxKind.NullKeyword) return { value: null }
  if (ts.isIdentifier(node)) return { value: node.text, identifier: true }
  return { value: undefined, complex: true }
}

function objectProperty(object, name) {
  return object.properties.find((property) => ts.isPropertyAssignment(property) && property.name.getText() === name)
}

const unwrap = (node) =>
  node && (ts.isSatisfiesExpression(node) || ts.isAsExpression(node)) ? unwrap(node.expression) : node

function argsOf(object) {
  const args = object && objectProperty(object, 'args')?.initializer
  if (!args || !ts.isObjectLiteralExpression(args)) return {}
  return Object.fromEntries(
    args.properties
      .filter(ts.isPropertyAssignment)
      .map((property) => [property.name.text, simpleValue(property.initializer)]),
  )
}

/** Las historias de un archivo: las `args` comunes y las de cada historia, en su orden. */
export function stories(file) {
  const source = parse(file)
  const constants = new Map()
  const exported = []
  for (const statement of source.statements) {
    if (!ts.isVariableStatement(statement)) continue
    const isExport = statement.modifiers?.some((item) => item.kind === ts.SyntaxKind.ExportKeyword)
    for (const declaration of statement.declarationList.declarations) {
      const value = unwrap(declaration.initializer)
      constants.set(declaration.name.getText(source), value)
      if (isExport && value && ts.isObjectLiteralExpression(value)) {
        exported.push({ name: declaration.name.getText(source), args: argsOf(value) })
      }
    }
  }
  return { source, meta: argsOf(constants.get('meta')), stories: exported }
}

/** Qué componentes usan cada token, directamente o a través de otro, según sus contratos. */
export function tokenUsers(tokens) {
  const byName = new Map(tokens.map((token) => [token.path.join('.'), token]))
  const users = new Map()
  for (const { data } of contracts()) {
    for (let name of data.tokens ?? []) {
      while (name) {
        users.set(name, (users.get(name) ?? new Set()).add(data.name))
        const value = byName.get(name)?.value
        name = typeof value === 'string' && value.startsWith('{') ? value.slice(1, -1) : null
      }
    }
  }
  return users
}

/** `default` se quita del final de la ruta de un token. */
export const withoutDefault = (parts) => (parts.at(-1) === 'default' ? parts.slice(0, -1) : parts)
