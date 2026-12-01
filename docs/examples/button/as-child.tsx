import { Button } from '@whale-admin/components'

export default function ButtonAsChild() {
  return (
    <div className="demo-row">
      <Button asChild>
        <a href="/components/">打开组件文档</a>
      </Button>
    </div>
  )
}
