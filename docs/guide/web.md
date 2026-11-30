# 前端 web

前端位于 `web/`，包名 `vue3-antdv-admin`，使用 Vite+（`vp`）作为开发与构建工具。

## 技术栈

- Vue 3 + TypeScript
- Ant Design Vue
- Pinia（状态）、Vue Router（后端菜单驱动的动态路由）
- UnoCSS、Vite+（`vp dev` / `vp build`）
- 自研组件：动态表格（dynamic-table）、schema 表单（schema-form）

## 命令

```bash
pnpm web:dev        # 开发服务器 http://localhost:8088
pnpm web:build      # 产物在 web/dist
pnpm web:typecheck  # vue-tsc 类型检查
pnpm web:lint       # vp lint
```

## 接口代理

前端请求同源 `/api/*`，由 Vite dev server 代理到后端：

```text
web/.env.development
  VITE_BASE_API_URL    = /api
  VITE_API_PROXY_TARGET = http://localhost:7001/api
```

代理会先去掉 `/api` 前缀再拼接 target，所以 **target 必须带 `/api`**。需要临时切换环境时，在 `web/.env.development.local`（已 gitignore）中覆盖 `VITE_API_PROXY_TARGET` 即可。

## 构建与部署

```bash
pnpm web:build
# 产物 web/dist 可交给 Nginx / Caddy 托管，并将 /api 反向代理到后端
```

`web/.env.production` 默认 `VITE_BASE_API_URL=/api`、`VITE_BASE_URL=/`；部署到子路径时修改 `VITE_BASE_URL`。

## 富文本编辑器

邮件工具页使用 TinyMCE，皮肤资源放在 `web/public/tinymce-resource/`，开发与构建都由 Vite 直接提供，无需额外插件。
