---
title: Textarea 文本域
---

<script>
import { Textarea } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Textarea 文本域

多行文本输入，默认最小高度 60px。

<DemoBox>
  <div className="demo-field">
    <Textarea placeholder="请输入内容..." />
    <Textarea placeholder="禁用状态" disabled />
  </div>
</DemoBox>

```tsx
<Textarea placeholder="请输入内容..." />
<Textarea placeholder="禁用状态" disabled />
```

## Props

继承 `React.TextareaHTMLAttributes<HTMLTextAreaElement>`，常用属性：

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `rows` | `number` | 行数 |
| `placeholder` | `string` | 占位文本 |
| `disabled` | `boolean` | 禁用 |
| `className` | `string` | 追加类名 |
