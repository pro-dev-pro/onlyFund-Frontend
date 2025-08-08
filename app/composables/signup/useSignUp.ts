import type { SignUpModel } from '~/types/SignUp'

export default () => {
  return {
    signUpAsync,
  }
}

async function signUpAsync(signUpModel: SignUpModel) {
  const config = useRuntimeConfig()

  const body = JSON.parse(JSON.stringify(signUpModel))
  const url = `${config.public.apiurl}/signup`
  await useFetch(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body,
  })
    .then((res) => {
      if (String(res.status.value) === 'success') {
        reloadNuxtApp({
          path: '/confirmation/signup',
          ttl: 250,
        })
      }
    })
    .catch((error) => {
      if (error.response && error.response.status === 400) {
      } else {
        console.error('Error en la solicitud:', error)
      }
    })
}
