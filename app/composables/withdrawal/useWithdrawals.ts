import type { Withdrawal, WithdrawalStats } from '~/types/Withdrawal'

export default () => {
  return {
    getWithdrawals,
    getWithdrawalStat,
    getWithdrawalById,
    approveWithdrawal,
    getWithdrawalStatUser,
    getWithdrawalsUser,
    createWithdrawal,
  }
}

async function getWithdrawalStat(): Promise<WithdrawalStats> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<WithdrawalStats>(
    `${config.public.apiurl}/withdrawals?stats=true`,
  )
  return data.value as WithdrawalStats
}

async function getWithdrawalStatUser(
  username: string,
): Promise<WithdrawalStats> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<WithdrawalStats>(
    `${config.public.apiurl}/withdrawals?username=${username}&stats=true`,
  )
  return data.value as WithdrawalStats
}

async function getWithdrawals(): Promise<Withdrawal[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Withdrawal[]>(
    `${config.public.apiurl}/withdrawals?wtname=true`,
  )
  return data.value as Withdrawal[]
}

async function getWithdrawalsUser(username: string): Promise<Withdrawal[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Withdrawal[]>(
    `${config.public.apiurl}/withdrawals?username=${username}&wtname=true`,
  )
  return data.value as Withdrawal[]
}

async function getWithdrawalById(id: string): Promise<Withdrawal> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Withdrawal>(
    `${config.public.apiurl}/withdrawals?id=${id}&wtname=true`,
  )
  return data.value as Withdrawal
}

async function approveWithdrawal(
  withdrawal: Withdrawal,
  hash: string,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(`${config.public.apiurl}/withdrawals`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: { withdrawal: JSON.stringify(withdrawal), cryptoHash: hash },
  })
  return result.data.value as boolean
}

async function createWithdrawal(withdrawal: Withdrawal): Promise<boolean> {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(withdrawal))
  delete body.username
  delete body.id
  delete body.sequence
  const result = await useFetch(`${config.public.apiurl}/withdrawals`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: body,
  })
  return result.data.value as boolean
}
