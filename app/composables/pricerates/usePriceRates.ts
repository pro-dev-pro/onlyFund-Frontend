import type { Pricerates } from '~/types/Pricerates'
export default () => {
  return {
    getAllPriceRatesList,
    getFilterPriceRatesList,
    getPriceRatesById,
    deletePriceRates,
  }
}

async function getAllPriceRatesList() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Pricerates[]>(
    `${config.public.apiurl}/admin/pricerates?withMemName=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Pricerates[]
}

async function getFilterPriceRatesList(from: Date, to: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Pricerates[]>(
    `${config.public.apiurl}/admin/pricerates?withMemName=true&fromdate=${from}&todate=${to}&filter=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Pricerates[]
}

async function getPriceRatesById(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Pricerates>(
    `${config.public.apiurl}/admin/pricerates?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Pricerates
}

async function deletePriceRates(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/pricerates?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}
