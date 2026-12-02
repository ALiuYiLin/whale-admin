import { createParamDecorator, HttpStatus, type ExecutionContext, type Type } from '@nestjs/common'
import { ApiResponse, ApiSecurity } from '@nestjs/swagger'

export const API_SECURITY_AUTH = 'auth'

export function ApiSecurityAuth(): ClassDecorator & MethodDecorator {
  return ApiSecurity(API_SECURITY_AUTH)
}

export function ApiResult({ type, status }: { type?: Type<any> | Type<any>[], status?: HttpStatus } = {}) {
  const model = Array.isArray(type) ? type[0] : type
  return ApiResponse({ status: status ?? HttpStatus.OK, type: model })
}

export const Ip = createParamDecorator((_data: unknown, context: ExecutionContext) => {
  const request: any = context.switchToHttp().getRequest()
  return request.ip ?? request.headers?.['x-forwarded-for'] ?? ''
})
