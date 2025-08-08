<script setup lang="ts">
defineProps<{
  title: string
  message: string
}>()
</script>
<template>
  <BasePlaceholderPage :title="title" :subtitle="message">
    <template #image>
      <img
        class="block dark:hidden"
        src="/img/illustrations/placeholders/flat/placeholder-search-4.svg"
        alt="Placeholder image"
      />
      <img
        class="hidden dark:block"
        src="/img/illustrations/placeholders/flat/placeholder-search-4-dark.svg"
        alt="Placeholder image"
      />
    </template>
  </BasePlaceholderPage>
</template>

<style scoped></style>
