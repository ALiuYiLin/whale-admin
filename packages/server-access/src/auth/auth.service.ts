import { createHash } from 'node:crypto'

import { Inject, Injectable } from '@nestjs/common'

import { AuthzSnapshotService } from '../rbac/authz-snapshot.service'
import { MenuService } from '../rbac/menu/services/menu.service'
import { RoleService } from '../rbac/role/services/role.service'
import { UserService } from '../rbac/user/services/user.service'
import {
  AUTH_CACHE_PORT,
  AUTH_LOGIN_LOG_PORT,
  AUTH_SECURITY_OPTIONS,
  authPasswordVersionKey,
  authPermissionKey,
  authTokenBlacklistKey,
  authTokenKey,
  type AuthCachePort,
  type AuthLoginLogPort,
  type AuthSecurityOptions,
} from './auth.ports'
import { AUTH_ERROR_FACTORY, type AuthErrorFactory, type AuthUserInfo } from './types'
import { TokenService } from './token.service'

const md5 = (value: string) => createHash('md5').update(value).digest('hex')

@Injectable()
export class AuthService {
  constructor(
    @Inject(AUTH_CACHE_PORT)
    private readonly cache: AuthCachePort,
    private readonly menuService: MenuService,
    private readonly roleService: RoleService,
    private readonly userService: UserService,
    private readonly snapshot: AuthzSnapshotService,
    @Inject(AUTH_LOGIN_LOG_PORT)
    private readonly loginLogPort: AuthLoginLogPort,
    private readonly tokenService: TokenService,
    @Inject(AUTH_SECURITY_OPTIONS)
    private readonly options: AuthSecurityOptions,
    @Inject(AUTH_ERROR_FACTORY)
    private readonly errors: AuthErrorFactory,
  ) {}

  async validateUser(credential: string, password: string): Promise<any> {
    const user = await this.userService.findUserByUserName(credential)

    if (!user)
      throw this.errors.userNotFound()

    const comparePassword = md5(`${password}${user.psalt}`)
    if (user.password !== comparePassword)
      throw this.errors.invalidUsernamePassword()

    const { password: _password, ...result } = user
    return result
  }

  async login(
    username: string,
    password: string,
    ip: string,
    ua: string,
  ): Promise<string> {
    const user = await this.userService.findUserByUserName(username)
    if (!user)
      throw this.errors.invalidUsernamePassword()

    const comparePassword = md5(`${password}${user.psalt}`)
    if (user.password !== comparePassword)
      throw this.errors.invalidUsernamePassword()

    const roleIds = await this.roleService.getRoleIdsByUser(user.id)
    const roles = await this.roleService.getRoleValues(roleIds)

    const token = await this.tokenService.generateAccessToken(user.id, roles)

    await this.cache.set(authTokenKey(user.id), token.accessToken, this.options.jwtExpire)
    await this.cache.set(authPasswordVersionKey(user.id), '1')

    const permissions = await this.getPermissions(user.id)
    await this.setPermissionsCache(user.id, permissions)

    await this.loginLogPort.create(user.id, ip, ua)

    return token.accessToken
  }

  async checkPassword(username: string, password: string): Promise<void> {
    const user = await this.userService.findUserByUserName(username)
    if (!user)
      throw this.errors.userNotFound()

    const comparePassword = md5(`${password}${user.psalt}`)
    if (user.password !== comparePassword)
      throw this.errors.invalidUsernamePassword()
  }

  async loginLog(uid: number, ip: string, ua: string): Promise<void> {
    await this.loginLogPort.create(uid, ip, ua)
  }

  async resetPassword(username: string, password: string): Promise<void> {
    const user = await this.userService.findUserByUserName(username)
    if (!user)
      throw this.errors.userNotFound()

    await this.userService.forceUpdatePassword(user.id, password)
  }

  async clearLoginStatus(user: AuthUserInfo, accessToken: string): Promise<void> {
    const exp = user.exp
      ? (user.exp - Date.now() / 1000).toFixed(0)
      : this.options.jwtExpire

    await this.cache.set(authTokenBlacklistKey(accessToken), accessToken, Number(exp))

    if (this.options.multiDeviceLogin)
      await this.tokenService.removeAccessToken(accessToken)
    else
      await this.userService.forbidden(user.uid, accessToken)
  }

  async getMenus(uid: number): Promise<any> {
    return this.menuService.getMenus(uid)
  }

  async getPermissions(uid: number): Promise<string[]> {
    const roles = await this.roleService.getRoleValuesByUser(uid)
    return this.snapshot.getEffectivePermissions(roles, this.options.audience)
  }

  async getPermissionsCache(uid: number): Promise<string[]> {
    const permissionString = await this.cache.get(authPermissionKey(uid))
    return permissionString ? JSON.parse(permissionString) : []
  }

  async setPermissionsCache(uid: number, permissions: string[]): Promise<void> {
    await this.cache.set(authPermissionKey(uid), JSON.stringify(permissions))
  }

  async getPasswordVersionByUid(uid: number): Promise<string> {
    return this.cache.get(authPasswordVersionKey(uid)) as Promise<string>
  }

  async getRoleValuesByUid(uid: number): Promise<string[]> {
    return this.roleService.getRoleValuesByUser(uid)
  }

  async getTokenByUid(uid: number): Promise<string> {
    return this.cache.get(authTokenKey(uid)) as Promise<string>
  }
}
