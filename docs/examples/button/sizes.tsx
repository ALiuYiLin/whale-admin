import { Button } from '@whale-admin/components'

export default function ButtonSizes() {
  return (
    <div className="demo-row">
      <Button size="sm">Small</Button>
      <Button>Default</Button>
      <Button size="lg">Large</Button>
      <Button size="icon" aria-label="add">+</Button>
    </div>
  )
}
