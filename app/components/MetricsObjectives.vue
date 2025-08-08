<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import { defineProps } from 'vue'
import {
  MaxDailyLoss,
  MaxLoss,
  ProfitTarget,
  TraderObjectives,
} from '~/types/metrics'

let props = defineProps({
  traderObjectives: { type: TraderObjectives },
  profitTarget: { type: ProfitTarget },
  maxDailyLoss: { type: MaxDailyLoss },
  maxLoss: { type: MaxLoss },
})
</script>

<template>
  <br />
  <div
    class="gap-4 sm:grid sm:grid-cols-2 md:grid md:grid-cols-3 lg:grid-cols-4"
  >
    <MetricsObjectivesStatistics :trader-objectives="props.traderObjectives" />
    <MetricsObjectivesProfitToPass :profit-target="props.profitTarget" />
    <MetricsObjectivesDailyLossMax :max-daily-loss="props.maxDailyLoss" />
    <MetricsObjectivesLossMax :max-loss="props.maxLoss" />
  </div>
  <br />
</template>
