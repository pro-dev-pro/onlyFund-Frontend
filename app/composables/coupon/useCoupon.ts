import type { CouponStat, Coupons } from 'types/Coupons'

export default () => {
  return {
    getCouponById,
    getMyCoupons,
    getCoupons,
    getCouponsFiltered,
    getMyCouponStat,
    validateIfExist,
    createMyCoupon,
    updateMyCoupon,
    deleteMyCoupon,
  }
}

async function getCouponById(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Coupons>(
    `${config.public.apiurl}/coupons?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Coupons
}

async function getMyCouponStat(username: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<CouponStat>(
    `${config.public.apiurl}/coupons?username=${username}&stat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as CouponStat
}

async function getMyCoupons(username: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Coupons[]>(
    `${config.public.apiurl}/coupons?username=${username}`,
    {
      method: 'GET',
    },
  )
  return data.value as Coupons[]
}

async function getCoupons() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Coupons[]>(
    `${config.public.apiurl}/coupons`,
    {
      method: 'GET',
    },
  )
  return data.value as Coupons[]
}

async function getCouponsFiltered(from?: Date, to?: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Coupons[]>(
    `${config.public.apiurl}/coupons?fromdate=${from}&todate=${to}`,
    {
      method: 'GET',
    },
  )
  return data.value as Coupons[]
}

async function validateIfExist(code: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/coupons?code=${code}&exist=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function createMyCoupon(coupons: Coupons) {
  const config = useRuntimeConfig()
  delete coupons.id
  delete coupons.isChecked
  const body = JSON.parse(JSON.stringify(coupons))

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/coupons`,
    {
      method: 'POST',
      body: body,
    },
  )
  return data.value as boolean
}

async function updateMyCoupon(coupons: Coupons) {
  const config = useRuntimeConfig()
  delete coupons.isChecked
  const body = JSON.parse(JSON.stringify(coupons))

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/coupons`,
    {
      method: 'PUT',
      body: body,
    },
  )
  return data.value as boolean
}

async function deleteMyCoupon(id: string) {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/coupons?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}
