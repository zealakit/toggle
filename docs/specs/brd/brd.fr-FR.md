# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Champ | Valeur |
| --- | --- |
| **Produit** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Topologie du dépôt** | Monorepo pnpm à 5 paquets (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Paquet cœur** | `@zealakit/toggle` (`packages/core`, `"private": false`, noyau sans framework et prop getters) |
| **Paquets adaptateurs** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Dépendance moteur requise** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, points d'entrée publics uniquement ; zéro import `/internal`) |
| **Base d'exécution et d'outillage** | Node `>=20`, `pnpm@12.18.0`, ESM uniquement (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte : `["**/*.svelte"]`), licence MIT |
| **Base Lint / Format / Test** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (sur le `dist/` compilé), `axe-core` |
| **Statut du document** | Brouillon v1.0 — Référentiel d'architecture et d'exigences |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) est le module de contrôle d'interface headless de l'écosystème Zealakit dédié au **basculement instantané d'état** et au **maintien de la sélection active**. Il fournit trois primitives cohérentes — **Switch**, **Toggle Button** et **Toggle Group** — bâties sur un cœur partagé sans framework (`@zealakit/toggle`) et exposées via des adaptateurs idiomatiques pour Vanilla JS/HTML, React, Vue 3 et Svelte 5.

En cohérence avec chaque paquet frère de l'écosystème Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`), `toggle` sépare les machines à états comportementales, la navigation clavier et la sémantique WAI-ARIA de la présentation visuelle, et consomme `@zealakit/ui-engine` strictement en `peerDependency`.

### 2.2 Problem Statement

Les équipes applicatives et les mainteneurs de design systems rencontrent de manière récurrente des défauts subtils de justesse, d'accessibilité et de maintenabilité lorsqu'ils implémentent des interrupteurs et des groupes de boutons bascules depuis zéro ou via des champs de formulaire natifs :

1. **Limites des cases à cocher natives pour les interrupteurs :**
   - Les éléments standard `<input type="checkbox">` ne communiquent pas la sémantique `role="switch"` de manière uniforme entre technologies d'assistance sans rôles ARIA explicites, et ne respectent pas l'attribut HTML `readonly` (les cases à cocher natives ignorent `readonly` et basculent tout de même au clic).
   - La mise en forme des cases à cocher natives entre navigateurs exige des contournements CSS fragiles avec `appearance: none` ou des pseudo-éléments masqués qui altèrent les anneaux de focus, les zones tactiles et la visibilité dans l'arbre du lecteur d'écran.
2. **Confusion entre sélection persistante et états d'interaction transitoires :**
   - Les boutons bascules `<button>` ad hoc confondent souvent l'**état actif persistant** (`aria-pressed="true"`) avec l'**état d'appui transitoire au pointeur ou au clavier** (`:active` / `data-pressed`) ou l'**état de survol** (`data-hovered`), ce qui entraîne des styles de survol bloqués sur les appareils tactiles, des annonces incohérentes aux lecteurs d'écran et des doubles basculements involontaires lorsque `Space` ou `Enter` déclenche à la fois `keydown` et le `click` natif ou se répète tant que la touche est maintenue.
3. **Règles de clavier et de sélection fragmentées dans les groupes de boutons :**
   - Les barres d'actions groupées et sélecteurs segmentés réimplémentent fréquemment le `tabindex` itinérant, l'inversion des flèches en RTL, les sauts `Home`/`End`, le saut des éléments désactivés et les règles de sélection simple vs multiple — produisant un comportement incohérent d'un composant à l'autre et des écouteurs globaux de focus/modalité dupliqués.
