export class Packages {
  name?: string
  description?: string
  features?: string
  membershipTypeId?: string
  id?: string
  updatedBy?: string
  createdBy?: string
  createdAt?: string
  updatedAt?: string
  isActive?: boolean = false
  isPublic?: boolean = false
  isSpecial?: boolean = false
  asAddons?: boolean = false
  asVerification?: boolean = false
  phases: Phases[] = []
  isChecked?: boolean
}

export class Phases {
  id: string = ''
  title: string = ''
  scalability: number = 0
  daily_max_loss: number = 0
  overal_max_loss: number = 0
  max_positions: number = 0
  max_lots: number = 0
  min_trading_days: number = 0
  max_trading_days: number = 0
  available_Leverage: number = 0
  performance_split_client: number = 0
  performance_split_firm: number = 0
  calculated_days_as: number = 0
  calculate_daily_loss: number = 0
  inactivity_days: number = 0
  mt5group: string = ''
  tlgroup: string = ''
  profit_target: number = 0
  is_stoploss_required: boolean = false
  expert_prohibited: boolean = false
  asScability: boolean = false
  asWithdrawable: boolean = false
  asRefund: boolean = false
  asVerification: boolean = false
  challengeCerficateId: string = ''
  challengeapproveTemplateId: string = ''
  challengefailTemplateId: string = ''
  isActive: boolean = true
}

export class PackagesList {
  asVerification?: boolean = false
  createdAt?: string
  createdBy?: string
  description?: string
  features?: string
  id?: string
  isActive?: boolean = false
  isPublic?: boolean = false
  asAddons?: boolean = false
  membershipTypeId?: string
  name?: string
  updatedAt?: string
  updatedBy?: string
  isChecked?: boolean
}
