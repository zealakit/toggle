# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Field | Value |
| --- | --- |
| **Producto** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Topología del repositorio** | Monorrepositorio pnpm de 5 paquetes (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Paquete principal** | `@zealakit/toggle` (`packages/core`, `"private": false`, núcleo independiente de frameworks y getters de props) |
| **Paquetes adaptadores** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Peer requerido del motor** | `@zealakit/ui-engine` (`^1.0.0-beta.3`, solo puntos de entrada públicos; cero importaciones `/internal`) |
| **Base de ejecución y herramientas** | Node `>=20`, `pnpm@12.18.0`, solo ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), licencia MIT |
| **Base de lint, formato y pruebas** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (contra `dist/` compilado), `axe-core` |
| **Estado del documento** | Borrador v1.0 — Base de arquitectura y requisitos |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) es el módulo de controles de UI headless del ecosistema Zealakit dedicado al **cambio instantáneo de estado** y a la **retención de la selección activa**. Proporciona tres primitivas cohesionadas —**Switch**, **Toggle Button** y **Toggle Group**— construidas sobre un núcleo compartido independiente de frameworks (`@zealakit/toggle`) y expuestas mediante adaptadores idiomáticos para Vanilla JS/HTML, React, Vue 3 y Svelte 5.

En coherencia con todos los paquetes hermanos del ecosistema Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`), `toggle` separa las máquinas de estado de comportamiento, la navegación por teclado y la semántica WAI-ARIA de la presentación visual, y consume `@zealakit/ui-engine` estrictamente como `peerDependency`.

### 2.2 Problem Statement

Los equipos de aplicaciones y los responsables de sistemas de diseño se enfrentan repetidamente a fallos sutiles de corrección, accesibilidad y mantenibilidad al implementar interruptores y grupos de botones de alternancia desde cero o mediante entradas de formulario nativas:

1. **Limitaciones del checkbox nativo para interruptores:**
   - Los elementos estándar `<input type="checkbox">` no comunican la semántica de `role="switch"` de forma consistente en todas las tecnologías de asistencia sin roles ARIA explícitos, ni respetan el atributo HTML `readonly` (los checkboxes nativos ignoran `readonly` y siguen alternando al hacer clic).
   - Estilizar checkboxes nativos entre navegadores requiere trucos frágiles de CSS con `appearance: none` o pseudoelementos ocultos que rompen los anillos de foco, las áreas táctiles y la visibilidad en el árbol de lectores de pantalla.
2. **Confusión entre selección persistente y estados de interacción transitorios:**
   - Los botones `<button>` de alternancia improvisados suelen confundir el **estado activo persistente** (`aria-pressed="true"`) con el **estado transitorio de pulsación de puntero/teclado** (`:active` / `data-pressed`) o el **estado hover** (`data-hovered`), lo que provoca estilos hover pegajosos en dispositivos táctiles, anuncios inconsistentes en lectores de pantalla y dobles alternancias no deseadas cuando `Space` o `Enter` disparan tanto `keydown` como `click` nativo o se repiten al mantener pulsada la tecla.
3. **Reglas fragmentadas de teclado y selección en grupos de botones:**
   - Las acciones agrupadas en barras de herramientas y los selectores segmentados suelen reimplementar el `tabindex` rotatorio, la inversión de flechas en RTL, los saltos `Home`/`End`, el salto de elementos deshabilitados y las reglas de selección única frente a múltiple, lo que genera comportamientos incoherentes entre componentes y escuchadores globales duplicados de foco y modalidad.
4. **Divergencia entre frameworks:**
   - Mantener implementaciones separadas para React, Vue, Svelte y HTML estático sin un único núcleo agnóstico del framework provoca divergencias en casos límite (transiciones entre modo controlado y no controlado, comportamiento de reinicio de formulario, guardas de composición IME).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

El repositorio `toggle` está diseñado desde el primer día para cumplir con las reglas arquitectónicas establecidas en [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.es-ES.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.es-ES.md) y los monorrepositorios de componentes hermanos (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`):

