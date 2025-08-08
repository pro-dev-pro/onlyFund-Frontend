export class MtAccount {
  platform?: string = ''
  id?: string
  login?: number = 0
  group?: string = ''
  initial_balance?: number = 0
  levarage?: string
  membershipId?: string = ''
  challengeName?: string = ''
  isLive?: boolean = false
  userId?: string
  challenge?: string = ''
  accountSize?: number = 0
  actualBalance?: number = 0
  status?: number = 0
  isActive?: boolean = false
  createdAt?: string
  updatedAt?: string
  createdBy?: string
  updatedBy?: string
  previous_account?: string
  phase_name?: string
}

export interface AccountResponse {
  [key: string]: MtAccount[]
}

export class TradingGroups {
  name?: string

  constructor(name?: string) {
    this.name = name
  }
}

export class MeMtAccounts {
  id?: string = ''
  challenge?: string = ''
  accountSize?: number = 0
  actualBalance?: number = 0
  status?: number = 0
  trades?: number = 0
  login?: number = 0
}
