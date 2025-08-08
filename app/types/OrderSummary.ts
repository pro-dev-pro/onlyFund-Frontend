export class OrderSumary {
  price: number = 0
  tax: number = 0
  total: number = 0
}

export class ProcessOrder {
  headerStatus?: HeaderStatus
  serverTime?: Date
  message?: string
  platform?: string
  brokerId?: string
  brokerName?: string
  typeId?: string
  packageName?: string
  priceRateId?: string
  price?: number
  accountSize?: number
  requestId?: null
  data?: Data
  news?: boolean
  success?: boolean
}

export class Data {
  url?: string
  code?: string
}

export class HeaderStatus {
  code?: number
  description?: string
}
