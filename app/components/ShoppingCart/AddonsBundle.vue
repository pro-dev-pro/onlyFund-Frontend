<template>
  <BaseFocusLoop class="grid grid-cols-1 gap-6 md:max-w-lg md:grid-cols-1">
    <BaseSwitchBall
      v-model="values.primary"
      label="No Stoploss"
      color="primary"
      :disabled="values.danger"
      sublabel="Pay +15% Extra"
    />

    <BaseSwitchBall
      v-model="values.info"
      label="Increase the overall max by 1% extra"
      color="info"
      :disabled="values.danger"
      sublabel="Pay +15% Extra"
    />

    <BaseSwitchBall
      v-model="values.success"
      label="90% Payout Split"
      color="success"
      :disabled="values.danger"
      sublabel="Pay +20% Extra"
    />

    <BaseSwitchBall
      v-model="values.warning"
      label="Double Leverage"
      color="warning"
      :disabled="values.danger"
      sublabel="Pay +30% Extra"
    />

    <BaseSwitchBall
      v-model="values.danger"
      label="Bundle of all 4"
      color="danger"
      sublabel="Pay only +65% Extra and save 15% in your addons purchase"
    />
  </BaseFocusLoop>
</template>

<script setup lang="ts">
import { reactive, watch } from 'vue'
import { AddonOptions } from './AddonOptions'

let props = defineProps({
  addons: { type: AddonOptions },
})

const values = reactive({
  primary: false,
  info: false,
  success: false,
  warning: false,
  danger: false,
})

watch(
  () => values.danger,
  (newValue) => {
    if (newValue) {
      values.primary = false
      values.info = false
      values.success = false
      values.warning = false
      props.addons.bundle = 0.65
      props.addons.noStopLoss = 0
      props.addons.increaseOverallMax = 0
      props.addons.payoutSplit = 0
      props.addons.doubleLeverage = 0
    } else {
      props.addons.bundle = 0
    }
  },
)

watch(
  () => values.primary,
  (newValue) => {
    if (newValue) {
      props.addons.noStopLoss = 0.15
    } else {
      props.addons.noStopLoss = 0
    }
  },
)
watch(
  () => values.info,
  (newValue) => {
    if (newValue) {
      props.addons.increaseOverallMax = 0.15
    } else {
      props.addons.increaseOverallMax = 0
    }
  },
)
watch(
  () => values.success,
  (newValue) => {
    if (newValue) {
      props.addons.payoutSplit = 0.2
    } else {
      props.addons.payoutSplit = 0
    }
  },
)
watch(
  () => values.warning,
  (newValue) => {
    if (newValue) {
      props.addons.doubleLeverage = 0.3
    } else {
      props.addons.doubleLeverage = 0
    }
  },
)
</script>
