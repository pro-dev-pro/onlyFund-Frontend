import type { Giveaway } from '~/types/Giveaway'

export default () => {
  return {
    getGiveawayById,
    getMyGiveaway,
    getGiveaways,
    getGiveawaysFiltered,
    validateIfExist,
    createMyGiveaway,
    updateMyGiveaway,
    deleteMyGiveaway,
  }
}

async function getGiveawayById(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Giveaway>(
    `${config.public.apiurl}/admin/giveaway?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Giveaway
}

async function getGiveaways() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Giveaway[]>(
    `${config.public.apiurl}/admin/giveaway`,
    {
      method: 'GET',
    },
  )
  return data.value as Giveaway[]
}

async function getGiveawaysFiltered(from?: Date, to?: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Giveaway[]>(
    `${config.public.apiurl}/admin/giveaway?fromdate=${from}&todate=${to}`,
    {
      method: 'GET',
    },
  )
  return data.value as Giveaway[]
}

async function getMyGiveaway(username: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Giveaway[]>(
    `${config.public.apiurl}/admin/giveaway?username=${username}`,
    {
      method: 'GET',
    },
  )
  return data.value as Giveaway[]
}

async function validateIfExist(code: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/giveaway?code=${code}&exist=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function createMyGiveaway(giveaway: Giveaway) {
  const config = useRuntimeConfig()
  delete giveaway.id

  const body = JSON.parse(JSON.stringify(giveaway))
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/giveaway`,
    {
      method: 'POST',
      body: body,
    },
  )
  return data.value as boolean
}

async function updateMyGiveaway(giveaway: Giveaway) {
  const config = useRuntimeConfig()

  const body = JSON.parse(JSON.stringify(giveaway))

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/giveaway`,
    {
      method: 'PUT',
      body: body,
    },
  )
  return data.value as boolean
}

async function deleteMyGiveaway(id: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/giveaway?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}
