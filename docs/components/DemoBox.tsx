import type { ReactNode } from 'react'

export function DemoBox({ title, children }: { title?: string, children: ReactNode }) {
  return (
    <section className="demo-box">
      {title ? <div className="demo-box__title">{title}</div> : null}
      <div className="demo-box__body">{children}</div>
    </section>
  )
}
