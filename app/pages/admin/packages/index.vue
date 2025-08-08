<script setup lang="ts">
import usePackages from '~/composables/packages/usePackages'
import { Packages, PackagesList } from '~/types/Packages'

definePageMeta({
  title: 'Onlyfunds - Packages',
  preview: {
    title: 'Onlyfunds Packages ',
    description: 'For create Packages',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 1,
  },
})

const router = useRouter()
let editState = true

const {
  getAllPackagesList,
  getFilterPackagesList,
  deletePackages,
  getPackageById,
} = usePackages()

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(25)
const data = ref()
const fromFilter = ref()
const toaster = useToaster()
const toFilter = ref()
let packagesList: PackagesList[] = []

let item = new PackagesList()
let itemView = new Packages()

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
  packagesList: PackagesList[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = packagesList.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = packagesList
    .filter((i) => {
      return [i.name, i.description, i.createdBy].some((i) =>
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

  const list = await getAllPackagesList()
  return {
    total: list.length,
    packages: filterData(list, filter, page, perPage),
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

  const list = await getFilterPackagesList(from, to)
  return {
    total: list.length,
    packages: filterData(list, filter, page, perPage),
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
    selected.value = data.value.packages.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.packages.map((item: any) => item.id) ?? []
}

async function selectAll(newValue: boolean) {
  packagesList.forEach((item) => {
    item.isChecked = newValue
  })
}

const isModalOpen = ref(false)

function closeModal() {
  isModalOpen.value = false
}
function openModal(packages: PackagesList) {
  item = packages
  isModalOpen.value = true
}
async function deleteMembership(id: string) {
  const result = await deletePackages(id)
  console.log(result)
  if (result.error) {
    toaster.show({
      message: 'Error deleting package',
      title: 'Error',
      color: 'danger',
    })
    return
  }
    data.value = await defineEventHandler(query)
    isModalOpen.value = false
}

let features: string[] = []
let icon: string = ''
const isViewModalOpen = ref(false)
function closeViewModal() {
  isViewModalOpen.value = false
}
function openViewModal(packages: Packages) {
  itemView = packages
  features = []
  const feat = JSON.parse(itemView.features as any)

  icon = feat.icon
  for (const f of feat.features) {
    features.push(f)
  }
  isViewModalOpen.value = true
}

async function getMembershipforView(id: string) {
  const response = await getPackageById(id)
  openViewModal(response as Packages)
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
          placeholder="Filter packages..."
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
          :to="'/admin/packages/own'"
          style="margin: 1% 1%"
          shape="curved"
          data-nui-tooltip="Create Membership "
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
                <TairoTableHeading spaced> Name</TairoTableHeading>
                <TairoTableHeading spaced>Public</TairoTableHeading>
                <TairoTableHeading spaced>Verification</TairoTableHeading>
                <TairoTableHeading spaced>Addons</TairoTableHeading>
                <TairoTableHeading spaced>Special</TairoTableHeading>
                <TairoTableHeading spaced>Updated At</TairoTableHeading>
                <TairoTableHeading spaced>Status</TairoTableHeading>
                <TairoTableHeading spaced>Actions</TairoTableHeading>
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
                v-for="packages in data.packages"
                :key="packages.id"
                shape="straight"
              >
                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <BaseCheckbox
                      v-model="packages.isChecked"
                      shape="curved"
                      class="text-primary-500"
                    />
                  </div>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <div>
                    {{ packages.name }}
                  </div>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseTag
                    v-if="packages.isPublic === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else-if="packages.isPublic === false"
                    color="warning"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Hidden
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseTag
                    v-if="packages.asVerification === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else-if="packages.asVerification === false"
                    color="danger"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Disabled
                  </BaseTag>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseTag
                    v-if="packages.asAddons === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else-if="packages.asAddons === false"
                    color="danger"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Disabled
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseTag
                    v-if="packages.isSpecial === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else
                    color="danger"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Disabled
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell spaced>
                  {{ packages.updatedAt }}
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseTag
                    v-if="packages.isActive === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else-if="packages.isActive === false"
                    color="danger"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Disabled
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <div class="flex flex-wrap items-center">
                    <div class="grid grid-cols-3 gap-3">
                      <BaseButtonIcon
                        size="sm"
                        @click="getMembershipforView(packages.id as any)"
                        color="primary"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:eye-duotone" class="h-5 w-5" />
                      </BaseButtonIcon>
                      <BaseButtonIcon
                        size="sm"
                        :to="'/admin/packages/own/' + packages.id"
                        color="primary"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:pencil-bold" class="h-5 w-5" />
                      </BaseButtonIcon>
                      <!-- <BaseButtonIcon
                        size="sm"
                        @click="openModal(packages)"
                        color="danger"
                        flavor="outline"
                        shape="curved"
                      >
                        <Icon name="ph:trash-fill" class="h-5 w-5" />
                      </BaseButtonIcon> -->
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

  <!-- Modal component delete -->
  <TairoModal :open="isModalOpen" size="sm" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Package - Delete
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
          <div style="color: crimson; font-weight: bolder">{{ item.name }}</div>
          <br />
          Are you sure to delete this package?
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
            @click="deleteMembership(item.id as any)"
            >Accept</BaseButton
          >
        </div>
      </div>
    </template>
  </TairoModal>

  <!-- Modal component view -->
  <TairoModal :open="isViewModalOpen" size="xl" @close="closeViewModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Package - {{ itemView.name }}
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
        <BaseTabs
          model-value="package"
          :tabs="[
            { label: 'Package', value: 'package' },
            { label: 'Phases', value: 'phases' },
            { label: 'Features', value: 'features' },
          ]"
        >
          <template #tab="{ activeValue }">
            <p
              v-if="activeValue === 'package'"
              class="font-sans text-sm text-gray-500 dark:text-gray-400"
            >
              <TairoFormGroup>
                <br /><br />
                <div
                  class="grid grid-cols-12 gap-3"
                  style="margin-left: 2%; margin-bottom: 2%"
                >
                  <div class="col-span-12 sm:col-span-8">
                    <BaseTextarea
                      disabled
                      v-model="itemView.description"
                      label="Description"
                      shape="rounded"
                      label-float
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
                      v-model="itemView.isActive"
                      label="Status"
                    />
                  </div>
                  <div class="col-span-12 sm:col-span-4">
                    <BaseSwitchThin
                      disabled
                      v-model="itemView.asVerification"
                      label="Verification"
                    />
                  </div>
                  <div class="col-span-12 sm:col-span-4">
                    <BaseSwitchThin
                      disabled
                      v-model="itemView.asAddons"
                      label="Addons"
                    />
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
              </TairoFormGroup>
            </p>
            <p
              v-else-if="activeValue === 'phases'"
              class="font-sans text-sm text-gray-500 dark:text-gray-400"
            >
              <TairoFormGroup>
                <BaseCard
                  v-for="phase in itemView.phases"
                  :key="phase.id"
                  style="margin: 2% 0%"
                >
                  <div
                    class="grid grid-cols-12 gap-3"
                    style="margin-left: 2%; margin-bottom: 2%"
                  >
                    <div class="col-span-12 sm:col-span-6">
                      <BaseInput disabled v-model="phase.title" label="Title" />
                    </div>
                    <div
                      class="col-span-12 sm:col-span-3"
                      style="
                        display: flex;
                        justify-content: bottom;
                        margin-top: 12%;
                      "
                    >
                      <BaseSwitchThin
                        disabled
                        v-model="phase.asWithdrawable"
                        label="Funded"
                      />
                    </div>
                    <div
                      class="col-span-12 sm:col-span-3"
                      style="
                        display: flex;
                        justify-content: bottom;
                        margin-top: 12%;
                      "
                    >
                      <BaseSwitchThin
                        disabled
                        v-model="phase.asVerification"
                        label="Verification"
                      />
                    </div>
                  </div>

                  <div
                    class="grid grid-cols-12 gap-3"
                    style="margin-left: 4%; margin-bottom: 2%"
                  >
                    <!-- <div class="col-span-12 sm:col-span-6">
                      <span style="font-weight: bolder"
                        >Calculate Days As:
                      </span>
                      <BaseTag
                        v-if="phase.calculated_days_as == '0'"
                        color="success"
                        flavor="pastel"
                        shape="full"
                        class="font-medium"
                      >
                        Traded
                      </BaseTag>

                      <BaseTag
                        v-else-if="phase.calculated_days_as == '1'"
                        color="success"
                        flavor="pastel"
                        shape="full"
                        class="font-medium"
                      >
                        Calendar
                      </BaseTag>
                    </div> -->
                    <div class="col-span-12 sm:col-span-6">
                      <span style="font-weight: bolder"
                        >Calculate Daily Loss From:
                      </span>
                      <BaseTag
                        v-if="phase.calculate_daily_loss == '0'"
                        color="success"
                        flavor="pastel"
                        shape="full"
                        class="font-medium"
                      >
                        Current Balance
                      </BaseTag>

                      <BaseTag
                        v-else-if="phase.calculate_daily_loss == '1'"
                        color="success"
                        flavor="pastel"
                        shape="full"
                        class="font-medium"
                      >
                        Initial Balance
                      </BaseTag>
                    </div>
                  </div>

                  <div
                    class="grid grid-cols-12 gap-3"
                    style="margin-left: 2%; margin-bottom: 2%"
                  >
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.inactivity_days"
                        label="Inactivity Days"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.available_Leverage"
                        label="Leverage"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-3">
                      <BaseInput
                        disabled
                        v-model="phase.min_trading_days"
                        label="Min Trading days"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-3">
                      <BaseInput
                        disabled
                        v-model="phase.max_trading_days"
                        label="Max Trading days"
                      />
                    </div>
                  </div>

                  <div
                    class="grid grid-cols-12 gap-3"
                    style="margin-left: 2%; margin-bottom: 2%"
                  >
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.daily_max_loss"
                        label="Max Day Loss"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.overal_max_loss"
                        label="Max Loss"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.max_positions"
                        label="Max positions"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.max_lots"
                        label="Max Lots"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.profit_target"
                        label="Profit Target"
                      />
                    </div>
                  </div>

                  <div
                    class="grid grid-cols-12 gap-3"
                    style="margin-left: 2%; margin-bottom: 2%"
                  >
                    <div
                      class="col-span-12 sm:col-span-3"
                      style="
                        display: flex;
                        justify-content: bottom;
                        margin-top: 12%;
                      "
                    >
                      <BaseSwitchThin
                        disabled
                        v-model="phase.asScability"
                        label="Scability"
                      />
                    </div>
                    <div
                      v-if="phase.asScability === true"
                      class="col-span-12 sm:col-span-2"
                    >
                      <BaseInput
                        disabled
                        v-model="phase.scalability"
                        label="Scability"
                      />
                    </div>

                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.performance_split_client"
                        label="Client"
                      />
                    </div>
                    <div class="col-span-12 sm:col-span-2">
                      <BaseInput
                        disabled
                        v-model="phase.performance_split_firm"
                        label="Firm"
                      />
                    </div>
                  </div>

                  <div
                    class="grid grid-cols-12 gap-3"
                    style="margin-left: 2%; margin-bottom: 2%"
                  >
                    <div
                      class="col-span-12 sm:col-span-3"
                      style="
                        display: flex;
                        justify-content: bottom;
                        margin-top: 12%;
                      "
                    >
                      <BaseSwitchThin
                        disabled
                        v-model="phase.asRefund"
                        label="Refund"
                      />
                    </div>
                    <div
                      class="col-span-12 sm:col-span-4"
                      style="
                        display: flex;
                        justify-content: bottom;
                        margin-top: 12%;
                      "
                    >
                      <BaseSwitchThin
                        disabled
                        v-model="phase.is_stoploss_required"
                        label="Stoploss Required"
                      />
                    </div>
                    <div
                      class="col-span-12 sm:col-span-4"
                      style="
                        display: flex;
                        justify-content: bottom;
                        margin-top: 12%;
                      "
                    >
                      <BaseSwitchThin
                        disabled
                        v-model="phase.expert_prohibited"
                        label="Expert Prohibited"
                      />
                    </div>
                  </div>
                </BaseCard>
              </TairoFormGroup>
            </p>
            <p
              v-else-if="activeValue === 'features'"
              class="font-sans text-sm text-gray-500 dark:text-gray-400"
            >
              <TairoFormGroup>
                <BaseCard>
                  <div v-for="feats in features" :key="feats.id">
                    <div
                      class="grid grid-cols-12 gap-3"
                      style="margin-left: 2%; margin-bottom: 2%"
                    >
                      <div class="col-span-12 sm:col-span-4">
                        <BaseButtonGroup>
                          <BaseInput
                            disabled
                            v-model="feats.feature"
                            :label="feats.label"
                          />
                          <BaseButtonIcon
                            disabled
                            color="primary"
                            flavor="outline"
                            shape="curved"
                            style="margin-top: 21px"
                          >
                            <Icon
                              style="margin: 0.5% 0.5%"
                              shape="curved"
                              :color="
                                feats.icon == 'check' ? 'success' : 'danger'
                              "
                              :name="
                                feats.icon == 'check'
                                  ? 'ph:check-fat-duotone'
                                  : 'ph:x-bold'
                              "
                              class="h-5 w-5"
                            />
                          </BaseButtonIcon>
                        </BaseButtonGroup>
                      </div>
                    </div>
                  </div>
                </BaseCard>
              </TairoFormGroup>
            </p>
          </template>
        </BaseTabs>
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
