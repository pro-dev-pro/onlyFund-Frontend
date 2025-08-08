export class Coupons {
  id?: string = ''
  name?: string = ''
  details?: string = ''
  code?: string = ''
  percentage?: number = 0
  stock?: number = 0
  valid_from?: string = ''
  expiration?: string = ''
  isPublic?: boolean = false
  sharedCommision?: boolean = false
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: string = ''
  updatedAt?: string = ''
  isActive?: boolean = false
  isChecked?: boolean = false
}

export class CouponStat {
  avaible?: number = 0
  expired?: number = 0
  used?: number = 0
}
