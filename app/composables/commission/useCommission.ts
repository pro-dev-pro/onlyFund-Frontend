import type { Affiliates, ReferralsList } from '~/types/Affiliates'
import type {
  AffiliateCommission,
  Commission,
  MultiLevel,
  MultiLevelEdit,
  MultiLevelView,
  Tier,
  TierEdit,
  TierView,
  UniLevel,
} from '~/types/Commission'
import type { Withdrawal } from '~/types/Withdrawal'

export default () => {
  return {
    getCommissionStat,
    getAffiliateCommission,
    getAffiliatebyId,
    getUserCurrentRank,
    getComTier,
    getComTierbyName,
    getComMulti,
    getComMultibyName,
    getComMultibyGroup,
    getComTierbyGroup,
    getComUni,
    getComUnibyName,
    updateComTier,
    updateComMulti,
    updateComUni,
    createComTier,
    createComMulti,
    createComUni,
    deletComTier,
    deletComMulti,
    deletComMultiAll,
    deletComTierAll,
    deletComUni,
    disableAffiliatebyId,
    selectComType,
    postWithdrawal,
    getReferralsList,
  }
}

async function getCommissionStat() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Commission>(
    `${config.public.apiurl}/withdrawals?stat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Commission
}

async function getAffiliateCommission() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateCommission>(
    `${config.public.apiurl}/affiliates?stat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AffiliateCommission
}

async function getAffiliatebyId(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Affiliates>(
    `${config.public.apiurl}/affiliates?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Affiliates
}

async function disableAffiliatebyId(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Affiliates>(
    `${config.public.apiurl}/affiliates?id=${id}&disable=true`,
    {
      method: 'PUT',
    },
  )
  return data.value as Affiliates
}

async function getReferralsList(id: string, username: string) {
  const config = useRuntimeConfig()
  const { data } = await useFetch<ReferralsList>(
    `${config.public.apiurl}/affiliates?id=${id}&username=${username}`,
    {
      method: 'GET',
    },
  )
  return data.value as ReferralsList[]
}

async function postWithdrawal(withdrawal: Withdrawal): Promise<any> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/withdrawals`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(withdrawal),
    },
  )
  return data
}

async function getComTier() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TierView[]>(
    `${config.public.apiurl}/admin/tier`,
    {
      method: 'GET',
    },
  )
  return data.value as TierView[]
}

async function getComTierbyName(name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Tier[]>(
    `${config.public.apiurl}/admin/tier?tierName=${name}&view=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Tier[]
}

async function getComMulti() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<MultiLevelView[]>(
    `${config.public.apiurl}/admin/multilevel`,
    {
      method: 'GET',
    },
  )
  return data.value as MultiLevelView[]
}

async function getComMultibyName(name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<MultiLevel[]>(
    `${config.public.apiurl}/admin/multilevel?multiName=${name}&view=true`,
    {
      method: 'GET',
    },
  )
  return data.value as MultiLevel[]
}

async function getComMultibyGroup(groupId: string, name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<MultiLevelEdit>(
    `${config.public.apiurl}/admin/multilevel?group=${groupId}&name=${name}`,
    {
      method: 'GET',
    },
  )
  return data.value as MultiLevelEdit
}

async function getComTierbyGroup(groupId: string, name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<TierEdit>(
    `${config.public.apiurl}/admin/tier?group=${groupId}&name=${name}`,
    {
      method: 'GET',
    },
  )
  return data.value as TierEdit
}

async function getComUni() {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<UniLevel[]>(
    `${config.public.apiurl}/admin/multilevel?uni=true`,
    {
      method: 'GET',
    },
  )
  return data.value as UniLevel[]
}

async function getUserCurrentRank(userId: string, comType: string) {
  const config = useRuntimeConfig()

  let url = ''
  if (comType === '0') {
    // UniLevel
    url = `${config.public.apiurl}/admin/multilevel?uni=true&userId=${userId}`
  } else if (comType === '1') {
    // MultiLevel
    url = `${config.public.apiurl}/admin/multilevel?userId=${userId}`
  } else if (comType === '2') {
    // Tier
    url = `${config.public.apiurl}/admin/tier?userId=${userId}`
  }

  const { data, error, execute, refresh } = await useFetch<any>(url, {
    method: 'GET',
  })

  return data.value ? data.value : null
}

async function getComUnibyName(unilevelId: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<UniLevel[]>(
    `${config.public.apiurl}/admin/multilevel?uni=true&uniName=${unilevelId}&view=true`,
    {
      method: 'GET',
    },
  )
  return data.value as UniLevel[]
}

async function updateComTier(tier: Tier) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(tier))
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tier`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}
async function updateComMulti(multiLevel: MultiLevel) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(multiLevel))
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}
async function updateComUni(uniLevel: UniLevel) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(uniLevel))
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel?uni=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}
async function createComTier(tier: Tier[]) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(tier))
  delete body.id
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tier`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}
async function createComMulti(multiLevel: MultiLevel[]) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(multiLevel))

  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}
async function createComUni(uniLevel: UniLevel) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(uniLevel))
  delete body.id

  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel?uni=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
  return data.value['result'] as boolean
}
async function deletComTier(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tier?id=${id}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value['result'] as boolean
}
async function deletComMultiAll(group: string, name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel?group=${group}&name=${name}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value['result'] as boolean
}
async function deletComTierAll(group: string, name: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/tier?group=${group}&name=${name}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value['result'] as boolean
}
async function deletComMulti(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel?id=${id}`,
    {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  )
  return data.value['result'] as boolean
}
async function deletComUni(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/multilevel?id=${id}&uni=true`,
    {
      method: 'DELETE',
    },
  )
  return data.value['result'] as boolean
}

async function selectComType(
  type: string,
  group: string,
  name: string,
  userId: string,
) {
  const config = useRuntimeConfig()
  let url = ''
  if (type == '0') {
    url = `${config.public.apiurl}/admin/multilevel?uni=true&selectcom=true&name=${name}&group=${group}&userId=${userId}`
  }
  if (type == '1') {
    url = `${config.public.apiurl}/admin/multilevel?selectcom=true&name=${name}&group=${group}&userId=${userId}`
  }
  if (type == '2') {
    url = `${config.public.apiurl}/admin/tier?selectcom=true&name=${name}&group=${group}&userId=${userId}`
  }

  const { data, error, execute, refresh } = await useFetch<any>(url, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
  })

  return data.value as boolean
}
