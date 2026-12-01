import type { ComponentType, ReactNode } from 'react'

const modules = import.meta.glob('../examples/**/*.tsx', { eager: true }) as Record<string, { default: ComponentType }>

const demos = Object.fromEntries(
  Object.entries(modules).map(([file, module]) => [
    file.replace('../examples/', '').replace(/\.tsx$/, ''),
    module.default,
  ]),
)

export function Demo({
  path,
  description,
  children,
}: {
  path: string
  description?: string
  children?: ReactNode
}) {
  const Component = demos[path]

  return (
    <section className="demo-box">
      {description
        ? <div className="demo-box__desc" dangerouslySetInnerHTML={{ __html: decodeURIComponent(description) }} />
        : null}

      <div className="demo-box__body">
        {Component ? <Component /> : <p>未找到示例组件：{path}</p>}
      </div>

      {children
        ? (
            <details className="demo-box__source">
              <summary>查看源码</summary>
              {children}
            </details>
          )
        : null}
    </section>
  )
}
