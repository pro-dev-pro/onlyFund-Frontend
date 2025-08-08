export class Kyc {
  id?: string
  document?: string
  doc_front?: File
  doc_back?: File
  doc_selfie?: File
  doc_bill?: File
  userId?: string
  userName?: string
  isAproved?: boolean
  isRejected?: boolean
  rejectReason?: string
  createdBy?: string
  updatedBy?: string
  createdAt?: Date
  updatedAt?: Date
  isActive?: boolean
}

export class KycViewer {
  id?: string
  document?: string
  doc_front?: string
  doc_back?: string
  doc_selfie?: string
  doc_bill?: string
  userId?: string
  userName?: string
  isAproved?: boolean
  isRejected?: boolean
  rejectReason?: string
  createdBy?: string
  updatedBy?: string
  createdAt?: Date
  updatedAt?: Date
  isActive?: boolean
}

export class KycStats {
  approved?: number = 0
  rejected?: number = 0
  requested?: number = 0
}
