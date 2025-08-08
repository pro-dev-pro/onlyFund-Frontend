import type { Broker } from '~/types/Broker'

export default () => {
  return {
    getBrokers,
    updateBroker,
    createBroker,
    deletBroker,
  }
}
async function getBrokers() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Broker[]>(
    `${config.public.apiurl}/admin/broker`,
    {
      method: 'GET',
    },
  )
  return data.value as Broker[]
}

async function updateBroker(broker: Broker) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/broker`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(broker)),
    },
  )
  return data.value as boolean
}

async function createBroker(broker: Broker) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(broker))
  delete body.isSelected
  delete body.id

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/broker`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value as boolean
}

async function deletBroker(id?: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/broker?id=${id}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value as boolean
}
