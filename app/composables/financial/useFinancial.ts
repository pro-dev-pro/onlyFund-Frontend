import type { Financial } from '~/types/Financial'

export default () => {
  return {
    GetMetricByFilter,
  }
}

async function GetMetricByFilter(startDate: string, endDate: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Financial>(
    `${config.public.apiurl}/admin/financial-metrics?startDate=${startDate}&endDate=${endDate}`,
    {
      method: 'GET',
    },
  )
  return data.value as Financial
}
