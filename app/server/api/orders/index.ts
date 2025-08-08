import useOrder from '~/composables/order/useOrder'
import type { Order } from '~/types/Order'

export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const perPage = parseInt((query.perPage as string) || '5', 10)
  const page = parseInt((query.page as string) || '1', 10)
  const filter = (query.filter as string) || ''

  if (perPage >= 50) {
    // Create an artificial delay
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  const { getAllOrders } = useOrder()

  const data = await Promise.resolve(getAllOrders())
  console.log(JSON.stringify(data))
  return {
    total: data.length,
    data: filterDemoData(data, filter, page, perPage),
  }
})

function filterDemoData(
  data: Order[],
  filter: string,
  page: number,
  perPage: number,
) {
  const offset = (page - 1) * perPage
  if (!filter) {
    return data.slice(offset, offset + perPage)
  }
  const filterRe = new RegExp(filter, 'i')
  return data
    .filter((item) => {
      return [item.items, item.affiliateCode, item.createdBy].some(
        (item) => item?.match(filterRe),
      )
    })
    .slice(offset, offset + perPage)
}
