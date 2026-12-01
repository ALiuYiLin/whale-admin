import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

import container from 'markdown-it-container'

const docsRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')

function resolveExample(file: string): { sourcePath: string, source: string } {
  if (!file)
    throw new Error(':::demo 缺少示例文件路径，例如：\n\n:::demo 描述\nbutton/basic\n:::')

  const sourcePath = path.resolve(docsRoot, 'examples', `${file}.tsx`)
  if (!fs.existsSync(sourcePath))
    throw new Error(`:::demo 找不到示例文件：${sourcePath}`)

  return { sourcePath, source: fs.readFileSync(sourcePath, 'utf8') }
}

/**
 * `:::demo 描述文字`
 *
 * `button/basic`
 *
 * `:::`
 *
 * 负责两件事：
 * 1. 读取 `docs/examples/button/basic.tsx`，把示例组件渲染进 Demo；
 * 2. 把示例源码替换成一个正常的 fence token，让 markdown-it 的
 *    highlight / copy / line-number 等插件继续处理它。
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
        const sourceFile = token.meta?.sourceFile ?? ''
        const rawSource = token.meta?.rawSource ?? ''

        return `<Demo path="${sourceFile}" raw-source="${encodeURIComponent(rawSource)}" description="${encodeURIComponent(md.render(description))}">`
      }

      return '</Demo>\n'
    },
  })

  /**
   * 在 inline 解析完成之后、渲染之前，把容器里的路径段落替换成
   * 源码 fence token。这样源码会和其他代码块一样经过后续 markdown-it 插件。
   */
  md.core.ruler.after('inline', 'demo-source', (state: any) => {
    const tokens = state.tokens

    for (let i = 0; i < tokens.length; i++) {
      if (tokens[i].type !== 'container_demo_open')
        continue

      let end = i + 1
      let depth = 1
      while (end < tokens.length && depth > 0) {
        if (tokens[end].type === 'container_demo_open')
          depth++
        if (tokens[end].type === 'container_demo_close')
          depth--
        end++
      }

      let pathIndex = -1
      for (let j = i + 1; j < end - 1; j++) {
        if (tokens[j].type === 'inline' && tokens[j].content?.trim()) {
          pathIndex = j
          break
        }
      }

      if (pathIndex === -1)
        throw new Error(':::demo 缺少示例文件路径，例如：\n\n:::demo 描述\nbutton/basic\n:::')

      const sourceFile = tokens[pathIndex].content.trim()
      const { source } = resolveExample(sourceFile)

      tokens[i].meta = { sourceFile, rawSource: source }

      // 用真正的 fence token 替换路径段落，交给 markdown-it 的代码高亮等插件处理
      const fence = new state.Token('fence', 'code_block', 0)
      fence.info = 'tsx'
      fence.content = source
      fence.markup = '```'

      let start = pathIndex
      let finish = pathIndex
      if (tokens[start - 1]?.type === 'paragraph_open')
        start--
      if (tokens[finish + 1]?.type === 'paragraph_close')
        finish++

      tokens.splice(start, finish - start + 1, fence)
      i = start
    }
  })
}
