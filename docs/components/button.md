---
title: Button 按钮
---

<script>
import { Button } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Button 按钮

用于触发操作。支持 7 种变体、4 种尺寸、`asChild` 透传以及原生按钮属性。

## 变体

<DemoBox title="variant">
  <div className="demo-row">
    <Button>Default</Button>
    <Button variant="neutral">Neutral</Button>
    <Button variant="secondary">Secondary</Button>
    <Button variant="outline">Outline</Button>
    <Button variant="ghost">Ghost</Button>
    <Button variant="link">Link</Button>
    <Button variant="destructive">Destructive</Button>
  </div>
</DemoBox>

```tsx
<Button>Default</Button>
<Button variant="neutral">Neutral</Button>
<Button variant="secondary">Secondary</Button>
<Button variant="outline">Outline</Button>
<Button variant="ghost">Ghost</Button>
<Button variant="link">Link</Button>
<Button variant="destructive">Destructive</Button>
```

## 尺寸

<DemoBox title="size">
  <div className="demo-row">
    <Button size="sm">Small</Button>
    <Button>Default</Button>
    <Button size="lg">Large</Button>
    <Button size="icon" aria-label="add">+</Button>
  </div>
</DemoBox>

```tsx
<Button size="sm">Small</Button>
<Button>Default</Button>
<Button size="lg">Large</Button>
<Button size="icon" aria-label="add">+</Button>
```

## 禁用状态

<DemoBox>
  <div className="demo-row">
    <Button disabled>Disabled</Button>
    <Button variant="outline" disabled>Disabled Outline</Button>
  </div>
</DemoBox>

## asChild

`asChild` 会把按钮样式与行为交给子元素，常用于把链接渲染成按钮：

```tsx
<Button asChild>
  <a href="/components/">打开组件文档</a>
</Button>
```

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `default \| neutral \| destructive \| outline \| secondary \| ghost \| link` | `default` | 视觉变体 |
| `size` | `default \| sm \| lg \| icon` | `default` | 尺寸 |
| `asChild` | `boolean` | `false` | 用子元素渲染 |
| `className` | `string` | - | 追加类名 |

同时继承 `React.ButtonHTMLAttributes<HTMLButtonElement>`，可直接使用 `onClick`、`type`、`disabled` 等原生属性。
