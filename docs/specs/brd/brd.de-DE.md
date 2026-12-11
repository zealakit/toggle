# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Feld | Wert |
| --- | --- |
| **Produkt** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Repository-Topologie** | 5-Paket-pnpm-Monorepo (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Core-Paket** | `@zealakit/toggle` (`packages/core`, `"private": false`, framework-freier Kernel & Prop-Getters) |
| **Adapter-Pakete** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Erforderliche Engine-Peer-Abhängigkeit** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, nur öffentliche Einstiegspunkte; null `/internal`-Imports) |
| **Laufzeit- & Tooling-Basis** | Node `>=20`, `pnpm@12.18.0`, nur ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), MIT-Lizenz |
| **Lint / Format / Test-Basis** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (gegen gebautes `dist/`), `axe-core` |
| **Dokumentstatus** | Entwurf v1.0 — Architektur- & Anforderungs-Baseline |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) ist das Headless-UI-Steuerungsmodul im Zealakit-Ökosystem für **sofortiges Umschalten von Zuständen** und **Beibehalten aktiver Auswahlen**. Es stellt drei zusammenhängende Primitive bereit — **Switch**, **Toggle Button** und **Toggle Group** — aufgebaut auf einem gemeinsamen framework-freien Kern (`@zealakit/toggle`) und bereitgestellt über idiomatische Adapter für Vanilla JS/HTML, React, Vue 3 und Svelte 5.

Im Einklang mit jedem Schwesterpaket im Zealakit-Ökosystem (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`) trennt `toggle` Verhaltens-Zustandsmaschinen, Tastaturnavigation und WAI-ARIA-Semantik von der visuellen Darstellung und konsumiert `@zealakit/ui-engine` strikt als `peerDependency`.

### 2.2 Problem Statement

Anwendungsteams und Design-System-Maintainer stoßen beim Implementieren von Schaltern und Umschalt-Button-Gruppen von Grund auf oder über native Formular-Inputs wiederholt auf subtile Korrektheits-, Barrierefreiheits- und Wartbarkeitsfehler:

1. **Einschränkungen nativer Checkboxen für Schalter:**
   - Standard-`<input type="checkbox">`-Elemente kommunizieren `role="switch"`-Semantik ohne explizite ARIA-Rollen nicht konsistent über Hilfstechnologien hinweg und beachten das HTML-Attribut `readonly` nicht (native Checkboxen ignorieren `readonly` und schalten beim Klicken dennoch um).
   - Das Styling nativer Checkboxen über Browser hinweg erfordert fragile `appearance: none`-CSS-Hacks oder versteckte Pseudoelemente, die Fokusringe, Touch-Trefferflächen und die Sichtbarkeit im Screenreader-Baum beeinträchtigen.
2. **Vermischung von persistenter Auswahl und transienten Interaktionszuständen:**
   - Ad-hoc-`<button>`-Umschalter verwechseln häufig den **persistenten aktiven Zustand** (`aria-pressed="true"`) mit dem **transienten Zeiger-/Tastendruck-Zustand** (`:active` / `data-pressed`) oder dem **Hover-Zustand** (`data-hovered`), was zu hängenbleibenden Hover-Stilen auf Touch-Geräten, widersprüchlichen Screenreader-Ansagen und unbeabsichtigtem Doppel-Umschalten führt, wenn `Space` oder `Enter` sowohl `keydown` als auch natives `click` auslöst oder beim Gedrückthalten wiederholt feuert.
3. **Fragmentierte Tastatur- und Auswahlregeln in Button-Gruppen:**
   - Gruppierte Toolbar-Aktionen und segmentierte Umschalter implementieren häufig Roving-`tabindex`, RTL-Pfeilumkehr, `Home`/`End`-Sprünge, das Überspringen deaktivierter Elemente sowie Einzel- vs. Mehrfachauswahlregeln immer wieder neu — was zu inkonsistentem Verhalten zwischen Komponenten und doppelten seitenweiten Fokus-/Modalitäts-Listenern führt.
4. **Abweichungen zwischen Frameworks:**
   - Die Pflege separater React-, Vue-, Svelte- und statischer HTML-Implementierungen ohne einen einzigen framework-agnostischen Kernel verursacht Abweichungen bei Randfällen (Übergänge zwischen kontrolliert und unkontrolliert, Formular-Reset-Verhalten, IME-Kompositions-Guards).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Das Repository `toggle` ist von Tag eins an so konzipiert, dass es den Architekturregeln aus [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.de-DE.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.de-DE.md) und den Schwester-Komponenten-Monorepos (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`) entspricht:

