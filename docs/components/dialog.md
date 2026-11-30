---
title: Dialog 对话框
---

<script>
import { ClientOnly } from 'vitepress-react'
import {
  Button,
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Dialog 对话框

基于 `@radix-ui/react-dialog`，由 `Dialog` / `DialogTrigger` / `DialogContent` / `DialogHeader` / `DialogTitle` / `DialogDescription` / `DialogFooter` / `DialogClose` 组合而成。

> Radix 会把弹窗渲染到 `document.body`，因此示例放在 `<ClientOnly>` 中，避免 SSR 阶段访问 DOM。

## 基础用法

<DemoBox>
  <ClientOnly>
    <Dialog>
      <DialogTrigger asChild>
        <Button>打开对话框</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>编辑资料</DialogTitle>
          <DialogDescription>修改后立即生效，请确认内容无误。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button>保存</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </ClientOnly>
</DemoBox>

```tsx
<Dialog>
  <DialogTrigger asChild>
    <Button>打开对话框</Button>
  </DialogTrigger>
  <DialogContent>
    <DialogHeader>
      <DialogTitle>编辑资料</DialogTitle>
      <DialogDescription>修改后立即生效，请确认内容无误。</DialogDescription>
    </DialogHeader>
    <DialogFooter>
      <DialogClose asChild>
        <Button variant="outline">取消</Button>
      </DialogClose>
      <Button>保存</Button>
    </DialogFooter>
  </DialogContent>
</Dialog>
```

## 危险操作

<DemoBox>
  <ClientOnly>
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="destructive">删除项目</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>确认删除？</DialogTitle>
          <DialogDescription>删除后不可恢复，请谨慎操作。</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <DialogClose asChild>
            <Button variant="outline">取消</Button>
          </DialogClose>
          <Button variant="destructive">确认删除</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  </ClientOnly>
</DemoBox>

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
