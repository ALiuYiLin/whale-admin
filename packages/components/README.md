# @whale-admin/components

基于 **React + TypeScript + shadcn/ui 风格**的组件库，使用 **Rollup** 打包（ESM + CJS + d.ts + 编译后的 CSS）。

## 目录结构

```text
packages/components/
├── src/
│   ├── components/      # button / input / label / textarea / card / badge / dialog
│   ├── lib/utils.ts     # cn()
│   ├── styles/globals.css
│   └── index.ts         # 统一导出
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
└── style.css      # Tailwind v4 编译后的样式（含主题变量）
```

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
- 暗色主题：在根元素加 `.dark` 即可（变量在 `style.css` 中）。
- 如果需要在自己的 Tailwind 工程里复用 tokens，可直接 import `src/styles/globals.css`。
