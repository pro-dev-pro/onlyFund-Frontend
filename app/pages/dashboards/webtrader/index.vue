<script setup>
import IframeTrader from '~/components/IframeTrader.vue'
definePageMeta({
  title: 'WebTrader - Onlyfunds Broker',
  preview: {
    title: 'Onlyfunds Broker - WebTrader',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})
</script>

<template>
  <div>
    <h1 class="text-center text-2xl font-bold my-4">
      Onlyfunds Broker - Webtrader
    </h1>
    <IframeTrader />
  </div>
</template>
