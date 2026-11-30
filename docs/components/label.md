---
title: Label 标签
---

<script>
import { Input, Label } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Label 标签

表单标签，基于 `@radix-ui/react-label`，点击标签会聚焦关联的输入控件。

<DemoBox>
  <div className="demo-field">
    <Label htmlFor="demo-username">用户名</Label>
    <Input id="demo-username" placeholder="admin" />
  </div>
</DemoBox>

```tsx
<Label htmlFor="demo-username">用户名</Label>
<Input id="demo-username" placeholder="admin" />
```

## 禁用联动

父级带 `data-disabled="true"` 或关联控件 `disabled` 时，标签会自动变灰并禁用交互：

<DemoBox>
  <div className="demo-field" data-disabled="true">
    <Label htmlFor="demo-disabled">禁用字段</Label>
    <Input id="demo-disabled" disabled placeholder="不可编辑" />
  </div>
</DemoBox>

```tsx
<div data-disabled="true">
  <Label htmlFor="demo-disabled">禁用字段</Label>
  <Input id="demo-disabled" disabled />
</div>
```
