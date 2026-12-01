import { Badge } from '@whale-admin/components'

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

export default function BadgeIcon() {
  return (
    <div className="demo-badge-row">
      <Badge variant="secondary">
        <CheckIcon />
        已启用
      </Badge>
    </div>
  )
}
