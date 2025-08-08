export class CcTrxResponse {
  avsresponse?: string = ''
  cvvresponse?: string = ''
  orderid?: string = ''
  response?: string = ''
  response_code?: string = ''
  responsetext?: string = ''
  transactionid?: string = ''
}

export class CallBack {
  callback_id: string = ''
  callback_status: string = ''
  signature: string = ''
  invoice: Invoice = new Invoice()
}

export class Invoice {
  id: string = ''
  kind: string = ''
  created_at: string = ''
  status: string = ''
  notes: string = ''
}
