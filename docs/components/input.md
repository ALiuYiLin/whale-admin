---
title: Input 输入框
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Input 输入框

单行文本输入框，支持原生 `input` 的全部属性。

## 基础用法

:::demo 基础输入、禁用状态与默认值。
input/basic
:::

## 类型

:::demo 通过 `type` 使用原生输入类型。
input/types
:::

## Props

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `type` | `string` | 原生 input 类型 |
| `disabled` | `boolean` | 禁用 |
| `readOnly` | `boolean` | 只读 |
| `className` | `string` | 追加类名 |

继承 `React.InputHTMLAttributes<HTMLInputElement>`。
