import type { Challenge } from '~/types/Challenge'
import type { MembershipType } from '~/types/Membership'
import type { Packages } from '~/types/Packages'

export default () => {
  return {
    getAllMembershipType,
    getAllMembershipTypeFiltered,
    getAllMembershipTypeId,
    createMembershipType,
    updateMembershipType,
    deleteMembershipType,
    getChallengebyId,
    getTradingGroups: getTradingGroups,
    postMembership,
  }
}

async function getChallengebyId(id?: string): Promise<Challenge> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Challenge>(
    `${config.public.apiurl}/admin/membership?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Challenge
}

async function getAllMembershipType(): Promise<MembershipType[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<MembershipType[]>(
    `${config.public.apiurl}/admin/membership/type`,
    {
      method: 'GET',
    },
  )
  return data.value as MembershipType[]
}

async function getAllMembershipTypeFiltered(
  from: Date,
  to: Date,
): Promise<MembershipType[]> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<MembershipType[]>(
    `${config.public.apiurl}/admin/membership/type?fromdate=${from}&todate=${to}`,
    {
      method: 'GET',
    },
  )
  return data.value as MembershipType[]
}

async function getAllMembershipTypeId(id: string): Promise<MembershipType> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<MembershipType>(
    `${config.public.apiurl}/admin/membership/type?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as MembershipType
}

async function getTradingGroups(
  platform?: string,
): Promise<Record<string, string[]>> {
  const config = useRuntimeConfig()

  // Validate API URL
  if (!config.public.apiurl) {
    throw new Error('API URL is not defined in runtimeConfig')
  }

  try {
    // Build the URL with optional platform parameter
    const url = platform
      ? `${config.public.apiurl}/admin/tradegroup?platform=${platform}`
      : `${config.public.apiurl}/admin/tradegroup`

    // Fetch data
    const { data, error } = await useFetch<{
      groups: Record<string, string[]>
    }>(url, {
      method: 'GET',
    })

    // Handle API errors
    if (error.value) {
      throw new Error(
        `Error fetching trading groups: ${error.value.message || 'Unknown error'}`,
      )
    }

    // Validate and return data
    if (!data.value || typeof data.value.groups !== 'object') {
      throw new Error(
        'Invalid response format: Expected an object with "groups" key',
      )
    }

    return data.value.groups
  } catch (err) {
    // Log and re-throw error
    console.error('Error in getTradingGroups:', err)
    throw err
  }
}

async function postMembership(packages: Packages): Promise<any> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/membership`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(packages),
    },
  )
  return data
}

async function createMembershipType(membershipType: MembershipType) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(membershipType))

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/membership/type`,
    {
      method: 'POST',
      body: body,
    },
  )
  return data.value as boolean
}

async function updateMembershipType(membershipType: MembershipType) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(membershipType))

  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/membership/type`,
    {
      method: 'PUT',
      body: body,
    },
  )
  return data.value as boolean
}

async function deleteMembershipType(id: string) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/membership/type?id=${id}`,
    {
      method: 'DELETE',
    },
  )
  return data.value as boolean
}
