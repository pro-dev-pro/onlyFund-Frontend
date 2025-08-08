export default defineNuxtRouteMiddleware(async (to, from) => {
  return await navigateTo('/auth/login', { replace: true })
})
