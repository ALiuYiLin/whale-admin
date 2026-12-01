import { Badge } from '@whale-admin/components'

export default function BadgeVariants() {
  return (
    <div className="demo-badge-row">
      <Badge>Default</Badge>
      <Badge variant="secondary">Secondary</Badge>
      <Badge variant="destructive">Destructive</Badge>
      <Badge variant="outline">Outline</Badge>
    </div>
  )
}
