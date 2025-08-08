import { authUser } from '~/stores/authUser'

export default defineNuxtRouteMiddleware(async (to, from) => {
  try {
    const authUserStore = authUser()
    if (
      authUserStore.getUserInfoCookie().userInfo == null ||
      authUserStore.getUserInfoCookie().userInfo == undefined ||
      authUserStore.getUserInfoCookie().isAuthenticated == false
    ) {
      return await navigateTo('/auth/login', { replace: true })
    }
  } catch (error) {
    return await navigateTo('/auth/login', { replace: true })
  }
})
