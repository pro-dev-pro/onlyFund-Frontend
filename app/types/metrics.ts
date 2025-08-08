// export class Metrics {
//   accountSize?: string = ''
//   accountSummary: Array<AccountSummary> = []
//   balance?: string = ''
//   balanceEquity?: BalanceEquity = new BalanceEquity()
//   firstTradeDate?: Date = new Date()
//   maxDailyLoss: MaxDailyLoss = new MaxDailyLoss()
//   maxLoss: MaxLoss = new MaxLoss()
//   orderTypeSummary: OrderTypeSummary = new OrderTypeSummary()
//   profitTarget: ProfitTarget = new ProfitTarget()
//   rates: Rates = new Rates()
//   server?: string = ''
//   status?: string = ''
//   tradesPlaced?: number
//   tradingJournal: Array<TradingJournal> = []
// }

export class TraderObjectives {
  status?: string
  firstTradeDate?: Date
  server?: string
  accountSize?: number
  balance?: number
  tradesPlaced?: number
}

export class AccountSummary {
  lots: number = 0
  oprDate: Date = new Date()
  results: number = 0
  trades: number = 0
  commission: number = 0
  swap: number = 0
}

export class MaxDailyLoss {
  buttom: number = 0
  isBreached: boolean = false
  percentage: number = 0
  challenge_percentage: number = 0
  top: number = 0
}

export class MaxLoss {
  buttom: number = 0
  isBreached: boolean = false
  percentage: number = 0
  challenge_percentage: number = 0
  top: number = 0
}

export class ProfitTarget {
  buttom: number = 0
  isBreached: boolean = false
  percentage: number = 0
  challenge_percentage: number = 0
  top: number = 0
}

export class OrderTypeSummary {
  buy: number = 0
  buypercentage: number = 0
  sell: number = 0
  sellpercentage: number = 0
}

export class Rates {
  lossRate: number = 0
  losspercentage: number = 0
  winRate: number = 0
  winpercentage: number = 0
}

export class TradingJournal {
  closeDate: Date = new Date()
  closePrice: number = 0
  comm: number = 0
  duration: string = ''
  openDate: Date = new Date()
  openPrice: number = 0
  oprType: string = ''
  pips: number = 0
  profit: number = 0
  sl: number = 0
  swap: number = 0
  symbol: string = ''
  ticket: number = 0
  tp: number = 0
  volume: number = 0
}

export interface TradeJournal {
  closeDate: Date
  closePrice: number
  comm: number
  duration: string
  openDate: Date
  openPrice: number
  oprType: string
  pips: number
  profit: number
  sl: number
  swap: number
  symbol: string
  ticket: number
  tp: number
  volume: number
}

export class BalanceEquity {
  balance: number[] = []
  min_equity: number[] = []
  max_equity: number[] = []
  maxCloseDat: Date = new Date()
  minCloseDate: Date = new Date(
    new Date().getFullYear(),
    new Date().getMonth(),
    new Date().getDate() - 30,
  )
}

export interface MetricsAccountSummary {
  date: Date
  total: number
  profit: number
  trades: number
  swap: number
  lots: number
  commission: number
}

export interface TradeAccount {
  accountId: string
  userId: string
  equity: number
  balance: number
  created_at: Date
  type: 'LIVE' | 'DEMO' | ''
  account_size: number
}

export interface MetricsJournal {
  ticket: string
  open: string
  type: string
  volume: string
  symbol: string
  price: string
  sl: number
  tp: number
  close: string
  swap: string
  commission: string
  profit: string
}
export interface MetricsProfitTarget {
  value: number
  percentage: number
}

export interface MetricsMaxDailyLoss {
  value: number
  percentage: number
}

export interface MetricsMaxTradingDays {
  first_Trade: string
  rule: number
  remaining_days: number
}
export interface MetricsMinTradingDays {
  days_traded: string
  rule: number
}

export interface MetricsMaxLoss {
  value: number
  percentage: number
}

export interface MetricsTradeStats {
  totalBuyTrades: number
  totalSellTrades: number
  winRate: number
  lossRate: number
}

export interface Metrics {
  journal: MetricsJournal[]
  account_summary: MetricsAccountSummary[]
  account_data: TradeAccount
  account_total_trades: number
  profit_target: MetricsProfitTarget
  max_daily_loss: MetricsMaxDailyLoss
  max_loss: MetricsMaxDailyLoss
  min_trading_days: MetricsMinTradingDays
  max_trading_days: MetricsMaxTradingDays
  win_rate: number
  loss_rate: number
  total_buy_trades: number
  total_sell_trades: number
}
