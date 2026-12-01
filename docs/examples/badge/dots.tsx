import { Badge } from '@whale-admin/components'

export default function BadgeDots() {
  return (
    <div className="demo-badge-row">
      <Badge variant="success" dot>正常</Badge>
      <Badge variant="warning" dot>待审核</Badge>
      <Badge variant="destructive" dot>已停用</Badge>
      <Badge variant="info" dot>新消息</Badge>
      <Badge variant="secondary" dot>未开始</Badge>
    </div>
  )
}
