<script setup lang="ts">
import usePriceRates from '~/composables/pricerates/usePriceRates'
import { Pricerates } from '~/types/Pricerates'
import { UserInfo } from '~/types/userInfo'
import { formatPrice } from '~/utils/format-currency'

let editState = true

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

definePageMeta({
  title: 'Onlyfunds - Price Rates',
  preview: {
    title: 'Onlyfunds Price Rates',
    description: 'For create Price Rates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 1,
  },
})

let item = new Pricerates()
const pricerateStore = idsStore()

const {
  getAllPriceRatesList,
  getFilterPriceRatesList,
  deletePriceRates,
  getPriceRatesById,
} = usePriceRates()

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(25)
const data = ref()
const fromFilter = ref()
const toFilter = ref()

const selected = ref<number[]>([])
const scale = ref(1)

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  pricerates: Pricerates[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = pricerates.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = pricerates
    .filter((i) => {
      return [i.membershipName, i.account_size, i.createdBy].some((i) =>
        i?.match(filterRe),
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

  const list = await getAllPriceRatesList()
  return {
    total: list.length,
    pricerates: filterData(list, filter, page, perPage),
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

  const list = await getFilterPriceRatesList(from, to)
  return {
    total: list.length,
    pricerates: filterData(list, filter, page, perPage),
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
    selected.value = data.value.pricerates.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.pricerates.map((item: any) => item.id) ?? []
}

const isModalOpen = ref(false)

function saveId(id: string) {
  pricerateStore.setId(id)
}

function closeModal() {
  isModalOpen.value = false
}
function openModal(pricerates: Pricerates) {
  item = pricerates
  isModalOpen.value = true
}
async function deletePricerate(id: string) {
  const result = await deletePriceRates(id)
  data.value = await defineEventHandler(query)
  isModalOpen.value = false
}

async function selectAll(newValue: boolean) {
  data.value.forEach((item: any) => {
    item.isChecked = newValue
  })
}

let itemView = new Pricerates()

const isViewModalOpen = ref(false)
function closeViewModal() {
  isViewModalOpen.value = false
}
async function updateFilter() {
  data.value = await defineEventHandlerFiltered(
    query as any,
    fromFilter.value as Date,
    toFilter.value as Date,
  )
}

async function viewPriceRate(id: string) {
  itemView = await getPriceRatesById(id)
  isViewModalOpen.value = true
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
</script>
<template>
  <div>
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          color-focus
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter pricerates..."
          class="w-20"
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
          rounded="sm"
          @click="updateFilter"
          data-nui-tooltip="Filter works in inner range of 2 dates"
        >
          <Icon name="ph:funnel-duotone" class="size-7 me-1" />
        </BaseButtonIcon>
      </template>
      <template #right>
        <BaseButtonIcon
          :to="'/admin/pricerates/own'"
          style="margin: 1% 1%"
          shape="curved"
          data-nui-tooltip="Create Price rate "
        >
          <Icon name="ph:file-plus" class="h-5 w-5 text-sky-500" />
        </BaseButtonIcon>
        <BaseSelect
          class="!text-primary-800 dark:!text-primary-300"
          v-model="perPage"
          label=""
          :classes="{ wrapper: 'w-full sm:w-40' }"
        >
          <option :value="5">5 per page</option>
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </BaseSelect>
      </template>
      <div>
        <div v-if="data.total === 0">
          <BasePlaceholderPage
            title="No matching results"
            subtitle="Looks like we couldn't find any matching results for your search terms. Try other search terms."
          >
            <template #image>
              <img
                class="block dark:hidden"
                src="/img/illustrations/placeholders/flat/placeholder-search-1.svg"
                alt="Placeholder image"
              />
              <img
                class="hidden dark:block"
                src="/img/illustrations/placeholders/flat/placeholder-search-1-dark.svg"
                alt="Placeholder image"
              />
            </template>
          </BasePlaceholderPage>
        </div>
        <div v-else>
          <div class="w-full">
            <TairoTable shape="rounded">
              <template #header>
                <TairoTableHeading uppercase spaced class="p-4">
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
                </TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Package Type</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Account Size</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>Price</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Updated At</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Actions</TairoTableHeading>
              </template>
              <TairoTableRow v-if="selected.length > 0">
                <TairoTableCell
                  colspan="9"
                  class="bg-success-100 text-success-700 dark:bg-success-700 dark:text-success-100"
                >
                  You have selected {{ selected.length }} items of the total
                  {{ data?.total }} items.

                  <a
                    href="#"
                    @click="selectAllItems"
                    class="outline-none hover:underline focus:underline"
                    >Click here to everything</a
                  >
                </TairoTableCell>
              </TairoTableRow>
              <TairoTableRow
                v-for="pricerate in data.pricerates"
                :key="pricerate.id"
                shape="straight"
              >
                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <BaseCheckbox
                      v-model="pricerate.isChecked"
                      shape="curved"
                      class="text-primary-500"
                    />
                  </div>
                </TairoTableCell>

                <TairoTableCell spaced>
                  {{ pricerate.membershipName }}
                </TairoTableCell>

                <TairoTableCell spaced>
                  {{ formatPrice(pricerate.account_size) }}
                </TairoTableCell>

                <TairoTableCell spaced>
                  {{ formatPrice(pricerate.price) }}
                </TairoTableCell>

                <TairoTableCell spaced light>
                  {{ pricerate.updatedAt }}
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseTag
                    v-if="pricerate.isActive === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else-if="pricerate.isActive === false"
                    color="danger"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Disabled
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell uppercase spaced>
                  <div class="flex flex-wrap items-center sm:gap-3">
                    <div class="grid grid-cols-3 gap-3">
                      <BaseButtonIcon
                        size="sm"
                        @click="viewPriceRate(pricerate.id)"
                        color="primary"
                        flavor="outline"
                        shape="curved"
                        class="px-3"
                      >
                        <Icon name="ph:eye-duotone" class="min-w-5 h-5" />
                      </BaseButtonIcon>
                      <BaseButtonIcon
                        size="sm"
                        @click="saveId(pricerate.id as any)"
                        :to="'/admin/pricerates/own/' + pricerate.id"
                        color="primary"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:pencil-bold" class="min-w-5 h-5" />
                      </BaseButtonIcon>

                      <BaseButtonIcon
                        size="sm"
                        @click="openModal(pricerate)"
                        color="danger"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:trash-fill" class="min-w-5 h-5" />
                      </BaseButtonIcon>
                    </div>
                  </div>
                </TairoTableCell>
              </TairoTableRow>
            </TairoTable>
          </div>
          <div class="mt-6">
            <BasePagination
              :total-items="data.total ?? 0"
              :item-per-page="perPage"
              :current-page="page"
              shape="curved"
            />
          </div>
        </div>
      </div>
    </TairoContentWrapper>
  </div>

  <!-- Modal component -->
  <TairoModal :open="isModalOpen" size="sm" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Price Rates - Delete
        </h3>

        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div
        class="mx-auto w-full max-w-xs text-center"
        style="align-items: center"
      >
        <div
          class="relative mx-auto mb-1 flex h-24 w-24"
          style="align-items: center"
        >
          <BaseIconBox size="xl" shape="full" flavor="solid" color="danger">
            <Icon name="ph:x-circle-duotone" class="h-12 w-12" />
          </BaseIconBox>
        </div>

        <div
          class="font-alt text-muted-500 dark:text-muted-400 text-center text-sm leading-5"
          style="margin: 2% 2%; align-items: center"
        >
          <div style="color: crimson; font-weight: bolder">
            {{ item.membershipName }} - {{ item.account_size }}
          </div>
          <br />
          Are you sure to delete this type?
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeModal">Decline</BaseButton>

          <BaseButton
            color="primary"
            flavor="solid"
            @click="deletePricerate(item.id)"
            >Accept</BaseButton
          >
        </div>
      </div>
    </template>
  </TairoModal>

  <!-- Modal view component -->
  <TairoModal :open="isViewModalOpen" size="sm" @close="closeViewModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Price Rates - View
        </h3>

        <BaseButtonClose @click="closeViewModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="flex flex-auto">
      <div
        class="mx-auto w-full"
        style="margin: 2% 2%; overflow-y: auto; max-height: 450px"
      >
        <TairoFormGroup>
          <BaseCard style="margin: 2% 0%">
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseInput
                  disabled
                  v-model="itemView.membershipName"
                  label="Package Type"
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseInput
                  disabled
                  v-model="itemView.account_size"
                  label="Account Size"
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseInput disabled v-model="itemView.price" label="Price" />
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  disabled
                  v-model="itemView.updatedAt"
                  label="Updated At"
                />
              </div>
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  disabled
                  v-model="itemView.updatedBy"
                  label="Updated By"
                />
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div
                class="col-span-12 sm:col-span-4"
                style="display: flex; justify-content: bottom; margin-top: 12%"
              >
                <BaseSwitchThin
                  disabled
                  v-model="itemView.isActive"
                  label="Status"
                />
              </div>
            </div>
          </BaseCard>
        </TairoFormGroup>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeViewModal">Close</BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>
