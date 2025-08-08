<script setup lang="ts">
import moment from 'moment'
import { defineProps } from 'vue'
import type { MetricsAccountSummary } from '~/types/metrics'

interface Props {
  accountSummary: MetricsAccountSummary[]
}

const props = defineProps<Props>()

//Grabs all the float numbers and parse them to 2 decimals
</script>

<template>
  <div>
    <BaseCard shape="curved" class="mx-auto w-full p-6">
      <BaseHeading
        as="h4"
        size="sm"
        weight="semibold"
        lead="tight"
        class="mb-2 text-black dark:text-white"
      >
        Account Summary
      </BaseHeading>

      <TairoTable shape="straight" class="scrollable-table-container">
        <template #header>
          <TairoTableHeading uppercase type="stable">Date</TairoTableHeading>
          <TairoTableHeading uppercase type="stable">Trades</TairoTableHeading>
          <TairoTableHeading uppercase type="stable">Lots</TairoTableHeading>
          <TairoTableHeading uppercase type="stable"
            >Commission</TairoTableHeading
          >
          <TairoTableHeading uppercase type="stable">Swap</TairoTableHeading>
          <TairoTableHeading uppercase type="stable">Profit</TairoTableHeading>
          <TairoTableHeading uppercase type="stable">Total</TairoTableHeading>
        </template>

        <TairoTableRow v-for="accSum in accountSummary" :key="accSum.lots">
          <TairoTableCell type="stable"
            >{{ moment(accSum.date).format('DD-MM-YYYY').toString() }}
          </TairoTableCell>
          <TairoTableCell type="stable">{{ accSum.trades }}</TairoTableCell>
          <TairoTableCell type="stable">{{
            accSum.lots.toFixed(2)
          }}</TairoTableCell>
          <TairoTableCell type="stable">{{ accSum.commission }}</TairoTableCell>
          <TairoTableCell type="stable">{{ accSum.swap }}</TairoTableCell>
          <TairoTableCell type="stable">$ {{ accSum.profit }}</TairoTableCell>
          <TairoTableCell type="stable"
            >$
            {{
              //Sum the results
              accSum.total
            }}</TairoTableCell
          >
        </TairoTableRow>
      </TairoTable>
    </BaseCard>
  </div>
</template>

<style scoped>
.scrollable-table-container {
  max-height: 300px;
  overflow-y: auto;
  position: relative;
}

/* Estilo del scrollbar */
.scrollable-table-container::-webkit-scrollbar {
  width: 8px;
}

.scrollable-table-container::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}

.scrollable-table-container::-webkit-scrollbar-thumb:hover {
  background-color: #555;
}

table {
  width: 100%;
  border-collapse: collapse;
}

th,
td {
  padding: 8px;
  border-bottom: 1px solid #ddd;
}

th {
  background-color: #f2f2f2;
  position: sticky;
  top: 0;
  z-index: 1;
}
</style>
