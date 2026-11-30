# @whale-admin/components

基于 **React + TypeScript + shadcn/ui 风格**的组件库，使用 **Rollup** 打包（ESM + CJS + d.ts + 编译后的 CSS）。样式为原生 CSS + 设计令牌，颜色/圆角/字号取自 `UI/pen/ui.pen` 的 variables。

> 新增组件的完整步骤与注意事项见 [`SKILL.md`](./SKILL.md)。

## 目录结构

```text
packages/components/
├── src/
│   ├── components/      # button / input / label / textarea / card / badge / dialog / sidebar
│   ├── lib/utils.ts     # cn()
│   ├── styles/
│   │   ├── tokens.css   # 设计令牌（颜色、圆角、字体、阴影）
│   │   ├── components/  # 每个组件一个样式文件
│   │   └── globals.css  # 汇总入口
│   └── index.ts         # 统一导出
├── scripts/build-css.mjs
├── rollup.config.mjs
├── tsconfig.json        # typecheck
├── tsconfig.build.json  # 生成 d.ts
└── package.json
```

## 构建

```bash
pnpm --filter @whale-admin/components build
```

产物：

```text
dist/
├── index.js       # ESM
├── index.cjs      # CJS
├── index.d.ts     # 类型（+ 各组件 d.ts）
└── style.css      # Lightning CSS 打包后的样式（含 --whale-* 设计令牌）
```

组件统一使用 `whale-` 前缀类名（`whale-button`、`whale-input`、`whale-card__title` …），变体通过修饰类表达（`whale-button--neutral`、`whale-badge--success`）。

## 使用

```tsx
import {
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  Input,
  Label,
} from '@whale-admin/components'
import '@whale-admin/components/style.css'

export function Demo() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>登录</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-3">
        <Label htmlFor="account">账号</Label>
        <Input id="account" />
        <Button>提交</Button>
        <Badge variant="secondary">Beta</Badge>
        <Dialog>
          <DialogTrigger asChild>
            <Button variant="outline">打开弹窗</Button>
          </DialogTrigger>
          <DialogContent>
            <DialogTitle>弹窗标题</DialogTitle>
          </DialogContent>
        </Dialog>
      </CardContent>
    </Card>
  )
}
```

- `react` / `react-dom` 是 peerDependency，由使用方安装（支持 18 / 19）。
- `@radix-ui/*`、`clsx`、`tailwind-merge`、`class-variance-authority` 是运行依赖，随本包安装。
- 暗色主题：在根元素加 `.dark` 即可（`tokens.css` 中有对应的 ink 色板）。
- 需要复用自己的主题时，覆盖 `--whale-*` 变量即可；完整令牌见 `src/styles/tokens.css`。
- 如果只想要设计令牌、不要组件样式，可以直接 import `src/styles/tokens.css`。
