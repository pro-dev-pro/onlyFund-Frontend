import moment from 'moment'
import type { AdminStatUser, SupportUser } from '~/types/AdminStat'
import type { MyAffiliatesList } from '~/types/Affiliates'
import type { UserTier } from '~/types/Commission'
import type { CredentialsResponse } from '~/types/Credentials'
import type {
  DashboardAffPurchase,
  DashboardAffStats,
  DashboardStats,
} from '~/types/dashboard'
import type { LoginInfo } from '~/types/LoginInfo'
import type { AccountResponse, MtAccount } from '~/types/MetaQuotes'
import type { Metrics } from '~/types/metrics'
import type { MyAffiliates } from '~/types/MyAffiliates'
import type { AffiliateOrders } from '~/types/Order'
import type { UserInfo } from '~/types/userInfo'
import type { JustAdminUser, Rols, Users, UsersMgntView } from '~/types/Users'

type Response<T> = T | { error: string }
type UpdateOrdersUserResponse = { login_id: string; status: string }

export default () => {
  const config = useRuntimeConfig()

  const updateUserShowHiddenPackagePermissions = async (
    userId: string,
    permission: boolean,
  ) => {
    const { data } = await useFetch(
      `${config.public.apiurl}/admin/users?showHiddenPackages=${permission}&id=${userId}`,
      {
        method: 'PUT',
      },
    )
    return data
  }

  const uploadUserAvatar = async (userAvatar: File, userId: string) => {
    const fromData = new FormData()
    fromData.append('file', userAvatar)

    const data = await $fetch(`${config.public.apiurl}/admin/upload`, {
      method: 'PUT',
      params: {
        id: userId,
      },
      body: fromData,
    })
  }

  /**
   *
   * @param loginId = metatrader login id - to reference the UsersOrder table
   * @param status  = phaseStatus = [1] = on Going, [2] = Breached, [3] = Approved
   * @returns
   */
  const updateOrdersUserStatus = async (
    loginId: number,
    status: 1 | 2 | 3,
    account_id: string,
    platform: string,
  ) => {
    const response = await $fetch<any>(`${config.public.apiurl}/orders?order`, {
      method: 'PUT',
      params: {
        updateOrderUserStatus: true,
      },
      body: {
        login_id: loginId,
        account_id,
        platform,
        status,
      },
    })

    if (!response.error) {
      return response
    }
  }

  const getUserAvatar = (user: UserInfo) => {
    if (user.picture || user.picture == '') {
      return '/img/avatars/8.svg'
    }

    const userImageId = user.picture
    return `https://imagedelivery.net/QCCXfhdU_08c_MQI1uCAXg/${userImageId}/public`
  }

  const updateUserHiddenGroup = async (
    userId: string,
    hiddenLinkGroupId: string,
  ) => {
    await $fetch(`${config.public.apiurl}/admin/users`, {
      method: 'PUT',
      params: {
        id: userId,
        hiddenLinkGroupId,
      },
    })
  }

  return {
    addUser,
    checkUserbyUserName,
    getUserAvatar,
    CheckUserbyEmail,
    uploadUserAvatar,
    updateUserHiddenGroup,
    updateOrdersUserStatus,
    createUser,
    deleteUsers,
    getUsers,
    getFilteredUsersCsv,
    getFilteredUsers,
    getJustAdminUsers,
    getPayoutDays,
    getUserType,
    getUsersbyId,
    getUsersbyIdVal,
    getUsersbyUsername,
    getMetrics,
    getLoginInfo,
    getMtAccount,
    getMeMtAccounts,
    getAdminStat,
    getSupportUsers,
    getSysRol,
    getUserRol,
    updateUser,
    updateCouponPermision,
    updateReferralPermision,
    updateUserEnable,
    updateUserProfile,
    resetPassword,
    resendPassword,
    updateUserPicture,
    updateUserwoutPicture,
    updateUserShowHiddenPackagePermissions,
    getDashboardStats,
    getDashboarAffStats,
    getDashboarAffPurchaseStats,
    getUserCredentials,
    getMyAffiliateStat,
    getMyAffiliateList,
    getMyAffiliateListFiltered,
  }
}

async function getUsers(): Promise<Users[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Users[]>(
    `${config.public.apiurl}/admin/users?rol=true`,
  )
  return data.value as Users[]
}

async function getFilteredUsers(
  page: number,
  perPage: number,
  filter: any,
): Promise<UsersMgntView> {
  if (filter == '') {
    filter = undefined
  }
  const config = useRuntimeConfig()
  const {
    data: users,
    error,
    execute,
    refresh,
  } = await useFetch<any>(
    `${config.public.apiurl}/admin/users?mgntview=true&page=${page}&perPage=${perPage}&filter=${filter}`,
  )

  return users.value
}

