# @zealakit/toggle-react

[English](https://github.com/zealakit/toggle/blob/main/packages/react/README.md) · [Tiếng Việt](https://github.com/zealakit/toggle/blob/main/packages/react/README_VI.md) · [中文](https://github.com/zealakit/toggle/blob/main/packages/react/README_CN.md)

![Toggle cover](https://github.com/zealakit/toggle/blob/main/assets/images/toggle-cover.jpg?raw=true)

> **Note**
> Headless, accessible `Switch`, `ToggleButton`, and `ToggleGroup` primitives for React 18 and 19.

## Installation

```bash
npm install @zealakit/ui-engine @zealakit/toggle @zealakit/toggle-react
```

## Quick Usage

`<Switch />` renders a default `<SwitchThumb />` automatically when `children` is omitted. Pass `<SwitchThumb />` only when customizing the thumb element.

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
