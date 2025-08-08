export class Giveaway {
  id?: string = ''
  name?: string = ''
  code?: string = ''
  stock?: number = 0
  details?: string = ''
  valid_from?: Date = new Date()
  expiration?: Date = new Date()
  membershiptypeId?: string = ''
  platform?: string = ''
  priceRatesId?: string = ''
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: Date = new Date()
  updatedAt?: Date = new Date()
  isActive?: boolean = false
}

export interface GiveawayResponse {
  result: string
  error: boolean
}
