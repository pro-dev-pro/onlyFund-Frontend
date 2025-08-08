<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import { Rates } from '~/types/metrics'
const props = defineProps({
  rates: { type: Rates, default: new Rates() },
})
const rates = ref<Rates>(props.rates as any)

watch(props, async (newprops) => {
  rates.value = newprops.rates as any
})
</script>

<template>
  <BaseCard shape="curved" class="mb-5 p-6 !max-h-96">
    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 dark:text-white"
    >
      Win Rate
    </BaseHeading>
    <div class="flex items-center justify-center">
      <BaseProgressCircle
        title="Win Rate Percentage"
        :size="120"
        :value="rates.winpercentage"
        class="text-primary-400"
      />
    </div>
    <div class="flex items-center justify-center">
      <BaseButtonAction class="text-primary-400 text-2xl" disabled>
        {{ rates.winpercentage }} %
      </BaseButtonAction>
    </div>

    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 dark:text-white"
    >
      Loss Rate
    </BaseHeading>
    <div class="flex items-center justify-center">
      <BaseProgressCircle
        title="Loss Rate Percentage"
        :size="120"
        :value="rates.losspercentage"
        class="text-danger-400"
      />
    </div>
    <div class="flex items-center justify-center">
      <BaseButtonAction class="text-primary-400 text-2xl" disabled>
        {{ rates.losspercentage }} %
      </BaseButtonAction>
    </div>
  </BaseCard>
</template>
