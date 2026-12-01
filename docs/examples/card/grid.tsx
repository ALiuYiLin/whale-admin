import {
  Card,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@whale-admin/components'

export default function CardGrid() {
  return (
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
  )
}
