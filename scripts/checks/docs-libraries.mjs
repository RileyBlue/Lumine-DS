// Check «docs-libraries»: shadcn/ui y Radix solo se usan en la web de documentación (ADR-014).
// Falla si un archivo fuera de docs-site/ importa Radix, el paquete de shadcn/ui o los componentes de
// shadcn/ui (docs-site/ui/, o una carpeta components/ui como la que crea shadcn/ui por defecto).
// Es un check de todo el repositorio: no cuenta para el estado de los componentes (ADR-010).
import { execFileSync } from 'node:child_process'
import { posix } from 'node:path'
import { problem, read, root, ts } from './lib.mjs'

const CODE = /\.(m|c)?(j|t)sx?$|\.mdx$/
const INSIDE = /^(docs-site|docs-web|node_modules|dist|storybook-static)\//

/** Si una ruta de import lleva a shadcn/ui o a Radix. `file` es el archivo que la importa. */
export function forbidden(specifier, file) {
  if (/^(@radix-ui\/|radix-ui$|shadcn(\/|$)|@shadcn\/)/.test(specifier)) return true
  if (/^@docs\/ui(\/|$)/.test(specifier)) return true
  const path = specifier.startsWith('@/')
    ? `src/${specifier.slice(2)}`
    : specifier.startsWith('.')
      ? posix.join(posix.dirname(file), specifier)
      : null
  return Boolean(path && /^(docs-site\/ui|(src\/)?components\/ui)(\/|$)/.test(path))
}

/** Las rutas que importa un archivo, con su línea: import, export … from, import() y require(). */
export function imports(file, text) {
  if (file.endsWith('.mdx')) {
    return text
      .split('\n')
      .flatMap((line, index) => [...line.matchAll(/^\s*(?:import|export)\b[^'"]*?['"]([^'"]+)['"]/g)].map((m) => ({ specifier: m[1], line: index + 1 })))
  }
  const source = ts.createSourceFile(file, text, ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX)
  const found = []
  const add = (node) =>
    found.push({ specifier: node.text, line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1 })
  const visit = (node) => {
    if ((ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) && node.moduleSpecifier && ts.isStringLiteral(node.moduleSpecifier)) {
      add(node.moduleSpecifier)
    }
    if (ts.isCallExpression(node) && node.arguments[0] && ts.isStringLiteralLike(node.arguments[0])) {
      const callee = node.expression
      if (callee.kind === ts.SyntaxKind.ImportKeyword || (ts.isIdentifier(callee) && callee.text === 'require')) add(node.arguments[0])
    }
    node.forEachChild(visit)
  }
  visit(source)
  return found
}

export function run() {
  const files = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
    .split('\n')
    .filter((file) => file && CODE.test(file) && !INSIDE.test(file))
  const problems = files.flatMap((file) => {
    let text
    try {
      text = read(file)
    } catch {
      return []
    }
    return imports(file, text)
      .filter(({ specifier }) => forbidden(specifier, file))
      .map(({ specifier, line }) =>
        problem(null, `${file}:${line}: importa «${specifier}»; shadcn/ui y Radix solo se usan en docs-site/ (ADR-014)`),
      )
  })
  return { problems, notes: [] }
}
