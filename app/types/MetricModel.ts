export class MetricModel {
  accountSize?: string = ''
  accountSummary?: AccountSummary[] = Array<AccountSummary>()
  balance?: string = ''
  firstTradeDate?: Date = new Date()
  maxDailyLoss?: MaxDailyLoss = new MaxDailyLoss()
  maxLoss?: MaxLoss = new MaxLoss()
  orderTypeSummary?: OrderTypeSummary = new OrderTypeSummary()
  profitTarget?: ProfitTarget = new ProfitTarget()
  rates?: Rates = new Rates()
  server?: string = ''
  status?: string = ''
  tradesPlaced?: string = ''
  tradingJournal?: TradingJournal[] = Array<TradingJournal>()

  constructor(
    accountSize?: string,
    accountSummary?: AccountSummary[],
    balance?: string,
    firstTradeDate?: Date,
    maxDailyLoss?: MaxDailyLoss,
    maxLoss?: MaxLoss,
    orderTypeSummary?: OrderTypeSummary,
    profitTarget?: ProfitTarget,
    rates?: Rates,
    server?: string,
    status?: string,
    tradesPlaced?: string,
    tradingJournal?: TradingJournal[],
  ) {
    this.accountSize = accountSize
    this.accountSummary = accountSummary
    this.balance = balance
    this.firstTradeDate = firstTradeDate
    this.maxDailyLoss = maxDailyLoss
    this.maxLoss = maxLoss
    this.orderTypeSummary = orderTypeSummary
    this.profitTarget = profitTarget
    this.rates = rates
    this.server = server
    this.status = status
    this.tradesPlaced = tradesPlaced
    this.tradingJournal = tradingJournal
  }
}

export class ProfitTarget {
  top?: number = 0
  buttom?: number = 0
  percentage?: number = 0

  constructor(top?: number, buttom?: number, percentage?: number) {
    this.top = top
    this.buttom = buttom
    this.percentage = percentage
  }
}
export class MaxDailyLoss {
  top?: number = 0
  buttom?: number = 0
  percentage?: number = 0

  constructor(top?: number, buttom?: number, percentage?: number) {
    this.top = top
    this.buttom = buttom
    this.percentage = percentage
  }
}
export class MaxLoss {
  top?: number = 0
  buttom?: number = 0
  percentage?: number = 0

  constructor(top?: number, buttom?: number, percentage?: number) {
    this.top = top
    this.buttom = buttom
    this.percentage = percentage
  }
}

export class Rates {
  winRate?: number = 0
  LossRate?: number = 0
  winpercentage?: number = 0
  losspercentage?: number = 0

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
  buy?: number = 0
  sell?: number = 0
  buypercentage?: number = 0
  sellpercentage?: number = 0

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
  oprDate?: Date = new Date()
  trades?: number = 0
  lots?: number = 0
  results?: number = 0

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