async function getFilteredUsersCsv(from: Date, to: Date): Promise<any> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<any>(
    `${config.public.apiurl}/admin/users?fromdate=${from}&todate=${to}&filter=true`,
  )

  return data.value as File
}

async function getJustAdminUsers(): Promise<JustAdminUser[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<JustAdminUser[]>(
    `${config.public.apiurl}/admin/users?justadmin=true`,
  )
  return data.value as JustAdminUser[]
}

async function getPayoutDays(id: string): Promise<number> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<number>(
    `${config.public.apiurl}/admin/users?paydays=true&id=${id}`,
  )
  return data.value as number
}

async function getUserType(id: string): Promise<UserTier> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<UserTier>(
    `${config.public.apiurl}/admin/users?tier=true&count=true&id=${id}`,
  )
  return data.value as UserTier
}

async function getUsersbyId(id?: string): Promise<Users> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Users>(
    `${config.public.apiurl}/admin/users?id=${id}`,
    {
      method: 'GET',
    },
  )
  return data.value as Users
}
async function getUsersbyIdVal(id?: string): Promise<Users> {
  const config = useRuntimeConfig()

  const { data, error, execute, refresh } = await useFetch<Users>(
    `${config.public.apiurl}/admin/users?id=${id}&val=true`,
    {
      method: 'GET',
    },
  )
  return data.value as Users | any
}

async function getUsersbyUsername(userName?: string): Promise<Users> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Users>(
    `${config.public.apiurl}/admin/users?username=${userName}`,
    {
      method: 'GET',
    },
  )
  return data.value as Users
}

async function addUser(users: Users) {
  const config = useRuntimeConfig()
  await useFetch(`${config.public.apiurl}/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      isActive: true,
      createdBy: users.createdBy,
    },
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      reloadNuxtApp({
        path: '/admin/users',
        ttl: 250,
      })
    }
  })
}

async function updateUserProfile(users?: Users) {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?profile=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.parse(JSON.stringify(users)),
    },
  )
  return data.value as boolean
}
async function updateUser(users?: Users) {
  const config = useRuntimeConfig()
  await useFetch(`${config.public.apiurl}/admin/users`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.parse(JSON.stringify(users)),
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      const router = useRouter()
      router.push('/admin/users')
    }
  })
}

async function deleteUsers(id?: string) {
  const config = useRuntimeConfig()
  await useFetch(`${config.public.apiurl}/admin/users?id=${id}`, {
    method: 'DELETE',
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      reloadNuxtApp({
        path: '/admin/users',
        ttl: 250,
      })
    }
  })
}

async function updateCouponPermision(
  username: string,
  flag: boolean,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/admin/users?username=${username}&coupon=${flag}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}
async function updateReferralPermision(
  username: string,
  flag: boolean,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/admin/users?username=${username}&referral=${flag}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}

async function updateUserEnable(
  username: string,
  flag: boolean,
): Promise<boolean> {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/admin/users?username=${username}&active=${flag}`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}

async function resetPassword(email: string) {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/admin/user/request?email=${email}`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}

async function resendPassword(email: string, id: string) {
  const config = useRuntimeConfig()
  const result = await useFetch(
    `${config.public.apiurl}/admin/user/request?email=${email}&id=${id}&resend=true`,
    {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
    },
  ).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}

async function getMtAccount(username: string) {
  const config = useRuntimeConfig()

  const { data } = await useFetch<MtAccount[]>(
    `${config.public.apiurl}/admin/user/request?userId=${username}`,
    {
      method: 'GET',
    },
  )
  return data.value as MtAccount[]
}

async function getMeMtAccounts(username: string) {
  const config = useRuntimeConfig()

  const { data } = await useFetch<AccountResponse[]>(
    `${config.public.apiurl}/admin/users?username=${username}&mtaccs=true`,
    {
      method: 'GET',
    },
  )
  return data.value
}

async function getMetrics(
  login: number,
  platform: string,
  userName?: string,
): Promise<Metrics> {
  const config = useRuntimeConfig()
  const from = moment(new Date(2024, 0, 1, 12, 0, 0, 0))
    .format('YYYY-MM-DD HH:mm:ss')
    .toString()
  const to = moment(Date.now()).format('YYYY-MM-DD HH:mm:ss').toString()

  if (platform == 'MT') {
    const { data } = await useFetch<Metrics>(
      `${config.public.apiurl}/metrics?login=${login}&from=${from}&to=${to}&username=${userName}`,
      {
        method: 'GET',
      },
    )
    return data.value as Metrics
  } else if (platform == 'DXT') {
    const { data } = await useFetch<Metrics>(
      `${config.public.apiurl}/dxtaccount?accountCode=MSDIMDFGFMIO&from=${from}&to=${to}&username=${userName}&metrics=true`,
      {
        method: 'GET',
      },
    )
    return data.value as Metrics
  }

  return new Metrics()
}

async function getLoginInfo(login: number): Promise<LoginInfo> {
  const config = useRuntimeConfig()
  const { data } = await useFetch<Metrics>(
    `${config.public.apiurl}/metrics?login=${login}&loginInfo=true`,
    {
      method: 'GET',
    },
  )
  return data.value as LoginInfo
}

async function getAdminStat(): Promise<AdminStatUser> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AdminStatUser>(
    `${config.public.apiurl}/admin/users?stat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AdminStatUser
}

async function getSupportUsers(): Promise<SupportUser[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<SupportUser[]>(
    `${config.public.apiurl}/admin/users?support=true`,
    {
      method: 'GET',
    },
  )
  return data.value as SupportUser[]
}

async function getSysRol(): Promise<Rols[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Rols[]>(
    `${config.public.apiurl}/admin/rols`,
    {
      method: 'GET',
    },
  )
  return data.value as Rols[]
}

async function getUserRol(userId: string): Promise<Rols> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<Rols>(
    `${config.public.apiurl}/admin/rols?userId=${userId}`,
    {
      method: 'GET',
    },
  )
  return data.value as Rols
}

