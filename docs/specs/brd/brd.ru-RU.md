# Business Requirements Document (BRD) — `@zealakit/toggle`

## 1. Document Metadata & Release Context

| Field | Value |
| --- | --- |
| **Продукт** | Zealakit Toggle (`github.com/zealakit/toggle`) |
| **Топология репозитория** | 5-пакетный монорепозиторий pnpm (`packages/core`, `packages/vanilla`, `packages/react`, `packages/vue`, `packages/svelte`) |
| **Базовый пакет** | `@zealakit/toggle` (`packages/core`, `"private": false`, независимое от фреймворков ядро и геттеры пропов) |
| **Пакеты адаптеров** | `@zealakit/toggle-vanilla`, `@zealakit/toggle-react`, `@zealakit/toggle-vue`, `@zealakit/toggle-svelte` |
| **Обязательный peer-движок** | `@zealakit/ui-engine` (`^1.0.0-beta.2`, только публичные точки входа; ноль импортов `/internal`) |
| **Базовая среда выполнения и инструменты** | Node `>=20`, `pnpm@12.18.0`, только ESM (`"type": "module"`), TypeScript `^6.0.3`, `"sideEffects": false` (Svelte: `["**/*.svelte"]`), лицензия MIT |
| **Базовый набор для линтинга, форматирования и тестов** | `oxlint`, `oxfmt`, `node --test` + `happy-dom` (по собранному `dist/`), `axe-core` |
| **Статус документа** | Черновик v1.0 — базовый документ по архитектуре и требованиям |

---

## 2. Executive Summary & Problem Statement

### 2.1 Executive Summary

**Zealakit Toggle** (`toggle`) — это headless-модуль UI-управления в экосистеме Zealakit, предназначенный для **мгновенного переключения состояния** и **удержания активного выбора**. Он предоставляет три согласованных примитива — **Switch**, **Toggle Button** и **Toggle Group**, — построенных на общем независимом от фреймворков ядре (`@zealakit/toggle`) и доступных через идиоматичные адаптеры для Vanilla JS/HTML, React, Vue 3 и Svelte 5.

