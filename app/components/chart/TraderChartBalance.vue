<!-- eslint-disable vue/no-mutating-props -->
<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
// import { eachDayOfInterval, format, isAfter, startOfToday } from 'date-fns'
// import { BalanceEquity } from '~/types/metrics'

// let props = defineProps({
//   balanceEquity: { type: BalanceEquity, default: new BalanceEquity() },
//   login: { type: Number, default: 0 },
//   accountSummary: { type: Array },
// })
// let balance: Array<number> = []
// let min_equity: Array<number> = []
// let max_equity: Array<number> = []
// const LineMulti = ref()
// const series = ref()
// async function generateDates(startDate: Date, endDate: Date) {
//   const today = isAfter(startOfToday(), endDate) ? endDate : startOfToday()
//   const interval = { start: startDate, end: today }
//   const dates = eachDayOfInterval(interval)
//   const formattedDates = dates.map((date) => format(date, 'MM/dd/yy'))

//   // Combine formatted dates with labels
//   const labels = ['Start', ...formattedDates]

//   // Return array of labels and corresponding formatted dates
//   return labels.map((label, index) => [label, formattedDates[index]])
// }

// function useLineMulti(balanceEquity: BalanceEquity) {
//   const { primary, info, success, warning } = useTailwindColors()
//   const type = 'line'
//   const height = 300

//   const xaxisCategories = generateDates(
//     balanceEquity.minCloseDate as any,
//     balanceEquity.maxCloseDat as any,
//   )
//   console.log(xaxisCategories)

//   balance = []
//   min_equity = []
//   max_equity = []

//   balanceEquity.balance.forEach((b) => {
//     balance.push(b)
//   })
//   balanceEquity.min_equity.forEach((e) => {
//     min_equity.push(e)
//   })
//   balanceEquity.max_equity.forEach((e) => {
//     max_equity.push(e)
//   })

//   series.value = [
//     {
//       name: '',
//       data: props.accountSummary?.map((summary) => {
//         return Number(
//           summary.swap + summary.results + summary.commission,
//         ).toFixed(2)
//       }),
//     },
//     // {
//     //   name: 'Balance',
//     //   data: balance,
//     // },

//     // {
//     //   name: 'Max Equity',
//     //   data: max_equity,
//     // },
//   ]

//   const options = {
//     chart: {
//       zoom: {
//         enabled: false,
//       },
//       toolbar: {
//         show: false,
//       },
//     },
//     colors: [warning.value, success.value, info.value],
//     dataLabels: {
//       enabled: false,
//     },
//     stroke: {
//       width: [2, 2, 2],
//       curve: 'straight',
//       dashArray: [0, 8, 5],
//     },
//     title: {
//       text: '',
//       align: 'left',
//     },
//     legend: {
//       tooltipHoverFormatter: function (val: string, opts: any) {
//         return (
//           val +
//           ' - ' +
//           opts.w.globals.series[opts.seriesIndex][opts.dataPointIndex] +
//           ''
//         )
//       },
//       position: 'top',
//     },
//     markers: {
//       size: 0,
//       hover: {
//         sizeOffset: 6,
//       },
//     },
//     xaxis: {
//       categories: props.accountSummary?.map((summary) => {
//         return summary.oprDate
//       }),
//     },
//     tooltip: {
//       y: [
//         {},
//         {
//           title: {
//             formatter: (value: any) => `${value}`,
//           },
//         },
//       ],
//     },
//     grid: {
//       borderColor: '#f1f1f1',
//     },
//     methods: {
//       updatechart: function (balance: any[], equity: any[]) {
//         series.value = [
//           {
//             name: 'Min Equity',
//             data: min_equity,
//           },
//           {
//             name: 'Balance',
//             data: balance,
//           },

//           {
//             name: 'Max Equity',
//             data: max_equity,
//           },
//         ]
//       },
//     },
//   }

//   return {
//     type,
//     height,
//     options,
//     series,
//   }
// }

// LineMulti.value = useLineMulti(props.balanceEquity as any)

// watch([props], async () => {
//   LineMulti.value = reactive(useLineMulti(props.balanceEquity as any))
// })
</script>

<template>
  <!-- <BaseCard class="p-9"> -->
  <!-- Title -->
  <!-- <div class="mb-5">
      <BaseHeading
        as="h3"
        size="md"
        weight="semibold"
        lead="tight"
        class="text-muted-800 dark:text-white"
      >
        <span>Account Balance and Equity</span>
      </BaseHeading>
    </div>
    <AddonApexcharts v-bind="LineMulti" />
  </BaseCard> -->
  <!-- <br /> -->
</template>
