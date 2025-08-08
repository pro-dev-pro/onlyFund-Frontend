<script setup lang="ts">
// import LoadingModal from '~/components/global/LoadingModal.vue'
// import { useMetrics } from '~/composables/metrics/useMetrics'
// import useUser from '~/composables/user/useUser'
definePageMeta({
  title: 'Onlyfunds Metrics',
  preview: {
    title: 'Onlyfunds Metrics',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

// const { getUsersbyId, getMtAccount, getMetrics } = useUser()
// const route = useRoute()
// const users = await getUsersbyId(route.query.id as any)
// const tradeAccounts = await getMtAccount(users.username!)

// const {
//   accountSummary,
//   selectedTradeAccount,
//   accountTotalTrades,
//   fetchMetrics,
//   stats,
//   loadingMetrics,
//   blockAccountRequest,
//   tradeAccount,
//   journal,
// } = useMetrics()

// const handleGetAccountMetrics = async () => {
//   if (selectedTradeAccount.value) {
//     await fetchMetrics(selectedTradeAccount.value)
//   }
// }

// onMounted(async () => {
//   await fetchMetrics({
//     accountId: tradeAccounts[0]!.accountId,
//     userId: tradeAccounts[0]!.userId,
//   })
// })

// const calculateMaxLoss = computed(() => {
//   if (tradeAccount.value.equity == 0.0) return 0

//   const result = tradeAccount.value.equity - tradeAccount.value.account_size

//   if (result >= 0) {
//     return 0
//   }

//   return Math.abs(result)
// })

// const calculateMaxDailyLoss = computed(() => {
//   if (tradeAccount.value.equity == 0.0) return 0

//   const result = tradeAccount.value.equity - tradeAccount.value.account_size

//   if (result >= 0) return 0

//   return Math.abs(result)
// })

// const calculateProfitTarget = computed(() => {
//   const result = tradeAccount.value.balance - tradeAccount.value.account_size
//   if (result <= 0) {
//     return 0
//   }
//   return result
// })
</script>

<template>
  <Metrics />
</template>
