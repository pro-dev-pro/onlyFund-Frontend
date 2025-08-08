<script setup lang="ts">
definePageMeta({
  title: 'Commissions Management',
  preview: {
    title: 'Commissions Management',
    description: 'For user commissions views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { Commission, AffiliateCommission } from '~/types/Commission'
import useCommission from '~/composables/commission/useCommission'

const { getCommissionStat, getAffiliateCommission } = useCommission()

const commissions = ref<Commission>(new Commission())
commissions.value = await getCommissionStat()

const affiliates = ref<AffiliateCommission>(new AffiliateCommission())
affiliates.value = await getAffiliateCommission()
</script>

<template>
  <div>
    <!-- Grid -->
    <div class="grid grid-cols-12 gap-6">
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Sales From Affiliates</span>
            </BaseHeading>
            <Icon
              name="ph:shopping-cart-duotone"
              class="text-primary-500 h-7 w-7"
            />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                ${{ commissions.affiliateIncome }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineOne" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Paid in Commissions</span>
            </BaseHeading>
            <Icon name="ph:money-duotone" class="text-success-500 h-7 w-7" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                ${{ commissions.commissionPaid }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineTwo" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Orders Sales from Affiliates</span>
            </BaseHeading>
            <Icon name="ph:package-duotone" class="text-info-500 h-7 w-7" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ commissions.affiliateSales }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineThree" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Abandonned</span>
            </BaseHeading>
            <Icon name="ph:timer-duotone" class="text-danger-500 h-7 w-7" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ commissions.affiliateAbandoned }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineFour" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
    </div>

    <br />
    <!-- Grid -->
    <div class="grid grid-cols-12 gap-6">
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Direct Company Sales</span>
            </BaseHeading>
            <Icon
              name="ph:shopping-cart-duotone"
              class="text-primary-500 h-7 w-7"
            />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                ${{ commissions.directIncome }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineOne" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Income</span>
            </BaseHeading>
            <Icon name="ph:money-duotone" class="text-success-500 h-7 w-7" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                ${{ commissions.propfirmIncome }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineTwo" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Direct Orders</span>
            </BaseHeading>
            <Icon name="ph:package-duotone" class="text-info-500 h-7 w-7" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ commissions.directSales }}
              </span>
            </div>
            <div class="grow"></div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="ptablet:col-span-6 col-span-12 sm:col-span-3">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Abandonned</span>
            </BaseHeading>
            <Icon name="ph:timer-duotone" class="text-danger-500 h-7 w-7" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ commissions.directAbandoned }}
              </span>
            </div>
            <div class="grow">
              <!-- <AddonApexcharts v-bind="sparkLineFour" /> -->
            </div>
          </div>
        </BaseCard>
      </div>
    </div>
    <br />
    <h2>
      <center><b>Best Sellers of The Last Month</b></center>
    </h2>
    <AddonCarouselTeam
      :slides-to-show="commissions.topSeller?.length"
      :slides="commissions.topSeller"
    />
    <br />
    <CommissionAffiliate :affiliate-commission-list="affiliates" />
  </div>
</template>

<style scoped>
.table-props {
  min-height: 250px;
}

.dropdown-container {
  position: absolute;
  vertical-align: middle;
  margin-top: -1.5%;
}

.dropdown-container .dropdown {
  position: fixed;
  z-index: 1000;
  /* Ajusta según sea necesario */
}
</style>
