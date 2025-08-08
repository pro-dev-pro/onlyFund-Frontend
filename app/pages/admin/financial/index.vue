<script setup lang="ts">
import { ref } from 'vue'

import useFinancial from '~/composables/financial/useFinancial'
import { Financial } from '~/types/Financial'
import VueDatePicker from '@vuepic/vue-datepicker'
import '@vuepic/vue-datepicker/dist/main.css'
import { formatPrice } from '~/utils/format-currency'

definePageMeta({
  title: 'Financial Reports',
  preview: {
    title: 'Financial Reports',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

const startDate = ref(new Date())
const endDate = ref(new Date())
const { GetMetricByFilter } = useFinancial()
const financialStat = ref<Financial>(new Financial())
const format = 'yyyy/MM/dd'
financialStat.value = await GetMetricByFilter(
  startDate.value.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }),
  endDate.value.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }),
)
async function filterAction() {
  let start = startDate.value.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  let end = endDate.value.toLocaleDateString('en-US', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  })
  financialStat.value = await GetMetricByFilter(start as any, end as any)
}
</script>
<template>
  <div class="grid grid-cols-12 gap-4">
    <!-- Grid column -->

    <div class="ltablet:col-span-9 col-span-12 lg:col-span-9">
      <!-- Inner grid -->

      <BaseCard class="p-4">
        <BaseHeading
          as="h4"
          size="sm"
          weight="semibold"
          lead="tight"
          class="text-muted-800 mb-2 dark:text-white"
          >Date Range</BaseHeading
        >
        <div class="grid grid-cols-12 gap-4">
          <div class="col-span-12 md:col-span-4">
            <VueDatePicker
              v-model="startDate"
              time-picker-inline
              :format="format"
            />
          </div>
          <div class="col-span-12 md:col-span-4">
            <VueDatePicker
              v-model="endDate"
              time-picker-inline
              :format="format"
            />
          </div>
          <div class="col-span-12 md:col-span-4">
            <BaseButton @click="filterAction" color="primary"
              >Filter</BaseButton
            >
          </div>
        </div>
      </BaseCard>
      <br />
      <div class="b-4 grid grid-cols-12 gap-4">
        <!-- Stat tile -->
        <!--Financial Numbers about Primary Income After Fees, Affiliate Payouts, Withdrawals,
                  Refunds - Formula (SUM ALL CHALLENGES SOLD (WITHOUT THE FEE) THEN SUM ALL PAYOUTS (AFF AND TRADING, ALSO REFUNDS IF THERE IS ANY))-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span
                  >Primary Income After Fees, Affiliate Payouts, Withdrawals,
                  Refunds</span
                >
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.primaryIncome as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="b-4 col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Sales Today</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalSalesToday as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Sales This Week</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalSalesWeek as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Sales This Month</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalSalesMonth as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Sales This Year</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totasSalesYear as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Lifetime Sales</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ formatPrice(financialStat.totalSales as any) }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Payments in Fees</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalPaymentsFees as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>

        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Fees Paid to NMI</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalFeesPaidNMI as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>
        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Fees Paid to Crypto Chill</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalFeesPaidCryptoChill as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>
        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Sales coming from Affiliates</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalSalesFromAffiliates as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>
        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Direct Sales from Company</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalDirectSalesCompany as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>
        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Payouts to Affiliates</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalPayoutsAffiliates as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>
        <div class="col-span-12 md:col-span-4">
          <!--Financial Numbers about ????-->
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Payout to Traders</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{
                  formatPrice(financialStat.totalPayoutTraders as any)
                }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
          <!--END of Financial Numbers about ????-->
        </div>

        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Refunds</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.refunds }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Challenges Sold</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.challengesSold }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Challenge Losts</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.challengeLosts }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Funded Accounts Lost</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.fundedAccountsLost }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Passed Challenges</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.activeFundedAccounts }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Active Funded Accounts</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.activeFundedAccounts }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Ongoing Challenges</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.ongoingChallenges }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Total Discount given with coupons</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <span>{{ financialStat.totalDiscountCoupons }}</span>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->

        <!--Financial Numbers about ????-->
        <div v-if="false" class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Trading Payouts per Challenges</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <p>7,549 - Elite</p>
                <p>7,549 - Free</p>
                <p>7,549 - Blitz</p>
                <p>7,549 - Elite</p>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
        <!--Financial Numbers about ????-->
        <div v-if="false" class="col-span-12 md:col-span-4">
          <BaseCard class="p-4">
            <div class="mb-1 flex items-center justify-between">
              <BaseHeading
                as="h5"
                size="sm"
                weight="medium"
                lead="tight"
                class="text-muted-500 dark:text-muted-400"
              >
                <span>Orders Purchases per Challenges</span>
              </BaseHeading>
            </div>
            <div class="mb-2">
              <BaseHeading
                as="h4"
                size="3xl"
                weight="bold"
                lead="tight"
                class="text-muted-800 dark:text-white"
              >
                <p>7,549 - Elite</p>
                <p>7,549 - Free</p>
                <p>7,549 - Blitz</p>
                <p>7,549 - Elite</p>
              </BaseHeading>
            </div>
          </BaseCard>
        </div>
        <!--END of Financial Numbers about ????-->
      </div>
    </div>
  </div>
</template>
<style>
.datepicker-wrapper {
  z-index: 10;
  overflow: hidden;
}
</style>
