<script setup lang="ts">
import moment from 'moment'
import LoadingModal from '~/components/global/LoadingModal.vue'
import { useMetrics } from '~/composables/metrics/useMetrics'
import useUser from '~/composables/user/useUser'

const { getUsersbyId, getMtAccount, getMetrics } = useUser()
const route = useRoute()
const users = await getUsersbyId(route.query.id as any)
const tradeAccounts: any = await getMtAccount(users.id!)

const {
  accountSummary,
  selectedTradeAccount,
  accountTotalTrades,
  getMetricsRequestBasedOnPlatform,
  fetchMetrics,
  stats,
  loadingMetrics,
  blockAccountRequest,
  tradeAccount,
  journal,
} = useMetrics()

// const getMetricsRequestBasedOnPlatform = (tradeAccountInfo: any) => {
//   const mt5Params = {
//     login: tradeAccountInfo.account_id,
//     from: '',
//     to: '',
//   }
//   const tlParams = {
//     type: 'DEMO',
//     accountId: tradeAccountInfo.account_id,
//     userId: tradeAccountInfo.user_id,
//   }
//   if (tradeAccountInfo.platform == 'tl') return tlParams

//   return mt5Params
// }

const handleGetAccountMetrics = async () => {
  if (selectedTradeAccount.value) {
    await fetchMetrics(
      {
        params: getMetricsRequestBasedOnPlatform(selectedTradeAccount.value),
      },
      selectedTradeAccount.value.platform,
    )
  }
}

onMounted(async () => {
  let defaultTradeAccountToFetch

  if (route.query.account_id) {
    defaultTradeAccountToFetch = tradeAccounts.filter((tradeAccount) => {
      console.log(tradeAccount, route.query)
      return (
        tradeAccount.account_name === route.query.account_id ||
        tradeAccount.account_id.includes(route.query.account_id)
      )
    })[0]
  } else {
    defaultTradeAccountToFetch = tradeAccounts[0]
  }

  console.log(defaultTradeAccountToFetch)

  await fetchMetrics(
    {
      params: getMetricsRequestBasedOnPlatform(defaultTradeAccountToFetch),
    },
    defaultTradeAccountToFetch.platform,
  )

  selectedTradeAccount.value = defaultTradeAccountToFetch
})

const calculateMaxLoss = computed(() => {
  if (tradeAccount.value.equity == 0.0) return 0

  const result = tradeAccount.value.equity - tradeAccount.value.account_size

  if (result >= 0) {
    return 0
  }

  return Math.abs(result)
})

const calculateMaxDailyLoss = computed(() => {
  if (tradeAccount.value.equity == 0.0) return 0

  const result = tradeAccount.value.equity - tradeAccount.value.account_size

  if (result >= 0) return 0

  return Math.abs(result)
})

const calculateProfitTarget = computed(() => {
  const result = tradeAccount.value.balance - tradeAccount.value.account_size
  if (result <= 0) {
    return 0
  }
  return result
})

const isOnMinTradingDaysRule = computed(() => {
  return (
    Number(stats.value.minTradingDays.days_traded) >=
    stats.value.minTradingDays.rule
  )
})
const isOnMaxTradingDaysRule = computed(() => {
  return (
    Number(stats.value.maxTradingDays.remaining_days) <=
    stats.value.maxTradingDays.rule
  )
})

console.log(stats.value)
</script>

