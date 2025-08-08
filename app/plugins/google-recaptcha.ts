import { install } from 'vue3-recaptcha-v2'

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.use(install, {
    sitekey: '6Lf86m8qAAAAAG3TQkuqDCjAOuwFoCRqW4BqcRRW',
    cnDomains: false,
  })
})
