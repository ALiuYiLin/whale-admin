# 组件总览

`@whale-admin/components` 是一套 **React 19 + shadcn/ui 风格**的组件库，使用 Radix UI 原语 + 自研 CSS 设计令牌（颜色、圆角、字号取自 `UI/pen/ui.pen`）实现，通过 Rollup 打包为 ESM / CJS，并附带编译好的 `style.css`。

## 组件列表

| 组件 | 说明 | 文档 |
| --- | --- | --- |
| `Button` | 按钮，6 种变体 + 4 种尺寸，支持 `asChild` | [Button](./button) |
| `Input` | 单行输入框 | [Input](./input) |
| `Textarea` | 多行文本域 | [Textarea](./textarea) |
| `Label` | 表单标签，基于 Radix Label | [Label](./label) |
| `Card` | 卡片容器（Header/Title/Description/Content/Footer/Action） | [Card](./card) |
| `Badge` | 徽标，支持状态色与圆点 | [Badge](./badge) |
| `Dialog` | 对话框（Trigger/Content/Header/Title/Description/Footer/Close） | [Dialog](./dialog) |
| `Sidebar` | 侧边导航（品牌区/分组/菜单项/状态卡/用户区，支持折叠） | [Sidebar](./sidebar) |

## 快速使用

```tsx
import { Button, Card, CardContent } from '@whale-admin/components'
import '@whale-admin/components/style.css'

export function Demo() {
  return (
    <Card>
      <CardContent>
        <Button>提交</Button>
      </CardContent>
    </Card>
  )
}
```

## 约定

- 所有组件都接受 `className`，内部用 `cn()`（`clsx` + `tailwind-merge`）合并，后写的类会覆盖冲突的前者。
- 组件使用语义化颜色 token（`bg-primary`、`text-muted-foreground` 等），定义在 `style.css` 的 `:root` 与 `.dark` 中。
- 需要暗色效果时，在根节点加 `.dark` 类即可。
- `react` / `react-dom` 为 peerDependency（18 / 19 均支持）。

## 构建

```bash
pnpm --filter @whale-admin/components build
```

产物：`dist/index.js`、`dist/index.cjs`、`dist/index.d.ts`、`dist/style.css`。
