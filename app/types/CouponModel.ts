export type CouponModel = {
  id: string
  name: string
  code: string
  stock: number
  details: string
  valid_from: string
  expiration: string
  isPublic: boolean
  percentage: string
  sharedCommision: boolean
  createdBy: string
  updatedBy: string
  createdAt: Date
  updatedAt: Date
  isActive: boolean
}
