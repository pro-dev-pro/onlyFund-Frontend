// useAuth.ts
import * as jwt_decode from 'jwt-decode'
import { ref } from 'vue'
import { authUser } from '~/stores/authUser'
import { UserInfo } from '~/types/userInfo'

export default () => {
  return {
    loginAsync,
    logoutAsync,
    recovery,
  }
}

const userInfo = ref<UserInfo>(new UserInfo())
const access_token = ref('')

async function recovery(mail: string) {
  const config = useRuntimeConfig()
  const lginUrl =
    config.public.apiurl + `/admin/users?email=${mail}&recovery=true`

  await useFetch(lginUrl, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  })
}

async function logoutAsync() {
  const user_info = useCookie('user_info', {
    maxAge: 0,
    expires: new Date(0),
  })
  user_info.value = null
  const authUserStore = authUser()
  authUserStore.setUserInfoCookie(user_info as any)
  authUserStore.resetall()
  navigateTo('/auth/login', { replace: true })
}

async function loginAsync(
  username: string,
  password: string,
  trustedDevice: boolean,
): Promise<string> {
  const config = useRuntimeConfig()
  const lginUrl = config.public.apiurl + '/login'
  const response = ref<string>('')

  try {
    const { data } = await useFetch<any>(`${lginUrl}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: {
        username: username,
        password: password,
        trustedDevice: trustedDevice ? 2678400 : 86400,
      },
    })

    access_token.value = data.value['access_token']
    const decodedToken: any = jwt_decode.jwtDecode(access_token.value)

    userInfo.value.name = decodedToken['userinfo']['name']
    userInfo.value.email = decodedToken['userinfo']['email']
    userInfo.value.picture = decodedToken['userinfo']['picture']
    userInfo.value.description = decodedToken['userinfo']['description']
    userInfo.value.loginId = decodedToken['userinfo']['user_id']
    userInfo.value.username = decodedToken['userinfo']['username']
    userInfo.value.email_verified = decodedToken['userinfo'][
      'email_verified'
    ] as boolean
    userInfo.value.brokerId = decodedToken['userinfo']['brokerId']
    userInfo.value.kyc_verified = decodedToken['userinfo'][
      'kyc_verified'
    ] as boolean
    userInfo.value.coupon_permission = decodedToken['userinfo'][
      'coupon_permission'
    ] as boolean
    userInfo.value.referral_permision = decodedToken['userinfo'][
      'referral_permision'
    ] as boolean
    userInfo.value.rol = decodedToken['userinfo']['rol']

    if (!decodedToken['userinfo']['active'] as boolean) {
      response.value = '/auth/lock'
      return response.value
    }

    const user_info = {
      token: access_token.value,
      expiration: decodedToken['userinfo']['trustDevice'],
      userInfo: userInfo.value,
      isAuthenticated: true,
    }
    const authUserStore = authUser()
    authUserStore.setUserInfoCookie(user_info as any)

    // Determine the redirect path based on the user's role
    if (userInfo.value.rol === 'admin' || userInfo.value.rol === 'superadmin') {
      response.value = '/admin'
    } else if (userInfo.value.rol === 'sponsor') {
      response.value = '/sponsor'
    } else if (userInfo.value.rol === 'client') {
      response.value = '/dashboards'
    } else if (userInfo.value.rol === 'support') {
      response.value = '/support'
    } else if (userInfo.value.rol === 'financial') {
      response.value = '/financial'
    }

    return response.value
  } catch (error: any) {
    if (error.response.status === 401) {
      response.value = '/401'
    }
    return response.value
  }
}
