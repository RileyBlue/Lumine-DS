# Componentes de shadcn/ui

Solo para la web de documentación ([ADR-014](../../docs/adr/014-shadcn-en-la-documentacion.md)). Se usan únicamente cuando Lumine-DS no tiene ningún componente que sirva, y sus clases se cambian por las del tema y los tokens de Lumine-DS.

| Componente | Archivo | Dónde se usa | Qué falta en Lumine-DS |
| --- | --- | --- | --- |
| Table | `table.tsx` | `Tabla` de `layout/piezas.tsx` (la usan `DelContrato`, `TokensDelComponente`, `TablaDeTokens` y `FichaTecnica`) y las tablas de «Cómo crear tokens» | Un componente de tabla |

Fuera de `docs-site/` no se puede importar nada de esta carpeta ni de shadcn/ui o Radix: lo comprueba el check `docs-libraries` de `npm run checks`.
