<script setup lang="ts">
interface Props {
  title: string
  progressBarValue: number
  value: number
  asPercentage?: boolean
}

withDefaults(defineProps<Props>(), {
  asPercentage: false,
})
</script>

<template>
  <BaseCard class="flex flex-col items-center p-4" rounded="md">
    <div class="text-center">{{ title }}</div>
    <BaseProgressCircle :max="120" :value="progressBarValue" />
    <BaseButtonAction class="text-primary-400 text-xl" disabled>
      {{ value }} <span v-if="asPercentage">%</span>
    </BaseButtonAction>
  </BaseCard>
</template>

<style scoped></style>
