// La web de documentación. `npm run docs` la genera en docs-web/ (solo el resultado: no se edita) y
// `npm run docs:dev` la abre en el puerto 4000 junto a Storybook (ADR-013 y ADR-014).
import mdx from '@mdx-js/rollup'
import remarkGfm from 'remark-gfm'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: here('.'),
  base: './',
  plugins: [
    // Las páginas .mdx y, como texto con formato, tokens/README.md. Los demás .md se leen como texto.
    { enforce: 'pre', ...mdx({ remarkPlugins: [remarkGfm], include: /(\.mdx|tokens\/README\.md)$/ }) },
    react({ include: /\.(mdx|md|tsx?)$/ }),
    tailwindcss(),
  ],
  resolve: { alias: { '@': here('../src'), '@docs': here('.') } },
  server: {
    port: 4000,
    strictPort: true,
    // Los bloques leen archivos de todo el repositorio: contratos, tokens, ADR y métricas.
    fs: { allow: [here('..')] },
  },
  build: { outDir: here('../docs-web'), emptyOutDir: true },
})
