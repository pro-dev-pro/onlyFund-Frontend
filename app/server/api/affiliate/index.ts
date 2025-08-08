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
      return [item.username, item.location, item.position].some((item) =>
        item.match(filterRe),
      )
    })
    .slice(offset, offset + perPage)
}
async function getDemoData() {
  return Promise.resolve([
    {
      id: 29,
      username: 'Miranda L.',
      email: 'mirandal@dashboard.com',
      picture: '/img/avatars/22.svg',
      total_cost: '$1800',
      porc_sale: '15%',
      Commission: '$270.00',
      challenge: 'Fast Challenge',
      status: 'paid',
      role: 'Admin',
    },
    {
      id: 21,
      username: 'Elisabeth F.',
      email: 'elisabethf@dashboard.com',
      picture: '/img/avatars/21.svg',
      total_cost: '$400',
      porc_sale: '10%',
      Commission: '$40.00',
      challenge: 'Evaluation Challenge',
      status: 'rejected',
      role: 'Manager',
    },
    {
      id: 8,
      username: 'Erik K.',
      email: 'erikk@dashboard.com',
      picture: '/img/avatars/23.svg',
      total_cost: '$2200',
      porc_sale: '20%',
      Commission: '$440.00',
      challenge: 'Accelerated Challenge',
      status: 'pending',
      role: 'Dealing Desk',
    },
    {
      id: 7,
      username: 'Kendra W.',
      email: 'kendraw@dashboard.com',
      picture: '/img/avatars/10.svg',
      total_cost: '$1500',
      porc_sale: '5%',
      Commission: '$75.00',
      challenge: 'Quickfire Challenge',
      status: 'paid',
      role: 'Finance Department',
    },
    {
      id: 122,
      username: 'Hermann M.',
      email: 'hermannm@dashboard.com',
      picture: '/img/avatars/16.svg',
      total_cost: '$600',
      porc_sale: '25%',
      Commission: '$150.00',
      challenge: 'Fast Challenge',
      status: 'rejected',
      role: 'Support',
    },

    {
      id: 23,
      username: 'Dan B.',
      email: 'danb@dashboard.com',
      picture: '/img/avatars/11.svg',
      total_cost: '$1200',
      porc_sale: '15%',
      Commission: '$180.00',
      challenge: 'Quickfire Challenge',
      status: 'pending',
      role: 'Admin',
    },
    {
      id: 25,
      username: 'Melany W.',
      email: 'melanyw@dashboard.com',
      picture: '/img/avatars/25.svg',
      total_cost: '$2100',
      porc_sale: '10%',
      Commission: '$210.00',
      challenge: 'Accelerated Challenge',
      status: 'paid',
      role: 'User',
    },
    {
      id: 39,
      username: 'Alejandro B.',
      email: 'alejandrob@dashboard.com',
      picture: '/img/avatars/3.svg',
      total_cost: '$950',
      porc_sale: '25%',
      Commission: '$237.50',
      challenge: 'Fast Challenge',
      status: 'pending',
      role: 'User',
    },
    {
      id: 40,
      username: 'Benjamin C.',
      email: 'benjaminc@dashboard.com',
      picture: '/img/avatars/4.svg',
      total_cost: '$1600',
      porc_sale: '5%',
      Commission: '$80.00',
      challenge: 'Quickfire Challenge',
      status: 'rejected',
      role: 'User',
    },
    {
      id: 41,
      username: 'Charlotte D.',
      email: 'charlotted@dashboard.com',
      picture: '/img/avatars/5.svg',
      total_cost: '$1300',
      porc_sale: '15%',
      Commission: '$195.00',
      challenge: 'Evaluation Challenge',
      status: 'paid',
      role: 'User',
    },
    {
      id: 42,
      username: 'Diana E.',
      email: 'dianae@dashboard.com',
      picture: '/img/avatars/6.svg',
      total_cost: '$2200',
      porc_sale: '20%',
      Commission: '$440.00',
      challenge: 'Accelerated Challenge',
      status: 'pending',
      role: 'User Affiliate',
    },
    {
      id: 43,
      username: 'Edward G.',
      email: 'edwardg@dashboard.com',
      picture: '/img/avatars/7.svg',
      total_cost: '$400',
      porc_sale: '25%',
      Commission: '$100.00',
      challenge: 'Fast Challenge',
      status: 'rejected',
      role: 'User Affiliate',
    },
    {
      id: 44,
      username: 'Fiona I.',
      email: 'fionai@dashboard.com',
      picture: '/img/avatars/8.svg',
      total_cost: '$1800',
      porc_sale: '10%',
      Commission: '$180.00',
      challenge: 'Quickfire Challenge',
      status: 'paid',
      role: 'User Affiliate',
    },
    {
      id: 45,
      username: 'George K.',
      email: 'georgek@dashboard.com',
      picture: '/img/avatars/9.svg',
      total_cost: '$1500',
      porc_sale: '15%',
      Commission: '$225.00',
      challenge: 'Evaluation Challenge',
      status: 'pending',
      role: 'User Affiliate',
    },
    {
      id: 46,
      username: 'Hannah M.',
      email: 'hannahm@dashboard.com',
      picture: '/img/avatars/12.svg',
      total_cost: '$700',
      porc_sale: '20%',
      Commission: '$140.00',
      challenge: 'Accelerated Challenge',
      status: 'rejected',
      role: 'User Affiliate',
    },
    {
      id: 47,
      username: 'Ian O.',
      email: 'iano@dashboard.com',
      picture: '/img/avatars/13.svg',
      total_cost: '$1200',
      porc_sale: '25%',
      Commission: '$300.00',
      challenge: 'Fast Challenge',
      status: 'paid',
      role: 'User Affiliate',
    },
    {
      id: 48,
      username: 'Julia Q.',
      email: 'juliaq@dashboard.com',
      picture: '/img/avatars/14.svg',
      total_cost: '$950',
      porc_sale: '10%',
      Commission: '$95.00',
      challenge: 'Quickfire Challenge',
      status: 'pending',
      role: 'User Affiliate',
    },
    {
      id: 49,
      username: 'Kevin S.',
      email: 'kevins@dashboard.com',
      picture: '/img/avatars/15.svg',
      total_cost: '$1400',
      porc_sale: '15%',
      Commission: '$210.00',
      challenge: 'Evaluation Challenge',
      status: 'rejected',
      role: 'User Affiliate',
    },
    {
      id: 50,
      username: 'Linda U.',
      email: 'lindau@dashboard.com',
      picture: '/img/avatars/16.svg',
      total_cost: '$2200',
      porc_sale: '5%',
      Commission: '$110.00',
      challenge: 'Accelerated Challenge',
      status: 'paid',
      role: 'User Affiliate',
    },
    {
      id: 51,
      username: 'Michael W.',
      email: 'michaelw@dashboard.com',
      picture: '/img/avatars/17.svg',
      total_cost: '$1600',
      porc_sale: '20%',
      Commission: '$320.00',
      challenge: 'Fast Challenge',
      status: 'pending',
      role: 'User Affiliate',
    },
  ])
}
