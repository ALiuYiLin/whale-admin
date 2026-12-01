/**
 * `:::mermaid` 容器：
 *
 * :::mermaid
 * graph TD
 *   A[开始] --> B[结束]
 * :::
 *
 * 只输出带 data-code 的占位节点，实际 SVG 由 theme/mermaid.ts 在客户端渲染。
 */
export function mermaidPlugin(md: any) {
  md.block.ruler.before('fence', 'mermaid_block', (state: any, startLine: number, endLine: number, silent: boolean) => {
    const start = state.bMarks[startLine] + state.tShift[startLine]
    const max = state.eMarks[startLine]
    const opening = state.src.slice(start, max).trim()

    if (!/^:::\s*mermaid\s*$/.test(opening))
      return false

    if (silent)
      return true

    const lines: string[] = []
    let nextLine = startLine + 1
    let closed = false

    for (; nextLine < endLine; nextLine++) {
      const lineStart = state.bMarks[nextLine] + state.tShift[nextLine]
      const lineEnd = state.eMarks[nextLine]
      const raw = state.src.slice(lineStart, lineEnd)

      if (/^:::\s*$/.test(raw.trim())) {
        closed = true
        break
      }

      lines.push(raw)
    }

    if (!closed)
      throw new Error(':::mermaid 缺少结束标记 :::')

    const token = state.push('mermaid', 'div', 0)
    token.content = lines.join('\n')
    token.map = [startLine, nextLine]
    state.line = nextLine + 1

    return true
  }, { alt: ['paragraph', 'reference', 'blockquote', 'list'] })

  md.renderer.rules.mermaid = (tokens: any[], idx: number) => {
    const code = tokens[idx].content.trim()
    const escaped = md.utils.escapeHtml(code)
    const encoded = encodeURIComponent(code)

    return `<div class="mermaid-diagram" data-code="${encoded}"><pre class="mermaid-diagram__fallback"><code>${escaped}</code></pre></div>\n`
  }
}
