<template>
  <div class="bg-muted-100 dark:bg-muted-900"></div>
</template>
<script setup>
definePageMeta({
  title: 'Onlyfunds - Landing',
  preview: {
    title: 'Onlyfunds - Landing',
    description: 'For personal usage and reports',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 1,
  },
  middleware: ['landing'],
})
</script>
