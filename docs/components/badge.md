---
title: Badge 徽标
---

<script>
import { Badge as UiBadge } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Badge 徽标

用于展示状态、标签或分类，支持 4 种变体。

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
| `variant` | `default \| secondary \| destructive \| outline` | `default` | 视觉变体 |
| `className` | `string` | - | 追加类名 |

继承 `React.HTMLAttributes<HTMLSpanElement>`。
