---
title: Textarea 文本域
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Textarea 文本域

多行文本输入，默认最小高度 60px。

:::demo 基础文本域与禁用状态。
textarea/basic
:::

## Props

继承 `React.TextareaHTMLAttributes<HTMLTextAreaElement>`，常用属性：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `rows` | `number` | 行数 |
| `placeholder` | `string` | 占位文本 |
| `disabled` | `boolean` | 禁用 |
| `className` | `string` | 追加类名 |
