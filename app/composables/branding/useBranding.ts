import type { Branding } from '~/types/Branding'

export default () => {
  return {
    getBrandings,
    updateBranding,
    createBranding,
    deletBranding,
    getBrandingName,
    createAppLogo,
    createSignInBck,
    createSignUpBck,
    createResetBck,
    createBuyBannerBck,
    createAdvertisementBanner,
    getAppLogo,
    getSignInBck,
    getSignUpBck,
    getResetBck,
    getBuyBannerBck,
    getAdvertisementBanner,
  }
}
async function getBrandings() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Branding>(
    `${config.public.apiurl}/admin/branding`,
    {
      method: 'GET',
    },
  )
  return data.value as Branding
}

async function updateBranding(branding: Branding) {
  const config = useRuntimeConfig()
  const formData = new FormData()
  formData.append('brandingName', String(branding.brandingName))
  formData.append('appLogo', branding.appLogo as File)
  formData.append('signInBck', branding.signInBck as File)
  formData.append('signUpBck', branding.signUpBck as File)
  formData.append('resetBck', branding.resetBck as File)
  formData.append('buyBannerBck', branding.buyBannerBck as File)
  formData.append(
    'advertisementBannerBck',
    branding.advertisementBannerBck as File,
  )
  formData.append('updatedBy', String(branding.updatedBy))

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}

async function createBranding(branding: Branding) {
  const config = useRuntimeConfig()
  const formData = new FormData()
  formData.append('brandingName', String(branding.brandingName))
  formData.append('createdBy', String(branding.createdBy))

  const { data, error, execute, refresh } = await useFetch<string>(
    `${config.public.apiurl}/admin/branding`,
    {
      method: 'POST',
      body: formData,
    },
  )
  return data.value as string
}

async function createAppLogo(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?logo=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
async function createSignInBck(formData: FormData) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?signin=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
async function createSignUpBck(formData: FormData) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?signup=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
async function createResetBck(formData: FormData) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?reset=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
async function createBuyBannerBck(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?buybanner=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
async function createAdvertisementBanner(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?advertisementbanner=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}

async function deletBranding(id?: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/branding?id=${id}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value as boolean
}

async function getBrandingName(): Promise<string> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<string>(
    `${config.public.apiurl}/admin/branding?brandingname=true`,
    {
      method: 'GET',
    },
  )
  return data.value as string
}
async function getAppLogo(): Promise<File> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/branding?logo=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}
async function getSignInBck(): Promise<string> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/branding?signin=true`,
    {
      method: 'GET',
    },
  )
  return await fileToBase64(data.value as File)
}
async function getSignUpBck(): Promise<string> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/branding?signup=true`,
    {
      method: 'GET',
    },
  )
  return await fileToBase64(data.value as File)
}
async function getResetBck(): Promise<string> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/branding?reset=true`,
    {
      method: 'GET',
    },
  )
  return await fileToBase64(data.value as File)
}
async function getBuyBannerBck(): Promise<string> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/branding?buybanner=true`,
    {
      method: 'GET',
    },
  )
  return await fileToBase64(data.value as File)
}

async function getAdvertisementBanner(): Promise<string> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/admin/branding?advertisementbanner=true`,
    {
      method: 'GET',
    },
  )
  return await fileToBase64(data.value as File)
}

function fileToBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Fallo al convertir el archivo a base64.'))
      }
    }
    reader.onerror = (error) => reject(error)
    reader.readAsDataURL(file)
  })
}
