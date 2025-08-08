<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
//TODO: Refactor to typescript based props

interface Props {
  title: string
  valueToReach: number
  currentValue: number
  barColor?: string
}

const props = withDefaults(defineProps<Props>(), {
  barColor: 'success',
})
const calculatedBarPercentage = computed(() => {
  const percentage = (props.currentValue / props.valueToReach) * 100
  if (percentage > 100) return 100
  return Number(percentage.toFixed(2))
})
</script>

<template>
  <BaseCard shape="curved" class="mb-5 p-6">
    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 dark:text-white"
    >
      {{ title }}
    </BaseHeading>
    <p>
      <center class="text-black dark:text-white">
        <strong>{{ currentValue.toFixed(2) }} of {{ valueToReach }}$</strong>
      </center>
    </p>
    <div class="mt-6 flex items-center justify-center">
      <BaseProgress
        title="xl progress bar"
        size="xl"
        :value="calculatedBarPercentage"
        :color="barColor as 'success' | 'danger'"
        :max="100"
      />
    </div>
    <div class="mt-4 flex items-center justify-center">
      <BaseButtonAction class="text-primary-400 text-lg" disabled>
        {{ calculatedBarPercentage }} %
      </BaseButtonAction>
    </div>

    <div class="divide-x">
      <center>
        <div class="p-4 md:p-6">
          <slot />
        </div>
      </center>
    </div>
  </BaseCard>
</template>
