---
title: Input 输入框
---

<script>
import { Input } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Input 输入框

单行文本输入框，支持原生 `input` 的全部属性。

## 基础用法

<DemoBox>
  <div className="demo-field">
    <Input placeholder="请输入账号" />
    <Input placeholder="禁用状态" disabled />
    <Input placeholder="带初始值" defaultValue="admin" />
  </div>
</DemoBox>

```tsx
<Input placeholder="请输入账号" />
<Input placeholder="禁用状态" disabled />
<Input placeholder="带初始值" defaultValue="admin" />
```

## 类型

<DemoBox>
  <div className="demo-field">
    <Input type="email" placeholder="you@example.com" />
    <Input type="password" placeholder="请输入密码" />
    <Input type="number" placeholder="0" />
  </div>
</DemoBox>

```tsx
<Input type="email" placeholder="you@example.com" />
<Input type="password" placeholder="请输入密码" />
<Input type="number" placeholder="0" />
```

## Props

| 属性 | 类型 | 说明 |
| --- | --- | --- |
| `type` | `string` | 原生 input 类型 |
| `disabled` | `boolean` | 禁用 |
| `readOnly` | `boolean` | 只读 |
| `className` | `string` | 追加类名 |

继承 `React.InputHTMLAttributes<HTMLInputElement>`。
