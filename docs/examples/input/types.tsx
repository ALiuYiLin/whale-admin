import { Input } from '@whale-admin/components'

export default function InputTypes() {
  return (
    <div className="demo-field">
      <Input type="email" placeholder="you@example.com" />
      <Input type="password" placeholder="请输入密码" />
      <Input type="number" placeholder="0" />
    </div>
  )
}
