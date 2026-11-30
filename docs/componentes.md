<!-- Generado con `npm run checks`. No editar a mano: lo que anota una persona va en docs/revisiones.json. -->

# Estado de los componentes

El estado (`draft`, `beta`, `stable` o `deprecated`) lo calcula `npm run checks` según el
[ADR-010](https://github.com/RileyBlue/Lumine-DS/blob/main/docs/adr/010-estado-de-componentes.md).

| Componente | Estado | Contrato | Historias y prueba | Solo tokens | Accesibilidad | Evals | Figma | VoiceOver | Aprobación |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Badge | `draft` | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | 2026-11-27 | Anterior a la regla |
| Button | `draft` | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | 2026-11-27 | Anterior a la regla |
| Card | `draft` | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | 2026-11-27 | Anterior a la regla |
| Dialog | `draft` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | 2026-11-27 | [#51](https://github.com/RileyBlue/Lumine-DS/issues/51) |
| Input | `draft` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | 2026-11-27 | Anterior a la regla |
| Switch | `draft` | ✅ | ✅ | ✅ | ❌ | ❌ | ✅ | 2026-11-28 | [#70](https://github.com/RileyBlue/Lumine-DS/issues/70) |
| Textarea | `draft` | ✅ | ✅ | ✅ | ❌ | ✅ | ❌ | 2026-11-27 | [#50](https://github.com/RileyBlue/Lumine-DS/issues/50) |
| Toast | `draft` | ✅ | ✅ | ✅ | ❌ | ❌ | ❌ | 2026-11-27 | [#52](https://github.com/RileyBlue/Lumine-DS/issues/52) |

## Qué falta

### Badge · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.strong.default: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.default: 1.24:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.info.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.success.subtle.default: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.warning.subtle.default: 1.28:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.error.subtle.default: 1.20:1, mínimo 4.5:1
- **Figma:** No está en Figma

### Button · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.hover: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.pressed: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.disabled: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.default: 1.24:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.hover: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.pressed: 1.05:1, mínimo 4.5:1
- **Evals:** 02-perfil: hay 0 de 5 intentos desde main revisados
- **Evals:** 03-cancelar-clase: aciertan 1 de 5 intentos desde main; hacen falta 4 de 5

### Card · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.subtle.default: 1.41:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.strong.default: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.hover: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.pressed: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.disabled: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.default: 1.24:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.hover: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.pressed: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.info.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.success.subtle.default: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.warning.subtle.default: 1.28:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.error.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** src/components/Card.stories.tsx, historia Outlined: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Accesibilidad:** src/components/Card.stories.tsx, historia Elevated: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Accesibilidad:** src/components/Card.stories.tsx, historia With Footer: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Accesibilidad:** src/components/Card.stories.tsx, historia Heading Level: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Accesibilidad:** src/components/Card.stories.tsx, historia Keyboard: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Figma:** No está en Figma

### Dialog · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Evals:** 03-cancelar-clase: aciertan 1 de 5 intentos desde main; hacen falta 4 de 5
- **Evals:** 04-conocer-el-ds: hay 0 de 5 intentos desde main revisados
- **Figma:** No está en Figma

### Input · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.subtle.default: 1.41:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.strong.default: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.hover: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.pressed: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.disabled: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.default: 1.24:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.hover: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.pressed: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.info.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.success.subtle.default: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.warning.subtle.default: 1.28:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.error.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** src/components/Input.stories.tsx, historia With Hint: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Evals:** 02-perfil: hay 0 de 5 intentos desde main revisados
- **Figma:** No está en Figma

### Switch · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.hover: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.disabled: 1.33:1, mínimo 4.5:1
- **Evals:** 01-recordatorios: hay 0 de 5 intentos desde main revisados

### Textarea · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.subtle.default: 1.41:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.strong.default: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.hover: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.pressed: 1.19:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.disabled: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.default: 1.24:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.hover: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.brand.subtle.pressed: 1.05:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.info.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.success.subtle.default: 1.33:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.warning.subtle.default: 1.28:1, mínimo 4.5:1
- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.error.subtle.default: 1.20:1, mínimo 4.5:1
- **Accesibilidad:** src/components/Textarea.stories.tsx, historia With Hint: Elements must meet minimum color contrast ratio thresholds (color-contrast)
- **Figma:** No está en Figma

### Toast · draft

- **Accesibilidad:** Contraste: No pasa: color.text.neutral.subtle.default sobre color.background.neutral.default: 1.47:1, mínimo 4.5:1
- **Evals:** 04-conocer-el-ds: hay 0 de 5 intentos desde main revisados
- **Figma:** No está en Figma

## Qué mira cada columna

- **Contrato:** la ficha de [`contracts/`](https://github.com/RileyBlue/Lumine-DS/blob/main/contracts/contract.schema.json) cumple el esquema, coincide con las props del código, nombra tokens que existen, y el componente se exporta y tiene prueba.
- **Historias y prueba:** hay historias de sus variantes, tallas y estados, historia `Keyboard` y prueba de lógica.
- **Solo tokens:** el color, la letra, el espaciado, el radio, el borde y la sombra salen de sus tokens. Las alturas y los tamaños de icono no tienen token ([ADR-003](https://github.com/RileyBlue/Lumine-DS/blob/main/docs/adr/003-clases-de-tokens.md)).
- **Accesibilidad:** pasan el contraste, las historias `Keyboard` y el complemento de accesibilidad, y una persona lo escuchó con VoiceOver ([guía](https://github.com/RileyBlue/Lumine-DS/blob/main/docs/accesibilidad.md)).
- **Evals:** los encargos que lo usan aciertan al menos 4 de 5 veces desde `main`.
- **Figma:** está en el [archivo de Figma](https://www.figma.com/design/AnNYIBhMWsMimOzOKaTrEx/Lumine-DS), sus propiedades y sus tokens coinciden con lo guardado y el código no ha cambiado después.
- **Aprobación:** el issue que aprobó el componente ([ADR-001](https://github.com/RileyBlue/Lumine-DS/blob/main/docs/adr/001-alcance.md), principio 2). Los anteriores a esa regla no lo necesitan.

## VoiceOver

El 27 de noviembre de 2026, Riley Sainz escuchó en Storybook los botones, el encabezado y la zona inferior de `Card`, el mensaje de error de `Input` y los iconos, y se anunciaron como se esperaba. El mismo día revisó con VoiceOver `Dialog`, `Textarea` y `Toast`, y los aprobó. El 28 de noviembre de 2026 revisó `Switch` con VoiceOver y lo aprobó.
