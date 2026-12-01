let started = false
let counter = 0
let running = false
let overlay: HTMLElement | null = null
let overlayTrigger: HTMLElement | null = null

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

function closeFullscreen(): void {
  if (!overlay)
    return

  overlay.remove()
  overlay = null
  document.body.classList.remove('mermaid-fullscreen-open')
  document.removeEventListener('keydown', onFullscreenKeydown)
  overlayTrigger?.focus()
  overlayTrigger = null
}

function onFullscreenKeydown(event: KeyboardEvent): void {
  if (event.key === 'Escape') {
    event.preventDefault()
    closeFullscreen()
  }
}

function openFullscreen(diagram: HTMLElement): void {
  const svg = diagram.querySelector<SVGElement>('.mermaid-diagram__canvas svg')
    ?? diagram.querySelector<SVGElement>('svg')

  if (!svg)
    return

  closeFullscreen()
  overlayTrigger = document.activeElement as HTMLElement | null

  const layer = document.createElement('div')
  layer.className = 'mermaid-fullscreen'
  layer.setAttribute('role', 'dialog')
  layer.setAttribute('aria-modal', 'true')
  layer.setAttribute('aria-label', 'Mermaid 图表全屏预览')

  const panel = document.createElement('div')
  panel.className = 'mermaid-fullscreen__panel'

  const closeButton = document.createElement('button')
  closeButton.type = 'button'
  closeButton.className = 'mermaid-fullscreen__close'
  closeButton.title = '关闭全屏'
  closeButton.setAttribute('aria-label', '关闭全屏')
  closeButton.textContent = '×'

  const stage = document.createElement('div')
  stage.className = 'mermaid-fullscreen__stage'
  stage.appendChild(svg.cloneNode(true))

  panel.append(closeButton, stage)
  layer.appendChild(panel)

  layer.addEventListener('click', (event) => {
    if (event.target === layer)
      closeFullscreen()
  })
  closeButton.addEventListener('click', closeFullscreen)

  document.body.appendChild(layer)
  document.body.classList.add('mermaid-fullscreen-open')
  document.addEventListener('keydown', onFullscreenKeydown)
  overlay = layer
  closeButton.focus()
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
      const canvas = el.querySelector<HTMLElement>('.mermaid-diagram__canvas') ?? el

      try {
        const { svg } = await mermaid.render(`mermaid-svg-${counter++}`, code)
        canvas.innerHTML = svg
        el.dataset.rendered = 'true'
      }
      catch (error) {
        canvas.innerHTML = `<pre class="mermaid-diagram__error">${escapeHtml(String(error))}</pre>`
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
 * - 图表右上角全屏按钮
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

  document.addEventListener('click', (event) => {
    const target = event.target
    if (!(target instanceof Element))
      return

    const button = target.closest<HTMLElement>('.mermaid-diagram__fullscreen')
    if (!button)
      return

    const diagram = button.closest<HTMLElement>('.mermaid-diagram')
    if (diagram)
      openFullscreen(diagram)
  })

  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] })
  observer.observe(document.body, { childList: true, subtree: true })

  schedule()
}
