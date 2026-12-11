# @zealakit/toggle-vue

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/vue/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> ພຣິມິທີຟ `Switch`, `ToggleButton`, ແລະ `ToggleGroup` ແບບ headless ທີ່ຮອງຮັບການເຂົ້າເຖິງສຳລັບ Vue 3 (`defineComponent` + `h()`, ບໍ່ຕ້ອງເພິ່ງພາຕົວຄອມໄພເລີ `.vue` ໃນ runtime).

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-vue
```

## Quick Usage

`<Switch />` ຈະເຣັນເດີ `[data-slot="switch-thumb"]` ເລີ່ມຕົ້ນໂດຍອັດຕະໂນມັດເມື່ອບໍ່ມີເນື້ອຫາ slot (ສົ່ງ `<SwitchThumb />` ເຂົ້າໄປສະເພາະເມື່ອຕ້ອງການປັບແຕ່ງປຸ່ມເລື່ອນ). ຜູກມັດສະຖານະດ້ວຍ `v-model:checked`, `v-model:pressed`, ແລະ `v-model:value`.

```vue
<script setup lang="ts">
import { ref } from "vue";
import {
  Switch,
  ToggleButton,
  ToggleGroup,
  ToggleGroupItem,
} from "@zealakit/toggle-vue";

const notifications = ref(true);
const pinned = ref(false);
const view = ref<string | null>("board");
</script>

<template>
  <Switch v-model:checked="notifications" aria-label="Notifications" />

  <ToggleButton v-model:pressed="pinned">
    {{ pinned ? "Pinned" : "Pin" }}
  </ToggleButton>

  <ToggleGroup
    v-model:value="view"
    type="single"
    :deselectable="false"
    aria-label="Workspace view"
  >
    <ToggleGroupItem value="list">List</ToggleGroupItem>
    <ToggleGroupItem value="board">Board</ToggleGroupItem>
    <ToggleGroupItem value="calendar">Calendar</ToggleGroupItem>
  </ToggleGroup>
</template>
```

## Form Integration

ກຳນົດ `name`, `value`, `required`, ຫຼື `form` ໃນ `<Switch>` ເພື່ອສ້າງ `<input type="checkbox">` ທີ່ເຊື່ອງໄວ້ທາງສາຍຕາ ເຊິ່ງຊິງຄ໌ກັບ `FormData`, ການກວດສອບຄວາມຖືກຕ້ອງແບບ native (`checkValidity()`), ແລະ `form.reset()`.

```vue
<template>
  <form @submit.prevent="onSubmit">
    <Switch name="terms" value="accepted" required aria-label="Accept terms" />
    <Switch name="digest" value="weekly" default-checked aria-label="Weekly digest" />
    <button type="submit">Submit</button>
    <button type="reset">Reset</button>
  </form>
</template>
```

## Styling with `data-*` Attributes

| ຊ່ອງ (`data-slot`) | ແອັດທຣິບິວສະຖານະ ແລະ ການໂຕ້ຕອບ |
| --- | --- |
| `switch` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-required`, `data-invalid`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `switch-thumb` | `data-state="checked" \| "unchecked"`, `data-checked`, `data-disabled`, `data-readonly`, `data-invalid` |
| `toggle` | `data-state="on" \| "off"`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
| `toggle-group` | `data-orientation="horizontal" \| "vertical"`, `data-disabled` |
| `toggle-group-item` | `data-state="on" \| "off"`, `data-orientation`, `data-value`, `data-disabled`, `data-hovered`, `data-pressed`, `data-focus-visible` |
