# 组件库

组件库位于 `packages/components/`，包名 `@whale-admin/components`，基于 **React 19 + TypeScript + shadcn/ui 风格**。

## 技术选型

| 能力 | 方案 |
| --- | --- |
| 组件实现 | React 19 + Radix UI 原语（dialog / label / slot） |
| 样式 | 原生 CSS + 设计令牌（`UI/pen/ui.pen` 的 variables：accent `#0E7C66`、line `#E4E7EC`、圆角 7/10/14 等） |
| 变体 | `class-variance-authority` |
| className 合并 | `clsx` + `tailwind-merge` |
| 打包 | Rollup + `rollup-plugin-esbuild` |
| 类型 | `tsc` 生成 `.d.ts` |
| 样式产物 | Lightning CSS 打包压缩为 `dist/style.css` |

## 构建

```bash
pnpm --filter @whale-admin/components build
```

产物：

```text
packages/components/dist/
├── index.js       # ESM
├── index.cjs      # CJS
├── index.d.ts     # 类型
├── components/*.d.ts
└── style.css      # 编译后的样式（含主题变量）
```

## 在 React 项目中使用

```tsx
import { Button, Card, CardContent, CardHeader, CardTitle } from '@whale-admin/components'
import '@whale-admin/components/style.css'

export function App() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Whale Admin</CardTitle>
      </CardHeader>
      <CardContent>
        <Button>提交</Button>
      </CardContent>
    </Card>
  )
}
```

- `react` / `react-dom` 是 peerDependency（支持 18 / 19），由使用方安装。
- `style.css` 包含组件样式与设计令牌，整体使用 `whale-` 前缀的类名（如 `whale-button`）；暗色主题只需在根元素加 `.dark`。
- 所有组件都接受 `className`，可用 `cn()` 合并自定义类。

## 主题定制

在 `style.css` 之后覆盖 `--whale-*` 变量即可：

```css
:root {
  --whale-accent: #0e7c66;
  --whale-radius-control: 7px;
  --whale-font: 'Noto Sans SC', system-ui, sans-serif;
}
```

完整令牌见 `packages/components/src/styles/tokens.css`；每个组件的样式在 `packages/components/src/styles/components/*.css`。

## 组件列表

| 组件 | 说明 |
| --- | --- |
| `Button` | 7 种变体（default/neutral/secondary/outline/ghost/destructive/link）+ 4 种尺寸，支持 `asChild` |
| `Input` / `Textarea` | 表单输入 |
| `Label` | 基于 Radix Label |
| `Card` | 卡片容器及分区 |
| `Badge` | 状态徽标（默认/次级/危险/描边/success/warning/info，可带圆点） |
| `Dialog` | 弹窗及配套子组件 |
| `Sidebar` | 侧边导航：品牌区、分组、菜单项、状态卡、用户区，`collapsed` 折叠 |

具体用法与在线效果见 [组件总览](/components/)。

## 编写组件示例（:::demo）

文档站内置 `demo` 容器插件，示例源码放在 `docs/examples/`，Markdown 里只需写：

```md
:::demo 通过 `variant` 切换视觉风格。
button/variants
:::
```

插件会读取 `docs/examples/button/variants.tsx`，渲染为「可交互示例 + 查看源码」，实现见 `docs/.vitepress-react/plugins/demo.ts`。

页面需要通过 `<script>` 引入一次 `Demo` 组件：

```md
<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>
```

示例文件使用默认导出：

```tsx
import { Button } from '@whale-admin/components'

export default function ButtonVariants() {
  return <Button>Default</Button>
}
```
