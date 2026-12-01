import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import container from 'markdown-it-container'

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

/**
 * `:::demo 描述文字`
 *
 * `button/basic`
 *
 * `:::`
 *
 * 读取 `docs/examples/button/basic.tsx`，渲染为一个可交互 Demo + 源码块。
 */
export function demoPlugin(md: any) {
  md.use(container, 'demo', {
    validate(params: string) {
      return /^demo\s*/.test(params.trim())
    },
    render(tokens: any[], idx: number) {
      const token = tokens[idx]
      const matched = token.info.trim().match(/^demo\s*(.*)$/)

      if (token.nesting === 1) {
        const description = matched?.[1] ?? ''
        const sourceToken = tokens[idx + 2]
        const sourceFile = sourceToken?.type === 'inline'
          ? sourceToken.children?.[0]?.content?.trim()
          : ''

        if (!sourceFile)
          throw new Error(':::demo 缺少示例文件路径，例如：\n\n:::demo 描述\nbutton/basic\n:::')

        const sourcePath = path.resolve(docsRoot, 'examples', `${sourceFile}.tsx`)
        if (!fs.existsSync(sourcePath))
          throw new Error(`:::demo 找不到示例文件：${sourcePath}`)

        const rawSource = fs.readFileSync(sourcePath, 'utf8')
        const highlighted = md.render(`\`\`\`tsx\n${rawSource}\n\`\`\``)

        return `<Demo path="${sourceFile}" raw-source="${encodeURIComponent(rawSource)}" source="${encodeURIComponent(highlighted)}" description="${encodeURIComponent(md.render(description))}">`
      }

      return '</Demo>\n'
    },
  })
}
