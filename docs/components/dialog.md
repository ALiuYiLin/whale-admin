---
title: Dialog 对话框
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Dialog 对话框

基于 `@radix-ui/react-dialog`，由 `Dialog` / `DialogTrigger` / `DialogContent` / `DialogHeader` / `DialogTitle` / `DialogDescription` / `DialogFooter` / `DialogClose` 组合而成。

> Radix 会把弹窗渲染到 `document.body`，因此示例放在 `<ClientOnly>` 中，避免 SSR 阶段访问 DOM。

## 基础用法

:::demo 组合 Trigger / Content / Header / Footer 的基础对话框。
dialog/basic
:::

## 危险操作

:::demo 危险操作使用 `destructive` 按钮强调。
dialog/danger
:::

## 隐藏关闭按钮

`DialogContent` 默认在右上角渲染关闭按钮，可关闭：

```tsx
<DialogContent showCloseButton={false}>...</DialogContent>
```

## 受控用法

```tsx
const [open, setOpen] = React.useState(false)

<Dialog open={open} onOpenChange={setOpen}>
  <DialogTrigger asChild>
    <Button>打开</Button>
  </DialogTrigger>
  <DialogContent>...</DialogContent>
</Dialog>
```