4. **Dérive inter-frameworks :**
   - Maintenir des implémentations distinctes pour React, Vue, Svelte et HTML statique sans un noyau unique agnostique au framework provoque des divergences sur les cas limites (transitions contrôlé vs non contrôlé, réinitialisation de formulaire, gardes de composition IME).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Le dépôt `toggle` est conçu dès le premier jour pour respecter les règles architecturales établies dans [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.fr-FR.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.fr-FR.md) et les monorepos de composants frères (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`) :

- **Contrat pair strict de couche 0 (`NS1`, `X23`) :** Chaque paquet publié dans `toggle` déclare `@zealakit/ui-engine` (`^1.0.0-beta.2`) dans `peerDependencies` (et `devDependencies` pour le build/test local) et conserve `"dependencies": {}`. Comme `toggle` utilise uniquement les points d'entrée publics de `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) et n'importe jamais `@zealakit/ui-engine/internal`, il évite le verrouillage exact sur une bêta (`X23`) et partage proprement les identifiants globaux de page, le suivi de modalité et les annonces de région live.
- **Isolation des composants (`X36`) :** `toggle` n'importe, n'empaquette ni ne référence jamais aucun paquet de composant UI frère `@zealakit/*` (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **Structure à cinq paquets et frontière DOM privée (`NQ6`) :** Suit l'organisation canonique des espaces de travail `packages/{core,vanilla,react,vue,svelte}`. Les machines à états pures, modèles de valeur et prop getters résident dans `@zealakit/toggle` (`packages/core`), tandis que les assistants impératifs d'attachement DOM restent privés sous `packages/core/src/dom/` (jamais exposés dans `exports` ni `files`, vérifié par `check:dom-private`).
- **Nommage et hygiène du code (`X30`, `NS3`) :** Tous les fichiers et répertoires source utilisent le `kebab-case` (avec exemption pour les noms de composants `.svelte` selon `X30`) ; TypeScript utilise des alias `type` (pas d'`interface`), `import type`, des spécificateurs ESM explicites en `.js`, et zéro puits d'injection HTML/CSS (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Ingénierie prévisible :** Les développeurs et agents de code IA passant entre `disclosure`, `pattern-input`, `omniselect` et `toggle` retrouvent la même arborescence de dossiers, les mêmes conventions `createControllable` / `createStore`, les mêmes contrats d'attributs `data-slot` / `data-state` et les mêmes portes de vérification automatisées `pnpm check`.
2. **Liberté visuelle (100 % Headless) :** `toggle` ne fournit aucun CSS visuel, aucune couleur, aucune icône ni aucune règle de mise en page. Les consommateurs stylisent les composants avec n'importe quelle stratégie CSS (Tailwind, CSS Modules, sélecteurs CSS vanilla ciblant `[data-slot]` et `[data-state]`, ou variables CSS) et n'importe quelle bibliothèque de transition/animation.
3. **Accessible par défaut :** Chaque contrôle intègre nativement la sémantique WAI-ARIA Authoring Practices Guide (APG), les modèles d'interaction clavier, `data-focus-visible` sensible à la modalité, la sécurité de composition IME et le support standard de validation/réinitialisation des formulaires HTML.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Besoins et objectifs |
| --- | --- |
| **Architectes Design System** | Un cœur sans dépendance, agnostique au framework, avec des transitions d'état déterministes et un contrat de style `data-*` strict prenant en charge React, Vue, Svelte et les wrappers HTML statiques sans dérive comportementale. |
| **Ingénieurs Frontend Produit** | Des primitives Switch, Toggle Button et Toggle Group accessibles prêtes à l'emploi avec inférence TypeScript, ergonomie contrôlée/non contrôlée et intégration fiable à `<form>` HTML. |
| **Agents de code IA** | Des contrats de props sans ambiguïté, des codes d'erreur explicites, des machines à états déterministes et des portes de conformité automatisées (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Paramètres, modes et interrupteurs de visibilité (`Switch`) :**
   - Paramètres binaires instantanés (par ex. Mode sombre, Notifications activées, Afficher la grille, Enregistrement automatique) où le basculement prend effet immédiatement sans bouton « Enregistrer ».
   - Aperçus de permissions/politiques en lecture seule (`readOnly`) qui restent focalisables au clavier pour inspection tout en empêchant les changements d'état.
   - Consentements ou indicateurs booléens requis dans des éléments `<form>` HTML standard prenant en charge la soumission `FormData`, la validation de contrainte native (`required`) et `form.reset()`.
2. **Actions de barre d'outils et boutons à état persistant (`ToggleButton`) :**
   - Actions de mise en forme de texte riche / canevas (Gras, Italique, Épingler, Couper le son, Signet, Aperçu en direct) où le bouton reste visuellement et sémantiquement actif (`aria-pressed="true"`) jusqu'à un nouvel appui.
   - Style de micro-interaction distinct pour les états survolé, activement pressé, focalisé (`data-focus-visible`) et désactivé.
3. **Sélecteurs de vue, filtres et groupes de mise en forme (`ToggleGroup`) :**
   - **Sélection simple (choix actif forcé) :** Sélecteurs de vue (Liste / Grille / Tableau) ou contrôles d'alignement (Gauche / Centre / Droite) où une option doit rester active (`deselectable: false`).
   - **Sélection simple (désélection optionnelle) :** Filtres rapides de tri ou à facette unique où cliquer sur l'élément actif ramène la sélection à `null` (`deselectable: true`).
   - **Sélection multiple :** Barres d'outils de mise en forme (Gras + Italique + Souligné) ou barres de filtres multi-tags où zéro, un ou plusieurs éléments peuvent rester actifs simultanément.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-SW-01` | Prendre en charge les modes d'état **contrôlé** (`checked` + `onCheckedChange`) et **non contrôlé** (`defaultChecked`, `false` par défaut), avec un avertissement en mode dev si un composant change de mode en cours de cycle de vie. | P0 |
| `BR-SW-02` | Exposer `role="switch"` et `aria-checked="true" \| "false"` sur un élément natif `<button type="button">` (sans jamais soumettre un `<form>` englobant sur `Enter` ou `Space`). | P0 |
| `BR-SW-03` | Prendre en charge `disabled` (non interactif, exclu de l'ordre de tabulation, exclu de `FormData`, définit `disabled` et `data-disabled`) et `readOnly` (reste focalisable au clavier dans l'ordre de tabulation, définit `aria-readonly="true"` et `data-readonly`, ignore les basculements utilisateur et **participe toujours à `FormData`**). | P0 |
| `BR-SW-04` | Prendre en charge les états `required` et `invalid` (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`), en effaçant les erreurs de validation internes lorsque l'utilisateur bascule vers un état valide tout en préservant les props `invalid` contrôlées de l'extérieur. | P0 |
| `BR-SW-05` | Prendre en charge l'interaction clavier complète : parcours de focus `Tab` / `Shift+Tab`, basculement par `Space` et `Enter` (une fois par appui ; en ignorant `event.repeat` et la composition IME), et clics associés via `<label>`. | P0 |
| `BR-SW-06` | Fournir une intégration `<form>` HTML complète lorsque `name`, `required` ou `form` est fourni via un `<input type="checkbox">` natif visuellement masqué, synchronisé avec `checked`, `value` (`"on"` par défaut), `disabled`, `required` et `form`, plus une restauration automatique à `defaultChecked` lors de `form.reset()` sur un ancêtre. | P0 |
| `BR-SW-07` | Prendre en charge des annonces d'état polies optionnelles pour lecteur d'écran lors du basculement via `announce()` de `@zealakit/ui-engine` sans créer de régions live par composant. | P1 |
| `BR-SW-08` | Exposer de manière cohérente entre adaptateurs les attributs d'interaction transitoire (`data-hovered`, `data-pressed`, `data-focus-visible`) et les attributs d'état persistant (`data-state="checked" \| "unchecked"`, `data-checked` ou contrat documenté équivalent). | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-TB-01` | Prendre en charge l'état actif binaire **contrôlé** (`pressed` + `onPressedChange`) et **non contrôlé** (`defaultPressed`, `false` par défaut). | P0 |
| `BR-TB-02` | Rendre un `<button type="button">` natif avec `aria-pressed="true" \| "false"` et `data-state="on" \| "off"`, en conservant l'état actif jusqu'à un nouveau clic/activation ou une modification programmatique. | P0 |
| `BR-TB-03` | Séparer clairement la sélection persistante (`data-state="on" \| "off"`) des états d'interaction transitoires : `data-hovered` (pointeurs non tactiles uniquement, effacé sur `pointerleave`/`disabled`), `data-pressed` (maintien actif du pointeur/touche uniquement, effacé au relâchement/annulation/blur), `data-focus-visible` (modalité clavier via `@zealakit/ui-engine`), et `data-disabled`. | P0 |
| `BR-TB-04` | Prendre en charge l'état `disabled` (`disabled`, `data-disabled`), en bloquant l'activation au pointeur et au clavier et en réinitialisant immédiatement les indicateurs transitoires de survol/appui dès la désactivation. | P0 |
| `BR-TB-05` | Prendre en charge une activation clavier prévisible (focus `Tab`, un seul basculement par appui sur `Space` et `Enter`, garde de composition IME, respect de `event.defaultPrevented`). | P0 |
| `BR-TB-06` | Prendre en charge un callback/option d'annonce lecteur d'écran optionnel via `announce()` de `@zealakit/ui-engine`. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-TG-01` | Fournir un modèle de sélection partagé sur des boutons `ToggleGroupItem` groupés avec deux modes discriminés : `type="single"` (`string \| null`) et `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | En mode `single`, prendre en charge à la fois la **désélection optionnelle** (`deselectable: true`, par défaut — appuyer sur l'élément actif définit la valeur à `null`) et le **choix actif forcé** (`deselectable: false` — appuyer sur l'élément déjà actif le maintient sélectionné ; appuyer sur un autre déplace la sélection vers celui-ci). | P0 |
| `BR-TG-03` | En mode `multiple`, appuyer sur un élément inactif ajoute sa valeur ; appuyer sur un élément actif retire sa valeur tout en préservant l'ordre relatif des valeurs sélectionnées restantes. | P0 |
| `BR-TG-04` | Prendre en charge `orientation="horizontal"` (par défaut) et `orientation="vertical"`, en exposant `data-orientation` sur le groupe et les éléments et en liant les touches fléchées en conséquence (`ArrowLeft`/`ArrowRight` pour l'horizontal avec support RTL `dir`, `ArrowUp`/`ArrowDown` pour le vertical). | P0 |
| `BR-TG-05` | Implémenter la navigation clavier par `tabindex` itinérant adossée à `@zealakit/ui-engine/keyboard` (`createRovingFocus`), garantissant : un seul arrêt `Tab` pour le groupe, les touches fléchées déplacent le focus (pas la sélection), les éléments désactivés sont sautés, `Home`/`End` sautent au premier/dernier élément activé, et le bouclage aux extrémités est configurable via `wrap` (`true` par défaut). | P0 |
| `BR-TG-06` | Prendre en charge à la fois `disabled` au niveau du groupe (désactive tous les éléments et bloque les changements du groupe) et `disabled` au niveau de l'élément (bloque cet élément et l'exclut de la navigation itinérante). | P0 |
| `BR-TG-07` | Exposer `role="group"` sur `ToggleGroup` et la sémantique d'élément (`aria-pressed` + `data-state="on" \| "off"`, ou alignement APG explicite tel que spécifié dans `spec.md`) sur `ToggleGroupItem`. | P0 |
| `BR-TG-08` | Maintenir l'ordre visuel du DOM pour la navigation même lorsque des éléments sont montés, démontés, réordonnés ou basculent dynamiquement leur état `disabled`. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Exigence | Priorité |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) contient toutes les machines à états, réducteurs de valeurs, validateurs d'options et prop getters avec zéro import de framework et un point d'entrée cœur sans DOM (conforme à `tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Chaque adaptateur de framework (`vanilla`, `react`, `vue`, `svelte`) expose des primitives idiomatiques (hooks/composants/composables/runes/lieur DOM déclaratif) adossées à `@zealakit/toggle`. | P0 |
| `BR-ARC-03` | Chaque adaptateur implémente des contrats d'attributs `data-*`, attributs ARIA, navigation clavier et comportements aux cas limites identiques, vérifiés par une matrice partagée (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Zéro fichier CSS visuel, jeton de thème ou ressource d'icône n'est livré. Seul l'objet structurel `visuallyHiddenStyle` est autorisé pour le proxy de formulaire `<input type="checkbox">` masqué. | P0 |

---

## 6. Non-Functional Requirements

| Catégorie | Référence / Contrainte |
| --- | --- |
| **Accessibilité** | Conforme à WAI-ARIA 1.2 et aux motifs WAI-ARIA APG Switch, Button (toggle) et Toolbar/Group ; **0 violation** dans les tests automatisés `axe-core` sur tous les composants et états. |
| **SSR et Hydratation** | Zéro accès à `window`, `document`, `navigator` ou `matchMedia` pendant l'évaluation du module ou le rendu initial du composant ; balisage HTML SSR déterministe avec zéro avertissement de divergence d'hydratation sous React 18/19, Vue 3, Svelte 5 et Next.js. |
| **Taille de bundle** | Respecter les contrôles de régression `size-baseline.json` (`X31`) : cible `<= 3.5 KB` gzippé pour `@zealakit/toggle` et `<= 4.0 KB` gzippé par point d'entrée d'adaptateur. |
| **Dépendances d'exécution** | `dependencies: {}` sur l'ensemble des 5 paquets ; `@zealakit/ui-engine` (`^1.0.0-beta.2`) et les runtimes de framework déclarés strictement dans `peerDependencies`. |
| **Sécurité et sûreté statique** | Réussir `check:html-sinks` (zéro `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Support navigateurs et runtime** | Node `>=20` pour SSR/tests ; Chromium, Firefox et Safari evergreen (bureau et tactile mobile) pour le comportement DOM/pointeur/clavier. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Domaine | Dans le périmètre (v1) | Hors périmètre (v1 / Non-objectifs) |
| --- | --- | --- |
| **Composants** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | `Checkbox` classique (avec tri-état `indeterminate`), `RadioGroup` (`role="radiogroup"` où les flèches sélectionnent automatiquement), `Tabs`, CSS d'indicateur/glissière animée `SegmentedControl`. |
| **Style et UI** | Primitives DOM sémantiques sans style, attributs `data-slot` / `data-state` / `data-*` booléens. | Thèmes intégrés, fichiers CSS, presets Tailwind, icônes SVG ou feuilles de style de transition. |
| **Support de formulaire** | Soumission `<form>` native de `Switch` (`FormData`), validation `required`, `readOnly` et `form.reset()`. | Wrappers d'adaptateurs de bibliothèques de formulaires tierces (React Hook Form, Zod, VeeValidate) ; participation au formulaire par `<input>` masqué pour `ToggleGroup` (reportée en v1.1 si demandée). |
| **Navigation et disposition** | Focus itinérant 1D `horizontal` / `vertical` pour `ToggleGroup` via `@zealakit/ui-engine/keyboard`, `dir` RTL, `wrap`, saut des désactivés. | Navigation par flèches en grille/matrice 2D, collections `ToggleGroup` virtualisées (mode index `count` + `getItemAt`), glisser-pour-réordonner des éléments bascules. |
| **Frameworks** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Adaptateurs Angular, SolidJS, Qwik ou Web Components. |

---

## 8. Release Strategy & Phasing

| Phase | Livrables | Critère de sortie |
| --- | --- | --- |
| **Phase 1 : Cœur et fondation Vanilla** | Échafauder le monorepo à 5 paquets ; implémenter `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, `dom/` privé) et `@zealakit/toggle-vanilla` ; établir les scripts de conformité du dépôt (`check:*`). | `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, tests unitaires/DOM core + vanilla et tous les scripts `check:*` réussissent. |
| **Phase 2 : Adaptateurs de framework et parité** | Implémenter `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`) et `@zealakit/toggle-svelte` (runes Svelte 5) ; rédiger les matrices partagées `tests/step-1b/` APG, hydratation et imbrication ainsi que les suites `axe-core`. | 100 % des lignes de la matrice APG à `covered`, 0 violation `axe-core`, tests d'hydratation et d'imbrication réussis sur les 4 adaptateurs. |
| **Phase 3 : Exemples, documentation et sortie bêta** | Ajouter les exemples exécutables `examples/{react,vue,svelte,vanilla,nextjs}` ; rédiger les README racine + par paquet EN/VI/CN et les `skills/` consommateurs ; enregistrer `size-baseline.json` ; exécuter le dry-run de pack/publication. | `pnpm check`, `pnpm readme:check`, `pnpm release:check` et les builds d'exemples réussissent ; publier `v1.0.0-beta.1` sur npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Réussite complète des portes de conformité (`pnpm check`) :** Build, vérifications de types TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), tests unitaires et DOM sur les 5 paquets, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` et `check:size-regression` retournent tous `0`.
2. **Réussite des portes documentation et empaquetage (`pnpm readme:check` & `pnpm release:check`) :** Parité des README EN/VI/CN vérifiée ; les archives tarball s'empaquettent proprement via `pnpm pack:packages` sans fuite de chemins `src/dom/` (`NQ6`) ni fuite du protocole workspace (`NS2`).
3. **Parité comportementale et d'accessibilité :**
   - 100 % des lignes de `tests/step-1b/apg-matrix.json` ont le statut `"covered"` avec des tests mappés dans Vanilla, React, Vue et Svelte.
   - 100 % des scénarios de soumission de formulaire `Switch`, validation de contrainte `required`, préservation `readOnly` et `form.reset()` réussissent dans `happy-dom` et en E2E navigateur.
   - Zéro violation d'accessibilité `axe-core` dans chaque état par défaut, actif, désactivé, lecture seule, invalide et groupé.
4. **Preuve zéro dépendance et isolation :** Les 5 manifestes publiés déclarent `"dependencies": {}` et réussissent `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.fr-FR.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.fr-FR.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **Modèle de publication du paquet cœur (Pair publié vs Cœur privé vendored) :**
   - *Variation observée :* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json` et `pattern-input/packages/core/package.json` ont tous `"private": false` et sont déclarés dans les `peerDependencies` des adaptateurs (`"workspace:^"`), tandis que `disclosure/.agents/AGENTS.md` (et `datagrid/docs/brd.md`) mentionnent le vendoring du cœur privé dans `dist/vendor/core`.
   - *Hypothèse dans ce BRD :* `@zealakit/toggle` est `"private": false` et listé dans les `peerDependencies` des adaptateurs (en cohérence avec les manifestes `package.json` réels de `pattern-input`, `notice`, `overlay` et `disclosure`). Confirmer avant l'empaquetage de la Phase 3 si `scripts/pack-packages.mjs` doit garder le cœur publié ou le vendoriser.
2. **Nommage des attributs (`data-slot` vs `data-part`, valeurs d'attributs booléens) :**
   - *Variation observée :* `disclosure` et `treeview` utilisent `data-slot="..."` et `""` (chaîne vide) pour les attributs booléens (`data-disabled=""`), tandis que `omniselect` et `notice` utilisent `data-part` / `data-notice-part` et `treeview` utilise `"true"` sur `data-focus-visible`.
   - *Hypothèse dans ce BRD :* Standardiser sur `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) et la chaîne vide `""` (`boolAttr(v) => v ? "" : undefined`) en accord avec `disclosure` et `notice/packages/core/src/attributes/names.ts`.
3. **Nom de l'option de désélection en mode simple de ToggleGroup :**
   - *Ambiguïté observée :* `disclosure` nomme le drapeau de repli en mode simple `collapsible?: boolean` (spécifique aux Accordions). Pour `ToggleGroup`, `deselectable?: boolean` (ou `allowEmpty?: boolean`) est plus clair pour des boutons non accordéon. `spec.md` adopte `deselectable?: boolean` (`true` par défaut) ; confirmer le nom final de la prop avant la v1.0.
4. **Participation au formulaire de ToggleGroup :**
   - *Hypothèse :* `Switch` inclut la soumission `<form>` complète par champ masqué, la validation et la réinitialisation en v1. La soumission de formulaire de `ToggleGroup` (via des `<input>` masqués lorsque `name` est fourni) est reportée à la v1.1 sauf priorisation en Phase 2.
