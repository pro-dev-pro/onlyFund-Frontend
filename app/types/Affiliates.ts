export class Affiliates {
  commissionType?: string = ''
  createdAt?: Date = new Date()
  createdBy?: string = ''
  customLevel?: boolean = false
  customTier?: boolean = false
  earnedComission?: string = ''
  id?: string = ''
  isActive?: boolean = false
  totalCost?: string = ''
  updatedAt?: Date = new Date()
  updatedBy?: string = ''
  userId?: string = ''
  userReferedId?: string = ''
}

export class ReferralsList {
  username?: string = ''
  createdAt?: string = ''
  multilevel?: boolean = false
  level?: number
  id?: string = ''
}

export class AffiliateCommission {
  id?: string = ''
  orderId?: string = ''
  percentage?: number = 0
  commission?: number = 0
  level?: number = 0
  affiliateId?: string = ''
}

export class MyAffiliatesList {
  customer?: string = ''
  mail?: string = ''
  item?: string = ''
  order_id?: string = ''
  level?: string = ''
  total?: number = 0
  date?: string = ''
  commission?: number = 0
}

export class Tier {
  id?: string
  name?: string
  percentage?: number
  altPercentage?: number
  resetCycleDay?: number
  amount?: number
  minOrder?: number
  maxOrder?: number
  createdBy?: string
  updatedBy?: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
  groupName?: string
  tierType?: number
}

export class Unilevel {
  id?: string
  name?: string
  groupName?: string
  percentage?: number
  altPercentage?: number
  level?: number
  createdBy?: string
  updatedBy?: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

export class MultiLevel {
  id?: string
  name?: string
  groupName?: string
  percentage?: number
  altPercentage?: number
  level?: number
  createdBy?: string
  updatedBy?: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}

export class TierGroup {
  id?: string
  name?: string
  userAttach?: string
  percentage?: number = 0
  altPercentage?: number = 0
  createdBy?: string
  updatedBy?: string
  isActive?: boolean
  createdAt?: string
  updatedAt?: string
}
