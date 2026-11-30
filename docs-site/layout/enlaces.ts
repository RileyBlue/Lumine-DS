// Los enlaces de un archivo del repositorio que se enseña en la web, como tokens/README.md: los que
// apuntan a otro archivo del repositorio se abren en GitHub.
import { createElement, type ReactNode } from 'react'
import { GITHUB } from '../bloques/datos'

/** Un enlace que resuelve las rutas relativas desde la carpeta `base` del repositorio, como `tokens/`. */
export function enlacesDesde(base: string) {
  return function Enlace({ href = '', children }: { href?: string; children?: ReactNode }) {
    const external = /^[a-z]+:/i.test(href) || href.startsWith('#')
    const url = external ? href : `${GITHUB}/blob/main/${new URL(href, `https://repo/${base}`).pathname.slice(1)}`
    return createElement('a', { href: url, className: 'text-text-brand underline' }, children)
  }
}
