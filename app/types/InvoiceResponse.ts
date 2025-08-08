export class InvoiceResponse {
  id: string = ''
  kind: string = ''
  created_at: string = ''
  profile_id: string = ''
  address: string = ''
  lightning: string = ''
  network: string = ''
  status: string = ''
  amount: Amount = new Amount()
  custom_fee: number = 0
  min_confirmations: number = 0
  zero_conf_enabled: number = 0
  notes: string = ''
  passthrough: string = ''
  transactions?: any[]
}

export class Amount {
  requested: Invoiced = new Invoiced()
  invoiced: Invoiced = new Invoiced()
  paid: string = ''
}

export class Invoiced {
  amount: string = ''
  currency: string = ''
}
