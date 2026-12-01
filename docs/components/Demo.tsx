import type { ComponentType } from 'react'

const modules = import.meta.glob('../examples/**/*.tsx', { eager: true }) as Record<string, { default: ComponentType }>

const demos = Object.fromEntries(
  Object.entries(modules).map(([file, module]) => [
    file.replace('../examples/', '').replace(/\.tsx$/, ''),
    module.default,
  ]),
)

export function Demo({
  path,
  source,
  description,
}: {
  path: string
  source?: string
  rawSource?: string
  description?: string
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

      {source
        ? (
            <details className="demo-box__source">
              <summary>查看源码</summary>
              <div dangerouslySetInnerHTML={{ __html: decodeURIComponent(source) }} />
            </details>
          )
        : null}
    </section>
  )
}
