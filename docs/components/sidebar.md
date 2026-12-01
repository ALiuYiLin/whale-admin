---
title: Sidebar 侧边栏
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Sidebar 侧边栏

后台侧边导航，布局与尺寸取自设计稿：260px 宽、品牌区 76px、菜单项 38px、激活态浅绿底 + 左侧 3×15 指示条，底部可放服务状态和当前用户。

## 展开态

:::demo 品牌区、分组菜单、状态卡与用户区的完整侧边栏。
sidebar/expanded
:::

## 折叠态

`collapsed` 会把宽度收到 72px，只保留图标（分组标题、文字、徽标、状态卡与用户信息隐藏）：

:::demo 通过 `collapsed` 切换折叠布局。
sidebar/collapsed
:::

## 链接模式

`SidebarItem` 传 `href` 时渲染为 `<a>`：

```tsx
<SidebarItem href="/guide/" icon={<IconHome />} active>首页</SidebarItem>
```

## 组件组成

| 组件 | 说明 |
| --- | --- |
| `Sidebar` | 外层容器，`collapsed` 控制折叠 |
| `SidebarBrand` | 品牌区：`icon` / `title` / `subtitle` |
| `SidebarNav` | 导航容器（`<nav>`），内部可滚动 |
| `SidebarGroup` | 分组，`label` 为分组标题 |
| `SidebarItem` | 菜单项，`icon` / `active` / `badge` / `href` |
| `SidebarSpacer` | 弹性占位，把后续内容推到底部 |
| `SidebarStatus` | 底部状态卡：`title` / `description` / `dotColor` |
| `SidebarUser` | 底部用户区：`name` / `role` / `avatarText` |
