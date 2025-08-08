import type { TicketDashboard } from '~/types/TicketDashboard'
import type { TicketDetail, Tickets } from '~/types/Tickets'

export default () => {
  return {
    getOpenTickets,
    getTicketStat,
    assignTicket,
    getTicketbyId,
    getTicketDetailsbyId,
    createTicket,
    createEvidence,
  }
}

async function getOpenTickets(): Promise<Tickets[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Tickets[]>(
    `${config.public.apiurl}/tickets?stat=true`,
  )
  return data.value as Tickets[]
}

async function getTicketStat(username: string): Promise<TicketDashboard> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TicketDashboard>(
    `${config.public.apiurl}/tickets?dash=true&username=${username}`,
  )
  return data.value as TicketDashboard
}

async function assignTicket(
  userId: string,
  ticketId: string,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/tickets?userId=${userId}&ticketId=${ticketId}&assign=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}

async function getTicketbyId(id?: string): Promise<Tickets> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Tickets>(
    `${config.public.apiurl}/tickets?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Tickets
}

async function getTicketDetailsbyId(id?: string): Promise<TicketDetail[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<TicketDetail[]>(
    `${config.public.apiurl}/tickets?id=${id}&details=true`,
    {
      method: 'GET',
    },
  )
  return data.value as TicketDetail[]
}

async function updateTicketDetail(ticketDetail: TicketDetail) {
  const config = useRuntimeConfig()
  await useFetch(`${config.public.apiurl}/admin/users`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'multipart/form-data',
    },
    body: async () => {
      const formData = new FormData()

      const file = new File(['archivo'], 'archivo.txt')
      formData.append('evidencia', file)

      return formData
    },
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      const router = useRouter()
      router.push('/admin/users')
    }
  })
}

async function createTicket(ticket: Tickets): Promise<string> {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(ticket))
  delete body.userName
  delete body.id
  const result = await useFetch(`${config.public.apiurl}/tickets`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body,
  })
  return result.data.value as string
}

async function createEvidence(formData: FormData) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/tickets?evidence=true`,
    {
      method: 'PUT',
      body: formData,
    },
  )
  return data.value as boolean
}
