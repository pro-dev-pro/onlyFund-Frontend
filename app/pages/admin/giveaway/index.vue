<script setup lang="ts">
import useGiveaway from '~/composables/coupon/useGiveaway'
import usePurchase from '~/composables/purchase/usePurchase'
import { Giveaway } from '~/types/Giveaway'

import type { Pricerates } from '~/types/Pricerates'
import { UserInfo } from '~/types/userInfo'
const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

definePageMeta({
  title: 'Onlyfunds - Giveaway',
  preview: {
    title: 'Onlyfunds Giveaway ',
    description: 'For create Giveaway',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 1,
  },
})

const toaster = useToaster()
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const { getMembershipTypes } = usePurchase()
const {
  getGiveaways,
  getGiveawaysFiltered,
  createMyGiveaway,
  updateMyGiveaway,
  deleteMyGiveaway,
} = useGiveaway()

const { getPriceRatesByType } = usePurchase()

const challenges = await getMembershipTypes()
const priceRates = ref<Pricerates[]>([])
const selectedChallengeAccountSize = ref<string>()
const filter = ref('')
const fromFilter = ref()
const toFilter = ref()
const perPage = ref(25)
const data = ref()
const selected = ref<number[]>([])
const isEditModal = ref(false)
const isManageModal = ref(false)
const islocked = ref(false)

