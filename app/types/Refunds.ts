export class Refund {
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
  refundStatus?: number = 0
}

export class RefundStats {
  approved?: number = 0
  rejected?: number = 0
  requested?: number = 0
}