- **Strikter Layer-0-Peer-Vertrag (`NS1`, `X23`):** Jedes veröffentlichte Paket in `toggle` deklariert `@zealakit/ui-engine` (`^1.0.0-beta.2`) in `peerDependencies` (und `devDependencies` für lokalen Build/Test) und hält `"dependencies": {}`. Da `toggle` ausschließlich öffentliche `@zealakit/ui-engine`-Einstiegspunkte (`.`, `./keyboard`, `./pointer`) verwendet und niemals `@zealakit/ui-engine/internal` importiert, vermeidet es exaktes Beta-Pinning (`X23`) und teilt seitenweite IDs, Modalitäts-Tracking und Live-Region-Ansagen sauber.
- **Komponenten-Isolation (`X36`):** `toggle` importiert, bündelt oder referenziert niemals ein anderes `@zealakit/*`-UI-Komponentenpaket (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **Fünf-Paket-Layout & private DOM-Grenze (`NQ6`):** Folgt dem kanonischen Workspace-Layout `packages/{core,vanilla,react,vue,svelte}`. Reine Zustandsmaschinen, Wertmodelle und Prop-Getters liegen in `@zealakit/toggle` (`packages/core`), während imperative DOM-Anbindungshelfer privat unter `packages/core/src/dom/` bleiben (niemals in `exports` oder `files` offengelegt, verifiziert durch `check:dom-private`).
- **Namensgebung & Code-Hygiene (`X30`, `NS3`):** Alle Quelldateien und Verzeichnisse verwenden `kebab-case` (`.svelte`-Komponentendateinamen gemäß `X30` ausgenommen); TypeScript verwendet `type`-Aliase (kein `interface`), `import type`, explizite `.js`-ESM-Spezifizierer und null HTML-/CSS-Injection-Senken (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Vorhersehbares Engineering:** Entwickler und KI-Coding-Agenten, die zwischen `disclosure`, `pattern-input`, `omniselect` und `toggle` wechseln, finden dieselbe Ordnerstruktur, `createControllable` / `createStore`-Konventionen, `data-slot` / `data-state`-Attributverträge und automatisierte `pnpm check`-Prüf-Gates vor.
2. **Visuelle Freiheit (100 % Headless):** `toggle` liefert keinerlei visuelles CSS, Farben, Icons oder Layout-Regeln aus. Konsumenten gestalten Komponenten mit jeder beliebigen CSS-Strategie (Tailwind, CSS Modules, Vanilla-CSS-Selektoren auf `[data-slot]` und `[data-state]` oder CSS-Variablen) und jeder Transitions-/Animationsbibliothek.
3. **Standardmäßig barrierefrei:** Jedes Steuerelement kodiert WAI-ARIA Authoring Practices Guide (APG)-Semantik, Tastatur-Interaktionsmodelle, modalitätsbewusstes `data-focus-visible`, IME-Kompositionssicherheit und standardmäßige HTML-Formularvalidierung/-zurücksetzung direkt ab Werk.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Bedürfnisse & Ziele |
| --- | --- |
| **Design-System-Architekten** | Ein abhängigkeitsfreier, framework-agnostischer Kern mit deterministischen Zustandsübergängen und einem strikten `data-*`-Styling-Vertrag, der React, Vue, Svelte und statische HTML-Wrapper ohne Verhaltensabweichung unterstützt. |
| **Produkt-Frontend-Ingenieure** | Sofort einsetzbare barrierefreie Switch-, Toggle-Button- und Toggle-Group-Primitive mit TypeScript-Inferenz, kontrollierter/unkontrollierter Ergonomie und zuverlässiger HTML-`<form>`-Integration. |
| **KI-Coding-Agenten** | Eindeutige Prop-Verträge, explizite Fehlercodes, deterministische Zustandsmaschinen und automatisierte Compliance-Gates (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Einstellungen, Modi & Sichtbarkeitsschalter (`Switch`):**
   - Sofortige binäre Einstellungen (z. B. Dark Mode, Benachrichtigungen aktiviert, Gitternetzlinien anzeigen, Auto-Save), bei denen das Umschalten sofort ohne „Speichern“-Schaltfläche wirksam wird.
   - Schreibgeschützte Berechtigungs-/Richtlinienvorschauen (`readOnly`), die für die Inspektion per Tastatur fokussierbar bleiben, während Zustandsänderungen verhindert werden.
   - Einwilligungen oder erforderliche boolesche Flags innerhalb standardmäßiger HTML-`<form>`-Elemente mit Unterstützung für `FormData`-Übermittlung, native Einschränkungsvalidierung (`required`) und `form.reset()`.
2. **Toolbar-Aktionen & Buttons mit persistentem Zustand (`ToggleButton`):**
   - Rich-Text-/Canvas-Formatierungsaktionen (Fett, Kursiv, Anheften, Stummschalten, Lesezeichen, Live-Vorschau), bei denen der Button visuell und semantisch aktiv bleibt (`aria-pressed="true"`), bis er erneut gedrückt wird.
   - Eigenständiges Mikro-Interaktions-Styling für Hover-, aktiv gedrückte, fokussierte (`data-focus-visible`) und deaktivierte Zustände.
3. **Ansichtsumschalter, Filter & Formatierungsgruppen (`ToggleGroup`):**
   - **Einzelauswahl (erzwungene aktive Wahl):** Ansichtsumschalter (Liste / Raster / Board) oder Ausrichtungssteuerungen (Links / Mitte / Rechts), bei denen eine Option aktiv bleiben muss (`deselectable: false`).
   - **Einzelauswahl (optionale Abwahl):** Sortier- oder Einzel-Facetten-Schnellfilter, bei denen ein Klick auf das aktive Element die Auswahl auf `null` zurücksetzt (`deselectable: true`).
   - **Mehrfachauswahl:** Formatierungs-Toolbars (Fett + Kursiv + Unterstrichen) oder Multi-Tag-Filterleisten, bei denen null, ein oder mehrere Elemente gleichzeitig aktiv bleiben können.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-SW-01` | Sowohl **kontrollierten** (`checked` + `onCheckedChange`) als auch **unkontrollierten** (`defaultChecked`, Standard `false`) Zustandsmodus unterstützen, mit einer Warnung im Dev-Modus, wenn eine Komponente mitten im Lebenszyklus zwischen den Modi wechselt. | P0 |
| `BR-SW-02` | `role="switch"` und `aria-checked="true" \| "false"` auf einem nativen `<button type="button">`-Element bereitstellen (niemals ein umschließendes `<form>` bei `Enter` oder `Space` absenden). | P0 |
| `BR-SW-03` | `disabled` (nicht interaktiv, aus der Tab-Reihenfolge ausgeschlossen, aus `FormData` ausgeschlossen, setzt `disabled` und `data-disabled`) und `readOnly` (bleibt per Tastatur in der Tab-Reihenfolge fokussierbar, setzt `aria-readonly="true"` und `data-readonly`, ignoriert Benutzer-Umschaltungen und **nimmt weiterhin an `FormData` teil**) unterstützen. | P0 |
| `BR-SW-04` | `required`- und `invalid`-Zustände (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`) unterstützen, interne Validierungsfehler löschen, wenn der Benutzer in einen gültigen Zustand umschaltet, und extern kontrollierte `invalid`-Props beibehalten. | P0 |
| `BR-SW-05` | Vollständige Tastaturinteraktion unterstützen: `Tab` / `Shift+Tab`-Fokusnavigation, Umschalten per `Space` und `Enter` (einmal pro Tastendruck; unter Ignorieren von `event.repeat` und IME-Komposition) sowie `<label>`-Verknüpfungsklicks. | P0 |
| `BR-SW-06` | Vollständige HTML-`<form>`-Integration bereitstellen, wenn `name`, `required` oder `form` angegeben ist, über ein visuell verstecktes natives `<input type="checkbox">`, synchronisiert mit `checked`, `value` (Standard `"on"`), `disabled`, `required` und `form`, plus automatische Wiederherstellung auf `defaultChecked` bei `form.reset()` eines Vorfahren. | P0 |
| `BR-SW-07` | Optionale höfliche Screenreader-Statusansagen beim Umschalten über `announce()` von `@zealakit/ui-engine` unterstützen, ohne Live-Regionen pro Komponente zu erzeugen. | P1 |
| `BR-SW-08` | Transiente Interaktionsattribute (`data-hovered`, `data-pressed`, `data-focus-visible`) und persistente Zustandsattribute (`data-state="checked" \| "unchecked"`, `data-checked` oder gleichwertiger dokumentierter Vertrag) konsistent über alle Adapter hinweg bereitstellen. | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-TB-01` | Sowohl **kontrollierten** (`pressed` + `onPressedChange`) als auch **unkontrollierten** (`defaultPressed`, Standard `false`) binären Aktivzustand unterstützen. | P0 |
| `BR-TB-02` | Einen nativen `<button type="button">` mit `aria-pressed="true" \| "false"` und `data-state="on" \| "off"` rendern, der den aktiven Zustand beibehält, bis er erneut angeklickt/aktiviert oder programmatisch geändert wird. | P0 |
| `BR-TB-03` | Persistente Auswahl (`data-state="on" \| "off"`) klar von transienten Interaktionszuständen trennen: `data-hovered` (nur Nicht-Touch-Zeiger, gelöscht bei `pointerleave`/`disabled`), `data-pressed` (nur aktives Halten von Zeiger/Taste, gelöscht bei Loslassen/Abbruch/Blur), `data-focus-visible` (Tastaturmodalität über `@zealakit/ui-engine`) und `data-disabled`. | P0 |
| `BR-TB-04` | `disabled`-Zustand (`disabled`, `data-disabled`) unterstützen, Zeiger- und Tastaturaktivierung blockieren und transiente Hover-/Press-Flags beim Deaktivieren sofort zurücksetzen. | P0 |
| `BR-TB-05` | Vorhersehbare Tastaturaktivierung unterstützen (`Tab`-Fokus, einmaliges Umschalten pro Tastendruck bei `Space` und `Enter`, IME-Kompositions-Guard, Beachtung von `event.defaultPrevented`). | P0 |
| `BR-TB-06` | Optionalen Screenreader-Ansage-Callback/Option über `announce()` von `@zealakit/ui-engine` unterstützen. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-TG-01` | Ein gemeinsames Auswahlmodell über gruppierte `ToggleGroupItem`-Buttons mit zwei diskriminierten Modi bereitstellen: `type="single"` (`string \| null`) und `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | Im Modus `single` sowohl **optionale Abwahl** (`deselectable: true`, Standard — Drücken des aktiven Elements setzt den Wert auf `null`) als auch **erzwungene aktive Wahl** (`deselectable: false` — Drücken des bereits aktiven Elements hält es ausgewählt; Drücken eines anderen verschiebt die Auswahl darauf) unterstützen. | P0 |
| `BR-TG-03` | Im Modus `multiple` hängt das Drücken eines inaktiven Elements dessen Wert an; das Drücken eines aktiven Elements entfernt dessen Wert unter Beibehaltung der relativen Reihenfolge der übrigen ausgewählten Werte. | P0 |
| `BR-TG-04` | `orientation="horizontal"` (Standard) und `orientation="vertical"` unterstützen, `data-orientation` auf Gruppe und Elementen bereitstellen und Pfeiltasten entsprechend binden (`ArrowLeft`/`ArrowRight` für horizontal mit RTL-`dir`-Unterstützung, `ArrowUp`/`ArrowDown` für vertikal). | P0 |
| `BR-TG-05` | Roving-`tabindex`-Tastaturnavigation basierend auf `@zealakit/ui-engine/keyboard` (`createRovingFocus`) implementieren, sodass: ein einziger `Tab`-Stopp für die Gruppe gilt, Pfeiltasten den Fokus verschieben (nicht die Auswahl), deaktivierte Elemente übersprungen werden, `Home`/`End` zum ersten/letzten aktivierten Element springen und der Umbruch an den Enden über `wrap` (Standard `true`) konfigurierbar ist. | P0 |
| `BR-TG-06` | Sowohl `disabled` auf Gruppenebene (deaktiviert alle Elemente und blockiert Gruppenänderungen) als auch `disabled` auf Elementebene (blockiert dieses Element und schließt es von der Roving-Navigation aus) unterstützen. | P0 |
| `BR-TG-07` | `role="group"` auf `ToggleGroup` und Element-Semantik (`aria-pressed` + `data-state="on" \| "off"`, oder explizite APG-Ausrichtung gemäß `spec.md`) auf `ToggleGroupItem` bereitstellen. | P0 |
| `BR-TG-08` | Visuelle DOM-Reihenfolge für die Navigation beibehalten, selbst wenn Elemente gemountet, unmounted, neu angeordnet werden oder ihren `disabled`-Zustand dynamisch umschalten. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Anforderung | Priorität |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) enthält alle Zustandsmaschinen, Wert-Reducer, Options-Validatoren und Prop-Getters mit null Framework-Imports und einem DOM-freien Core-Einstiegspunkt (`tsconfig.pure.json` sauber). | P0 |
| `BR-ARC-02` | Jeder Framework-Adapter (`vanilla`, `react`, `vue`, `svelte`) stellt idiomatische Primitive (Hooks/Komponenten/Composables/Runes/deklarativer DOM-Binder) auf Basis von `@zealakit/toggle` bereit. | P0 |
| `BR-ARC-03` | Jeder Adapter implementiert identische `data-*`-Attributverträge, ARIA-Attribute, Tastaturnavigation und Randfall-Verhalten, verifiziert durch eine gemeinsame Matrix (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Es werden null visuelle CSS-Dateien, Theme-Tokens oder Icon-Assets ausgeliefert. Nur das strukturelle `visuallyHiddenStyle`-Objekt ist für den versteckten `<input type="checkbox">`-Formular-Proxy zulässig. | P0 |

---

## 6. Non-Functional Requirements

| Kategorie | Benchmark / Einschränkung |
| --- | --- |
| **Barrierefreiheit** | Konform mit WAI-ARIA 1.2 & WAI-ARIA APG Switch-, Button (toggle)- und Toolbar/Group-Mustern; **0 Verstöße** in automatisierten `axe-core`-Tests über alle Komponenten und Zustände hinweg. |
| **SSR & Hydratation** | Null Zugriff auf `window`, `document`, `navigator` oder `matchMedia` während der Modulauswertung oder des initialen Komponenten-Renderings; deterministisches SSR-HTML-Markup ohne Hydratations-Mismatch-Warnungen in React 18/19, Vue 3, Svelte 5 und Next.js. |
| **Bundle-Größe** | Einhaltung der `size-baseline.json`-Regressionsprüfungen (`X31`): Ziel `<= 3.5 KB` gzipped für `@zealakit/toggle` und `<= 4.0 KB` gzipped pro Adapter-Einstiegspunkt. |
| **Laufzeitabhängigkeiten** | `dependencies: {}` über alle 5 Pakete hinweg; `@zealakit/ui-engine` (`^1.0.0-beta.2`) und Framework-Laufzeiten strikt in `peerDependencies` deklariert. |
| **Sicherheit & statische Integrität** | Bestehen von `check:html-sinks` (null `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Browser- & Laufzeitunterstützung** | Node `>=20` für SSR/Tests; Evergreen Chromium, Firefox und Safari (Desktop & Mobile Touch) für DOM-/Zeiger-/Tastaturverhalten. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Bereich | Im Umfang (v1) | Außerhalb des Umfangs (v1 / Nicht-Ziele) |
| --- | --- | --- |
| **Komponenten** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | Klassische `Checkbox` (mit `indeterminate`-Tri-State), `RadioGroup` (`role="radiogroup"`, bei der Pfeiltasten automatisch auswählen), `Tabs`, animiertes Indikator-/Gleiter-CSS für `SegmentedControl`. |
| **Styling & UI** | Ungestylte semantische DOM-Primitive, `data-slot` / `data-state` / boolesche `data-*`-Attribute. | Integrierte Themes, CSS-Dateien, Tailwind-Presets, SVG-Icons oder Transitions-Stylesheets. |
| **Formularunterstützung** | Native `<form>`-Übermittlung von `Switch` (`FormData`), `required`-Validierung, `readOnly` und `form.reset()`. | First-Party-Wrapper für Formularbibliotheken (React Hook Form, Zod, VeeValidate); versteckte `<input>`-Formularbeteiligung von `ToggleGroup` (bei Bedarf auf v1.1 verschoben). |
| **Navigation & Layout** | 1D `horizontal` / `vertical` Roving-Focus für `ToggleGroup` über `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, Überspringen deaktivierter Elemente. | 2D-Raster-/Matrix-Pfeilnavigation, virtualisierte `ToggleGroup`-Sammlungen (Indexmodus `count` + `getItemAt`), Drag-to-Reorder von Toggle-Elementen. |
| **Frameworks** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adapter für Angular, SolidJS, Qwik oder Web Components. |

---

## 8. Release Strategy & Phasing

| Phase | Liefergegenstände | Exit-Gate |
| --- | --- | --- |
| **Phase 1: Core- & Vanilla-Fundament** | 5-Paket-Monorepo aufsetzen; `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, privates `dom/`) und `@zealakit/toggle-vanilla` implementieren; Repo-Compliance-Skripte (`check:*`) etablieren. | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, Core- + Vanilla-Unit-/DOM-Tests und alle `check:*`-Skripte bestehen. |
| **Phase 2: Framework-Adapter & Parität** | `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`) und `@zealakit/toggle-svelte` (Svelte-5-Runes) implementieren; gemeinsame `tests/step-1b/`-APG-, Hydratations- und Verschachtelungsmatrizen sowie `axe-core`-Suites erstellen. | 100 % der APG-Matrix-Zeilen `covered`, 0 `axe-core`-Verstöße, Hydratations- & Verschachtelungstests bestehen über alle 4 Adapter hinweg. |
| **Phase 3: Beispiele, Doku & Beta-Release** | Ausführbare `examples/{react,vue,svelte,vanilla,nextjs}` hinzufügen; Root- + Paket-READMEs in EN/VI/CN und Konsumenten-`skills/` erstellen; `size-baseline.json` erfassen; Pack-/Publish-Dry-Run ausführen. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` und Beispiel-Builds bestehen; `v1.0.0-beta.1` auf npm veröffentlichen. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Vollständiges Bestehen des Compliance-Gates (`pnpm check`):** Build, TypeScript-Typechecks (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), Unit- & DOM-Tests über alle 5 Pakete, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` und `check:size-regression` beenden alle mit `0`.
2. **Bestehen des Dokumentations- & Paketierungs-Gates (`pnpm readme:check` & `pnpm release:check`):** EN/VI/CN-README-Parität verifiziert; Tarballs lassen sich über `pnpm pack:packages` sauber packen, ohne geleakte `src/dom/`-Pfade (`NQ6`) und ohne Workspace-Protokoll-Leaks (`NS2`).
3. **Verhaltens- & Barrierefreiheitsparität:**
   - 100 % der Zeilen von `tests/step-1b/apg-matrix.json` haben den Status `"covered"` mit zugeordneten Tests in Vanilla, React, Vue und Svelte.
   - 100 % der `Switch`-Formularübermittlungs-, `required`-Einschränkungsvalidierungs-, `readOnly`-Erhaltungs- und `form.reset()`-Szenarien bestehen in `happy-dom` und Browser-E2E.
   - Null `axe-core`-Barrierefreiheitsverstöße in jedem Standard-, aktiven, deaktivierten, schreibgeschützten, ungültigen und gruppierten Zustand.
