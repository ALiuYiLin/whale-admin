import { Input, Label } from '@whale-admin/components'

export default function LabelBasic() {
  return (
    <div className="demo-field">
      <Label htmlFor="demo-username">用户名</Label>
      <Input id="demo-username" placeholder="admin" />
    </div>
  )
}
