export class Commission {
  affiliateAbandoned?: number = 0
  affiliateIncome?: string
  affiliateSales?: number = 0
  commissionPaid?: number = 0
  directAbandoned?: number = 0
  directIncome?: string
  directSales?: number = 0
  propfirmIncome?: string = ''
  topSeller?: TopSeller[] = []
}

export class TopSeller {
  name?: string = ''
  profile?: string = ''
  quantity?: number = 0
}

export class AffiliateCommission {
  id: string = ''
  paid: number = 0
  pending: number = 0
  sponsor: string = ''
  tier: string = ''
  type: string = ''
  user: string = ''
  userId: string = ''
  status: string = ''
  requestFlag: boolean = false
  selComType: string = ''
  selRank: string = ''
}

export class UniLevel {
  id?: string = ''
  name?: string = ''
  groupId?: string = ''
  level?: number = 1
  percentage?: number = 0
  altPercentage?: number = 0
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: string = ''
  updatedAt?: string = ''
  isActive?: boolean = false
}
export class MultiLevel {
  id?: string = ''
  name?: string = ''
  groupId?: string = ''
  level?: number = 0
  percentage?: number = 0
  altPercentage?: number = 0
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: string = ''
  updatedAt?: string = ''
  isActive?: boolean = false
}

export class MultiLevelView {
  id?: string = ''
  name?: string = ''
  group: string = ''
  level?: number = 0
  percentage?: number = 0
  altPercentage?: number = 0
  isActive?: boolean = false
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
}

export class TierView {
  id?: string = ''
  group?: string = ''
  name?: string = ''
  percentage?: number = 0
  altPercentage?: number = 0
  resetCycleDay?: number = 0
  tiers?: number = 0
  type?: number = 0
  isActive?: boolean = false
}
export class Tier {
  id: string = ''
  name: string = ''
  groupId: string = ''
  tierType: number = 0
  minAmount: number = 0
  maxAmount: number = 0
  percentage: number = 0
  altPercentage: number = 0
  resetCycleDay: number = 0
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
  minOrder: number = 0
  maxOrder: number = 0
  createdBy: string = ''
  updatedBy: string = ''
  createdAt: string = ''
  updatedAt: string = ''
  isActive: boolean = false
}

export class MultiLevelEdit {
  group: string = ''
  id: string = ''
  percentage: number = 0
  altPercentage: number = 0
  multilevel: Multilevel[] = []
  name: string = ''
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
}

export class TierEdit {
  group: string = ''
  id: string = ''
  percentage: number = 0
  altPercentage: number = 0
  resetCycleDay: number = 0
  tier: Tier[] = []
  name: string = ''
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
}

export class Multilevel {
  createdAt: Date = new Date()
  createdBy: string = ''
  groupId: string = ''
  id: string = ''
  isActive: boolean = false
  level: number = 0
  name: string = ''
  percentage: string = ''
  altPercentage: number = 0
  updatedAt: Date = new Date()
  updatedBy: string = ''
  minWithdrawalAmount: number = 0
  withdrawalDay: number = 0
}

export class UserTier {
  uni_result: number = 0
  multi_result: number = 0
  tier_result: number = 0
}
