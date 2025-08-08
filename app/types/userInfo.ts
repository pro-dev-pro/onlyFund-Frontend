export class SessionInfo {
  token: string = ''
  expiration: number = 0
  userInfo: UserInfo = new UserInfo()
  isAuthenticated = false
}

export class UserInfo {
  username?: string = ''
  userid?: string = ''
  loginId?: string = ''
  name?: string = ''
  email?: string = ''
  description?: string = ''
  picture?: string = ''
  email_verified?: boolean = false
  kyc_verified?: boolean = false
  coupon_permission?: boolean = false
  referral_permision?: boolean = false
  rol?: string = ''
  brokerId?: string = ''
}

export interface IUserInfo {
  username: string
  loginId: string
  name: string
  email: string
  description: string
  picture: string
  email_verified?: boolean
  kyc_verified?: boolean
  coupon_permission?: boolean
  referral_permision?: boolean
  rol?: string
  brokerId?: string
}
