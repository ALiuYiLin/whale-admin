---
title: Label 标签
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Label 标签

表单标签，基于 `@radix-ui/react-label`，点击标签会聚焦关联的输入控件。

:::demo 通过 `htmlFor` 关联输入控件，点击标签会聚焦输入框。
label/basic
:::

## 禁用联动

父级带 `data-disabled="true"` 或关联控件 `disabled` 时，标签会自动变灰并禁用交互：

:::demo 父级 `data-disabled` 与输入框 `disabled` 会同步禁用标签。
label/disabled
:::
