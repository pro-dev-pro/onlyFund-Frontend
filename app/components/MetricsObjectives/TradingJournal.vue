<script setup lang="ts">
// import type { TradingJournal } from '~/types/metrics'
import moment from 'moment'
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import type { MetricsJournal } from '~/types/metrics'

const props = defineProps({
  tradingJournal: {
    type: Array<MetricsJournal>,
    default: [],
  },
})

definePageMeta({
  title: 'Table List',
})

const router = useRouter()
const route = useRoute()
const filter = ref('')
const perPage = ref(5)
let arr: Array<MetricsJournal> = []

const page = computed(() => {
  try {
    return Number.parseInt(route.query.page as string) || 1
  } catch {}
  return 1
})

const filteredData = computed(() => {
  let result = props.tradingJournal
  return result
})

let paginatedData = computed(() => {
  const start = (page.value - 1) * perPage.value
  const end = start + perPage.value
  return filter.value === '' ? filteredData.value.slice(start, end) : arr
})

watch([filter], () => {
  arr = []
  filteredData.value
    .filter((x) => x.ticket?.toString().startsWith(filter.value))
    .forEach((e) => {
      arr.push(e)
    })
})

const totalItems = computed(() => filteredData.value.length)

// function exportToCSV() {
//   let csvContent =
//     'Ticket,Open,Type,Volume,Symbol,Price,SL,TP,Close,Price,Swap,Comm.,Profit,Pips,Duration\n'

//   filteredData.value.forEach((item) => {
//     csvContent += `${item.ticket},${item.open ?.toLocaleString('en-US', {
//       month: 'short',
//       day: '2-digit',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//       second: '2-digit',
//     })},${item.oprType},${item.volume},${item.symbol},${item.closePrice},${
//       item.sl
//     },${item.tp},${item.closeDate?.toLocaleString('en-US', {
//       month: 'short',
//       day: '2-digit',
//       year: 'numeric',
//       hour: '2-digit',
//       minute: '2-digit',
//       second: '2-digit',
//     })},${item.closePrice},${item.swap},${item.comm},${item.profit},${
//       item.pips
//     },${item.duration}\n`
//   })

//   const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' })
//   const link = document.createElement('a')

//   if (link.download !== undefined) {
//     const url = URL.createObjectURL(blob)
//     link.setAttribute('href', url)
//     link.setAttribute('download', 'export.csv')
//     link.style.visibility = 'hidden'
//     document.body.appendChild(link)
//     link.click()
//     document.body.removeChild(link)
//   }
// }
</script>

<template>
  <div>
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter by ticket..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
        <BaseSelect
          v-model="perPage"
          placeholder="Items per page"
          label=""
          :classes="{
            wrapper: 'w-full sm:w-40',
          }"
        >
          <option :value="5">5 per page</option>
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </BaseSelect>
        <!-- <BaseButton color="primary" class="ml-2" @click="exportToCSV">
          Export
        </BaseButton> -->
      </template>
      <div>
        <div v-if="paginatedData.length === 0">
          <!-- Placeholder content -->
        </div>
        <div v-else>
          <div class="w-full">
            <TairoTable shape="rounded">
              <template #header>
                <TairoTableHeading uppercase spaced>Ticket</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Open</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Type</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Volume</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Symbol</TairoTableHeading>
                <!-- <TairoTableHeading uppercase spaced>Price</TairoTableHeading> -->
                <TairoTableHeading uppercase spaced>SL</TairoTableHeading>
                <TairoTableHeading uppercase spaced>TP</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Close</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Price</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Swap</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Comm.</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Profit</TairoTableHeading>
                <!-- <TairoTableHeading uppercase spaced>Pips</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Duration</TairoTableHeading> -->
              </template>
              <TairoTableRow v-for="item in paginatedData" :key="item.ticket">
                <TairoTableCell spaced>{{ item.ticket }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  moment(item.open).format('DD-MM-YYYY HH:mm:ss').toString()
                }}</TairoTableCell>
                <TairoTableCell spaced>{{ item.type }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  parseFloat(item.volume as any).toFixed(2)
                }}</TairoTableCell>
                <TairoTableCell spaced>{{ item.symbol }}</TairoTableCell>
                <!-- <TairoTableCell spaced>{{
                  parseFloat(item.price as any).toFixed(2)
                }}</TairoTableCell> -->
                <TairoTableCell spaced>{{
                  parseFloat(item.sl as any).toFixed(2)
                }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  parseFloat(item.tp as any).toFixed(2)
                }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  moment(item.close).format('DD-MM-YYYY HH:mm:ss').toString()
                }}</TairoTableCell>
                <TairoTableCell spaced>{{ item.price }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  parseFloat(item.swap as any).toFixed(2)
                }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  parseFloat(item.commission as any).toFixed(2)
                }}</TairoTableCell>
                <TairoTableCell spaced>{{
                  parseFloat(item.profit as any).toFixed(2)
                }}</TairoTableCell>
                <!-- <TairoTableCell spaced>{{ item.pips }}</TairoTableCell>
                <TairoTableCell spaced>{{ item.duration }}</TairoTableCell> -->
              </TairoTableRow>
            </TairoTable>
          </div>
          <div class="mt-6">
            <BasePagination
              :total-items="totalItems"
              :item-per-page="perPage"
              :current-page="page"
              shape="curved"
            />
          </div>
        </div>
      </div>
    </TairoContentWrapper>
  </div>
</template>

<style scoped>
/* Estilo del scrollbar horizontal */
.w-full::-webkit-scrollbar {
  height: 8px;
}

.w-full::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}

.w-full::-webkit-scrollbar-thumb:hover {
  background-color: #555;
}
</style>