- **Contrato estricto de peer de Capa 0 (`NS1`, `X23`):** Cada paquete publicado en `toggle` declara `@zealakit/ui-engine` (`^1.0.0-beta.3`) en `peerDependencies` (y `devDependencies` para compilación/pruebas locales) y mantiene `"dependencies": {}`. Dado que `toggle` utiliza únicamente puntos de entrada públicos de `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) y nunca importa `@zealakit/ui-engine/internal`, evita fijar versiones beta exactas (`X23`) y comparte limpiamente IDs globales de página, seguimiento de modalidad y anuncios en regiones activas.
- **Aislamiento de componentes (`X36`):** `toggle` nunca importa, empaqueta ni referencia ningún paquete de componente UI hermano `@zealakit/*` (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **Estructura de cinco paquetes y frontera privada de DOM (`NQ6`):** Sigue la disposición canónica del espacio de trabajo `packages/{core,vanilla,react,vue,svelte}`. Las máquinas de estado puras, modelos de valores y getters de props viven en `@zealakit/toggle` (`packages/core`), mientras que los auxiliares imperativos de enlace al DOM permanecen privados bajo `packages/core/src/dom/` (nunca expuestos en `exports` ni `files`, verificado por `check:dom-private`).
- **Nomenclatura e higiene de código (`X30`, `NS3`):** Todos los archivos y directorios fuente usan `kebab-case` (con los nombres de archivos de componentes `.svelte` exentos según `X30`); TypeScript usa alias `type` (sin `interface`), `import type`, especificadores ESM `.js` explícitos y cero sumideros de inyección HTML/CSS (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Ingeniería predecible:** Los desarrolladores y agentes de codificación con IA que se mueven entre `disclosure`, `pattern-input`, `omniselect` y `toggle` encuentran la misma estructura de carpetas, convenciones `createControllable` / `createStore`, contratos de atributos `data-slot` / `data-state` y puertas de verificación automatizadas `pnpm check`.
2. **Libertad visual (100% Headless):** `toggle` no incluye CSS visual, colores, iconos ni reglas de maquetación. Los consumidores estilizan los componentes usando cualquier estrategia CSS (Tailwind, CSS Modules, selectores CSS vanilla que apunten a `[data-slot]` y `[data-state]`, o variables CSS) y cualquier biblioteca de transiciones o animaciones.
3. **Accesible por defecto:** Cada control codifica la semántica de WAI-ARIA Authoring Practices Guide (APG), modelos de interacción por teclado, `data-focus-visible` consciente de la modalidad, seguridad ante composición IME y soporte estándar de validación y reinicio de formularios HTML de serie.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Needs & Goals |
| --- | --- |
| **Arquitectos de sistemas de diseño** | Un núcleo sin dependencias y agnóstico del framework con transiciones de estado deterministas y un contrato estricto de estilización `data-*` que soporte envoltorios de React, Vue, Svelte y HTML estático sin deriva de comportamiento. |
| **Ingenieros frontend de producto** | Primitivas accesibles listas para usar de Switch, Toggle Button y Toggle Group con inferencia de TypeScript, ergonomía controlada/no controlada e integración fiable con HTML `<form>`. |
| **Agentes de codificación con IA** | Contratos de props inequívocos, códigos de error explícitos, máquinas de estado deterministas y puertas de cumplimiento automatizadas (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Interruptores de ajustes, modos y visibilidad (`Switch`):**
   - Ajustes binarios instantáneos (por ejemplo, Modo oscuro, Notificaciones activadas, Mostrar cuadrícula, Autoguardado) donde la alternancia surte efecto de inmediato sin un botón de «Guardar».
   - Vistas previas de permisos/políticas de solo lectura (`readOnly`) que permanecen enfocables con el teclado para su inspección mientras impiden cambios de estado.
   - Banderas booleanas de consentimiento u obligatorias dentro de elementos HTML `<form>` estándar que soportan envío `FormData`, validación nativa de restricciones (`required`) y `form.reset()`.
2. **Acciones de barra de herramientas y botones de estado persistente (`ToggleButton`):**
   - Acciones de formato de texto enriquecido / lienzo (Negrita, Cursiva, Fijar, Silenciar, Marcador, Vista previa en vivo) donde el botón permanece visual y semánticamente activo (`aria-pressed="true"`) hasta que se vuelve a pulsar.
   - Estilización diferenciada de microinteracciones para estados de hover, pulsación activa, foco (`data-focus-visible`) y deshabilitado.
3. **Selectores de vista, filtros y grupos de formato (`ToggleGroup`):**
   - **Selección única (elección activa forzada):** Selectores de vista (Lista / Cuadrícula / Tablero) o controles de alineación (Izquierda / Centro / Derecha) donde una opción debe permanecer activa (`deselectable: false`).
   - **Selección única (deselección opcional):** Ordenación o filtros rápidos de faceta única donde hacer clic en el elemento activo limpia la selección a `null` (`deselectable: true`).
   - **Selección múltiple:** Barras de herramientas de formato (Negrita + Cursiva + Subrayado) o barras de filtros multietiqueta donde cero, uno o varios elementos pueden permanecer activos simultáneamente.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-SW-01` | Soportar modos de estado tanto **controlado** (`checked` + `onCheckedChange`) como **no controlado** (`defaultChecked`, por defecto `false`), advirtiendo en modo desarrollo si un componente cambia entre modos a mitad del ciclo de vida. | P0 |
| `BR-SW-02` | Exponer `role="switch"` y `aria-checked="true" \| "false"` en un elemento nativo `<button type="button">` (sin enviar nunca un `<form>` contenedor al pulsar `Enter` o `Space`). | P0 |
| `BR-SW-03` | Soportar `disabled` (no interactivo, excluido del orden de tabulación, excluido de `FormData`, establece `disabled` y `data-disabled`) y `readOnly` (permanece enfocable por teclado en el orden de tabulación, establece `aria-readonly="true"` y `data-readonly`, ignora alternancias del usuario y **sigue participando en `FormData`**). | P0 |
| `BR-SW-04` | Soportar los estados `required` e `invalid` (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`), limpiando los errores de validación internos cuando el usuario cambia a un estado válido mientras preserva los props `invalid` controlados externamente. | P0 |
| `BR-SW-05` | Soportar interacción completa por teclado: recorrido de foco `Tab` / `Shift+Tab`, alternancia con `Space` y `Enter` (una vez por pulsación; ignorando `event.repeat` y composición IME) y clics por asociación de `<label>`. | P0 |
| `BR-SW-06` | Proporcionar integración completa con HTML `<form>` cuando se suministra `name`, `required` o `form` mediante un `<input type="checkbox">` nativo oculto visualmente, sincronizado con `checked`, `value` (por defecto `"on"`), `disabled`, `required` y `form`, además de restauración automática a `defaultChecked` ante `form.reset()` del ancestro. | P0 |
| `BR-SW-07` | Soportar anuncios de estado opcionales y corteses para lectores de pantalla al alternar mediante `announce()` de `@zealakit/ui-engine` sin crear regiones activas por componente. | P1 |
| `BR-SW-08` | Exponer atributos de interacción transitorios (`data-hovered`, `data-pressed`, `data-focus-visible`) y atributos de estado persistente (`data-state="checked" \| "unchecked"`, `data-checked` o contrato documentado equivalente) de manera uniforme en todos los adaptadores. | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TB-01` | Soportar estado activo binario tanto **controlado** (`pressed` + `onPressedChange`) como **no controlado** (`defaultPressed`, por defecto `false`). | P0 |
| `BR-TB-02` | Renderizar un `<button type="button">` nativo con `aria-pressed="true" \| "false"` y `data-state="on" \| "off"`, manteniendo el estado activo hasta que se haga clic/active de nuevo o se cambie programáticamente. | P0 |
| `BR-TB-03` | Separar claramente la selección persistente (`data-state="on" \| "off"`) de los estados de interacción transitorios: `data-hovered` (solo punteros no táctiles, limpiado en `pointerleave`/`disabled`), `data-pressed` (solo retención activa de puntero/tecla, limpiado al soltar/cancelar/desenfocar), `data-focus-visible` (modalidad de teclado mediante `@zealakit/ui-engine`) y `data-disabled`. | P0 |
| `BR-TB-04` | Soportar el estado `disabled` (`disabled`, `data-disabled`), bloqueando la activación por puntero y teclado y restableciendo inmediatamente las banderas transitorias de hover/pulsación al deshabilitarse. | P0 |
| `BR-TB-05` | Soportar activación predecible por teclado (foco con `Tab`, alternancia única por pulsación de `Space` y `Enter`, guarda de composición IME, respeto a `event.defaultPrevented`). | P0 |
| `BR-TB-06` | Soportar callback/opción de anuncio opcional para lector de pantalla mediante `announce()` de `@zealakit/ui-engine`. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TG-01` | Proporcionar un modelo de selección compartido sobre botones `ToggleGroupItem` agrupados con dos modos discriminados: `type="single"` (`string \| null`) y `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | En modo `single`, soportar tanto **deselección opcional** (`deselectable: true`, por defecto — pulsar el elemento activo establece el valor en `null`) como **elección activa forzada** (`deselectable: false` — pulsar el elemento ya activo lo mantiene seleccionado; pulsar otro mueve la selección a él). | P0 |
| `BR-TG-03` | En modo `multiple`, pulsar un elemento inactivo añade su valor; pulsar un elemento activo elimina su valor preservando el orden relativo de los valores seleccionados restantes. | P0 |
| `BR-TG-04` | Soportar `orientation="horizontal"` (por defecto) y `orientation="vertical"`, exponiendo `data-orientation` en el grupo y los elementos y vinculando las teclas de flecha en consecuencia (`ArrowLeft`/`ArrowRight` para horizontal con soporte RTL `dir`, `ArrowUp`/`ArrowDown` para vertical). | P0 |
| `BR-TG-05` | Implementar navegación por teclado con `tabindex` rotatorio respaldada por `@zealakit/ui-engine/keyboard` (`createRovingFocus`), garantizando: una única parada de `Tab` para el grupo, las teclas de flecha mueven el foco (no la selección), se omiten los elementos deshabilitados, `Home`/`End` saltan al primer/último elemento habilitado y el ajuste en los extremos es configurable mediante `wrap` (por defecto `true`). | P0 |
| `BR-TG-06` | Soportar tanto `disabled` a nivel de grupo (deshabilita todos los elementos y bloquea cambios en el grupo) como `disabled` a nivel de elemento (bloquea ese elemento y lo excluye de la navegación rotatoria). | P0 |
| `BR-TG-07` | Exponer `role="group"` en `ToggleGroup` y semántica de elemento (`aria-pressed` + `data-state="on" \| "off"`, o alineación APG explícita según lo especificado en `spec.md`) en `ToggleGroupItem`. | P0 |
| `BR-TG-08` | Mantener el orden visual del DOM para la navegación incluso cuando los elementos se montan, desmontan, reordenan o alternan dinámicamente su estado `disabled`. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) contiene todas las máquinas de estado, reductores de valores, validadores de opciones y getters de props sin importaciones de frameworks y con una entrada de núcleo libre de DOM (limpia en `tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Cada adaptador de framework (`vanilla`, `react`, `vue`, `svelte`) expone primitivas idiomáticas (hooks/componentes/composables/runes/enlazador DOM declarativo) respaldadas por `@zealakit/toggle`. | P0 |
| `BR-ARC-03` | Cada adaptador implementa contratos idénticos de atributos `data-*`, atributos ARIA, navegación por teclado y comportamientos en casos límite verificados por una matriz compartida (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | No se incluyen archivos CSS visuales, tokens de tema ni recursos de iconos. Solo se permite el objeto estructural `visuallyHiddenStyle` para el proxy de formulario oculto `<input type="checkbox">`. | P0 |

---

## 6. Non-Functional Requirements

| Category | Benchmark / Constraint |
| --- | --- |
| **Accesibilidad** | Cumplimiento con WAI-ARIA 1.2 y los patrones WAI-ARIA APG Switch, Button (toggle) y Toolbar/Group; **0 infracciones** en pruebas automatizadas de `axe-core` en todos los componentes y estados. |
| **SSR e hidratación** | Cero acceso a `window`, `document`, `navigator` o `matchMedia` durante la evaluación del módulo o el renderizado inicial del componente; marcado HTML SSR determinista con cero advertencias de discrepancia de hidratación en React 18/19, Vue 3, Svelte 5 y Next.js. |
| **Tamaño del paquete** | Respetar las comprobaciones de regresión de `size-baseline.json` (`X31`): objetivo `<= 3.5 KB` comprimido con gzip para `@zealakit/toggle` y `<= 4.0 KB` comprimido con gzip por entrada de adaptador. |
| **Dependencias en tiempo de ejecución** | `dependencies: {}` en los 5 paquetes; `@zealakit/ui-engine` (`^1.0.0-beta.3`) y los entornos de ejecución de frameworks declarados estrictamente en `peerDependencies`. |
| **Seguridad y seguridad estática** | Superar `check:html-sinks` (cero `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Soporte de navegadores y entornos** | Node `>=20` para SSR/pruebas; versiones actuales de Chromium, Firefox y Safari (escritorio y táctil móvil) para comportamiento de DOM, puntero y teclado. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Area | In Scope (v1) | Out of Scope (v1 / Non-Goals) |
| --- | --- | --- |
| **Componentes** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | `Checkbox` clásico (con tri-estado `indeterminate`), `RadioGroup` (`role="radiogroup"` donde las flechas seleccionan automáticamente), `Tabs`, CSS de indicador animado/deslizador de `SegmentedControl`. |
| **Estilización y UI** | Primitivas DOM semánticas sin estilo, atributos `data-slot` / `data-state` / booleanos `data-*`. | Temas integrados, archivos CSS, preajustes de Tailwind, iconos SVG u hojas de estilo de transición. |
| **Soporte de formularios** | Envío nativo de `<form>` para `Switch` (`FormData`), validación `required`, `readOnly` y `form.reset()`. | Envoltorios propios para bibliotecas de formularios (React Hook Form, Zod, VeeValidate); participación de `ToggleGroup` en formularios mediante `<input>` oculto (diferido a v1.1 si se solicita). |
| **Navegación y diseño** | Foco rotatorio 1D `horizontal` / `vertical` para `ToggleGroup` vía `@zealakit/ui-engine/keyboard`, `dir` RTL, `wrap`, salto de deshabilitados. | Navegación por flechas en cuadrícula/matriz 2D, colecciones virtualizadas de `ToggleGroup` (modo de índice `count` + `getItemAt`), arrastrar para reordenar elementos. |
| **Frameworks** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adaptadores para Angular, SolidJS, Qwik o Web Components. |

---

## 8. Release Strategy & Phasing

| Phase | Deliverables | Exit Gate |
| --- | --- | --- |
| **Fase 1: Base del núcleo y Vanilla** | Crear la estructura del monorrepositorio de 5 paquetes; implementar `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, `dom/` privado) y `@zealakit/toggle-vanilla`; establecer scripts de cumplimiento del repositorio (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, pruebas unitarias/DOM de core y vanilla, y todos los scripts `check:*` superados. |
| **Fase 2: Adaptadores de frameworks y paridad** | Implementar `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`) y `@zealakit/toggle-svelte` (runes de Svelte 5); redactar matrices compartidas `tests/step-1b/` de APG, hidratación y anidamiento además de suites `axe-core`. | 100% de filas de la matriz APG en estado `covered`, 0 infracciones `axe-core`, pruebas de hidratación y anidamiento superadas en los 4 adaptadores. |
| **Fase 3: Ejemplos, documentación y lanzamiento beta** | Añadir `examples/{react,vue,svelte,vanilla,nextjs}` ejecutables; redactar READMEs raíz y por paquete en EN/VI/CN y `skills/` para consumidores; registrar `size-baseline.json`; ejecutar ensayo de empaquetado/publicación. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` y compilaciones de ejemplos superados; publicar `v1.0.0-beta.1` en npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Superación completa de la puerta de cumplimiento (`pnpm check`):** Compilación, comprobaciones de tipos de TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), pruebas unitarias y de DOM en los 5 paquetes, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` y `check:size-regression` terminan todos con código `0`.
2. **Superación de documentación y empaquetado (`pnpm readme:check` y `pnpm release:check`):** Paridad de README EN/VI/CN verificada; los tarballs se empaquetan limpiamente mediante `pnpm pack:packages` sin rutas `src/dom/` filtradas (`NQ6`) ni fugas de protocolo workspace (`NS2`).
3. **Paridad de comportamiento y accesibilidad:**
   - El 100% de las filas de `tests/step-1b/apg-matrix.json` tienen estado `"covered"` con pruebas mapeadas en Vanilla, React, Vue y Svelte.
   - El 100% de los escenarios de envío de formulario de `Switch`, validación de restricción `required`, preservación de `readOnly` y `form.reset()` pasan en `happy-dom` y E2E en navegador.
   - Cero infracciones de accesibilidad `axe-core` en todos los estados por defecto, activo, deshabilitado, solo lectura, inválido y agrupado.
4. **Prueba de cero dependencias y aislamiento:** Los 5 manifiestos publicados declaran `"dependencies": {}` y superan `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.es-ES.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.es-ES.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **Modelo de publicación del paquete principal (peer publicado frente a núcleo privado integrado):**
   - *Variación observada:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json` y `pattern-input/packages/core/package.json` tienen todos `"private": false` y se declaran en `peerDependencies` de los adaptadores (`"workspace:^"`), mientras que `disclosure/.agents/AGENTS.md` (y `datagrid/docs/brd.md`) mencionan integrar el núcleo privado en `dist/vendor/core`.
   - *Suposición en este BRD:* `@zealakit/toggle` tiene `"private": false` y figura en `peerDependencies` de los adaptadores (coincidiendo con los manifiestos `package.json` reales de `pattern-input`, `notice`, `overlay` y `disclosure`). Confirmar antes del empaquetado de la Fase 3 si `scripts/pack-packages.mjs` debe mantener el núcleo publicado o integrarlo.
2. **Nomenclatura de atributos (`data-slot` frente a `data-part`, valores de atributos booleanos):**
   - *Variación observada:* `disclosure` y `treeview` usan `data-slot="..."` y `""` (cadena vacía) para atributos booleanos (`data-disabled=""`), mientras que `omniselect` y `notice` usan `data-part` / `data-notice-part` y `treeview` usa `"true"` en `data-focus-visible`.
   - *Suposición en este BRD:* Estandarizar en `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) y cadena vacía `""` (`boolAttr(v) => v ? "" : undefined`) igual que `disclosure` y `notice/packages/core/src/attributes/names.ts`.
3. **Nombre de la opción de deselección en modo único de `ToggleGroup`:**
   - *Ambigüedad observada:* `disclosure` llama `collapsible?: boolean` a la bandera de desactivación en modo único (específica de los acordeones). Para `ToggleGroup`, `deselectable?: boolean` (o `allowEmpty?: boolean`) es más claro para botones que no son de acordeón. `spec.md` adopta `deselectable?: boolean` (por defecto `true`); confirmar el nombre final del prop antes de v1.0.
4. **Participación de `ToggleGroup` en formularios:**
   - *Suposición:* `Switch` incluye envío completo de `<form>` mediante input oculto, validación y reinicio en v1. El envío de formularios de `ToggleGroup` (mediante `<input>` ocultos cuando se proporciona `name`) se difiere a v1.1 a menos que se priorice en la Fase 2.