async function checkUserbyUserName(userName?: string): Promise<boolean> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?username=${userName}&checkUser=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function CheckUserbyEmail(email?: string): Promise<boolean> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<boolean>(
    `${config.public.apiurl}/admin/users?mail=${email}&checkMail=true`,
    {
      method: 'GET',
    },
  )
  return data.value as boolean
}

async function createUser(user?: Users) {
  const config = useRuntimeConfig()
  const result = await useFetch(`${config.public.apiurl}/admin/users`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(user),
  }).then((res: any) => {
    if (String(res.status.value) === 'success') {
      return true
    }
  })
  return result == undefined ? false : true
}

async function updateUserwoutPicture(users?: Users) {
  const config = useRuntimeConfig()
  const body = JSON.parse(JSON.stringify(users))
  delete body.picture

  const { data, error, execute, refresh } = await useFetch(
    `${config.public.apiurl}/admin/users`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: body,
    },
  )
}

async function updateUserPicture(users?: Users) {
  const config = useRuntimeConfig()

  const formData = new FormData()
  formData.append('picture', users?.picture as string)
  formData.append('userID', users?.id as string)

  const { data, error, execute, refresh } = await useFetch(
    `${config.public.apiurl}/admin/users?picture=true`,
    {
      method: 'PUT',
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      body: formData,
    },
  )
}

async function getDashboardStats(username?: string): Promise<DashboardStats> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<DashboardStats>(
    `${config.public.apiurl}/admin/user/request?username=${username}&userdashstat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as DashboardStats
}

async function getDashboarAffStats(
  username?: string,
): Promise<DashboardAffStats> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<DashboardAffStats>(
    `${config.public.apiurl}/admin/user/request?username=${username}&useraffiliatestat=true`,
    {
      method: 'GET',
    },
  )
  return data.value as DashboardAffStats
}

async function getDashboarAffPurchaseStats(
  username?: string,
): Promise<DashboardAffPurchase[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<
    DashboardAffPurchase[]
  >(
    `${config.public.apiurl}/admin/user/request?username=${username}&useraffiliatepurchase=true`,
    {
      method: 'GET',
    },
  )
  return data.value as DashboardAffPurchase[]
}

async function getUserCredentials(
  username?: string,
): Promise<CredentialsResponse> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<CredentialsResponse>(
    `${config.public.apiurl}/tradingaccount?username=${username}&credentials=true`,
    {
      method: 'GET',
    },
  )
  return data.value!
}

async function getMyAffiliateStat(userId?: string): Promise<MyAffiliates> {
  const config = useRuntimeConfig()
  const { data } = await useFetch<MyAffiliates>(
    `${config.public.apiurl}/admin/user/request?userId=${userId}&myaffiliatestats=true`,
    {
      method: 'GET',
    },
  )
  return data.value as MyAffiliates
}

async function getMyAffiliateList(userId?: string): Promise<AffiliateOrders[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<AffiliateOrders[]>(
    `${config.public.apiurl}/admin/user/request?userId=${userId}&myaffiliatelist=true`,
    {
      method: 'GET',
    },
  )
  return data.value as AffiliateOrders[]
}

async function getMyAffiliateListFiltered(
  username?: string,
  from?: Date,
  to?: Date,
): Promise<MyAffiliatesList[]> {
  const config = useRuntimeConfig()
  const { data, error, execute, refresh } = await useFetch<MyAffiliatesList[]>(
    `${config.public.apiurl}/admin/user/request?username=${username}&fromdate=${from}&todate=${to}&myaffiliatelist=true`,
    {
      method: 'GET',
    },
  )
  return data.value as MyAffiliatesList[]
}
