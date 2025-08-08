<script setup lang="ts">
import debounce from 'lodash/debounce'
import { computed, ref, watch } from 'vue'
import useOrder from '~/composables/order/useOrder'
import type { AffiliateOrders } from '~/types/Order'
import { UserInfo } from '~/types/userInfo'
import { formatPrice } from '~/utils/format-currency'

definePageMeta({
  title: 'Global Affiliate Commission',
  preview: {
    title: 'My Affiliate Commissions',
    description: 'For affiliate commissions views',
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

const { getAllAffiliateOrders, getFilteredAffiliateOrders } = useOrder()
const route = useRoute()
const router = useRouter()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const fromFilter = ref()
const toFilter = ref()
const perPage = ref(10)
const loadingModal = ref(false)

const data = ref({ total: 0, affiliateOrders: [] as AffiliateOrders[] })
// onMounted(async () => {
//   loadingModal.value = true
//   data.value = await defineEventHandler(query)
//   loadingModal.value = false
// })

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  affiliateOrders: AffiliateOrders[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = affiliateOrders.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = affiliateOrders
    .filter((i) => {
      return [i.affiliateUsername, i.customerUsername].some((i) =>
        i?.match(filterRe),
      )
    })
    .slice(offset, offset + perPage)
  return filtered as AffiliateOrders[]
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getAllAffiliateOrders()

  return {
    total: list.length,
    affiliateOrders: filterData(list, filter, page, perPage),
  }
}

const defineEventHandlerFiltered = async (x: any, from: Date, to: Date) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getFilteredAffiliateOrders(from, to)

  return {
    total: list.length,
    affiliateOrders: filterData(list, filter, page, perPage),
  }
}

const isAllVisibleSelected = computed(() => {
  return selected.value.length === data.value.total
})

function toggleAllVisibleSelection() {
  if (isAllVisibleSelected.value) {
    selected.value = []
  } else {
    selected.value =
      data.value.affiliateOrders.map((item: any) => item.id) ?? []
  }
}

// async function selectAllItems() {
//   query.value.perPage = data.value.total
//   const listedAll = await defineEventHandler(query)
//   selected.value = listedAll.affiliateOrders.map((item: any) => item.id) ?? []
// }

const removeDates = () => {
  fromFilter.value = ''
  toFilter.value = ''
  data.value = {
    total: data.value.total,
    affiliateOrders: filterData(
      data.value.affiliateOrders,
      filter.value,
      1,
      perPage.value,
    ),
  }
}

const selected = ref<number[]>([])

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
    data.value = await defineEventHandler(query)
  }
}

const handlePerPageChange = async (newPerPage: number) => {
  perPage.value = newPerPage
  if (query.value) {
    data.value = await defineEventHandler(query)
  }
}

const debouncedHandleSearch = debounce(async () => {
  if (query.value) {
    loadingModal.value = true
    await router.replace({
      query: {
        ...route.query,
        page: '1',
      },
    })
    data.value = await defineEventHandler(query)
    loadingModal.value = false
  }
}, 750)

watch([filter], () => {
  debouncedHandleSearch()
})

watch([page], () => {
  handlePageChange(page.value)
})

watch([perPage], () => {
  handlePerPageChange(perPage.value)
})

onMounted(async () => {
  data.value.affiliateOrders = (await defineEventHandler(query)).affiliateOrders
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

        <BaseButtonIcon
          color="danger"
          @click="removeDates"
          rounded="sm"
          data-nui-tooltip="Clear dates"
        >
          <Icon name="ph:eraser-duotone" class="size-7 me-1" />
        </BaseButtonIcon>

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
          <TairoTable shape="rounded">
            <template #header>
              <!-- <TairoTableHeading uppercase spaced class="p-4">
                <div class="flex items-center">
                  <BaseCheckbox
                    :model-value="isAllVisibleSelected"
                    :indeterminate="
                      selected.length > 0 && !isAllVisibleSelected
                    "
                    name="table-1-main"
                    shape="rounded"
                    class="text-primary-500"
                    @click="toggleAllVisibleSelection"
                  />
                </div>
              </TairoTableHeading> -->
              <TairoTableHeading uppercase spaced>Order ID</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Item</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Account Size</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Total</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Customer</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Paid To</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Paid Percentage</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Commission</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Tier Type</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Level</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Transaction ID</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Date</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Admin Notification</TairoTableHeading
              >
            </template>
            <TairoTableRow
              v-for="item in data.affiliateOrders"
              :key="item.transactionId"
            >
              <!-- <TairoTableCell spaced>
                <div class="flex items-center">
                  <BaseCheckbox
                    v-model="selected"
                    shape="rounded"
                    class="text-primary-500"
                  />
                </div>
              </TairoTableCell> -->
              <TairoTableCell spaced>
                {{ item.orderId }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.items }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ formatPrice(item.accountSize) }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ formatPrice(item.total) }}
              </TairoTableCell>
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <div class="ms-3 leading-none">
                    <h4 class="font-sans text-sm font-medium">
                      {{ item.customerUsername }}
                    </h4>
                    <!-- <p class="text-muted-400 font-sans text-xs">
                      {{ item.customer_mail }}
                    </p> -->
                  </div>
                </div>
              </TairoTableCell>
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <div class="ms-3 leading-none">
                    <h4 class="font-sans text-sm font-medium">
                      {{ item.affiliateUsername }}
                    </h4>
                    <!-- <p class="text-muted-400 font-sans text-xs">
                      {{ item.sponsor_mail }}
                    </p> -->
                  </div>
                </div>
              </TairoTableCell>
              <TairoTableCell spaced> {{ item.percentage }}% </TairoTableCell>
              <TairoTableCell spaced>
                {{ formatPrice(item.commission) }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.tierType }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.level }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.transactionId }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.orderDate }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.adminNotification }}
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
          <div v-if="data?.affiliateOrders.length === 0">
            <BasePlaceholderPage
              title="No matching results"
              subtitle="Looks like we couldn't find your affiliateOrders."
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
