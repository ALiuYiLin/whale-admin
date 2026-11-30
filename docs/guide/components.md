# 组件库

组件库位于 `packages/components/`，包名 `@whale-admin/components`，基于 **React 19 + TypeScript + shadcn/ui 风格**。

## 技术选型

| 能力 | 方案 |
| --- | --- |
| 组件实现 | React 19 + Radix UI 原语（dialog / label / slot） |
| 样式 | Tailwind CSS v4 + shadcn 主题变量（`:root` / `.dark`） |
| 变体 | `class-variance-authority` |
| className 合并 | `clsx` + `tailwind-merge` |
| 打包 | Rollup + `rollup-plugin-esbuild` |
| 类型 | `tsc` 生成 `.d.ts` |
| 样式产物 | Tailwind v4 CLI 编译为 `dist/style.css` |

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
- `style.css` 包含组件用到的全部工具类与主题变量；暗色主题只需在根元素加 `.dark`。
- 所有组件都支持 `className`，可用 `cn()` 合并自定义类。

## 主题定制

在 `style.css` 之后覆盖 CSS 变量即可：

```css
:root {
  --primary: oklch(0.6 0.2 250);
  --radius: 0.75rem;
}
```

变量定义见 `packages/components/src/styles/globals.css`。

## 组件列表

| 组件 | 说明 |
| --- | --- |
| `Button` | 6 种变体 + 4 种尺寸，支持 `asChild` |
| `Input` / `Textarea` | 表单输入 |
| `Label` | 基于 Radix Label |
| `Card` | 卡片容器及分区 |
| `Badge` | 状态徽标 |
| `Dialog` | 弹窗及配套子组件 |

具体用法与在线效果见 [组件总览](/components/)。
