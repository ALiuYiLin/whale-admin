---
title: Badge 徽标
---

<script>
import { Badge as UiBadge } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Badge 徽标

用于展示状态、标签或分类，支持 7 种变体与状态圆点。

## 变体

<DemoBox>
  <div className="demo-badge-row">
    <UiBadge>Default</UiBadge>
    <UiBadge variant="secondary">Secondary</UiBadge>
    <UiBadge variant="destructive">Destructive</UiBadge>
    <UiBadge variant="outline">Outline</UiBadge>
  </div>
</DemoBox>

```tsx
<Badge>Default</Badge>
<Badge variant="secondary">Secondary</Badge>
<Badge variant="destructive">Destructive</Badge>
<Badge variant="outline">Outline</Badge>
```

> 这里把组件库的 `Badge` 以 `UiBadge` 别名导入，避免和文档主题内置的 `Badge` 重名。

## 状态色与圆点

对应设计稿里的状态标签（浅色底 + 同色文字 + 5px 圆点）：

<DemoBox>
  <div className="demo-badge-row">
    <UiBadge variant="success" dot>正常</UiBadge>
    <UiBadge variant="warning" dot>待审核</UiBadge>
    <UiBadge variant="destructive" dot>已停用</UiBadge>
    <UiBadge variant="info" dot>新消息</UiBadge>
    <UiBadge variant="secondary" dot>未开始</UiBadge>
  </div>
</DemoBox>

```tsx
<Badge variant="success" dot>正常</Badge>
<Badge variant="warning" dot>待审核</Badge>
<Badge variant="destructive" dot>已停用</Badge>
<Badge variant="info" dot>新消息</Badge>
<Badge variant="secondary" dot>未开始</Badge>
```

## 带图标

```tsx
<Badge variant="secondary">
  <CheckIcon />
  已启用
</Badge>
```

徽标内的 `svg` 会自动缩放到 `size-3`。

## Props

| 属性 | 类型 | 默认值 | 说明 |
| --- | --- | --- | --- |
| `variant` | `default \| secondary \| destructive \| outline \| success \| warning \| info` | `default` | 视觉变体 |
| `dot` | `boolean` | `false` | 在文字前显示 5px 状态圆点 |
| `className` | `string` | - | 追加类名 |

继承 `React.HTMLAttributes<HTMLSpanElement>`。
