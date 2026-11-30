---
title: Card 卡片
---

<script>
import {
  Button,
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@whale-admin/components'
import { DemoBox } from './DemoBox.tsx'
</script>

# Card 卡片

卡片容器，由 `CardHeader` / `CardTitle` / `CardDescription` / `CardAction` / `CardContent` / `CardFooter` 组合而成。

<DemoBox>
  <Card style={{ maxWidth: 380 }}>
    <CardHeader>
      <CardTitle>项目概览</CardTitle>
      <CardDescription>Whale Admin 全栈管理系统</CardDescription>
      <CardAction>
        <Button variant="ghost" size="sm">详情</Button>
      </CardAction>
    </CardHeader>
    <CardContent>
      <p style={{ margin: 0, fontSize: 14 }}>NestJS 后端 + Vue3 管理端 + React 组件库。</p>
    </CardContent>
    <CardFooter>
      <Button>开始使用</Button>
    </CardFooter>
  </Card>
</DemoBox>

```tsx
<Card>
  <CardHeader>
    <CardTitle>项目概览</CardTitle>
    <CardDescription>Whale Admin 全栈管理系统</CardDescription>
    <CardAction>
      <Button variant="ghost" size="sm">详情</Button>
    </CardAction>
  </CardHeader>
  <CardContent>...</CardContent>
  <CardFooter>
    <Button>开始使用</Button>
  </CardFooter>
</Card>
```

## 多卡片布局

<DemoBox>
  <div className="demo-grid">
    <Card>
      <CardHeader>
        <CardTitle>后端</CardTitle>
        <CardDescription>NestJS + MySQL + Redis</CardDescription>
      </CardHeader>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle>前端</CardTitle>
        <CardDescription>Vue3 + Ant Design Vue</CardDescription>
      </CardHeader>
    </Card>
    <Card>
      <CardHeader>
        <CardTitle>组件库</CardTitle>
        <CardDescription>React 19 + shadcn 风格</CardDescription>
      </CardHeader>
    </Card>
  </div>
</DemoBox>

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
