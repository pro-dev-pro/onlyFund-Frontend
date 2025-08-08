import type { TierGroup } from '~/types/Affiliates'

export default () => {
  return {
    getTierGroups,
    getTierGroupById,
    getTierGroupByName,
    createTierGroup,
    updateTierGroup,
    deleteTierGroup,
    disableTierGroup,
  }
}

async function getTierGroupById(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TierGroup>(
    `${config.public.apiurl}/admin/tiergroup?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as TierGroup
}

async function getTierGroupByName(name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TierGroup>(
    `${config.public.apiurl}/admin/tiergroup?name=${name}`,
    {
      method: 'GET',
    },
  )
  return data.value as TierGroup
}

async function createTierGroup(tierGroup: TierGroup): Promise<any> {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(tierGroup))
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tiergroup`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data
}

async function getTierGroups() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TierGroup[]>(
    `${config.public.apiurl}/admin/tiergroup`,
    {
      method: 'GET',
    },
  )
  return data.value as TierGroup[]
}

async function updateTierGroup(tierGroup: TierGroup) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(tierGroup))
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tiergroup`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}

async function disableTierGroup(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tiergroup?id=${id}&disable=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value['result'] as boolean
}

async function deleteTierGroup(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tiergroup?id=${id}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value['result'] as boolean
}
