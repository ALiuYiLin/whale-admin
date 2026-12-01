let started = false
let counter = 0
let running = false

function currentTheme(): 'dark' | 'default' {
  return document.documentElement.classList.contains('dark') ? 'dark' : 'default'
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
}

async function renderDiagrams(): Promise<void> {
  if (running)
    return

  const pending = Array.from(document.querySelectorAll<HTMLElement>('.mermaid-diagram[data-code]'))
    .filter(el => !el.dataset.rendered)

  if (!pending.length)
    return

  running = true

  try {
    // 按需加载，只有页面里存在图表时才引入 mermaid
    const mermaid = (await import('mermaid')).default
    mermaid.initialize({
      startOnLoad: false,
      securityLevel: 'loose',
      theme: currentTheme(),
      fontFamily: 'inherit',
    })

    for (const el of pending) {
      if (el.dataset.rendered)
        continue

      el.dataset.rendered = 'pending'
      const code = decodeURIComponent(el.dataset.code ?? '')

      try {
        const { svg } = await mermaid.render(`mermaid-svg-${counter++}`, code)
        el.innerHTML = svg
        el.dataset.rendered = 'true'
      }
      catch (error) {
        el.innerHTML = `<pre class="mermaid-diagram__error">${escapeHtml(String(error))}</pre>`
        el.dataset.rendered = 'error'
      }
    }
  }
  finally {
    running = false
  }
}

function resetDiagrams(): void {
  document.querySelectorAll<HTMLElement>('.mermaid-diagram[data-code]').forEach((el) => {
    delete el.dataset.rendered
  })
  void renderDiagrams()
}

/**
 * 客户端 Mermaid 渲染：
 * - 首次加载 + 路由切换后扫描 .mermaid-diagram
 * - 暗色/亮色主题切换时重新渲染
 */
export function setupMermaid(): void {
  if (started || typeof window === 'undefined')
    return

  started = true
  let scheduled = false

  const schedule = () => {
    if (scheduled)
      return
    scheduled = true
    requestAnimationFrame(() => {
      scheduled = false
      void renderDiagrams()
    })
  }

  const observer = new MutationObserver((mutations) => {
    const themeChanged = mutations.some(mutation =>
      mutation.type === 'attributes'
      && mutation.target === document.documentElement
      && mutation.attributeName === 'class',
    )

    if (themeChanged)
      resetDiagrams()
    else
      schedule()
  })

  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  observer.observe(document.body, { childList: true, subtree: true })

  schedule()
}
