import { authUser } from '~/stores/authUser'
import { UserInfo } from '~/types/userInfo'

// export default defineNuxtRouteMiddleware(async (to, from) => {
//   const authUserStore = authUser()
//   const userInfo: UserInfo =
//     authUserStore.getUserInfoCookie() != undefined
//       ? authUserStore.getUserInfoCookie().userInfo
//       : new UserInfo()
//   console.log('executed')
//   if (!to.fullPath.includes(userInfo.rol as string)) {
//     if (userInfo.rol === 'admin' || userInfo.rol === 'superadmin') {
//       return await navigateTo('/admin', { replace: true })
//     }
//     if (userInfo.rol === 'sponsor') {
//       return await navigateTo('/sponsor', { replace: true })
//     }
//     if (userInfo.rol === 'affclient') {
//       return await navigateTo('/client', { replace: true })
//     }
//     if (userInfo.rol === 'client') {
//       return await navigateTo('/dashboards', { replace: true })
//     }
//     if (userInfo.rol === 'support') {
//       return await navigateTo('/support', { replace: true })
//     }
//     if (userInfo.rol === 'financial') {
//       return await navigateTo('/financial', { replace: true })
//     }
//   }
// })

export default defineNuxtRouteMiddleware(async (to, from) => {
  const authUserStore = authUser()
  const userInfo: UserInfo =
    authUserStore.getUserInfoCookie() != undefined
      ? authUserStore.getUserInfoCookie().userInfo
      : new UserInfo()
  if (
    to.path.includes('/admin') &&
    userInfo.rol !== 'admin' &&
    userInfo.rol !== 'superadmin'
  ) {
    return navigateTo('/dashboards')
  }
})
