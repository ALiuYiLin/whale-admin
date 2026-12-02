/**
 * 权限码匹配：
 * - 普通 segment 精确匹配；
 * - `*` 匹配一个 segment；
 * - `**` 只允许出现在末尾，匹配剩余全部 segment。
 *
 * 不使用字符串前缀或正则，避免 `system:user:*` 误匹配 `system:username`。
 */
export function matchPermission(granted: string, required: string): boolean {
  if (granted === required)
    return true

  const g = granted.split(':')
  const r = required.split(':')

  for (let i = 0; i < g.length; i++) {
    const segment = g[i]

    if (segment === '**')
      return i === g.length - 1

    if (segment === '*')
      continue

    if (segment !== r[i])
      return false
  }

  return g.length === r.length
}

export function hasPermission(grants: readonly string[], required: string): boolean {
  return grants.some(grant => matchPermission(grant, required))
}

export function hasPermissions(grants: readonly string[], required: readonly string[]): boolean {
  return required.every(permission => hasPermission(grants, permission))
}

export function isValidPermissionPattern(pattern: string): boolean {
  if (!pattern || pattern.includes('::') || pattern.startsWith(':') || pattern.endsWith(':'))
    return false

  const segments = pattern.split(':')
  if (segments.length > 8)
    return false

  return segments.every((segment, index) => {
    if (segment === '*')
      return true
    if (segment === '**')
      return index === segments.length - 1
    return /^[a-z0-9-]+$/.test(segment)
  })
}
