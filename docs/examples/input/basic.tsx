import { Input } from '@whale-admin/components'

export default function InputBasic() {
  return (
    <div className="demo-field">
      <Input placeholder="请输入账号" />
      <Input placeholder="禁用状态" disabled />
      <Input placeholder="带初始值" defaultValue="admin" />
    </div>
  )
}