4. **Abhängigkeitsfreiheits- & Isolationsnachweis:** Alle 5 veröffentlichten Manifeste deklarieren `"dependencies": {}` und bestehen `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.de-DE.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.de-DE.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **Veröffentlichungsmodell des Core-Pakets (Veröffentlichtes Peer vs. Gevendorter privater Core):**
   - *Beobachtete Abweichung:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json` und `pattern-input/packages/core/package.json` sind alle `"private": false` und in den `peerDependencies` der Adapter (`"workspace:^"`) deklariert, während `disclosure/.agents/AGENTS.md` (und `datagrid/docs/brd.md`) das Vendoring des privaten Core in `dist/vendor/core` erwähnen.
   - *Annahme in diesem BRD:* `@zealakit/toggle` ist `"private": false` und in den `peerDependencies` der Adapter aufgeführt (entsprechend den tatsächlichen `package.json`-Manifesten von `pattern-input`, `notice`, `overlay` und `disclosure`). Vor dem Phase-3-Packaging bestätigen, ob `scripts/pack-packages.mjs` den Core veröffentlicht lassen oder vendoren soll.
2. **Attributbenennung (`data-slot` vs. `data-part`, Werte boolescher Attribute):**
   - *Beobachtete Abweichung:* `disclosure` und `treeview` verwenden `data-slot="..."` und `""` (leere Zeichenkette) für boolesche Attribute (`data-disabled=""`), während `omniselect` und `notice` `data-part` / `data-notice-part` verwenden und `treeview` `"true"` bei `data-focus-visible` nutzt.
   - *Annahme in diesem BRD:* Standardisierung auf `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) und leere Zeichenkette `""` (`boolAttr(v) => v ? "" : undefined`) passend zu `disclosure` und `notice/packages/core/src/attributes/names.ts`.
3. **Optionsname für die Abwahl im Single-Modus von ToggleGroup:**
   - *Beobachtete Unklarheit:* `disclosure` nennt das Flag zum Zuklappen im Single-Modus `collapsible?: boolean` (spezifisch für Accordions). Für `ToggleGroup` ist `deselectable?: boolean` (oder `allowEmpty?: boolean`) für Nicht-Accordion-Buttons klarer. `spec.md` übernimmt `deselectable?: boolean` (Standard `true`); finalen Prop-Namen vor v1.0 bestätigen.
4. **Formularbeteiligung von ToggleGroup:**
   - *Annahme:* `Switch` enthält in v1 die vollständige versteckte `<form>`-Übermittlung, Validierung und Zurücksetzung. Die Formularübermittlung von `ToggleGroup` (über versteckte `<input>`s bei Angabe von `name`) wird auf v1.1 verschoben, sofern sie nicht in Phase 2 priorisiert wird.
