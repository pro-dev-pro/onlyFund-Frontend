<script setup lang="ts">
import useOrder from '~/composables/order/useOrder'
import type { Order } from '~/types/Order'
import { UserInfo } from '~/types/userInfo'
definePageMeta({
  title: 'Your Invoices',
  preview: {
    title: 'Download your invoices',
    description: 'Invoices list',
    categories: ['invoices', 'lists'],
    src: '/img/screens/layouts-list-flex-1.png',
    srcDark: '/img/screens/layouts-list-flex-1-dark.png',
    order: 41,
  },
})

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const selected = ref<number[]>([])
const router = useRouter()
const { getOrdersByUserName, downloadInvoice } = useOrder()
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  orders: Order[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = orders.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = orders
    .filter((i) => {
      return [i.items, i.trasactionId, i.createdBy, i.paymentId].some(
        (i) => i?.match(filterRe),
      )
    })
    .slice(offset, offset + perPage)
  return filtered
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getOrdersByUserName(userInfo.username as any)
  return {
    total: list.length,
    orders: filterData(list, filter, page, perPage),
  }
}

data.value = await defineEventHandler(query)

const isAllVisibleSelected = computed(() => {
  return selected.value.length === data.value.total
})

function toggleAllVisibleSelection() {
  if (isAllVisibleSelected.value) {
    selected.value = []
  } else {
    selected.value = data.value.orders.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.orders.map((item: any) => item.id) ?? []
}

async function download(seq: any) {
  const result: File = await downloadInvoice(seq)
  const blob = new Blob([result], { type: result.type })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = seq + '_invoice.pdf'
  a.click()
  window.URL.revokeObjectURL(url)
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
function statusColor(itemStatus: string) {
  switch (itemStatus) {
    case 'approved':
      return 'success'
    case 'pending':
      return 'warning'
    case 'rejected':
      return 'danger'
    default:
      break
  }
}
</script>

<template>
  <div>
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          class="!text-primary-800 dark:!text-primary-300"
          icon="lucide:search"
          placeholder="Filter invoices..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <div>
        <div v-if="data?.total === 0">
          <BasePlaceholderPage
            title="No matching results"
            subtitle="Looks like we couldn't find invoices of you."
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
        <div v-else class="space-y-2 pt-6">
          <TransitionGroup
            enter-active-class="transform-gpu"
            enter-from-class="opacity-0 -translate-x-full"
            enter-to-class="opacity-100 translate-x-0"
            leave-active-class="absolute transform-gpu"
            leave-from-class="opacity-100 translate-x-0"
            leave-to-class="opacity-0 -translate-x-full"
          >
            <FlexTableRow
              v-for="(item, index) in data?.orders"
              :key="index"
              shape="rounded"
              spaced
            >
              <template #start>
                <FlexTableStart
                  label="invoice"
                  :hide-label="index > 0"
                  :title="item.trasactionId"
                  :subtitle="item.items"
                />
              </template>
              <template #end>
                <FlexTableCell
                  label="date"
                  :hide-label="index > 0"
                  class="w-full sm:w-40"
                >
                  <span
                    class="text-muted-500 dark:text-muted-400 font-sans text-sm"
                  >
                    {{ item.createdAt }}
                  </span>
                </FlexTableCell>
                <FlexTableCell
                  label="status"
                  :hide-label="index > 0"
                  class="w-full sm:w-16"
                >
                  <BaseTag
                    :color="statusColor(item.status)"
                    shape="full"
                    flavor="pastel"
                    size="sm"
                    class="capitalize"
                  >
                    {{ item.orderStatus }}
                  </BaseTag>
                </FlexTableCell>
                <FlexTableCell
                  label="Final Amount"
                  :hide-label="index > 0"
                  class="w-full sm:w-40"
                >
                  <span
                    class="text-muted-500 dark:text-muted-400 font-sans text-sm"
                  >
                    {{ item.total }}
                  </span>
                </FlexTableCell>
                <FlexTableCell
                  label="Payment Method"
                  :hide-label="index > 0"
                  class="w-full sm:w-40"
                >
                  <span
                    class="text-muted-500 dark:text-muted-400 font-sans text-sm"
                  >
                    {{ item.paymentMethod }}
                  </span>
                </FlexTableCell>

                <FlexTableCell label="action" :hide-label="index > 0">
                  <BaseButtonIcon
                    v-if="item.asInvoice == true"
                    rounded="md"
                    color="info"
                    @click="download(item.trasactionId)"
                    data-nui-tooltip="Download Invoice"
                  >
                    <Icon name="ph:download-simple-bold" class="size-3"></Icon>
                  </BaseButtonIcon>
                </FlexTableCell>
              </template>
            </FlexTableRow>
          </TransitionGroup>
        </div>
        <div v-if="data?.total !== 0" class="mt-4">
          <BasePagination
            :total-items="data?.total ?? 0"
            :item-per-page="perPage"
            :current-page="page"
            shape="curved"
          />
        </div>
      </div>
    </TairoContentWrapper>
  </div>
</template>
