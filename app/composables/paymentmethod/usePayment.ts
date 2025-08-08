import type { Payment } from '~/types/Payment'

export default () => {
  return {
    getallPayments,
    getPaymentById,
    updatePayment,
    createPayment,
    deletePayment,
    getPaymentMethodDefaultCrypto,
    getPaymentMethodDefaultFiat,
  }
}

async function getallPayments(): Promise<Payment[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Payment[]>(
    `${config.public.apiurl}/admin/paymentMethod`,
    {
      method: 'GET',
    },
  )
  return data.value as Payment[]
}

async function getPaymentById(id: string): Promise<Payment> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Payment>(
    `${config.public.apiurl}/admin/paymentMethod?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Payment
}

async function updatePayment(payment: Payment) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/paymentMethod`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(payment)),
    },
  )
  return data.value as boolean
}

async function createPayment(payment: Payment) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/paymentMethod`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(payment)),
    },
  )
  return data.value as boolean
}

async function deletePayment(id: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/paymentMethod?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}

async function getPaymentMethodDefaultCrypto(): Promise<Payment> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Payment>(
    `${config.public.apiurl}/admin/paymentMethod?default=crypto`,
    {
      method: 'GET',
    },
  )
  return data.value as Payment
}

async function getPaymentMethodDefaultFiat(): Promise<Payment> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Payment>(
    `${config.public.apiurl}/admin/paymentMethod?default=fiat`,
    {
      method: 'GET',
    },
  )
  return data.value as Payment
}
