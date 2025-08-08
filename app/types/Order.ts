export class Order {
  id?: string = ''
  total?: number = 0
  tax?: number = 0
  unitPrice: number = 0
  items?: string = ''
  details?: string = ''
  discount?: number = 0
  orderStatus?: string = ''
  orderType?: string = ''
  couponCode?: string = ''
  affiliateCode?: string = ''
  paymentId?: string = ''
  paymentMethod?: string = ''
  paymentStatus?: string = ''
  trasactionId?: string = ''
  addons?: string = ''
  termsAccept?: string = ''
  userId?: string = ''
  invoiceFile?: File
  asInvoice?: boolean = false
  asCoupon?: boolean = false
  asAffiliate?: boolean = false
  asAddons?: boolean = false
  isActive?: boolean = false
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: string = ''
  updatedAt?: string = ''
}

export class OrderList {
  id?: string = ''
  total?: number = 0
  tax?: number = 0
  unitPrice: number = 0
  items?: string = ''
  details?: string = ''
  discount?: number = 0
  orderStatus?: string = ''
  orderType?: string = ''
  couponCode?: string = ''
  affiliateCode?: string = ''
  paymentId?: string = ''
  paymentMethod?: string = ''
  paymentStatus?: string = ''
  trasactionId?: string = ''
  addons?: string = ''
  email?: string = ''
  termsAccept?: string = ''
  userId?: string = ''
  invoiceFile?: File
  asInvoice?: boolean = false
  asCoupon?: boolean = false
  asAffiliate?: boolean = false
  asAddons?: boolean = false
  isActive?: boolean = false
  createdBy?: string = ''
  updatedBy?: string = ''
  createdAt?: string = ''
  updatedAt?: string = ''
}

export class AffiliateOrders {
  orderId?: string = ''
  total?: number = 0
  commission?: number = 0
  percentage?: number = 0
  level?: number = 0
  accountSize?: number = 0
  affiliateUsername?: string = ''
  customerUsername?: string = ''
  tierType?: string = ''
  items?: string = ''
  transactionId?: string = ''
  orderDate?: string = ''
  adminNotification?: string = ''
}

export class OverpaymentOrders {
  orderId?: string = ''
  items?: string = ''
  orderDate?: string = ''
  accountSize?: number = 0
  total?: number = 0
  customerUsername?: string = ''
  transactionId?: string = ''
  transactions?: Transaction[] = []
}

export class Transaction {
  affiliateUsername?: string = ''
  percentage?: number = 0
  commission?: number = 0
  tierType?: string = ''
  level?: number = 0
  adminNotification?: string = ''
}