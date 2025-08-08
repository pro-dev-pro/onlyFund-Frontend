<script setup lang="ts">
definePageMeta({
  title: 'Commission Types',
  preview: {
    title: 'Commission Types',
    description: 'For user commissions views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})
</script>
<template>
  <BaseHeading
    as="h4"
    size="sm"
    weight="semibold"
    lead="tight"
    class="text-muted-800 mb-2 dark:text-white"
  >
  </BaseHeading>
  <CommissionTypes></CommissionTypes>
  <br />
  <hr class="text-green-300" br />
  <BaseCard rounded="none" class="mt-4 p-6">
    <BaseHeading
      as="h4"
      size="sm"
      weight="semibold"
      lead="tight"
      class="text-muted-800 mb-2 dark:text-white"
    >
      Manage The Master Groups
    </BaseHeading>
    <div class="w-full p-4">
      <CommissionGroups></CommissionGroups>
    </div>
  </BaseCard>
</template>
