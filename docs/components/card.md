---
title: Card 卡片
---

<script>
import { Demo } from '../.vitepress-react/components/Demo.tsx'
</script>

# Card 卡片

卡片容器，由 `CardHeader` / `CardTitle` / `CardDescription` / `CardAction` / `CardContent` / `CardFooter` 组合而成。

:::demo 组合 Header / Content / Footer 的完整卡片。
card/basic
:::

## 多卡片布局

:::demo 使用 `demo-grid` 排列多张卡片。
card/grid
:::

## 结构说明

| 组件 | 作用 |
| --- | --- |
| `Card` | 外层容器，纵向布局 + 边框 + 圆角 |
| `CardHeader` | 头部区域，自动处理标题与操作区布局 |
| `CardTitle` | 标题 |
| `CardDescription` | 描述文本 |
| `CardAction` | 右上角操作区 |
| `CardContent` | 内容区 |
| `CardFooter` | 底部区域 |
