import { Input, Label } from '@whale-admin/components'

export default function LabelDisabled() {
  return (
    <div className="demo-field" data-disabled="true">
      <Label htmlFor="demo-disabled">禁用字段</Label>
      <Input id="demo-disabled" disabled placeholder="不可编辑" />
    </div>
  )
}
