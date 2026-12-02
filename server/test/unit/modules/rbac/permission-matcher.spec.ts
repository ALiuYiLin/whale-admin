import { hasPermission, hasPermissions, matchPermission } from '@whale-admin/server-authorization'

describe('permission matcher', () => {
  it('matches exact codes', () => {
    expect(matchPermission('system:user:list', 'system:user:list')).toBe(true)
    expect(matchPermission('system:user:list', 'system:user:create')).toBe(false)
  })

  it('matches one segment with *', () => {
    expect(matchPermission('system:user:*', 'system:user:list')).toBe(true)
    expect(matchPermission('system:user:*', 'system:user:create')).toBe(true)
    expect(matchPermission('system:user:*', 'system:user:password:reset')).toBe(false)
    expect(matchPermission('system:*:list', 'system:role:list')).toBe(true)
  })

  it('matches remaining segments with **', () => {
    expect(matchPermission('system:user:**', 'system:user:list')).toBe(true)
    expect(matchPermission('system:user:**', 'system:user:password:reset')).toBe(true)
    expect(matchPermission('system:**', 'system:user:list')).toBe(true)
  })

  it('does not treat a segment prefix as a wildcard', () => {
    expect(matchPermission('system:user:*', 'system:username')).toBe(false)
    expect(matchPermission('system:user*', 'system:username')).toBe(false)
  })

  it('checks multiple required permissions', () => {
    const grants = ['system:user:*', 'system:role:list']
    expect(hasPermission(grants, 'system:user:create')).toBe(true)
    expect(hasPermissions(grants, ['system:user:create', 'system:role:list'])).toBe(true)
    expect(hasPermissions(grants, ['system:user:create', 'system:role:delete'])).toBe(false)
  })
})
