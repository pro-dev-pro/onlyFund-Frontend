export class Purchase {
  orderId?: string = ''
  amount?: number = 0
  tax?: number = 0
  rateId?: string = ''
  account_size?: number = 0
  description?: string = ''
  paymentMethod?: string = ''
  items?: string = ''
  asAffiliate?: boolean = false
  asCoupon?: boolean = false
  asAddons?: boolean = false
  couponCode?: string = ''
  brokerId?: string = ''
  affiliateCode?: string = ''
  termsAccept?: string = ''
  type?: string = ''
  addons?: Addons
}

export class Addons {
  noStopLoss?: boolean = false
  increaseOverall?: boolean = false
  payoutSplit?: boolean = false
  douleLevarage?: boolean = false
  bundle?: boolean = false
}

export class GiveAway {
  username?: string = ''
  email?: string = ''
  code?: string = ''
}

export class CryptoPurchaseInvoice {
  address?: string = ''
  custom_fee?: string = ''
  expires_at?: string = ''
  id?: string = ''
  min_confirmations?: string = ''
  network?: string = ''
  status?: string = ''
  zero_conf_enabled?: string = ''
}

export class CryptoPurchaseRequest {
  amount?: number = 0
  currency?: string = ''
  kind?: string = ''
  notes?: string = ''
  profile_id?: string = ''
  passthrough?: Passthrough
  reference_id?: string = ''
}

export class Payment {
  name: string = ''
  cnumber: string = ''
  expiryYear: string = ''
  expiryMonth: string = ''
  cvc: number = 0
}

export class FiatPurchaseRequest {
  // payment: Payment = new Payment()
  passthrough: Passthrough = new Passthrough()
}

export class Passthrough {
  firstName: string = ''
  lastName: string = ''
  country: string = ''
  email: string = ''
  phaseId: string = ''
  total: number = 0
  tax?: number = 0
  discount: number = 0
  unitPrice: number = 0
  item: string = ''
  couponCode: string = ''
  affiliateCode: string = ''
  addons: string = ''
  userId: string = ''
  membershipId: string = ''
  priceRateId: string = ''
  priceRate?: number = 0
  paymentGateway?: string = ''
  platform?: string = ''
}
