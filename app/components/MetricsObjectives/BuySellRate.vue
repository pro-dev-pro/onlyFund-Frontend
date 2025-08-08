<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
// import { OrderTypeSummary } from '~/types/metrics'
// const props = defineProps({
//   orderTypeSummary: { type: OrderTypeSummary },
//   isLive: { type: Boolean, default: false },
// })

// const orderTypeSummary = ref<OrderTypeSummary>(props.orderTypeSummary as any)

// watch(props, async (newprops) => {
//   orderTypeSummary.value = newprops.orderTypeSummary as any
// })
</script>

<template>
  <!-- <BaseCard shape="curved" class="mb-5 !max-h-96 p-6">
    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 dark:text-white"
    >
      Total Buy Trades
    </BaseHeading>
    <div class="flex items-center justify-center">
      <BaseProgressCircle
        title="Buy Percentage"
        :size="120"
        :value="orderTypeSummary.buypercentage"
        class="text-primary-400"
      />
    </div>
    <div class="flex items-center justify-center">
      <BaseButtonAction class="text-primary-400 text-2xl" disabled>
        {{ orderTypeSummary.buy }}
      </BaseButtonAction>
    </div>

    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 dark:text-white"
    >
      Total Sell Trades
    </BaseHeading>
    <div class="flex items-center justify-center">
      <BaseProgressCircle
        title="Sell Percentage"
        :size="120"
        :value="orderTypeSummary.sellpercentage"
        class="text-danger-400"
      />
    </div>
    <div class="flex items-center justify-center">
      <BaseButtonAction class="text-primary-400 text-2xl" disabled>
        {{ orderTypeSummary.sell }}
      </BaseButtonAction>
    </div>
  </BaseCard> -->

  <!-- Consistency Daily Rule for Withdrawal -->
  <!-- <BaseCard v-if="isLive" class="!min-h-96 mb-5 max-h-96 p-6">
    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 p-6 dark:text-white"
    >
      <center>Trading Consistency for Withdrawals</center>
    </BaseHeading>
    <div class="flex items-center justify-center">
      Data only available for Funded Accounts
    </div>
  </BaseCard> -->
</template>
