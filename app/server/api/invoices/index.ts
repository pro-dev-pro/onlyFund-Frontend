export default defineEventHandler(async (event) => {
  const query = getQuery(event)
  const perPage = parseInt((query.perPage as string) || '5', 10)
  const page = parseInt((query.page as string) || '1', 10)
  const filter = (query.filter as string) || ''

  if (perPage >= 50) {
    // Create an artificial delay
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const data = await getDemoData()

  return {
    total: data.length,
    data: filterDemoData(data, filter, page, perPage),
  }
})

function filterDemoData(
  data: any[],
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
      return [item.username, item.location, item.position, item.industry].some(
        (item) => item.match(filterRe),
      )
    })
    .slice(offset, offset + perPage)
}
async function getDemoData() {
  return Promise.resolve([
    {
      id: 0,
      invoice: '#345678',
      package: 'Fast Challenge',
      date: '02/01/2024',
      paymentMethod: 'crypto',
      status: 'pending',
      finalAmount: '$2400',
    },
    {
      id: 1,
      invoice: '#678901',
      package: 'Accelerated Challenge',
      date: '01/30/2024',
      paymentMethod: 'credit card',
      status: 'pending',
      finalAmount: '$2100',
    },
    {
      id: 2,
      invoice: '#901234',
      package: 'Evaluation Challenge',
      date: '01/28/2024',
      paymentMethod: 'crypto',
      status: 'pending',
      finalAmount: '$1800',
    },
    {
      id: 3,
      invoice: '#567890',
      package: 'Quickfire Challenge',
      date: '01/25/2024',
      paymentMethod: 'credit card',
      status: 'rejected',
      finalAmount: '$1600',
    },
    {
      id: 4,
      invoice: '#789012',
      package: 'Fast Challenge',
      date: '01/22/2024',
      paymentMethod: 'crypto',
      status: 'approved',
      finalAmount: '$1400',
    },
    {
      id: 5,
      invoice: '#234567',
      package: 'Accelerated Challenge',
      date: '01/20/2024',
      paymentMethod: 'credit card',
      status: 'rejected',
      finalAmount: '$1200',
    },
    {
      id: 6,
      invoice: '#890123',
      package: 'Evaluation Challenge',
      date: '01/18/2024',
      paymentMethod: 'crypto',
      status: 'rejected',
      finalAmount: '$1000',
    },
    {
      id: 7,
      invoice: '#123456',
      package: 'Quickfire Challenge',
      date: '01/15/2024',
      paymentMethod: 'credit card',
      status: 'approved',
      finalAmount: '$800',
    },
    {
      id: 8,
      invoice: '#456789',
      package: 'Fast Challenge',
      date: '01/10/2024',
      paymentMethod: 'crypto',
      status: 'approved',
      finalAmount: '$600',
    },
    {
      id: 9,
      invoice: '#112233',
      package: 'Evaluation Challenge',
      date: '01/08/2024',
      paymentMethod: 'credit card',
      status: 'pending',
      finalAmount: '$500',
    },
    {
      id: 10,
      invoice: '#224466',
      package: 'Quickfire Challenge',
      date: '01/06/2024',
      paymentMethod: 'crypto',
      status: 'approved',
      finalAmount: '$450',
    },
    {
      id: 11,
      invoice: '#556677',
      package: 'Fast Challenge',
      date: '01/04/2024',
      paymentMethod: 'credit card',
      status: 'rejected',
      finalAmount: '$425',
    },
    {
      id: 12,
      invoice: '#778899',
      package: 'Accelerated Challenge',
      date: '01/02/2024',
      paymentMethod: 'crypto',
      status: 'pending',
      finalAmount: '$410',
    },
    {
      id: 13,
      invoice: '#990011',
      package: 'Evaluation Challenge',
      date: '01/01/2024',
      paymentMethod: 'credit card',
      status: 'approved',
      finalAmount: '$400',
    },
  ])
}
