<script setup lang="ts">
import debounce from 'lodash/debounce'
import { computed, ref, watch } from 'vue'
import useOrder from '~/composables/order/useOrder'
import type { OverpaymentOrders } from '~/types/Order'
import { UserInfo } from '~/types/userInfo'
import { formatPrice } from '~/utils/format-currency'

definePageMeta({
  title: 'Overpayment Commission',
  preview: {
    title: 'My Overpayment Commissions',
    description: 'For affiliate commissions overpayment views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const toast = reactive({
  title: 'Warning',
  message: '',
  color: 'warning',
  icon: 'lucide:triangle-alert',
  closable: true,
})

const toaster = useToaster()
const showToast = (x: string) => {
  toaster.show({
    title: toast.title,
    message: x,
    color: 'warning',
    icon: toast.icon,
    closable: true,
  })
}

const { getOverpaymentOrders,
  getFilteredOverpaymentOrders,
  getOverpaymentOrdersBySearch } = useOrder()
const route = useRoute()
const page = computed(() => Number.parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const fromFilter = ref()
const toFilter = ref()
const perPage = ref(10)
const loadingModal = ref(false)

const data = ref({ total: 0, overpaymentOrders: [] as OverpaymentOrders[] })
const router = useRouter()
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  orders: OverpaymentOrders[],
  page: number,
  perPage: number,
) {
  const offset = (page - 1) * perPage
  const list = orders.slice(offset, offset + perPage)
  return list
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = Number.parseInt((query.value.perPage as string) || '5', 10)
  const page = Number.parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  if (filter !== '') {
    const list = await getOverpaymentOrdersBySearch(filter)
    return {
      total: list.length,
      overpaymentOrders: filterData(list, page, perPage),
    }
  }

  const list = await getOverpaymentOrders()

  return {
    total: list.length,
    overpaymentOrders: filterData(list, page, perPage),
  }
}

const defineEventHandlerFiltered = async (x: any, from: Date, to: Date) => {
  const query = x
  const perPage = Number.parseInt((query.value.perPage as string) || '5', 10)
  const page = Number.parseInt((query.value.page as string) || '1', 10)

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getFilteredOverpaymentOrders(from, to)

  return {
    total: list.length,
    overpaymentOrders: filterData(list, page, perPage),
  }
}

data.value = await defineEventHandler(query)

const removeDates = async () => {
  fromFilter.value = ''
  toFilter.value = ''
  loadingModal.value = true
  data.value = await defineEventHandler(query)
  loadingModal.value = false
}

async function updateFilter() {
  if (!fromFilter.value) {
    showToast('Please fill the FROM date to proceed!')
    return
  }
  if (!toFilter.value) {
    showToast('Please fill the TO date to proceed!')
    return
  }
  if (fromFilter.value > toFilter.value) {
    showToast('FROM date cannot be greater than TO date!')
    return
  }
  loadingModal.value = true
  data.value = await defineEventHandlerFiltered(
    query as any,
    fromFilter.value as Date,
    toFilter.value as Date,
  )
  loadingModal.value = false
}

const handlePageChange = async (newPage: number) => {
  query.value.page = newPage
  if (query.value) {
    loadingModal.value = true
    data.value = await defineEventHandler(query)
    loadingModal.value = false
  }
}

const handlePerPageChange = async (newPerPage: number) => {
  perPage.value = newPerPage
  if (query.value) {
    loadingModal.value = true
    data.value = await defineEventHandler(query)
    loadingModal.value = false
  }
}

const debouncedHandleSearch = debounce(async () => {
  if (query.value) {
    loadingModal.value = true
    await router.replace({
      query: {
        ...route.query,
        page: '1'
      }
    })
    query.value.page = 1
    data.value = await defineEventHandler(query)
    loadingModal.value = false
  }
}, 1000)

watch([filter], () => {
  debouncedHandleSearch()
})

watch([page], () => {
  handlePageChange(page.value)
})

watch([perPage], () => {
  handlePerPageChange(perPage.value)
})

</script>

<template>
  <div>
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          class="!text-primary-800 dark:!text-primary-300"
          color-focus
          icon="lucide:search"
          placeholder="Filter users..."
        />
        <BaseInput
          class="mb-5"
          color-focus
          v-model="fromFilter"
          type="date"
          label="From"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseInput
          class="mb-5"
          color-focus
          v-model="toFilter"
          type="date"
          label="To"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseButton color="danger" @click="removeDates">
          <span>Clear Dates</span>
          <Icon name="ph:eraser-duotone" class="size-7 me-1" />
        </BaseButton>
        <BaseButtonIcon
          rounded="sm"
          @click="updateFilter"
          data-nui-tooltip="Filter works in inner range of 2 dates"
        >
          <Icon name="ph:funnel-duotone" class="size-7 me-1" />
        </BaseButtonIcon>
      </template>
      <template #right>
        <BaseSelect
          v-model="perPage"
          label=""
          :classes="{
            wrapper: 'w-full sm:w-43',
          }"
        >
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </BaseSelect>
      </template>
      <div>
        <div class="w-full">
          <TairoTable shape="rounded" class="master-table">
            <template #header>
              <TairoTableHeading uppercase spaced >Order ID</TairoTableHeading>
              <TairoTableHeading uppercase spaced >Item</TairoTableHeading>
              <TairoTableHeading uppercase spaced >Account Size</TairoTableHeading>
              <TairoTableHeading uppercase spaced >Total</TairoTableHeading>
              <TairoTableHeading uppercase spaced >Customer</TairoTableHeading>
              <TairoTableHeading uppercase spaced >Transactions</TairoTableHeading>
            </template>
            <TairoTableRow
              v-for="item in data.overpaymentOrders"
              :key="item.orderId"
              class="hover:bg-muted-50 dark:hover:bg-muted-800 transition-colors duration-200 text-center"
            >
              <TairoTableCell spaced class="py-4 font-medium text-center">{{ item.orderId }}</TairoTableCell>
              <TairoTableCell spaced class="py-4 text-center">{{ item.items }}</TairoTableCell>
              <TairoTableCell spaced class="py-4 text-center">{{ formatPrice(item.accountSize) }}</TairoTableCell>
              <TairoTableCell spaced class="py-4 text-center">{{ formatPrice(item.total) }}</TairoTableCell>
              <TairoTableCell spaced class="py-4">
                <h4 class="text-sm font-medium text-center">{{ item.customerUsername }}</h4>
              </TairoTableCell>
              <TairoTableCell spaced class="py-4">
                <TairoTable shape="straight">
                  <template #header>
                    <TairoTableHeading uppercase spaced class="bg-muted-50 dark:bg-muted-800 text-xs font-semibold py-3">Paid To</TairoTableHeading>
                    <TairoTableHeading uppercase spaced class="bg-muted-50 dark:bg-muted-800 text-xs font-semibold py-3">Paid Percentage</TairoTableHeading>
                    <TairoTableHeading uppercase spaced class="bg-muted-50 dark:bg-muted-800 text-xs font-semibold py-3">Commission</TairoTableHeading>
                    <TairoTableHeading uppercase spaced class="bg-muted-50 dark:bg-muted-800 text-xs font-semibold py-3">Tier Type</TairoTableHeading>
                    <TairoTableHeading uppercase spaced class="bg-muted-50 dark:bg-muted-800 text-xs font-semibold py-3">Level</TairoTableHeading>
                    <TairoTableHeading uppercase spaced class="bg-muted-50 dark:bg-muted-800 text-xs font-semibold py-3">Admin Notification</TairoTableHeading>
                  </template>
                  <TairoTableRow
                    v-for="transaction in item.transactions"
                    :key="transaction.affiliateUsername"
                    class="hover:bg-muted-50 dark:hover:bg-muted-800 transition-colors duration-200"
                  >
                    <TairoTableCell spaced class="text-sm py-2 text-center">{{ transaction.affiliateUsername }}</TairoTableCell>
                    <TairoTableCell spaced class="text-sm py-2 text-center">{{ transaction.percentage }}%</TairoTableCell>
                    <TairoTableCell spaced class="text-sm py-2 text-center">{{ formatPrice(transaction.commission) }}</TairoTableCell>
                    <TairoTableCell spaced class="text-sm py-2 text-center">{{ transaction.tierType }}</TairoTableCell>
                    <TairoTableCell spaced class="text-sm py-2 text-center">{{ transaction.level }}</TairoTableCell>
                    <TairoTableCell spaced class="text-sm py-2 text-center">{{ transaction.adminNotification }}</TairoTableCell>
                  </TairoTableRow>
                </TairoTable>
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
          <div v-if="data?.total === 0">
            <BasePlaceholderPage
              title="No matching results"
              subtitle="Looks like we couldn't find any affiliate overpayments!"
            >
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
          </div>
        </div>
        <div class="mt-6">
          <BasePagination
            :total-items="data.total ?? 0"
            :item-per-page="perPage"
            :current-page="page"
            shape="curved"
            @update:current-page="handlePageChange"
            @update:item-per-page="handlePerPageChange"
          />
        </div>
      </div>
    </TairoContentWrapper>
  </div>
  <LoadingModal v-if="loadingModal"></LoadingModal>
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