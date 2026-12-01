import { useState } from 'react'
import type { ComponentType, ReactNode } from 'react'

const modules = import.meta.glob('../../examples/**/*.tsx', { eager: true }) as Record<string, { default: ComponentType }>

const demos = Object.fromEntries(
  Object.entries(modules).map(([file, module]) => [
    file.replace('../../examples/', '').replace(/\.tsx$/, ''),
    module.default,
  ]),
)

function CopyIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <rect x="9" y="9" width="11" height="11" rx="2" />
      <path d="M5 15V6a2 2 0 0 1 2-2h9" />
    </svg>
  )
}

function CheckIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m5 12 4 4L19 6" />
    </svg>
  )
}

function CodeIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m8 8-4 4 4 4M16 8l4 4-4 4" />
    </svg>
  )
}

function ChevronUpIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
      <path d="m6 15 6-6 6 6" />
    </svg>
  )
}

export function Demo({
  path,
  rawSource,
  description,
  children,
}: {
  path: string
  rawSource?: string
  description?: string
  children?: ReactNode
}) {
  const [sourceVisible, setSourceVisible] = useState(false)
  const [copied, setCopied] = useState(false)
  const Component = demos[path]

  const copyCode = async () => {
    if (!rawSource)
      return

    try {
      await navigator.clipboard.writeText(decodeURIComponent(rawSource))
      setCopied(true)
      window.setTimeout(() => setCopied(false), 1500)
    }
    catch {}
  }

  return (
    <>
      {description
        ? <div className="demo-block__desc" dangerouslySetInnerHTML={{ __html: decodeURIComponent(description) }} />
        : null}

      <div className="demo-block">
        <div className="demo-block__showcase">
          {Component ? <Component /> : <p>未找到示例组件：{path}</p>}
        </div>

        <div className="demo-block__toolbar">
          <button
            type="button"
            className="demo-block__action"
            title={copied ? '已复制' : '复制代码'}
            aria-label={copied ? '已复制' : '复制代码'}
            onClick={copyCode}
          >
            {copied ? <CheckIcon /> : <CopyIcon />}
          </button>
          <button
            type="button"
            className="demo-block__action"
            title={sourceVisible ? '隐藏源码' : '查看源码'}
            aria-label={sourceVisible ? '隐藏源码' : '查看源码'}
            aria-expanded={sourceVisible}
            onClick={() => setSourceVisible(value => !value)}
          >
            <CodeIcon />
          </button>
        </div>

        <div className="demo-block__source" hidden={!sourceVisible}>{children}</div>
        <button
          type="button"
          className="demo-block__collapse"
          hidden={!sourceVisible}
          onClick={() => setSourceVisible(false)}
        >
          <ChevronUpIcon />
          收起代码
        </button>
      </div>
    </>
  )
}
