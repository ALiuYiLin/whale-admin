import { Textarea } from '@whale-admin/components'

export default function TextareaBasic() {
  return (
    <div className="demo-field">
      <Textarea placeholder="请输入内容..." />
      <Textarea placeholder="禁用状态" disabled />
    </div>
  )
}
