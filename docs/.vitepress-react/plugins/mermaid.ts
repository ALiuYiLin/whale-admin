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

    return `<div class="mermaid-diagram" data-code="${encoded}">
  <div class="mermaid-diagram__toolbar">
    <button type="button" class="mermaid-diagram__fullscreen" title="全屏查看" aria-label="全屏查看">
      <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
        <path d="M8 3H5a2 2 0 0 0-2 2v3M16 3h3a2 2 0 0 1 2 2v3M8 21H5a2 2 0 0 1-2-2v-3M16 21h3a2 2 0 0 0 2-2v-3" />
      </svg>
      <span>全屏</span>
    </button>
  </div>
  <div class="mermaid-diagram__canvas"><pre class="mermaid-diagram__fallback"><code>${escaped}</code></pre></div>
</div>\n`
  }
}
