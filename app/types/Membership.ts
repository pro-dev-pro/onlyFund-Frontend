import { OrderSumary } from './OrderSummary'

export class Membership {
  asAddons?: boolean
  asVerification?: boolean
  createdAt?: Date
  createdBy?: string
  description?: string
  features?: string
  id?: string
  isActive?: boolean
  isPublic?: boolean
  isSpecial?: boolean
  membershipTypeId?: string
  name?: string
  updatedAt?: Date
  updatedBy?: string
}

export class MembershipType {
  id?: string
  isActive?: boolean
  priceRates?: PriceRate[]
  type?: string
}

export class PriceRate {
  account_size?: string
  id?: string
  isActive?: boolean
  price?: number
  isSelected?: boolean = false
  orderSumary?: OrderSumary
}

export class Package {
  asAddons?: boolean
  asVerification?: boolean
  createdAt?: Date
  createdBy?: string
  description?: string
  features?: Features[]
  id?: string
  isActive?: boolean
  isPublic?: boolean
  PackageType?: PriceRate[]
  name?: string
  updatedAt?: Date
  updatedBy?: string
  isChecked?: boolean = false
}

export class Features {
  label?: string
  feature?: string
  icon?: string
}
