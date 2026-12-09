# @zealakit/toggle-react

[English](https://github.com/zealakit/toggle/blob/main/packages/react/README.md) · [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/packages/react/README_VI.md) · [中文](https://github.com/zealakit/toggle/blob/main/packages/react/README_CN.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Các primitive `Switch`, `ToggleButton` và `ToggleGroup` headless, hỗ trợ truy cập đầy đủ cho React 18 và 19.

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` tự động render `<SwitchThumb />` mặc định khi không truyền `children`. Chỉ cần truyền `<SwitchThumb />` khi muốn tùy biến phần thumb.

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
