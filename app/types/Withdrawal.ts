export class Withdrawal {
  id?: string = ''
  createdAt?: Date = new Date()
  createdBy?: string = ''
  isActive?: boolean = false
  isAproved?: boolean = false
  isRejected?: boolean = false
  paymentMethod?: string = ''
  sequence?: number
  razon?: string = ''
  requestedAt?: Date = new Date()
  total?: string = ''
  updatedAt?: Date = new Date()
  updatedBy?: string = ''
  username?: string = ''
  userId?: string = ''
  withdrawalStatus?: number = 0
}

export interface WithdrawalStats {
  rejected: number
  requested: number
  approved: number
}

export interface WithdrawalAccountsResponse {
  id: string
  account_id: string
  account_size: number
  account_type: string
  balance: number
  phase_status: number
  user: {
    username: string
    email: string
  }
}
export interface WithdrawalHistoryResponse {
  withdrawals: {
    trade_account_id: string
    requested_balance: number
    created_at: string
    status: WithdrawalStatus
    totalApproved: number
  }[]
}

export type WithdrawalStatus = 'pending' | 'approved' | 'rejected'

export interface WithdrawalStatsResponse {
  user_stats: {
    approved: number
    rejected: number
    requested: number
  }
}
