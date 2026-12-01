---
title: Button 按钮
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Button 按钮

用于触发操作。支持 7 种变体、4 种尺寸、`asChild` 透传以及原生按钮属性。

## 变体

:::demo 通过 `variant` 切换视觉风格。
button/variants
:::

## 尺寸

:::demo 通过 `size` 切换尺寸；`icon` 用于正方形图标按钮。
button/sizes
:::

## 禁用状态

:::demo 设置 `disabled` 后按钮不可交互，`outline` 变体同样适用。
button/disabled
:::

## asChild

:::demo `asChild` 会把按钮样式与行为交给子元素，常用于把链接渲染成按钮。
button/as-child
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `default \| neutral \| destructive \| outline \| secondary \| ghost \| link` | `default` | 视觉变体 |
| `size` | `default \| sm \| lg \| icon` | `default` | 尺寸 |
| `asChild` | `boolean` | `false` | 用子元素渲染 |
| `className` | `string` | - | 追加类名 |

同时继承 `React.ButtonHTMLAttributes<HTMLButtonElement>`，可直接使用 `onClick`、`type`、`disabled` 等原生属性。
