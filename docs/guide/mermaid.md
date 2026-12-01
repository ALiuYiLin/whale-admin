<script>
import { Mermaid } from '../.vitepress-react/components/Mermaid.tsx'
</script>

# Mermaid 图表

文档站内置 `:::mermaid` 容器，可以直接写 Mermaid 语法，客户端会自动渲染为 SVG，支持流程图、实体关系图、时序图、状态图等。

## 流程图

:::mermaid
graph TD
  A[浏览器] --> B[VitePress Markdown]
  B --> C[markdown-it mermaid 插件]
  C --> D[data-code 占位节点]
  D --> E[客户端 mermaid.render]
  E --> F[SVG 图表]
:::

## 实体关系图

:::mermaid
erDiagram
  USER ||--o{ ORDER : places
  ORDER ||--|{ ORDER_ITEM : contains
  USER {
    int id PK
    string username
    string email
  }
  ORDER {
    int id PK
    int user_id FK
    datetime created_at
  }
  ORDER_ITEM {
    int id PK
    int order_id FK
    int quantity
  }
:::

## 时序图

:::mermaid
sequenceDiagram
  participant U as 用户
  participant W as Web
  participant A as API
  U->>W: 提交登录
  W->>A: POST /api/auth/login
  A-->>W: accessToken
  W-->>U: 登录成功
:::

## 用法

````md
:::mermaid
graph TD
  A[开始] --> B[结束]
:::
````

实现位于 `docs/.vitepress-react/plugins/mermaid.ts`，占位节点由 `docs/.vitepress-react/theme/mermaid.ts` 在客户端渲染；亮色/暗色主题切换时会自动重新渲染。

## 交互

- `Ctrl + 滚轮`：放大 / 缩小图表
- 鼠标左键拖动：平移图表
- 「重置」：恢复 100% 与初始位置
- 「全屏」：打开全屏预览，`Esc` 退出
