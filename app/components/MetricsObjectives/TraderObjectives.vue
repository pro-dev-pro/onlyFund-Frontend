<script setup lang="ts">
import { defineProps } from 'vue'
import type { MetricsAccountSummary, TradeAccount } from '~/types/metrics'

interface Props {
  accountSummary: MetricsAccountSummary[]
  accountInfo: {
    info: TradeAccount
    totalTrades: number
  }
}

defineProps<Props>()
</script>

<template>
  <br />
  <div
    class="h-full w-full gap-4 sm:grid sm:grid-cols-2 md:grid md:grid-cols-3 lg:grid-cols-4"
  >
    <div
      class="col-span-12 h-full w-full sm:col-span-2 md:col-span-3 lg:col-span-1"
    >
      <MetricsObjectivesStatistics
        :trade-account="accountInfo.info"
        :trades-number="accountInfo.totalTrades"
      />
    </div>
    <div
      class="col-span-12 h-full w-full sm:col-span-2 md:col-span-3 lg:col-span-3"
    >
      <MetricsObjectivesSummaryStats :account-summary="accountSummary" />
    </div>
  </div>
  <br />
</template>
