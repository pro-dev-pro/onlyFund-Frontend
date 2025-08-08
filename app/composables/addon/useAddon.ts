import type { Addons } from '~/types/Addons'

export default () => {
  return {
    getAddons,
    getAddonsforView,
    addAddon,
    deleteAddons,
  }
}

async function getAddons(): Promise<Addons[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Addons[]>(
    `${config.public.apiurl}/admin/addons`,
  )
  return data.value as Addons[]
}

async function getAddonsforView(id?: string): Promise<Addons> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Addons>(
    `${config.public.apiurl}/admin/addons?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Addons
}

async function addAddon(addons: Addons) {
  const config = useRuntimeConfig()
  await useFetch(`${config.public.apiurl}/admin/addons`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      name: addons.name,
      amount: addons.amount,
      priceType: addons.priceType,
      description: addons.description,
      isActive: true,
      createdBy: addons.createdBy,
    },
  }).then((res) => {
    if (String(res.status.value) === 'success') {
      reloadNuxtApp({
        path: '/admin/addons',
        ttl: 250,
      })
    }
  })
}
async function updateAddon() {}

async function deleteAddons(id?: string) {
  const config = useRuntimeConfig()
  await useFetch(`${config.public.apiurl}/admin/addons?id=${id}`, {
    method: 'DELETE',
  }).then((res) => {
    if (String(res.status.value) === 'success') {
      reloadNuxtApp({
        path: '/admin/addons',
        ttl: 250,
      })
    }
  })
}
