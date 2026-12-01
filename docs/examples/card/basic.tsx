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

export default function CardBasic() {
  return (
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
  )
}
