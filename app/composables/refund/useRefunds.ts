import type { Refund, RefundStats } from '~/types/Refunds'

export default () => {
  return {
    getRefunds,
    getRefundStat,
    getRefundById,
    approveRefund,
    getRefundStatUser,
    getRefundsUser,
    createRefund,
  }
}

async function getRefundStat(): Promise<RefundStats> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<RefundStats>(
    `${config.public.apiurl}/refunds?stats=true`,
  )
  return data.value as RefundStats
}

async function getRefundStatUser(username: string): Promise<RefundStats> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<RefundStats>(
    `${config.public.apiurl}/refunds?username=${username}&stats=true`,
  )
  return data.value as RefundStats
}

async function getRefunds(): Promise<Refund[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Refund[]>(
    `${config.public.apiurl}/refunds?wtname=true`,
  )
  return data.value as Refund[]
}

async function getRefundsUser(username: string): Promise<Refund[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Refund[]>(
    `${config.public.apiurl}/refunds?username=${username}&wtname=true`,
  )
  return data.value as Refund[]
}

async function getRefundById(id: string): Promise<Refund> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Refund>(
    `${config.public.apiurl}/refunds?id=${id}&wtname=true`,
  )
  return data.value as Refund
}

async function approveRefund(
  withdrawal: Refund,
  hash: string,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(`${config.public.apiurl}/refunds`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { withdrawal: JSON.stringify(withdrawal), cryptoHash: hash },
  })
  return result.data.value as boolean
}

async function createRefund(withdrawal: Refund): Promise<boolean> {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(withdrawal))
  delete body.username
  delete body.id
  delete body.sequence
  const result = await useFetch(`${config.public.apiurl}/refunds`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body,
  })
  return result.data.value as boolean
}
