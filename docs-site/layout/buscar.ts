// El menú y el buscador, sin leer las páginas: así se pueden probar sin compilar los .mdx.

/** Los grupos del menú, en su orden. */
export const groups: { folder: string; name: string }[] = [
  { folder: '', name: 'Inicio' },
  { folder: 'tokens', name: 'Tokens' },
  { folder: 'componentes', name: 'Componentes' },
  { folder: 'metricas', name: 'Métricas' },
]

export const HOME = 'inicio'

export interface Found {
  path: string
  folder: string
  title: string
}

const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')

/** Las páginas cuyo título o grupo contienen lo que se busca, sin tener en cuenta las tildes. */
export function search<T extends Found>(query: string, list: T[]) {
  const wanted = plain(query.trim())
  if (!wanted) return []
  const groupName = (folder: string) => groups.find((group) => group.folder === folder)?.name ?? folder
  return list.filter((page) => plain(`${page.title} ${groupName(page.folder)}`).includes(wanted))
}
