import { Button } from '@whale-admin/components'

export default function ButtonDisabled() {
  return (
    <div className="demo-row">
      <Button disabled>Disabled</Button>
      <Button variant="outline" disabled>Disabled Outline</Button>
    </div>
  )
}
