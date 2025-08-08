export class Users {
  id?: string = ''
  username?: string = ''
  given_name?: string = ''
  family_name?: string = ''
  bio?: string = ''
  picture?: string = ''
  mail?: string = ''
  phone?: string = ''
  email_verified?: boolean = false
  sponsor_user?: string = ''
  sponsor_mail?: string = ''
  kyc_verified?: boolean = false
  coupon_permision?: boolean = false
  referral_permision?: boolean = false
  asMfa?: boolean = false
  asAgrements?: boolean = false
  asNewsletter?: boolean = false
  description1?: string = ''
  description2?: string = ''
  nickname_referral_link?: string = ''
  showHiddenPackages?: boolean = false
  hiddenLinkGroupId: string = ''
  country?: string = ''
  wallet?: string = ''
  username_referral_link: string = ''
  customPercentage?: number = 0
  couponPercentage?: number = 0
  maxCouponAllowed?: number = 0
  totalComissionEarned?: number = 0
  totalEarned?: number = 0
  totalOrders?: number = 0
  monthlyOrders?: number = 0
  monthlyAmount?: number = 0
  totalAmount?: number = 0
  paidLastMonth?: number = 0
  pendingpayment?: number = 0
  minWithdrawal?: number = 0
  last_withdrawal?: ''
  last_login?: string = ''
  last_ip?: string = ''
  logins_count?: number = 0
  rolId?: string = ''
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: string = ''
  updatedAt?: string = ''
  isActive?: boolean = false
  isChecked?: boolean = false
}

export class Rols {
  createdAt?: Date = new Date()
  createdBy?: string = ''
  id?: string = ''
  isActive?: boolean = false
  rol_name?: string = ''
  updatedAt?: Date = new Date()
  updatedBy?: string = ''
}

export class UserSelect {
  users?: Users
  modalStatus?: boolean
}

export interface JustAdminUser {
  id: string
  name: string
  username: string
}
export interface UsersManagementViewUser {
  id: string
  number_key: string
  username: string
  given_name: string
  family_name: string
  picture: string
  mail: string
  rol_name: string
  coupon_permision: boolean
  referral_permision: boolean
  username_referral_link: string
  isActive: boolean
  createdAt: string
}
export interface UsersMgntView {
  list: UsersManagementViewUser[]
  total: number
}
