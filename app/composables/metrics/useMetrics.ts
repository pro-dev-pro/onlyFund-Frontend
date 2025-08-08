import type {
  Metrics,
  MetricsAccountSummary,
  MetricsJournal,
  MetricsMaxDailyLoss,
  MetricsMaxLoss,
  MetricsMaxTradingDays,
  MetricsMinTradingDays,
  MetricsProfitTarget,
  TradeAccount,
} from '~/types/metrics'

type TradeAccountUserData = Pick<TradeAccount, 'userId' | 'accountId'>
type Stats = {
  profitTarget: MetricsProfitTarget
  maxDailyLoss: MetricsMaxDailyLoss
  maxLoss: MetricsMaxLoss
  maxTradingDays: MetricsMaxTradingDays
  minTradingDays: MetricsMinTradingDays
  winRate: number
  lossRate: number
  totalBuyTrades: number
  totalSellTrades: number
}

const DEFAULT_TRADE_ACCOUNT: TradeAccount = {
  account_size: 0,
  accountId: '',
  balance: 0,
  createdAt: new Date(),
  equity: 0,
  type: '',
  userId: '',
}

const DEFAULT_STATS: Stats = {
  profitTarget: {
    percentage: 0,
    value: 0,
  },
  maxDailyLoss: {
    percentage: 0,
    value: 0,
  },
  maxTradingDays: {
    first_Trade: '',
    rule: 0,
    remaining_days: 0,
  },
  minTradingDays: {
    days_traded: '0',
    rule: 0,
  },
  maxLoss: {
    percentage: 0,
    value: 0,
  },
  lossRate: 0,
  winRate: 0,
  totalBuyTrades: 0,
  totalSellTrades: 0,
}

export const useMetrics = () => {
  const tradeAccount = ref<TradeAccount>(DEFAULT_TRADE_ACCOUNT)
  const selectedTradeAccount = ref<TradeAccountUserData>()
  const errorMetrics = ref<Error | null>(null)
  const loadingMetrics = ref<boolean>(false)
  const accountSummary = ref<MetricsAccountSummary[]>()
  const accountTotalTrades = ref<number>(0)
  const blockAccountRequest = ref<boolean>(false)
  const stats = ref<Stats>(DEFAULT_STATS)
  const journal = ref<MetricsJournal[]>()
  const {
    public: { apiurl },
  } = useRuntimeConfig()

  const fetchMetrics = async (
    body: {},
    platform: 'tl' | 'mt5' = 'tl',
  ): Promise<void> => {
    try {
      loadingMetrics.value = true
      errorMetrics.value = null
      const response = await $fetch<Metrics>(
        `${apiurl}/metrics?platform=${platform}`,
        {
          method: 'POST',
          body,
        },
      )

      if (response) {
        accountSummary.value = response.account_summary
        accountTotalTrades.value = response.account_total_trades
        tradeAccount.value = response.account_data
        stats.value = {
          profitTarget: response.profit_target,
          maxDailyLoss: response.max_daily_loss,
          maxLoss: response.max_loss,
          maxTradingDays: response.max_trading_days,
          minTradingDays: response.min_trading_days,
          totalBuyTrades: response.total_buy_trades,
          totalSellTrades: response.total_sell_trades,
          winRate: response.win_rate,
          lossRate: response.loss_rate,
        }
        journal.value = response.journal
      }
      //We have to block the user to get another trade account info for a few seconds, this because tradelocker will return to many request error when making request in a short period of time
      blockAccountRequest.value = true
    } catch (error) {
      errorMetrics.value = error as Error
    } finally {
      loadingMetrics.value = false

      setTimeout(() => {
        blockAccountRequest.value = false
      }, 3000)
    }
  }

  // const handleAccountChange = async (account: TradeAccount) => {
  //   setTradeAccount(account)
  // }

  // const setTradeAccount = (
  //   account: Pick<TradeAccount, 'accountId' | 'userId'>,
  // ) => {
  //   tradeAccount.value!.userId = account.userId
  //   tradeAccount.value!.accountId = account.accountId
  // }

  watch([errorMetrics], () => {
    if (errorMetrics.value) {
      const toast = useToaster()

      toast.show({
        message: 'Error getting metrics, try again in a few seconds...',
        icon: 'lucide:alert-triangle',
        title: 'Error',
      })
      tradeAccount.value = DEFAULT_TRADE_ACCOUNT
      stats.value = DEFAULT_STATS
    }
  })
  const getMetricsRequestBasedOnPlatform = (tradeAccountInfo: any) => {
    const mt5Params = {
      login: tradeAccountInfo.user_id,
      from: '',
      to: '',
    }
    const tlParams = {
      type: tradeAccountInfo.account_type
        ? tradeAccountInfo.account_type
        : 'DEMO',
      accountId: tradeAccountInfo.account_id,
      userId: tradeAccountInfo.user_id,
    }
    if (tradeAccountInfo.platform == 'tl') return tlParams

    return mt5Params
  }

  watch([selectedTradeAccount], async (newTradeAccount) => {
    console.log(newTradeAccount[0])
    const params = getMetricsRequestBasedOnPlatform(newTradeAccount[0])
    if (newTradeAccount[0])
      await fetchMetrics({ params }, newTradeAccount[0].platform)
  })

  return {
    accountSummary,
    tradeAccount,
    fetchMetrics,
    stats,
    selectedTradeAccount,
    getMetricsRequestBasedOnPlatform,
    blockAccountRequest,
    loadingMetrics,
    journal,
    accountTotalTrades,
  }
}
