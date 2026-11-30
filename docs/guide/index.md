# 项目概览

Whale Admin 是一个 pnpm workspace 管理的全栈项目，包含后端、前端管理端和一个可复用的 React 组件库。

```text
whale-admin/
├── server/              # NestJS 后端（nest-admin）
├── web/                 # Vue3 管理端（vue3-antdv-admin）
├── packages/
│   └── components/      # React + shadcn 风格组件库（@whale-admin/components）
├── docs/                # 本文档站（vitepress-react）
├── package.json         # workspace 根，统一脚本
├── pnpm-workspace.yaml
└── pnpm-lock.yaml
```

## 技术栈

| 包 | 技术 |
| --- | --- |
| `server` | NestJS 11、TypeORM、MySQL 8、Redis、Bull、Socket.IO |
| `web` | Vue 3、Ant Design Vue、Vite+（`vp`）、Pinia、UnoCSS |
| `packages/components` | React 19、TypeScript、Radix UI、设计令牌 + 原生 CSS、Rollup |
| `docs` | vitepress-react（Vite + React 驱动的文档站） |

## 环境要求

- Node.js `20+`（React 19 与 vitepress-react 建议 22+）
- pnpm `10+`
- MySQL `8.x`、Redis `6.x`（仅后端需要）

## 快速开始

```bash
# 安装全部 workspace 依赖
pnpm install

# 启动后端（默认 http://localhost:7001，Swagger 在 /api-docs）
pnpm server:dev

# 启动前端管理端（默认 http://localhost:8088）
pnpm web:dev

# 启动本文档站（默认 http://localhost:5173）
pnpm docs:dev
```

## 根目录常用脚本

| 命令 | 说明 |
| --- | --- |
| `pnpm build` | 递归构建所有包（组件库 + 前端 + 后端 + 文档） |
| `pnpm lint` | 后端 ESLint |
| `pnpm web:typecheck` | 前端 vue-tsc 类型检查 |
| `pnpm server:start:prod` | 以生产模式启动后端 |
| `pnpm migration:run` | 执行数据库迁移 |

## 各子项目文档

- [后端 server](./server)：环境变量、启动、迁移、接口文档
- [前端 web](./web)：开发代理、构建、目录说明
- [组件库](./components)：构建产物、在 React 项目中使用
