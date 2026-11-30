// El sitio de documentación: `npm run docs` lo abre y `npm run build-docs` lo compila en
// storybook-static/docs, que se publica junto a Storybook (ADR-013).
import mdx from '@mdx-js/rollup'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { fileURLToPath } from 'node:url'
import { defineConfig } from 'vite'

const here = (path) => fileURLToPath(new URL(path, import.meta.url))

export default defineConfig({
  root: here('.'),
  base: './',
  plugins: [{ enforce: 'pre', ...mdx({ mdExtensions: [] }) }, react({ include: /\.(mdx|tsx?)$/ }), tailwindcss()],
  resolve: { alias: { '@': here('../src'), '@docs': here('.') } },
  server: {
    port: 5180,
    strictPort: true,
    // Los bloques leen archivos de todo el repositorio: contratos, tokens, ADR y métricas.
    fs: { allow: [here('..')] },
  },
  build: { outDir: here('../storybook-static/docs'), emptyOutDir: true },
})
