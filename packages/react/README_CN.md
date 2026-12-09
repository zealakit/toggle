# @zealakit/toggle-react

[English](https://github.com/zealakit/toggle/blob/main/packages/react/README.md) · [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/packages/react/README_VI.md) · [中文](https://github.com/zealakit/toggle/blob/main/packages/react/README_CN.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> 面向 React 18 和 19 的无样式、无障碍 `Switch`、`ToggleButton` 和 `ToggleGroup` 原语。

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

当省略 `children` 时，`<Switch />` 会自动渲染默认的 `<SwitchThumb />`。仅在需要自定义滑块元素时才显式传入 `<SwitchThumb />`。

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
