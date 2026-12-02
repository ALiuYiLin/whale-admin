import type { Provider } from '@nestjs/common'

import { AUTH_ERROR_FACTORY } from '@whale-admin/server-auth'
import { RBAC_ERROR_FACTORY } from '@whale-admin/server-authorization'
import { ErrorEnum } from '@whale-admin/server-common/constants/error-code.constant'
import { BusinessException } from '@whale-admin/server-common/exceptions/biz.exception'

export const authErrorProviders: Provider[] = [
  {
    provide: AUTH_ERROR_FACTORY,
    useValue: {
      invalidLogin: () => new BusinessException(ErrorEnum.INVALID_LOGIN),
      userNotFound: () => new BusinessException(ErrorEnum.USER_NOT_FOUND),
      invalidUsernamePassword: () => new BusinessException(ErrorEnum.INVALID_USERNAME_PASSWORD),
      invalidVerificationCode: () => new BusinessException(ErrorEnum.INVALID_VERIFICATION_CODE),
    },
  },
  {
    provide: RBAC_ERROR_FACTORY,
    useValue: {
      unauthorized: () => new BusinessException(ErrorEnum.INVALID_LOGIN),
      forbidden: () => new BusinessException(ErrorEnum.NO_PERMISSION),
    },
  },
]