В соответствии со всеми смежными пакетами экосистемы Zealakit (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`), `toggle` отделяет поведенческие конечные автоматы, клавиатурную навигацию и семантику WAI-ARIA от визуального представления и использует `@zealakit/ui-engine` строго как `peerDependency`.

### 2.2 Problem Statement

Команды разработки приложений и сопровождения дизайн-систем регулярно сталкиваются со скрытыми ошибками корректности, доступности и поддерживаемости при реализации переключателей и групп кнопок-переключателей с нуля или через нативные элементы форм:

1. **Ограничения нативного чекбокса для переключателей (Switch):**
   - Стандартные элементы `<input type="checkbox">` не передают семантику `role="switch"` согласованно во всех вспомогательных технологиях без явных ARIA-ролей, а также не соблюдают HTML-атрибут `readonly` (нативные чекбоксы игнорируют `readonly` и всё равно переключаются при клике).
   - Стилизация нативных чекбоксов в разных браузерах требует хрупких CSS-хаков с `appearance: none` или скрытых псевдоэлементов, которые ломают кольца фокуса, области касания и видимость в дереве экранного диктора.
2. **Смешивание постоянного выбора и кратковременных состояний взаимодействия:**
   - Самодельные переключатели `<button>` часто путают **постоянное активное состояние** (`aria-pressed="true"`) с **кратковременным состоянием нажатия указателем/клавиатурой** (`:active` / `data-pressed`) или **состоянием наведения** (`data-hovered`), что приводит к «залипанию» стилей hover на сенсорных устройствах, несогласованным объявлениям экранных дикторов и случайным двойным переключениям, когда `Space` или `Enter` вызывают одновременно `keydown` и нативный `click` или срабатывают повторно при удержании клавиши.
3. **Фрагментированные правила клавиатуры и выбора в группах кнопок:**
   - Сгруппированные действия панели инструментов и сегментированные переключатели часто заново реализуют перемещаемый `tabindex`, инверсию стрелок в RTL, переходы `Home`/`End`, пропуск отключённых элементов и правила одиночного/множественного выбора — что приводит к несогласованному поведению компонентов и дублированию глобальных слушателей фокуса и модальности.
4. **Расхождение между фреймворками:**
   - Поддержка отдельных реализаций для React, Vue, Svelte и статического HTML без единого независимого от фреймворков ядра вызывает расхождения в граничных случаях (переходы между управляемым и неуправляемым режимами, поведение сброса формы, защита от IME-композиции).

---

## 3. Ecosystem Alignment & Value Proposition

### 3.1 Alignment with `@zealakit/ui-engine` and Sibling Repositories

Репозиторий `toggle` с первого дня спроектирован в соответствии с архитектурными правилами, установленными в [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.ru-RU.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.ru-RU.md) и смежных монорепозиториях компонентов (`disclosure`, `notice`, `overlay`, `omniselect`, `pattern-input`, `treeview`):

- **Строгий peer-контракт уровня 0 (`NS1`, `X23`):** Каждый публикуемый пакет в `toggle` объявляет `@zealakit/ui-engine` (`^1.0.0-beta.2`) в `peerDependencies` (и в `devDependencies` для локальной сборки/тестирования) и сохраняет `"dependencies": {}`. Поскольку `toggle` использует только публичные точки входа `@zealakit/ui-engine` (`.`, `./keyboard`, `./pointer`) и никогда не импортирует `@zealakit/ui-engine/internal`, он избегает точной привязки к бета-версии (`X23`) и корректно разделяет глобальные для страницы ID, отслеживание модальности и объявления live-областей.
- **Изоляция компонентов (`X36`):** `toggle` никогда не импортирует, не включает в бандл и не ссылается ни на один смежный UI-пакет `@zealakit/*` (`disclosure`, `overlay`, `omniselect`, `notice`, `pattern-input`, `chrono`, `datagrid`, `treeview`, `quill`).
- **Пятипакетная структура и приватная граница DOM (`NQ6`):** Следует канонической структуре рабочего пространства `packages/{core,vanilla,react,vue,svelte}`. Чистые конечные автоматы, модели значений и геттеры пропов находятся в `@zealakit/toggle` (`packages/core`), тогда как императивные помощники привязки к DOM остаются приватными в `packages/core/src/dom/` (никогда не раскрываются в `exports` или `files`, что проверяется скриптом `check:dom-private`).
- **Именование и гигиена кода (`X30`, `NS3`):** Все исходные файлы и каталоги используют `kebab-case` (имена файлов компонентов `.svelte` освобождены согласно `X30`); в TypeScript используются псевдонимы `type` (без `interface`), `import type`, явные спецификаторы ESM `.js` и отсутствуют стоки инъекций HTML/CSS (`NS3`).

### 3.2 Value Proposition Across the Ecosystem

1. **Предсказуемая разработка:** Разработчики и ИИ-агенты, переходящие между `disclosure`, `pattern-input`, `omniselect` и `toggle`, встречают единую структуру каталогов, соглашения `createControllable` / `createStore`, контракты атрибутов `data-slot` / `data-state` и автоматизированные проверки `pnpm check`.
2. **Свобода визуального оформления (100% Headless):** `toggle` не поставляет визуальный CSS, цвета, иконки или правила раскладки. Потребители стилизуют компоненты с помощью любой CSS-стратегии (Tailwind, CSS Modules, обычные CSS-селекторы по `[data-slot]` и `[data-state]` или CSS-переменные) и любой библиотеки переходов/анимаций.
3. **Доступность по умолчанию:** Каждый элемент управления реализует семантику WAI-ARIA Authoring Practices Guide (APG), модели клавиатурного взаимодействия, зависящий от модальности атрибут `data-focus-visible`, защиту при IME-композиции и стандартную поддержку валидации и сброса HTML-форм из коробки.

---

## 4. Target Users & Primary Use Cases

### 4.1 Target Personas

| Persona | Needs & Goals |
| --- | --- |
| **Архитекторы дизайн-систем** | Независимое от фреймворков ядро без зависимостей с детерминированными переходами состояний и строгим контрактом стилизации `data-*`, поддерживающее обёртки для React, Vue, Svelte и статического HTML без расхождения поведения. |
| **Продуктовые фронтенд-инженеры** | Готовые доступные примитивы Switch, Toggle Button и Toggle Group с выводом типов TypeScript, удобством управляемого/неуправляемого режимов и надёжной интеграцией с HTML `<form>`. |
| **ИИ-агенты для разработки** | Однозначные контракты пропов, явные коды ошибок, детерминированные конечные автоматы и автоматизированные проверки соответствия (`check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`). |

### 4.2 Primary Use Cases

1. **Переключатели настроек, режимов и видимости (`Switch`):**
   - Мгновенные бинарные настройки (например, тёмная тема, уведомления включены, показать сетку, автосохранение), где переключение вступает в силу немедленно без кнопки «Сохранить».
   - Предпросмотры разрешений/политик только для чтения (`readOnly`), которые остаются доступными для фокуса с клавиатуры для изучения, но предотвращают изменение состояния.
   - Флаги согласия или обязательные булевы поля внутри стандартных элементов HTML `<form>`, поддерживающие отправку `FormData`, нативную валидацию ограничений (`required`) и `form.reset()`.
2. **Действия панели инструментов и кнопки с постоянным состоянием (`ToggleButton`):**
   - Действия форматирования текста или холста (Полужирный, Курсив, Закрепить, Без звука, Закладка, Предпросмотр в реальном времени), где кнопка остаётся визуально и семантически активной (`aria-pressed="true"`) до повторного нажатия.
   - Раздельная стилизация микро-взаимодействий для состояний наведения, активного нажатия, фокуса (`data-focus-visible`) и отключения.
3. **Переключатели представлений, фильтры и группы форматирования (`ToggleGroup`):**
   - **Одиночный выбор (обязательный активный вариант):** Переключатели вида (Список / Сетка / Доска) или элементы выравнивания (Слева / По центру / Справа), где один вариант должен оставаться активным (`deselectable: false`).
   - **Одиночный выбор (с возможностью снятия выделения):** Сортировка или быстрые фильтры по одному признаку, где повторный клик по активному элементу сбрасывает выбор в `null` (`deselectable: true`).
   - **Множественный выбор:** Панели инструментов форматирования (Полужирный + Курсив + Подчёркнутый) или панели фильтров по нескольким тегам, где ноль, один или несколько элементов могут оставаться активными одновременно.

---

## 5. Scope & Core Functional Requirements

### 5.1 Switch (`Switch`, `SwitchThumb`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-SW-01` | Поддержка как **управляемого** (`checked` + `onCheckedChange`), так и **неуправляемого** (`defaultChecked`, по умолчанию `false`) режимов состояния с предупреждением в dev-режиме при переключении между режимами в середине жизненного цикла. | P0 |
| `BR-SW-02` | Предоставление `role="switch"` и `aria-checked="true" \| "false"` на нативном элементе `<button type="button">` (никогда не отправляет окружающую `<form>` по `Enter` или `Space`). | P0 |
| `BR-SW-03` | Поддержка `disabled` (неинтерактивен, исключён из порядка Tab, исключён из `FormData`, устанавливает `disabled` и `data-disabled`) и `readOnly` (остаётся фокусируемым с клавиатуры в порядке Tab, устанавливает `aria-readonly="true"` и `data-readonly`, игнорирует переключения пользователя и **продолжает участвовать в `FormData`**). | P0 |
| `BR-SW-04` | Поддержка состояний `required` и `invalid` (`aria-required`, `aria-invalid`, `data-required`, `data-invalid`), с очисткой внутренних ошибок валидации при переключении пользователем в валидное состояние и сохранением внешне управляемого пропа `invalid`. | P0 |
| `BR-SW-05` | Поддержка полного клавиатурного взаимодействия: переход фокуса `Tab` / `Shift+Tab`, переключение по `Space` и `Enter` (один раз за нажатие; игнорирование `event.repeat` и IME-композиции), а также клики по связанному `<label>`. | P0 |
| `BR-SW-06` | Обеспечение полной интеграции с HTML `<form>` при передаче `name`, `required` или `form` через визуально скрытый нативный `<input type="checkbox">`, синхронизированный с `checked`, `value` (по умолчанию `"on"`), `disabled`, `required` и `form`, плюс автоматическое восстановление до `defaultChecked` при `form.reset()` предка. | P0 |
| `BR-SW-07` | Поддержка опциональных вежливых объявлений статуса для экранного диктора при переключении через `announce()` из `@zealakit/ui-engine` без создания отдельных live-областей для каждого компонента. | P1 |
| `BR-SW-08` | Согласованное предоставление во всех адаптерах кратковременных атрибутов взаимодействия (`data-hovered`, `data-pressed`, `data-focus-visible`) и постоянных атрибутов состояния (`data-state="checked" \| "unchecked"`, `data-checked` или эквивалентного документированного контракта). | P0 |

### 5.2 Toggle Button (`ToggleButton`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TB-01` | Поддержка как **управляемого** (`pressed` + `onPressedChange`), так и **неуправляемого** (`defaultPressed`, по умолчанию `false`) бинарного активного состояния. | P0 |
| `BR-TB-02` | Рендеринг нативного `<button type="button">` с `aria-pressed="true" \| "false"` и `data-state="on" \| "off"`, сохраняя активное состояние до повторного клика/активации или программного изменения. | P0 |
| `BR-TB-03` | Чёткое разделение постоянного выбора (`data-state="on" \| "off"`) и кратковременных состояний взаимодействия: `data-hovered` (только несенсорные указатели, сбрасывается при `pointerleave`/`disabled`), `data-pressed` (только активное удержание указателя/клавиши, сбрасывается при отпускании/отмене/потере фокуса), `data-focus-visible` (клавиатурная модальность через `@zealakit/ui-engine`) и `data-disabled`. | P0 |
| `BR-TB-04` | Поддержка состояния `disabled` (`disabled`, `data-disabled`), блокирующего активацию указателем и клавиатурой и немедленно сбрасывающего флаги наведения/нажатия при отключении. | P0 |
| `BR-TB-05` | Поддержка предсказуемой клавиатурной активации (фокус по `Tab`, одно переключение за нажатие `Space` и `Enter`, защита от IME-композиции, учёт `event.defaultPrevented`). | P0 |
| `BR-TB-06` | Поддержка опционального колбэка/опции объявления для экранного диктора через `announce()` из `@zealakit/ui-engine`. | P1 |

### 5.3 Toggle Group (`ToggleGroup`, `ToggleGroupItem`)

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-TG-01` | Предоставление общей модели выбора для сгруппированных кнопок `ToggleGroupItem` с двумя различаемыми режимами: `type="single"` (`string \| null`) и `type="multiple"` (`string[]`). | P0 |
| `BR-TG-02` | В режиме `single` поддержка как **опционального снятия выбора** (`deselectable: true`, по умолчанию — нажатие на активный элемент сбрасывает значение в `null`), так и **обязательного активного выбора** (`deselectable: false` — нажатие на уже активный элемент оставляет его выбранным; нажатие на другой переносит выбор на него). | P0 |
| `BR-TG-03` | В режиме `multiple` нажатие на неактивный элемент добавляет его значение; нажатие на активный элемент удаляет его значение, сохраняя относительный порядок остальных выбранных значений. | P0 |
| `BR-TG-04` | Поддержка `orientation="horizontal"` (по умолчанию) и `orientation="vertical"`, с выставлением `data-orientation` на группе и элементах и соответствующей привязкой клавиш-стрелок (`ArrowLeft`/`ArrowRight` для горизонтальной с поддержкой RTL `dir`, `ArrowUp`/`ArrowDown` для вертикальной). | P0 |
| `BR-TG-05` | Реализация перемещаемого `tabindex` для клавиатурной навигации на базе `@zealakit/ui-engine/keyboard` (`createRovingFocus`), обеспечивающая: единую остановку `Tab` для группы, перемещение фокуса (без выбора) стрелками, пропуск отключённых элементов, переход `Home`/`End` к первому/последнему доступному элементу и настраиваемый перенос на границах через `wrap` (по умолчанию `true`). | P0 |
| `BR-TG-06` | Поддержка как группового `disabled` (отключает все элементы и блокирует изменения группы), так и поэлементного `disabled` (блокирует конкретный элемент и исключает его из перемещаемой навигации). | P0 |
| `BR-TG-07` | Предоставление `role="group"` на `ToggleGroup` и семантики элемента (`aria-pressed` + `data-state="on" \| "off"`, либо явного соответствия APG, указанного в `spec.md`) на `ToggleGroupItem`. | P0 |
| `BR-TG-08` | Сохранение визуального порядка DOM для навигации даже при монтировании, размонтировании, переупорядочивании или динамическом переключении состояния `disabled` у элементов. | P0 |

### 5.4 Headless Architecture & Cross-Framework Parity

| ID | Requirement | Priority |
| --- | --- | --- |
| `BR-ARC-01` | `@zealakit/toggle` (`packages/core`) содержит все конечные автоматы, редьюсеры значений, валидаторы опций и геттеры пропов без единого импорта фреймворков и с чистой от DOM точкой входа ядра (проходит `tsconfig.pure.json`). | P0 |
| `BR-ARC-02` | Каждый адаптер фреймворка (`vanilla`, `react`, `vue`, `svelte`) предоставляет идиоматичные примитивы (хуки/компоненты/композаблы/руны/декларативный DOM-биндер), опирающиеся на `@zealakit/toggle`. | P0 |
| `BR-ARC-03` | Каждый адаптер реализует идентичные контракты атрибутов `data-*`, ARIA-атрибуты, клавиатурную навигацию и поведение в граничных случаях, проверяемые общей матрицей (`tests/step-1b/`). | P0 |
| `BR-ARC-04` | Не поставляются визуальные CSS-файлы, токены тем или ассеты иконок. Разрешён только структурный объект `visuallyHiddenStyle` для скрытого прокси-элемента формы `<input type="checkbox">`. | P0 |

---

## 6. Non-Functional Requirements

| Category | Benchmark / Constraint |
| --- | --- |
| **Доступность** | Соответствие WAI-ARIA 1.2 и паттернам WAI-ARIA APG Switch, Button (toggle) и Toolbar/Group; **0 нарушений** в автоматических тестах `axe-core` для всех компонентов и состояний. |
| **SSR и гидратация** | Нулевой доступ к `window`, `document`, `navigator` или `matchMedia` при загрузке модулей или первичном рендере компонента; детерминированная SSR HTML-разметка без предупреждений о расхождении гидратации в React 18/19, Vue 3, Svelte 5 и Next.js. |
| **Размер бандла** | Соблюдение проверок регрессии из `size-baseline.json` (`X31`): цель `<= 3.5 KB` в gzip для `@zealakit/toggle` и `<= 4.0 KB` в gzip на точку входа адаптера. |
| **Зависимости времени выполнения** | `dependencies: {}` во всех 5 пакетах; `@zealakit/ui-engine` (`^1.0.0-beta.2`) и рантаймы фреймворков объявляются строго в `peerDependencies`. |
| **Безопасность и статическая надёжность** | Прохождение `check:html-sinks` (ноль `innerHTML`, `dangerouslySetInnerHTML`, `v-html`, `{@html`, `setAttribute("style")`, `eval`), `check:engine-usage`, `check:dom-private`, `check:isolation`, `check:file-names`. |
| **Поддержка браузеров и сред выполнения** | Node `>=20` для SSR/тестов; актуальные Chromium, Firefox и Safari (десктоп и мобильный сенсорный ввод) для поведения DOM, указателя и клавиатуры. |

---

## 7. In-Scope vs. Out-of-Scope Boundaries

| Area | In Scope (v1) | Out of Scope (v1 / Non-Goals) |
| --- | --- | --- |
| **Компоненты** | `Switch` (+ `SwitchThumb`), `ToggleButton`, `ToggleGroup` (+ `ToggleGroupItem`). | Классический `Checkbox` (с третьим состоянием `indeterminate`), `RadioGroup` (`role="radiogroup"`, где стрелки выбирают автоматически), `Tabs`, анимированный индикатор/бегунок CSS для `SegmentedControl`. |
| **Стилизация и UI** | Нестилизованные семантические DOM-примитивы, атрибуты `data-slot` / `data-state` / булевы `data-*`. | Встроенные темы, CSS-файлы, пресеты Tailwind, SVG-иконки или таблицы стилей переходов. |
| **Поддержка форм** | Нативная отправка `<form>` для `Switch` (`FormData`), валидация `required`, `readOnly` и `form.reset()`. | Готовые обёртки для библиотек форм (React Hook Form, Zod, VeeValidate); участие `ToggleGroup` в формах через скрытый `<input>` (отложено до v1.1 при наличии спроса). |
| **Навигация и раскладка** | Одномерный `horizontal` / `vertical` перемещаемый фокус для `ToggleGroup` через `@zealakit/ui-engine/keyboard`, RTL `dir`, `wrap`, пропуск отключённых элементов. | Двумерная сеточная/матричная навигация стрелками, виртуализированные коллекции `ToggleGroup` (режим индексов `count` + `getItemAt`), перетаскивание для переупорядочивания элементов. |
| **Фреймворки** | Core (`@zealakit/toggle`), Vanilla, React (18/19), Vue (3.5+), Svelte (5.20+). | Адаптеры для Angular, SolidJS, Qwik или Web Components. |

---

## 8. Release Strategy & Phasing

| Phase | Deliverables | Exit Gate |
| --- | --- | --- |
| **Фаза 1: Основа ядра и Vanilla** | Создание каркаса 5-пакетного монорепозитория; реализация `@zealakit/toggle` (`switch`, `toggle-button`, `toggle-group`, `attributes`, `store`, `contract`, приватный `dom/`) и `@zealakit/toggle-vanilla`; настройка скриптов соответствия репозитория (`check:*`). | Прохождение `pnpm build`, `pnpm typecheck`, `tsconfig.pure.json`, модульных и DOM-тестов ядра и vanilla, а также всех скриптов `check:*`. |
| **Фаза 2: Адаптеры фреймворков и паритет** | Реализация `@zealakit/toggle-react`, `@zealakit/toggle-vue` (TS `defineComponent` + `h()`) и `@zealakit/toggle-svelte` (руны Svelte 5); создание общих матриц `tests/step-1b/` для APG, гидратации и вложенности, а также наборов тестов `axe-core`. | 100% строк матрицы APG со статусом `covered`, 0 нарушений `axe-core`, прохождение тестов гидратации и вложенности во всех 4 адаптерах. |
| **Фаза 3: Примеры, документация и бета-релиз** | Добавление запускаемых `examples/{react,vue,svelte,vanilla,nextjs}`; написание корневого и пакетных README на EN/VI/CN и пользовательских `skills/`; фиксация `size-baseline.json`; пробный прогон упаковки и публикации. | Прохождение `pnpm check`, `pnpm readme:check`, `pnpm release:check` и сборок примеров; публикация `v1.0.0-beta.1` в npm. |

---

## 9. Success Criteria & Acceptance Benchmarks

1. **Полное прохождение проверок соответствия (`pnpm check`):** Сборка, проверки типов TypeScript (`tsconfig.json`, `tests/tsconfig.json`, `tsconfig.pure.json`), модульные и DOM-тесты во всех 5 пакетах, `oxlint`, `oxfmt --check`, `check:engine-usage`, `check:dom-private`, `check:html-sinks`, `check:internal-leak`, `check:file-names`, `check:isolation` и `check:size-regression` завершаются с кодом `0`.
2. **Прохождение проверок документации и упаковки (`pnpm readme:check` и `pnpm release:check`):** Подтверждён паритет README на EN/VI/CN; архивы пакетов чисто собираются через `pnpm pack:packages` без утечки путей `src/dom/` (`NQ6`) и без утечки протокола workspace (`NS2`).
3. **Поведенческий паритет и паритет доступности:**
   - 100% строк в `tests/step-1b/apg-matrix.json` имеют статус `"covered"` с привязанными тестами в Vanilla, React, Vue и Svelte.
   - 100% сценариев отправки формы `Switch`, валидации ограничений `required`, сохранения `readOnly` и `form.reset()` проходят в `happy-dom` и браузерных E2E-тестах.
   - Ноль нарушений доступности `axe-core` во всех состояниях по умолчанию, активном, отключённом, только для чтения, невалидном и сгруппированном.
4. **Доказательство отсутствия зависимостей и изоляции:** Все 5 публикуемых манифестов объявляют `"dependencies": {}` и проходят `check:isolation` (`X36`).

---

## 10. Assumptions, Open Questions & Grounded Ecosystem References

### 10.1 Inspected Ecosystem References

- [`ui-engine/package.json`](../../../../ui-engine/package.json), [`ui-engine/src/index.ts`](../../../../ui-engine/src/index.ts), [`ui-engine/src/keyboard/roving-focus.ts`](../../../../ui-engine/src/keyboard/roving-focus.ts), [`ui-engine/src/announcer/announce.ts`](../../../../ui-engine/src/announcer/announce.ts), [`ui-engine/src/pointer/is-primary-pointer.ts`](../../../../ui-engine/src/pointer/is-primary-pointer.ts), [`ui-engine/specs/brd.md`](../../../../ui-engine/docs/specs/brd/brd.ru-RU.md), [`ui-engine/specs/ui-engine-spec.md`](../../../../ui-engine/docs/specs/ui-engine-spec/ui-engine-spec.ru-RU.md)
- [`disclosure/package.json`](../../../../disclosure/package.json), [`disclosure/.agents/AGENTS.md`](../../../../disclosure/.agents/AGENTS.md), [`disclosure/packages/core/package.json`](../../../../disclosure/packages/core/package.json), [`disclosure/packages/core/src/accordion-value.ts`](../../../../disclosure/packages/core/src/accordion-value.ts), [`disclosure/packages/react/src/accordion.tsx`](../../../../disclosure/packages/react/src/accordion.tsx), [`disclosure/packages/vue/src/accordion.ts`](../../../../disclosure/packages/vue/src/accordion.ts), [`disclosure/packages/svelte/src/accordion.svelte`](../../../../disclosure/packages/svelte/src/accordion.svelte), [`disclosure/packages/vanilla/src/create-disclosure.ts`](../../../../disclosure/packages/vanilla/src/create-disclosure.ts), [`disclosure/scripts/check-engine-usage.mjs`](../../../../disclosure/scripts/check-engine-usage.mjs), [`disclosure/scripts/check-dom-private.mjs`](../../../../disclosure/scripts/check-dom-private.mjs), [`disclosure/scripts/check-file-names.mjs`](../../../../disclosure/scripts/check-file-names.mjs), [`disclosure/scripts/check-isolation.mjs`](../../../../disclosure/scripts/check-isolation.mjs), [`disclosure/size-baseline.json`](../../../../disclosure/size-baseline.json)
- [`notice/packages/core/package.json`](../../../../notice/packages/core/package.json), [`notice/packages/core/src/attributes/names.ts`](../../../../notice/packages/core/src/attributes/names.ts)
- [`omniselect/packages/core/src/store/controllable.ts`](../../../../omniselect/packages/core/src/store/controllable.ts), [`omniselect/packages/core/src/store/store.ts`](../../../../omniselect/packages/core/src/store/store.ts), [`omniselect/packages/core/src/form.ts`](../../../../omniselect/packages/core/src/form.ts), [`omniselect/packages/react/src/select/root.tsx`](../../../../omniselect/packages/react/src/select/root.tsx)
- [`pattern-input/packages/core/package.json`](../../../../pattern-input/packages/core/package.json), [`pattern-input/packages/core/src/contract.ts`](../../../../pattern-input/packages/core/src/contract.ts), [`pattern-input/packages/core/src/otp/prop-getters.ts`](../../../../pattern-input/packages/core/src/otp/prop-getters.ts), [`pattern-input/packages/core/tsconfig.pure.json`](../../../../pattern-input/packages/core/tsconfig.pure.json)

### 10.2 Open Questions & Explicit Assumptions

1. **Модель публикации базового пакета (публичный peer или вендоринг приватного ядра):**
   - *Наблюдаемое различие:* `disclosure/packages/core/package.json`, `notice/packages/core/package.json`, `overlay/packages/core/package.json` и `pattern-input/packages/core/package.json` имеют `"private": false` и указаны в `peerDependencies` адаптеров (`"workspace:^"`), тогда как в `disclosure/.agents/AGENTS.md` (и `datagrid/docs/brd.md`) упоминается вендоринг приватного ядра в `dist/vendor/core`.
   - *Допущение в этом BRD:* `@zealakit/toggle` имеет `"private": false` и указывается в `peerDependencies` адаптеров (в соответствии с фактическими манифестами `package.json` в `pattern-input`, `notice`, `overlay` и `disclosure`). Перед упаковкой на Фазе 3 следует подтвердить, должен ли `scripts/pack-packages.mjs` оставлять ядро публикуемым или вендорить его.
2. **Именование атрибутов (`data-slot` против `data-part`, значения булевых атрибутов):**
   - *Наблюдаемое различие:* `disclosure` и `treeview` используют `data-slot="..."` и `""` (пустую строку) для булевых атрибутов (`data-disabled=""`), тогда как `omniselect` и `notice` используют `data-part` / `data-notice-part`, а `treeview` использует `"true"` для `data-focus-visible`.
   - *Допущение в этом BRD:* Стандартизироваться на `data-slot` (`switch`, `switch-thumb`, `toggle`, `toggle-group`, `toggle-group-item`) и пустой строке `""` (`boolAttr(v) => v ? "" : undefined`), как в `disclosure` и `notice/packages/core/src/attributes/names.ts`.
3. **Имя опции снятия выбора в одиночном режиме `ToggleGroup`:**
   - *Наблюдаемая неоднозначность:* В `disclosure` флаг отключения в одиночном режиме называется `collapsible?: boolean` (специфично для Accordion). Для `ToggleGroup` более понятным для кнопок является `deselectable?: boolean` (или `allowEmpty?: boolean`). В `spec.md` принято `deselectable?: boolean` (по умолчанию `true`); окончательное имя пропа следует подтвердить до v1.0.
4. **Участие `ToggleGroup` в формах:**
   - *Допущение:* `Switch` включает полную отправку `<form>` через скрытый input, валидацию и сброс в v1. Отправка форм для `ToggleGroup` (через скрытые `<input>` при наличии `name`) отложена до v1.1, если не будет приоритизирована на Фазу 2.
