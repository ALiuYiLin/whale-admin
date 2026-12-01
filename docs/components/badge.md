---
title: Badge 徽标
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Badge 徽标

用于展示状态、标签或分类，支持 7 种变体与状态圆点。

## 变体

:::demo 通过 `variant` 切换视觉变体。
badge/variants
:::

## 状态色与圆点

对应设计稿里的状态标签（浅色底 + 同色文字 + 5px 圆点）：

:::demo 使用 `dot` 显示状态圆点。
badge/dots
:::

## 带图标

:::demo 徽标内的 `svg` 会自动缩放到 `size-3`。
badge/icon
:::

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `default \| secondary \| destructive \| outline \| success \| warning \| info` | `default` | 视觉变体 |
| `dot` | `boolean` | `false` | 在文字前显示 5px 状态圆点 |
| `className` | `string` | - | 追加类名 |

继承 `React.HTMLAttributes<HTMLSpanElement>`。
