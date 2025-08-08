import type { Smtp } from '~/types/Smtp'

export default () => {
  return {
    getallSmtps,
    getSmtpById,
    updateSmtp,
    createSmtp,
    deleteSmtp,
  }
}

async function getallSmtps(): Promise<Smtp[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Smtp[]>(
    `${config.public.apiurl}/admin/smtpConfig`,
    {
      method: 'GET',
    },
  )
  return data.value as Smtp[]
}

async function getSmtpById(id: string): Promise<Smtp> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Smtp>(
    `${config.public.apiurl}/admin/smtpConfig?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Smtp
}

async function updateSmtp(smtp: Smtp) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/smtpConfig`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(smtp)),
    },
  )
  return data.value as boolean
}

async function createSmtp(smtp: Smtp) {
  const config = useRuntimeConfig()
  delete smtp.id

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/smtpConfig`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(smtp)),
    },
  )
  return data.value as boolean
}

async function deleteSmtp(id: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/smtpConfig?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}
