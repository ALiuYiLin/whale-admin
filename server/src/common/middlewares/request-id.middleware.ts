import { randomUUID } from 'node:crypto'

import { Injectable, NestMiddleware } from '@nestjs/common'

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(request: any, response: any, next: (error?: unknown) => void) {
    const incoming = request.headers?.['x-request-id']
    const requestId = typeof incoming === 'string' && incoming.length > 0 ? incoming : randomUUID()

    request.headers['x-request-id'] = requestId

    if (typeof response.header === 'function')
      response.header('x-request-id', requestId)
    else if (typeof response.setHeader === 'function')
      response.setHeader('x-request-id', requestId)

    next()
  }
}
