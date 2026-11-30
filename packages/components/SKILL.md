---
name: add-component
description: 在 @whale-admin/components 中新增组件时使用。说明设计令牌、组件文件、样式文件、导出、文档页与验证的完整步骤，以及常见的坑。
---

# Skill：新增一个组件

本文件是 `@whale-admin/components` 的**新增组件操作指南**，给人或 AI 协作者使用。按顺序执行即可，最后一步验证通过再提交。

## 0. 先确认设计来源

- 设计稿：`UI/pen/ui.pen`（Pencil 文件，根节点 `variables` 就是设计令牌）。
- 令牌落地：`packages/components/src/styles/tokens.css`。
- 新增组件前先看设计稿里该组件的：尺寸、圆角、字号/字重、间距、各状态（默认/hover/active/disabled）颜色。
- **不要写死颜色或圆角**，一律引用 `--whale-*` 变量；设计稿缺的令牌先补到 `tokens.css`。

## 1. 新增组件文件

`packages/components/src/components/<name>.tsx`

约定：

- 组件名 PascalCase，`displayName` 必填；
- 用 `React.forwardRef` 透传 ref，props 用 `React.ComponentPropsWithoutRef` 或显式 interface；
- 必须支持 `className`，并用 `cn()` 合并（`cn('whale-<name>', className)`）；
- 允许传原生属性/事件（`onClick`、`disabled`、`aria-*`）；
- 组件前缀统一 `whale-`，变体用修饰类或 `data-*`，不要用 Tailwind 工具类。

骨架：

```tsx
import * as React from 'react'

import { cn } from '../lib/utils'

export interface ThingProps extends React.HTMLAttributes<HTMLDivElement> {
  active?: boolean
}

export const Thing = React.forwardRef<HTMLDivElement, ThingProps>(
  ({ className, active = false, children, ...props }, ref) => (
    <div
      ref={ref}
      data-active={active ? 'true' : undefined}
      className={cn('whale-thing', className)}
      {...props}
    >
      {children}
    </div>
  ),
)
Thing.displayName = 'Thing'
```

## 2. 新增样式文件

`packages/components/src/styles/components/<name>.css`

- 只引用 `--whale-*` 令牌（颜色、圆角、字体、阴影、焦点环）；
- 状态用属性选择器或修饰类：`.whale-thing[data-active='true']`、`.whale-thing--danger`；
- 暗色主题不写重复规则：`.dark` 下的令牌会自动切换；
- 不要写全局选择器（`body`、`*`、`h1` 等），避免污染使用方和文档站；
- 交互态补 `:hover`、`:focus-visible`、`:disabled`、`aria-invalid`；
- 尺寸/间距对齐设计稿（控件高 34px、圆角 7px、字号 12.5–13px）。

## 3. 注册样式入口

在 `packages/components/src/styles/globals.css` 追加：

```css
@import './components/<name>.css';
```

## 4. 从 index 导出

`packages/components/src/index.ts`：

```ts
export { Thing, type ThingProps } from './components/thing'
```

- 复合组件（如 Sidebar、Dialog）要把子组件和对应 Props 类型都导出；
- 导出后运行 `node -e "console.log(Object.keys(require('./packages/components/dist/index.cjs')))"` 确认产物里有新导出。

## 5. 补文档页

`docs/components/<name>.md`：

````md
---
title: Thing 组件
---

<script>
import { Thing } from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Thing 组件

一句话说明用途。

<DemoBox>
  <Thing>示例</Thing>
</DemoBox>

```tsx
<Thing>示例</Thing>
```
````

同时更新：

1. `docs/.vitepress-react/config.ts` 的 `/components/` 侧栏；
2. `docs/components/index.md` 组件总览表格；
3. `docs/guide/components.md` 的组件列表；
4. `packages/components/README.md` 的组件注释清单（如列出组件名）。

## 6. 验证（缺一不可）

```bash
pnpm --filter @whale-admin/components typecheck
pnpm --filter @whale-admin/components build
pnpm docs:build
pnpm build            # 根目录，确认组件库 + web + server + docs 全绿
```

- 检查 `packages/components/dist/style.css` 是否包含新类名；
- 检查 `docs/.vitepress-react/dist/components/<name>.html` 是否渲染出 `whale-*` 类名；
- 涉及 Portal / `window` 的示例用 `<ClientOnly>` 包住。

## 7. 提交

```bash
git add packages/components docs
git commit -m "feat(components): 新增 <Name> 组件"
```

## 注意事项 / 常见坑

| 坑 | 说明 |
| --- | --- |
| 用了 Tailwind 工具类 | 组件库已不使用 Tailwind，`bg-primary` 之类不会生成样式；统一写 `whale-*` 类并在组件 CSS 里实现 |
| 写死颜色/圆角 | 必须用 `--whale-*`；新增色板先改 `tokens.css`，否则暗色主题会失效 |
| 忘记注册 `@import` | 样式文件不 import 就不会进 `dist/style.css`，组件会“裸奔” |
| 忘记导出 | 只写文件不导出，`dist` 与文档都拿不到 |
| 全局选择器 | `body {}`、`* {}` 会污染文档站和宿主应用（曾因 `body { bg-background }` 把文档底色刷掉） |
| SSR 不安全 | 渲染阶段不要直接访问 `window`/`document`；Radix Portal 类组件在文档里用 `<ClientOnly>` |
| 文档组件重名 | 文档主题内置 `Badge`，组件库的 `Badge` 在 md 里要 `import { Badge as UiBadge }` 别名 |
| 文档死链 | 本地地址不要写成 `<http://localhost:7001>` 自动链接，写成行内代码，否则 `docs:build` 的 dead link 检查会失败 |
| 只加类不加状态样式 | 交互态（hover/active/disabled/focus-visible）要显式实现，否则和设计稿对不上 |
| 可访问性 | 可点击元素要有语义（`button`/`a`）、`aria-current`、关闭按钮的 `sr-only` 文案 |
| 折叠/受控等复杂态 | 参考 `sidebar.tsx`：用 `data-*` 标记状态，CSS 负责显隐，组件只负责语义与 API |
