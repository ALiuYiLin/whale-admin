# nest-admin

[![OpenRepos](https://img.shields.io/endpoint?url=https://openrepos.org/status/nest-admin.openrepos.org.json&style=flat-square)](https://nest-admin.openrepos.org/) ![](https://img.shields.io/github/commit-activity/m/buqiyuan/nest-admin) ![](https://img.shields.io/github/license/buqiyuan/nest-admin) ![](https://img.shields.io/github/repo-size/buqiyuan/nest-admin) ![](https://img.shields.io/github/languages/top/buqiyuan/nest-admin)

**基于 NestJs + TypeScript + TypeORM + Redis + MySql + Vue3 + Ant Design Vue 编写的一款简单高效的前后端分离的权限管理系统。希望这个项目在全栈的路上能够帮助到你。**

- 前端项目地址：[传送门](https://github.com/buqiyuan/vue3-antdv-admin)

## 目录结构

```text
whale-admin/
├── packages/
│   └── components/      # React + shadcn 风格组件库（@whale-admin/components）
├── server/              # 后端（NestJS，workspace 包 nest-admin）
│   ├── src/
│   ├── deploy/          # 数据库初始化 SQL
│   └── .env*            # 环境变量模板
├── web/                 # 前端（Vue3 + Vite+，workspace 包 vue3-antdv-admin）
│   └── src/
├── docs/                # 项目文档站（vitepress-react）
├── package.json         # pnpm workspace 根
├── pnpm-workspace.yaml
├── pnpm-lock.yaml
├── .npmrc
├── README.md
└── LICENSE
```

仓库使用 pnpm workspace 管理多包：根目录负责安装依赖与编排脚本，`packages/components` 是 React 组件库，`server` 是后端包，`web` 是前端包，`docs` 是文档站。也可以进入对应子目录直接执行该包的脚本。

## 演示地址

当前公开演示：

- 前端：<https://vue3-antdv-admin.pages.dev>
- 接口：<https://nest-admin-api.pages.dev>
- Swagger：<https://nest-admin-api.pages.dev/api-docs/>

前端配合上面的接口使用。演示环境账号见下方表格。

## 项目启动前的准备工作

- 数据库初始化 SQL：[server/deploy/sql/nest_admin.sql](https://github.com/buqiyuan/nest-admin/tree/main/server/deploy/sql/nest_admin.sql)，首次启动前手动导入（见下方「数据库初始化」）
- 项目相关配置，如：配置 mysql 和 redis 连接
  - 公共配置: [server/.env](https://github.com/buqiyuan/nest-admin/blob/main/server/.env)
  - 开发环境模板: [server/.env.development.example](https://github.com/buqiyuan/nest-admin/blob/main/server/.env.development.example)
  - 生产环境模板: [server/.env.production.example](https://github.com/buqiyuan/nest-admin/blob/main/server/.env.production.example)

`server/.env.development` 与 `server/.env.production` 已加入 `.gitignore`，不会再随仓库分发密钥。首次启动前复制模板并填写密钥：

```bash
cd server
cp .env.development.example .env.development
cp .env.production.example .env.production
openssl rand -base64 48   # JWT_SECRET
openssl rand -base64 48   # REFRESH_TOKEN_SECRET
```

`JWT_SECRET` 和 `REFRESH_TOKEN_SECRET` 必须各自设置为至少 32 位的随机字符串。缺失、为空、短于 32 位，或仍使用已知占位值时，进程会拒绝启动。已经部署过的环境在升级后必须轮换这两个密钥，并重新部署；旧的登录令牌会因此失效。仓库历史里出现过的 SMTP 授权码也应在邮件服务商处作废。

接口权限使用数据库里的当前角色，不信任 JWT 中的 `roles`。未写入 `user_access_tokens` 的令牌会被拒绝。仍保存在该表中的已签发令牌，在过期、退出登录或密钥轮换之前继续有效。

## 环境要求

- `nodejs` `20`+（本机 Node 24 已验证可用）
- `mysql` `8.x`+
- `redis` `6.x`+
- `pnpm` `10`+（用 [`pnpm`](https://pnpm.io/zh/) 包管理器安装项目依赖）

演示环境账号密码：

|   账号    |  密码  |    权限    |
| :-------: | :----: | :--------: |
| admin | a123456 | 超级管理员 |

公开演示请设置 `DEMO_MODE=true`（`IS_DEMO=true` 同样会锁定该账号）。开启后不能修改内置管理员 `admin`（用户 id 为 1）的用户名或密码，也不能禁用或删除该账号，接口返回「演示环境不允许修改管理员账号或密码」。其它账号仍按原逻辑处理。变量未设置或为 `false` / `0` 时不做这层限制。`IS_DEMO=true` 还会拒绝除 GET 和登录以外的写请求。

> 所有新建的用户初始密码都为 a123456

本地部署账号密码：

|   账号    |  密码  |    权限    |
| :-------: | :----: | :--------: |
| admin | a123456 | 超级管理员 |

## 快速体验

先按上一节在 `server/` 下复制 `.env.production` 并写入足够长的 `JWT_SECRET` / `REFRESH_TOKEN_SECRET`。未配置密钥时服务会启动失败。

```bash
pnpm install
pnpm build
pnpm server:start:prod
```

启动成功后，通过 <http://localhost:7001/api-docs/> 访问。

生产环境请用 systemd、PM2 等进程守护工具托管 `pnpm start:prod`，并确保进程工作目录能读到 `.env` 与 `.env.production`。

## 本地开发

- 获取项目代码

```bash
git clone https://github.com/buqiyuan/nest-admin
```

- 本地需自行准备 `mysql` 与 `redis` 服务，并先复制 `server/.env.development.example` 为 `server/.env.development` 填写连接信息。

- 安装依赖

```bash
cd nest-admin

pnpm install

```

- 运行
  启动成功后，通过 <http://localhost:7001/api-docs/> 访问。

```bash
pnpm dev
```

- 打包

```bash
pnpm build
```

## 前端开发

前端在 `web/`，使用 Vite+（`vp`）作为开发与构建工具：

```bash
pnpm web:dev        # 开发服务器 http://localhost:8088
pnpm web:build      # 产物在 web/dist
pnpm web:typecheck  # vue-tsc 类型检查
```

前端请求 `/api/*`，由 Vite 代理转发到 `web/.env.development` 里的 `VITE_API_PROXY_TARGET`，默认指向本机后端 `http://localhost:7001/api`。代理会先去掉 `/api` 前缀再拼接 target，所以 target 必须带 `/api`；要临时连其他环境，可在 `web/.env.development.local`（已被 gitignore）里覆盖。

## 项目文档

`docs/` 是基于 vitepress-react（Vite + React）的文档站，包含项目指南和组件库演示：

```bash
pnpm docs:dev      # 开发服务器 http://localhost:5173
pnpm docs:build    # 产物在 docs/.vitepress-react/dist
pnpm docs:preview  # 预览构建产物
```

## 数据库初始化

项目**不使用 ORM 迁移**，库结构与种子数据统一由 `server/deploy/sql/nest_admin.sql` 维护，首次启动前手动导入。

1. 创建数据库（utf8mb4）

```bash
mysql -h 127.0.0.1 -u root -p -e "CREATE DATABASE IF NOT EXISTS nest_admin DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci"
```

2. 导入结构与种子数据

```bash
mysql -h 127.0.0.1 -u root -p nest_admin < server/deploy/sql/nest_admin.sql
```

> SQL 里包含 `DROP TABLE IF EXISTS`，导入到已有库会清空原有数据，请确认目标库正确。

3. 后续修改表结构时：同步修改实体与本地库，再重新导出 `server/deploy/sql/nest_admin.sql` 并提交（导出时排除令牌、日志等运行态数据）。

## 系统截图

![](https://s1.ax1x.com/2021/12/11/oTi1nf.png)

![](https://s1.ax1x.com/2021/12/11/oTithj.png)

![](https://s1.ax1x.com/2021/12/11/oTirHU.png)

![](https://s1.ax1x.com/2021/12/11/oTia3n.png)

### 欢迎 Star && PR

**如果项目有帮助到你可以点个 Star 支持下。有更好的实现欢迎 PR。**

### 致谢

- [sf-nest-admin](https://github.com/hackycy/sf-nest-admin)

### LICENSE

[MIT](LICENSE)
