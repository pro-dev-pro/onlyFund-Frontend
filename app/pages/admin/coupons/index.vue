<script setup lang="ts">
import useCoupon from '~/composables/coupon/useCoupon'
import { idsStore } from '~/stores/idsStore'
import { Coupons } from '~/types/Coupons'

const route = useRoute()
const couponStore = idsStore()

definePageMeta({
  title: 'Onlyfunds - Coupons',
  preview: {
    title: 'Onlyfunds Coupons ',
    description: 'For create Coupons',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 1,
  },
})

const { getCoupons, getCouponsFiltered, deleteMyCoupon, getCouponById } =
  useCoupon()

const coupons = ref<Coupons[]>([])
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const fromFilter = ref()
const toFilter = ref()
const perPage = ref(25)
const data = ref()
const coupon = ref<Coupons>(new Coupons())
const isOrderOpen = ref(false)
const selected = ref<number[]>([])

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  coupons: Coupons[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = coupons.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = coupons
    .filter((i) => {
      return [i.code, i.details, i.name, i.createdBy].some((i) =>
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

  const list = await getCoupons()
  return {
    total: list.length,
    coupons: filterData(list, filter, page, perPage),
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

  const list = await getCouponsFiltered(from, to)
  return {
    total: list.length,
    coupons: filterData(list, filter, page, perPage),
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
    selected.value = data.value.coupons.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.coupons.map((item: any) => item.id) ?? []
}

const isModalOpen = ref(false)
function closeModal() {
  isModalOpen.value = false
}

let itemView = new Coupons()

const isViewModalOpen = ref(false)
function closeViewModal() {
  isViewModalOpen.value = false
}
function openViewModal(coup: Coupons) {
  itemView = coup
  isViewModalOpen.value = true
}

async function getCouponsforView(id: string) {
  couponStore.setId(id)
  itemView = await getCouponById(id as any)
  openViewModal(itemView)
}

function saveId(id: string) {
  couponStore.setId(id)
}

async function openModal(coup: Coupons) {
  itemView = coup
  isModalOpen.value = true
}

async function deleteCoupons(id: string) {
  await deleteMyCoupon(id)
  data.value = await defineEventHandler(query)
  isModalOpen.value = false
}

async function updateFilter() {
  data.value = await defineEventHandlerFiltered(
    query as any,
    fromFilter.value as Date,
    toFilter.value as Date,
  )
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
          placeholder="Filter coupons..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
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
        <BaseButtonIcon rounded="sm" @click="updateFilter">
          <Icon name="ph:funnel-duotone" class="size-7 me-1" />
        </BaseButtonIcon>
      </template>
      <template #right>
        <BaseButtonIcon
          :to="'/admin/coupons/own'"
          shape="curved"
          data-nui-tooltip="Create Coupons"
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
                <TairoTableHeading uppercase spaced>Name</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Code</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Percentage</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Valid From</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Expiration</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced type="stable"
                  >Stock</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Actions</TairoTableHeading>
              </template>
              <TairoTableRow v-if="selected.length > 0" :hoverable="false">
                <TairoTableCell
                  colspan="9"
                  class="bg-success-100 text-success-700 dark:bg-success-700 dark:text-success-100 p-4"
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
              <TairoTableRow v-for="item in data.coupons" :key="item.id">
                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <BaseCheckbox
                      v-model="selected"
                      shape="rounded"
                      class="text-primary-500"
                    />
                  </div>
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.name }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.code }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.percentage }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.valid_from }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.expiration }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  <center>
                    {{ item.stock }}
                  </center>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseTag
                    v-if="item.isActive == true"
                    rounded="md"
                    variant="solid"
                    color="success"
                    >Active</BaseTag
                  >
                  <BaseTag
                    v-if="item.isActive == false"
                    rounded="md"
                    variant="solid"
                    color="danger"
                    >Disable</BaseTag
                  >
                </TairoTableCell>

                <TairoTableCell spaced>
                  <div class="flex flex-wrap items-center">
                    <div class="grid grid-cols-3 gap-3">
                      <BaseButtonIcon
                        size="sm"
                        @click="getCouponsforView(item.id as any)"
                        color="primary"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:eye-duotone" class="h-5 w-5" />
                      </BaseButtonIcon>
                      <BaseButtonIcon
                        size="sm"
                        @click="saveId(item.id as any)"
                        :to="'/admin/coupons/own/' + item.id"
                        color="primary"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:pencil-bold" class="h-5 w-5" />
                      </BaseButtonIcon>

                      <BaseButtonIcon
                        size="sm"
                        @click="openModal(item)"
                        color="danger"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:trash-fill" class="h-5 w-5" />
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
          Coupon - Delete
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
            {{ coupon.name }}
          </div>
          <br />
          Are you sure to delete this Coupon?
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
            @click="deleteCoupons(itemView.id as any)"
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
          Coupon - View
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
                  class="!text-primary-800 dark:!text-primary-300"
                  color-focus
                  disabled
                  v-model="itemView.name"
                  label="Name"
                />
              </div>
            </div>
            <br />
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%; margin-top: 4%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseTextarea
                  disabled
                  v-model="itemView.details"
                  label="Details"
                  shape="rounded"
                  label-float
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  color-focus
                  disabled
                  v-model="itemView.code"
                  label="Code"
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-6">
                <BaseButtonGroup>
                  <BaseInput
                    class="!text-primary-800 dark:!text-primary-300"
                    color-focus
                    disabled
                    v-model="itemView.stock"
                    label="Stock"
                  />
                  <BaseButtonIcon
                    style="margin-top: 13%"
                    shape="curved"
                    color="primary"
                  >
                    <Icon name="ph:stack-bold" class="h-6 w-6" />
                  </BaseButtonIcon>
                </BaseButtonGroup>
              </div>
              <div class="col-span-12 sm:col-span-6">
                <BaseButtonGroup>
                  <BaseInput
                    class="!text-primary-800 dark:!text-primary-300"
                    disabled
                    v-model="itemView.percentage"
                    label="Percentage"
                  />
                  <BaseButtonIcon
                    style="margin-top: 13%"
                    shape="curved"
                    color="primary"
                  >
                    <Icon name="ph:percent-bold" class="h-6 w-6" />
                  </BaseButtonIcon>
                </BaseButtonGroup>
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  disabled
                  v-model="itemView.valid_from"
                  label="Valid From"
                />
              </div>
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  disabled
                  v-model="itemView.expiration"
                  label="Expiration"
                />
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-8">
                <BaseSwitchThin
                  disabled
                  v-model="itemView.sharedCommision"
                  label="Shared Commision"
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseSwitchThin
                  disabled
                  v-model="itemView.isPublic"
                  label="is Public"
                />
              </div>
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  disabled
                  v-model="itemView.updatedAt"
                  label="Updated At"
                />
              </div>
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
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
