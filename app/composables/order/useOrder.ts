import type { AdminStatOrder, TopRatedProduct } from '~/types/AdminStat'
import type { AffiliateOrders, Order, OrderList } from '~/types/Order'

export default () => {
  return {
    getAllOrders,
    getOrdersBySearch,
    getAllAffiliateOrders,
    getFilteredAffiliateOrders,
    getOrdersByUserName,
    getOverpaymentOrders,
    getFilteredOverpaymentOrders,
    getOverpaymentOrdersBySearch,
    getPreOrder,
    updateOrder,
    completePurchase,
    getAdminStatOrder,
    getLastOpenOrders,
    getTopRatedProduct,
    getFilteredOrders,
    downloadInvoice,
    cancelOrder,
    completeOrder,
  }
}
async function getPreOrder(trasactionIdId: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Order>(
    `${config.public.apiurl}/orders?trasactionIdId=${trasactionIdId}`,
    {
      method: 'GET',
    },
  )
  return data.value as Order
}

async function getAdminStatOrder() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AdminStatOrder>(
    `${config.public.apiurl}/orders?stat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AdminStatOrder
}

async function getTopRatedProduct() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TopRatedProduct[]>(
    `${config.public.apiurl}/orders?rated=true`,
    {
      method: 'GET',
    },
  )
  return data.value as TopRatedProduct[]
}

async function getAllOrders() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<OrderList[]>(
    `${config.public.apiurl}/orders`,
    {
      method: 'GET',
    },
  )
  return data.value as OrderList[]
}

async function getAllAffiliateOrders() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateOrders[]>(
    `${config.public.apiurl}/orders?affiliateorders=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AffiliateOrders[]
}

async function getOrdersByUserName(username: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Order[]>(
    `${config.public.apiurl}/orders?username=${username}&all=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Order[]
}

async function getLastOpenOrders() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Order[]>(
    `${config.public.apiurl}/orders?top=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Order[]
}

async function updateOrder(order: Order) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Order>(
    `${config.public.apiurl}/orders`,
    {
      method: 'PUT',
      body: {
        id: order.id,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        details: order.details,
        total: order.total,
        updatedBy: order.updatedBy,
        userId: null,
      },
    },
  )
  return data.value as Order
}

async function completePurchase(body: any) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch(
    `${config.public.apiurl}/purchase`,
    {
      method: 'POST',
      body: body,
    },
  )
  return data.value
}

async function downloadInvoice(seq?: number): Promise<File> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/orders?seq=${seq}&download=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function completeOrder(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/orders?id=${id}&completed=true`,
    {
      method: 'PUT',
    },
  )
  return data.value as boolean
}

async function cancelOrder(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/orders?id=${id}&cancel=true`,
    {
      method: 'PUT',
    },
  )
  return data.value as boolean
}

async function getFilteredOrders(from: Date, to: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<File>(
    `${config.public.apiurl}/orders?fromdate=${from}&todate=${to}&filter=true`,
    {
      method: 'GET',
    },
  )
  return data.value as File
}

async function getFilteredAffiliateOrders(from: Date, to: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateOrders[]>(
    `${config.public.apiurl}/orders?affiliateorders=true?fromdate=${from}&todate=${to}&filter=true`,
    {
      method: 'GET',
    },
  )

  return data.value as AffiliateOrders[]
}

async function getOrdersBySearch(search: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Order[]>(
    `${config.public.apiurl}/orders?searchterm=${search}`,
    {
      method: 'GET',
    },
  )
  return data.value as OrderList[]
}

async function getOverpaymentOrders() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateOrders[]>(
    `${config.public.apiurl}/orders?overpayment=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AffiliateOrders[]
}

async function getFilteredOverpaymentOrders(from: Date, to: Date) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateOrders[]>(
    `${config.public.apiurl}/orders?overpayment=true?fromdate=${from}&todate=${to}&filter=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AffiliateOrders[]
}

async function getOverpaymentOrdersBySearch(search: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateOrders[]>(
    `${config.public.apiurl}/orders?overpayment=true&searchterm=${search}`,
    {
      method: 'GET',
    },
  )
  return data.value as AffiliateOrders[]
}
