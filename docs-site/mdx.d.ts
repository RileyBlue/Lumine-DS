// Las páginas .mdx se importan como un componente de React.
declare module '*.mdx' {
  import type { ComponentType } from 'react'
  const Page: ComponentType<{ components?: Record<string, ComponentType<Record<string, unknown>>> }>
  export default Page
}