const giveaway = ref<Giveaway>(new Giveaway())
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  giveaways: Giveaway[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = giveaways.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = giveaways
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

  const list = await getGiveaways()
  return {
    total: list.length,
    giveaways: filterData(list, filter, page, perPage),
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

  const list = await getGiveawaysFiltered(from, to)
  return {
    total: list.length,
    giveaways: filterData(list, filter, page, perPage),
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
    selected.value = data.value.giveaways.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.giveaways.map((item: any) => item.id) ?? []
}

function openManageModal() {
  isManageModal.value = true
  if (!isEditModal) {
    giveaway.value = new Giveaway()
  }
}
function closeManageModal() {
  isManageModal.value = false
  isEditModal.value = false
  giveaway.value = new Giveaway()
}

async function validateGiveawayCode(
  code: string,
  idToIgnore?: number,
): Promise<boolean> {
  const giveaways = await getGiveaways()
  return !giveaways.some((item) => item.code === code && item.id !== idToIgnore)
}

async function manage(obj: Giveaway) {
  giveaway.value = obj

  try {
    const rates = await getPriceRatesByType(
      giveaway.value.membershiptypeId as any,
    )
    //Sets the selected accout size base on giveaway price rate id
    selectedChallengeAccountSize.value = rates.filter(
      (priceRate) => priceRate.id === giveaway.value.priceRatesId,
    )[0].account_size

    if (rates && rates.length > 0) {
      priceRates.value = reactive(rates)
    } else {
      console.error('No price rates found for this membership type.')
    }

    console.log('Membership Type ID:', giveaway.value.membershiptypeId)
    console.log('Selected Price Rate ID:', giveaway.value.priceRatesId)
  } catch (error) {
    console.error('Error fetching price rates:', error)
  }

  isEditModal.value = true
  openManageModal()
}

async function updateForm() {
  toaster.clearAll()

  // Validar que el código no exista excluyendo el actual
  const isUnique = await validateGiveawayCode(
    giveaway.value.code,
    giveaway.value.id,
  )
  if (!isUnique) {
    toaster.show({
      title: 'Error',
      message: `The code already exists. Please use a different code.`,
      color: 'danger',
      icon: 'lucide:alert-triangle',
      closable: true,
    })
    return
  }

  giveaway.value.updatedBy = userInfo.username

  const result = await updateMyGiveaway(giveaway.value)

  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  giveaway.value = new Giveaway()
}

async function deleteForm() {
  giveaway.value.updatedBy = userInfo.username

  const result = await deleteMyGiveaway(giveaway.value.id as any)

  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  giveaway.value = new Giveaway()
}

async function submitForm() {
  toaster.clearAll()

  // Validar que el código no exista
  const isUnique = await validateGiveawayCode(giveaway.value.code)
  if (!isUnique) {
    closeManageModal()
    toaster.show({
      title: 'Error',
      message: `The code already exists. Please use a different code.`,
      color: 'danger',
      icon: 'lucide:alert-triangle',
      closable: true,
    })
    return
  }

  giveaway.value.updatedBy = userInfo.username
  giveaway.value.createdBy = userInfo.username

  const result = await createMyGiveaway(giveaway.value)

  data.value = await defineEventHandler(query)
  closeManageModal()

  toaster.show({
    title: 'Success',
    message: 'Giveaway created successfully!',
    color: 'success',
    icon: 'lucide:check-circle',
    closable: true,
  })
}

async function updateFilter() {
  data.value = await defineEventHandlerFiltered(
    query as any,
    fromFilter.value as Date,
    toFilter.value as Date,
  )
}

async function handleChangeMembership(id: string) {
  priceRates.value = reactive(await getPriceRatesByType(id as any))

  if (priceRates.value.length > 0 && !giveaway.value.priceRatesId) {
    giveaway.value.priceRatesId = priceRates.value[0].id
  }
}
watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
</script>

<template>
  <TairoContentWrapper>
    <template #left>
      <BaseInput
        color-focus
        v-model="filter"
        icon="lucide:search"
        placeholder="Filter giveaways..."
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
        v-if="!islocked"
        rounded="lg"
        data-nui-tooltip="Create Giveaway"
        @click="openManageModal"
      >
        <Icon name="ph:plus-circle-bold" class="size-8 text-success-500" />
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
              <TairoTableHeading uppercase spaced type="grow"
                >Name</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Code</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Platform</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Valid From</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Expiration</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Updated At</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Stock</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Status</TairoTableHeading
              >

              <TairoTableHeading uppercase spaced type="stable"
                >Actions</TairoTableHeading
              >
            </template>

            <TairoTableRow v-for="item in data?.giveaways" :key="item.id">
              <TairoTableCell spaced>
                {{ item.name }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.code }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.platform }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.valid_from }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.expiration }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.updatedAt }}
              </TairoTableCell>
              <TairoTableCell spaced>
                <center>
                  {{ item.stock }}
                </center>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.isActive"
                  rounded="md"
                  variant="solid"
                  color="success"
                  >Active</BaseTag
                >
                <BaseTag
                  v-if="!item.isActive"
                  rounded="md"
                  variant="solid"
                  color="danger"
                  >Disable</BaseTag
                >
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseButtonAction
                  v-if="item.orderStatus != 'completed'"
                  muted
                  @click="manage(item)"
                  >Manage
                </BaseButtonAction>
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
  <TairoModal
    :open="isManageModal"
    size="md"
    @close="closeManageModal"
    prevent-close="true"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Giveaway
        </h3>

        <BaseButtonClose @click="closeManageModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="flex flex-auto">
      <TairoFormGroup>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseInput
              class="!text-primary-800 dark:!text-primary-300"
              v-model="giveaway.name"
              label="Name"
              type="text"
              placeholder="Giveaway Name"
            />
          </div>
          <div class="col-span-12 sm:col-span-6">
            <BaseButtonGroup>
              <BaseInput
                class="!text-primary-800 dark:!text-primary-300"
                v-model="giveaway.code"
                type="text"
                placeholder="Giveaway code"
                label="Code"
              />
            </BaseButtonGroup>
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%; margin-top: 6%"
        >
          <div class="col-span-12 sm:col-span-11">
            <BaseTextarea
              class="!text-primary-800 dark:!text-primary-300"
              v-model="giveaway.details"
              label="Details..."
              shape="rounded"
              placeholder="details..."
              label-float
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
              v-model="giveaway.stock"
              type="number"
              step="1"
              label="Stock"
            />
          </div>
        </div>

        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-8">
            <BaseSelect
              v-model="giveaway.membershiptypeId"
              label="Challenge"
              @change="handleChangeMembership(giveaway.membershiptypeId as any)"
            >
              <option
                v-for="challenge in challenges"
                :key="challenge.id"
                :value="challenge.id"
              >
                {{ challenge.type }}
              </option>
            </BaseSelect>
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-8">
            <BaseSelect v-model="giveaway.priceRatesId" label="Account Size">
              <option
                v-for="(price, index) in priceRates"
                :key="price.id"
                :value="price.id"
                :selected="price.account_size === selectedChallengeAccountSize"
              >
                {{ price.account_size }}
              </option>
            </BaseSelect>
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-6">
            <BaseRadio
              v-model="giveaway.platform"
              name="cbox_platform"
              label="Tradelocker"
              value="tl"
            ></BaseRadio>
            <BaseRadio
              v-model="giveaway.platform"
              name="cbox_platform"
              label="MetaTrader 5"
              value="mt5"
            ></BaseRadio>
          </div>
          <div class="col-span-12 sm:col-span-6">
            <!-- <BaseRadio
              v-model="giveaway.platform"
              name="cbox_platform"
              label="MT5 Platform"
              value="mt5"
            ></BaseRadio> -->
          </div>
          <!-- <div class="col-span-12 sm:col-span-6">
            <BaseRadio
              v-model="giveaway.platform"
              name="cbox_platform"
              label="DXTrade Platform"
              value="dxt"
            ></BaseRadio>
          </div> -->
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-6">
            <BaseInput
              class="!text-primary-800 dark:!text-primary-300"
              v-model="giveaway.valid_from"
              type="date"
              label="Valid from"
              placeholder="yyyy-mm-dd"
              date-format="YYYY-MM-DD 00:00:00"
            />
          </div>
          <div class="col-span-12 sm:col-span-6">
            <BaseInput
              class="!text-primary-800 dark:!text-primary-300"
              v-model="giveaway.expiration"
              type="date"
              label="Expiration"
              placeholder="yyyy-mm-dd"
              date-format="YYYY-MM-DD 00:00:00"
            />
          </div>
        </div>
      </TairoFormGroup>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <BaseButtonIcon
          v-if="!isEditModal"
          rounded="full"
          color="info"
          data-nui-tooltip="Save giveaway"
          class="m-1 text-lg"
          @click="submitForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="warning"
          data-nui-tooltip="Update giveaway"
          class="m-1 text-lg"
          @click="updateForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="danger"
          data-nui-tooltip="Delete giveaway"
          class="m-1 text-lg"
          @click="deleteForm"
        >
          <Icon name="ph:trash-duotone" class="size-5" />
        </BaseButtonIcon>
      </div>
    </template>
  </TairoModal>
</template>
