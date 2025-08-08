import type { PropSettings, Settings } from '~/types/Settings'

export default () => {
  return {
    getGlobalSettings,
    getGlobalSettingsById,
    getGlobalSettingsByProperty,
    deleteGlobalSettingsById,
    createGlobalSettings,
    updateGlobalSettings,
  }
}
async function getGlobalSettings(): Promise<Settings[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Settings[]>(
    `${config.public.apiurl}/admin/settings`,
    {
      method: 'GET',
    },
  )
  return data.value as Settings[]
}

async function getGlobalSettingsById(id: string): Promise<Settings> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Settings>(
    `${config.public.apiurl}/admin/settings?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Settings
}
async function createGlobalSettings(settings: Settings): Promise<boolean> {
  const config = useRuntimeConfig()
  const bodyjson = JSON.parse(JSON.stringify(settings))
  const result = await useFetch(`${config.public.apiurl}/admin/settings`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: bodyjson,
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result as boolean
}
async function updateGlobalSettings(settings: Settings): Promise<boolean> {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(settings))
  const result = await useFetch(`${config.public.apiurl}/admin/settings`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body,
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result as boolean
}

async function deleteGlobalSettingsById(id: string): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/admin/settings?id=${id}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result as boolean
}

async function getGlobalSettingsByProperty(prop: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<PropSettings>(
    `${config.public.apiurl}/admin/settings?prop=${prop}`,
    {
      method: 'GET',
    },
  )
  return data.value as PropSettings
}
