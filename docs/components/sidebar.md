---
title: Sidebar 侧边栏
---

<script>
import {
  Sidebar,
  SidebarBrand,
  SidebarGroup,
  SidebarItem,
  SidebarNav,
  SidebarSpacer,
  SidebarStatus,
  SidebarUser,
} from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'

export function IconLogo() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M12 3 4 7v4c0 5 3.4 8.4 8 10 4.6-1.6 8-5 8-10V7z" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  )
}

export function IconHome() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z" />
    </svg>
  )
}

export function IconUsers() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  )
}

export function IconShield() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V6l8-3 8 3z" />
    </svg>
  )
}

export function IconMenu() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  )
}

export function IconMonitor() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="3" width="20" height="14" rx="2" />
      <path d="M8 21h8M12 17v4" />
    </svg>
  )
}
</script>

# Sidebar 侧边栏

后台侧边导航，布局与尺寸取自设计稿：260px 宽、品牌区 76px、菜单项 38px、激活态浅绿底 + 左侧 3×15 指示条，底部可放服务状态和当前用户。

## 展开态

<DemoBox title="Sidebar">
  <div className="demo-sidebar-frame">
    <Sidebar>
      <SidebarBrand icon={<IconLogo />} title="若依管理" subtitle="ADMIN CONSOLE" />
      <SidebarNav>
        <SidebarGroup label="工作">
          <SidebarItem icon={<IconHome />} active>首页</SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="系统管理">
          <SidebarItem icon={<IconUsers />} badge={128}>用户管理</SidebarItem>
          <SidebarItem icon={<IconShield />}>角色管理</SidebarItem>
          <SidebarItem icon={<IconMenu />}>菜单管理</SidebarItem>
        </SidebarGroup>
        <SidebarGroup label="运维">
          <SidebarItem icon={<IconMonitor />}>系统监控</SidebarItem>
        </SidebarGroup>
      </SidebarNav>
      <SidebarSpacer />
      <SidebarStatus title="所有服务正常" description="3 个节点 · 99.98% 可用" />
      <SidebarUser name="若依" role="超级管理员" avatarText="若" />
    </Sidebar>
  </div>
</DemoBox>

```tsx
<Sidebar>
  <SidebarBrand icon={<IconLogo />} title="若依管理" subtitle="ADMIN CONSOLE" />
  <SidebarNav>
    <SidebarGroup label="工作">
      <SidebarItem icon={<IconHome />} active>首页</SidebarItem>
    </SidebarGroup>
    <SidebarGroup label="系统管理">
      <SidebarItem icon={<IconUsers />} badge={128}>用户管理</SidebarItem>
      <SidebarItem icon={<IconShield />}>角色管理</SidebarItem>
    </SidebarGroup>
  </SidebarNav>
  <SidebarSpacer />
  <SidebarStatus title="所有服务正常" description="3 个节点 · 99.98% 可用" />
  <SidebarUser name="若依" role="超级管理员" />
</Sidebar>
```

## 折叠态

`collapsed` 会把宽度收到 72px，只保留图标（分组标题、文字、徽标、状态卡与用户信息隐藏）：

<DemoBox title="Sidebar collapsed">
  <div className="demo-sidebar-frame demo-sidebar-frame--auto">
    <Sidebar collapsed>
      <SidebarBrand icon={<IconLogo />} title="若依管理" />
      <SidebarNav>
        <SidebarGroup>
          <SidebarItem icon={<IconHome />} active>首页</SidebarItem>
          <SidebarItem icon={<IconUsers />}>用户管理</SidebarItem>
          <SidebarItem icon={<IconShield />}>角色管理</SidebarItem>
          <SidebarItem icon={<IconMonitor />}>系统监控</SidebarItem>
        </SidebarGroup>
      </SidebarNav>
      <SidebarUser name="若依" role="超级管理员" avatarText="若" />
    </Sidebar>
  </div>
</DemoBox>

```tsx
<Sidebar collapsed>
  <SidebarBrand icon={<IconLogo />} title="若依管理" />
  <SidebarNav>
    <SidebarItem icon={<IconHome />} active>首页</SidebarItem>
  </SidebarNav>
  <SidebarUser name="若依" />
</Sidebar>
```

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