<template>
  <div>
    <div>
      <div class="flex items-end justify-end">
        <BaseButtonIcon
          data-nui-tooltip-position="down"
          data-nui-tooltip="Use this button to refresh the metrics"
          color="success"
          rounded="sm"
          :disabled="blockAccountRequest"
          @click="handleGetAccountMetrics()"
        >
          <Icon name="ph:arrows-clockwise-bold" class="size-5" />
        </BaseButtonIcon>
        <BaseSelect
          v-model="selectedTradeAccount"
          flavor="button"
          label="Accounts"
          :disabled="blockAccountRequest"
          orientation="end"
          class="ml-2"
        >
          <option
            v-for="account in tradeAccounts"
            :key="account.account_id"
            :value="account"
          >
            {{ account.platform }} -
            {{
              account.platform == 'tl' ? account.account_id : account.user_id
            }}
          </option>
        </BaseSelect>
      </div>
      <p
        v-if="blockAccountRequest"
        class="text-gray-400 text-xs text-right mt-2"
      >
        Please wait a moment to request another account...
      </p>
      <br />
    </div>
    <MetricsObjectivesTraderObjectives
      :account-summary="accountSummary!"
      :account-info="{
        info: {
          ...tradeAccount,
          createdAt: moment(new Date(tradeAccount.created_at)).format(
            'dddd, MMMM Do YYYY, h:mm:ss a',
          ),
        },
        totalTrades: accountTotalTrades,
      }"
    />
    <div
      class="gap-4 sm:grid sm:grid-cols-1 md:grid md:grid-cols-1 lg:grid-cols-3"
    >
      <!-- PROFIT TARGET -->
      <MetricsObjectivesContainer
        :current-value="calculateProfitTarget"
        :value-to-reach="stats.profitTarget.value"
        title="Profit Target"
      >
        <BaseParagraph
          >Balance to Pass:
          <span class="text-primary-500">
            {{
              Number(stats.profitTarget.value) +
              Number(tradeAccount.account_size)
            }}
          </span>
          based on the
          <span class="text-primary-500"
            >{{ stats.profitTarget.percentage }}%</span
          >
          of Account size
        </BaseParagraph>
      </MetricsObjectivesContainer>
      <!-- MAX DAILY LOSS -->
      <MetricsObjectivesContainer
        :current-value="calculateMaxDailyLoss"
        :value-to-reach="stats.maxDailyLoss.value"
        bar-color="danger"
        title="Max Daily Loss"
      >
        <BaseParagraph
          >Equity to Breach:
          <span class="text-primary-500">
            {{
              Number(tradeAccount.account_size) -
              Number(stats.maxDailyLoss.value)
            }}
          </span>
          based on the
          <span class="text-primary-500"
            >{{ stats.maxDailyLoss.percentage }}%</span
          >
          of the account size
        </BaseParagraph>
      </MetricsObjectivesContainer>
      <!-- MAX LOSS -->
      <MetricsObjectivesContainer
        :current-value="calculateMaxLoss"
        :value-to-reach="stats.maxLoss.value"
        title="Max Loss"
        bar-color="danger"
      >
        <BaseParagraph
          >Equity to Breach:
          <span class="text-primary-500">
            {{
              Number(tradeAccount.account_size) - Number(stats.maxLoss.value)
            }}
          </span>
          based on the
          <span class="text-primary-500">{{ stats.maxLoss.percentage }}%</span>
          of the account size
        </BaseParagraph>
      </MetricsObjectivesContainer>
      <BaseCard shape="curved" class="mb-5 p-6">
        <BaseHeading
          as="h4"
          size="sm"
          weight="semibold"
          lead="tight"
          class="text-muted-800 mb-4 dark:text-white"
        >
          <div class="flex justify-between items-center">
            <h4>Min trading days</h4>
            <BaseTag
              :color="isOnMinTradingDaysRule ? 'success' : 'danger'"
              variant="outline"
            >
              {{ isOnMinTradingDaysRule ? 'On Rule' : 'Not Passing' }}</BaseTag
            >
          </div>
        </BaseHeading>
        <p class="text-center">
          You have traded {{ stats.minTradingDays.days_traded }}
          {{ Number(stats.minTradingDays.days_traded) == 1 ? 'day' : 'days' }}
          of
          {{ stats.minTradingDays.rule }}
          minimum trading days
        </p>
      </BaseCard>

      <BaseCard shape="curved" class="mb-5 p-6">
        <BaseHeading
          as="h4"
          size="sm"
          weight="semibold"
          lead="tight"
          class="text-muted-800 mb-4 dark:text-white"
        >
          <div class="flex justify-between items-center">
            <h4>Max trading days</h4>
            <BaseTag
              :color="isOnMaxTradingDaysRule ? 'success' : 'danger'"
              variant="outline"
            >
              {{ isOnMaxTradingDaysRule ? 'On Rule' : 'Not Passing' }}</BaseTag
            >
          </div>
        </BaseHeading>
        <p
          class="text-center"
          v-if="stats.maxTradingDays.first_Trade != 'No Trades Registered'"
        >
          First trade registered on {{ stats.maxTradingDays.first_Trade }}, you
          have a remaining of {{ stats.maxTradingDays.remaining_days }}
          {{ stats.maxTradingDays.remaining_days == 1 ? 'day' : 'days' }}
        </p>
        <p class="text-center" v-else>
          You have not made any trades on this account
        </p>
      </BaseCard>
      <!-- <BaseCard shape="curved" class="mb-5 p-6">
        <BaseHeading
          as="h4"
          size="sm"
          weight="semibold"
          lead="tight"
          class="text-muted-800 mb-2 dark:text-white"
        >
          Max Trading Days
        </BaseHeading>
        <p>
          <center class="text-black dark:text-white">
            <strong
              >{{ stats.minTradingDays.days_traded }} of
              {{ stats.minTradingDays.rule }}</strong
            >
          </center>
        </p>
      </BaseCard> -->

      <!-- <MetricsObjectivesDailyLossMax
        :max-daily-loss="metric.maxDailyLoss"
        :account-size="metric.accountSize"
        :balance-equity="metric.balanceEquity"
        :current-daily-loss="Number(metricCalculations.maxDailyLoss.toFixed(2))"
      /> -->

      <!-- <MetricsObjectivesLossMax
        :max-loss="metric.maxLoss"
        :account-size="metric.accountSize"
        :balance-equity="metric.balanceEquity"
        :account-loss="metricCalculations.maxLoss" -->
    </div>
    <!-- <ChartTraderChartBalance
      :balance-equity="metric.balanceEquity"
      :login="loginNum"
      :account-summary="metric.accountSummary"
    /> -->

    <section class="grid grid-cols-1 md:grid-cols-2 gap-6 py-5">
      <MetricsCircleGraphic
        title="Total Buy Trades"
        :progress-bar-value="stats.totalBuyTrades"
        :value="stats.totalBuyTrades"
      />
      <MetricsCircleGraphic
        title="Total Sell Trades"
        :progress-bar-value="stats.totalSellTrades"
        :value="stats.totalSellTrades"
      />
      <MetricsCircleGraphic
        title="Win rate"
        :progress-bar-value="stats.winRate"
        :value="stats.winRate"
        as-percentage
      />
      <MetricsCircleGraphic
        title="Loss Rate"
        :progress-bar-value="stats.lossRate"
        :value="stats.lossRate"
        as-percentage
      />
    </section>

    <!-- <div
      :class="
        islive
          ? 'sm:grid-cols-3 md:grid-flow-cols md:grid-cols-max gap-4 sm:grid md:grid'
          : 'sm:grid-cols-2 md:grid-flow-cols md:grid-cols-max gap-4 sm:grid md:grid'
      "
    >
      <MetricsObjectivesBuySellRate
        :order-type-summary="metric.orderTypeSummary"
        :is-live="mtisLive"
      />
      <MetricsObjectivesWinLossRate :rates="metric.rates" />
    </div> -->

    <MetricsObjectivesTradingJournal :trading-journal="journal" />
  </div>
  <LoadingModal v-if="loadingMetrics" />
</template>
