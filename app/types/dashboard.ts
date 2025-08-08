export class TraderObjectives {
  status?: string
  firstTradeDate?: Date
  server?: string
  accountSize?: number
  balance?: number
  tradesPlaced?: number

  constructor(
    status?: string,
    firstTradeDate?: Date,
    server?: string,
    accountSize?: number,
    balance?: number,
    tradesPlaced?: number,
  ) {
    this.status = status
    this.firstTradeDate = firstTradeDate
    this.server = server
    this.accountSize = accountSize
    this.balance = balance
    this.tradesPlaced = tradesPlaced
  }
}

export class ProfitTarget {
  top?: number
  buttom?: number
  percentage?: number

  constructor(top?: number, buttom?: number, percentage?: number) {
    this.top = top
    this.buttom = buttom
    this.percentage = percentage
  }
}
export class MaxDailyLoss {
  top?: number
  buttom?: number
  percentage?: number

  constructor(top?: number, buttom?: number, percentage?: number) {
    this.top = top
    this.buttom = buttom
    this.percentage = percentage
  }
}
export class MaxLoss {
  top?: number
  buttom?: number
  percentage?: number

  constructor(top?: number, buttom?: number, percentage?: number) {
    this.top = top
    this.buttom = buttom
    this.percentage = percentage
  }
}

export class Rates {
  winRate?: number
  LossRate?: number
  winpercentage?: number
  losspercentage?: number

  constructor(
    winRate?: number,
    LossRate?: number,
    winpercentage?: number,
    losspercentage?: number,
  ) {
    this.winRate = winRate
    this.LossRate = LossRate
    this.winpercentage = winpercentage
    this.losspercentage = losspercentage
  }
}
export class OrderTypeSummary {
  buy?: number
  sell?: number
  buypercentage?: number
  sellpercentage?: number

  constructor(
    buy?: number,
    sell?: number,
    buypercentage?: number,
    sellpercentage?: number,
  ) {
    this.buy = buy
    this.sell = sell
    this.buypercentage = buypercentage
    this.sellpercentage = sellpercentage
  }
}

export class AccountSummary {
  oprDate?: Date
  trades?: number
  lots?: number
  results?: number

  constructor(
    oprDate?: Date,
    trades?: number,
    lots?: number,
    results?: number,
  ) {
    this.oprDate = oprDate
    this.trades = trades
    this.lots = lots
    this.results = results
  }
}

export class TradingJournal {
  id?: number
  ticket?: number
  openDate?: Date
  closeDate?: Date
  oprType?: string
  volume?: number
  symbol?: string
  price?: number
  sl?: number
  tp?: number
  swap?: number
  comm?: number
  profit?: number
  pips?: number
  duration?: string
  constructor(
    id?: number,
    ticket?: number,
    openDate?: Date,
    closeDate?: Date,
    oprType?: string,
    volume?: number,
    symbol?: string,
    price?: number,
    sl?: number,
    tp?: number,
    swap?: number,
    comm?: number,
    profit?: number,
    pips?: number,
    duration?: string,
  ) {
    this.id = id
    this.ticket = ticket
    this.openDate = openDate
    this.closeDate = closeDate
    this.oprType = oprType
    this.volume = volume
    this.symbol = symbol
    this.price = price
    this.sl = sl
    this.tp = tp
    this.swap = swap
    this.comm = comm
    this.profit = profit
    this.pips = pips
    this.duration = duration
  }
}

export class DashboardStats {
  monthWithdrawal?: number = 0
  pendingWithdrawal?: number = 0
  totalWithdrawal?: number = 0
  funded?: number = 0
}

export class DashboardAffStats {
  affiliateMonth?: number = 0
  registered?: number = 0
  affiliateToday?: number = 0
  affiliateTotal?: number = 0
}

export class DashboardAffPurchase {
  id: string = ''
  name: string = ''
  avatar: string = ''
  challenge: string = ''
  cost: number = 0
}
