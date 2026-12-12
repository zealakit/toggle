# @zealakit/toggle-react

[English](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.en-US.md) | [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.vi-VN.md) | [中文](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.zh-CN.md) | [Русский](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.ru-RU.md) | [Español](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.es-ES.md) | [日本語](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.ja-JP.md) | [ລາວ](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.lo-LA.md) | [Français](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.fr-FR.md) | [Deutsch](https://github.com/zealakit/toggle/blob/main/docs/packages/react/overview.de-DE.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> ພຣິມິທີຟ `Switch`, `ToggleButton`, ແລະ `ToggleGroup` ແບບ headless ທີ່ຮອງຮັບການເຂົ້າເຖິງສຳລັບ React 18 ແລະ 19.

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` ຈະເຣັນເດີ `<SwitchThumb />` ເລີ່ມຕົ້ນໂດຍອັດຕະໂນມັດເມື່ອບໍ່ໄດ້ລະບຸ `children`. ສົ່ງ `<SwitchThumb />` ເຂົ້າໄປສະເພາະເມື່ອຕ້ອງການປັບແຕ່ງອົງປະກອບປຸ່ມເລື່ອນເທົ່ານັ້ນ.

```tsx
import { Switch } from "@zealakit/toggle-react";

<Switch defaultChecked name="digest" value="weekly" />
```

## React Hook Form (`Controller`)

```tsx
import { Controller, useForm } from "react-hook-form";
import { Switch } from "@zealakit/toggle-react";

<Controller
  name="terms"
  control={control}
  rules={{ required: "Terms consent is required" }}
  render={({ field, fieldState }) => (
    <Switch
      ref={field.ref}
      name={field.name}
      checked={field.value}
      onCheckedChange={field.onChange}
      onBlur={field.onBlur}
      invalid={Boolean(fieldState.error)}
      required
    />
  )}
/>
```
