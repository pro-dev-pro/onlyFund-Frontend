<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid'
import useCommission from '~/composables/commission/useCommission'
import useTierGroup from '~/composables/commission/useTierGroup'
import useGlobalSettings from '~/composables/globalsetting/useGlobalSettings'
import type { TierView } from '~/types/Commission'
import { Tier, TierEdit } from '~/types/Commission'
import type { PropSettings } from '~/types/Settings'
import { UserInfo } from '~/types/userInfo'

const {
  getComTier,
  updateComTier,
  createComTier,
  deletComTier,
  getComTierbyGroup,
  deletComTierAll,
} = useCommission()

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getGlobalSettingsByProperty } = useGlobalSettings()
const globalTierConfig: PropSettings = await getGlobalSettingsByProperty('tier')

const globalAmountConfig: PropSettings =
  await getGlobalSettingsByProperty('amount')

const { getTierGroups } = useTierGroup()
const tiergroups = await getTierGroups()

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const isEditModal = ref(false)
const isEmptyGroup = ref(false)
const isManageModal = ref(false)
const isTierlocked = ref(false)
const isAmountlocked = ref(false)
const isWarning = ref(false)
const isWarningZero = ref(false)
const isWarningMin = ref(false)
const isWarningMax = ref(false)

const tierList: Ref<Tier[]> = ref([])
const tier = ref<Tier>(new Tier())
const tierEdit = ref<TierEdit>(new TierEdit())
const tiertype = ref<number>(0)

const selected = ref<number[]>([])
const globalTierPercentage = ref(0)
const globalAmountPercentage = ref(0)
const globalName = ref('')
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  tier: TierView[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = tier.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = tier
    .filter((i) => {
      return [i.name, i.group].some((i) => i?.match(filterRe))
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

  const list = await getComTier()
  let tier = 0
  let amount = 0
  list.forEach((x) => {
    if (x.type == 0) {
      globalTierPercentage.value += parseFloat(x.percentage as any)
      tier += 1
    }
    if (x.type == 1) {
      globalAmountPercentage.value += parseFloat(x.percentage as any)
      amount += 1
    }
  })

  if (tier >= Number(globalTierConfig.tier)) {
    isTierlocked.value = true
  }

  if (amount >= Number(globalAmountConfig.amount)) {
    isAmountlocked.value = true
  }

  return {
    total: list.length,
    tier: filterData(list, filter, page, perPage),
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
    selected.value = data.value.tier.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.tier.map((item: any) => item.id) ?? []
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})

async function closeManageModal() {
  tier.value = new Tier()
  tierList.value = []
  isManageModal.value = false
  isEditModal.value = false
  isWarning.value = false
  isWarningMin.value = false
  isWarningMax.value = false
  isWarningZero.value = false
  globalAmountPercentage.value = 0
  globalTierPercentage.value = 0
  data.value = await defineEventHandler(query)
  tier.value = new Tier()
}

function openManageModal() {
  updateTierPer()

  isManageModal.value = true
  if (!isEditModal) {
    tier.value = new Tier()
  }
}

function getCurrentDay(): string {
  const today = new Date()
  const day = today.getDate()
  return day.toString()
}

let currentDay = getCurrentDay()

async function manage(groupId: string, name: string) {
  tier.value = new Tier()

  isWarning.value = false
  tierList.value = []
  tierEdit.value = await getComTierbyGroup(groupId, name)
  tierList.value = tierEdit.value.tier as any
  globalName.value = tierEdit.value.name
  tier.value.name = name
  tier.value.groupId = tierEdit.value.id as any
  tier.value.resetCycleDay = tierEdit.value.tier[0].resetCycleDay
  tiertype.value = tierEdit.value.tier[0].tierType as any
  tier.value.minWithdrawalAmount = tierEdit.value.tier[0]
    .minWithdrawalAmount as any
  tier.value.withdrawalDay = tierEdit.value.tier[0].withdrawalDay as any

  isEditModal.value = true
  openManageModal()
}

async function deleteTier(id: string) {
  const index = tierList.value.findIndex((x) => x.id === id)
  if (index !== -1) {
    tierList.value.splice(index, 1)
  }
  if (isEditModal.value == true) {
    await deletComTier(id)
  }
}

async function updateForm() {
  if (tier.value.tierType == 0) {
    if (globalTierPercentage.value + (tier.value.percentage as any) > 100) {
      isWarning.value == true
      return
    }
  }
  if (tier.value.tierType == 1) {
    if (globalAmountPercentage.value + (tier.value.percentage as any) > 100) {
      isWarning.value == true
      return
    }
  }
  tier.value.updatedBy = userInfo.username as any

  tierList.value.forEach(async (x, i) => {
    x.updatedBy = userInfo.username as any
    x.createdBy = userInfo.username as any
    x.groupId = tier.value.groupId
    x.name = tier.value.name
    x.tierType = tiertype.value
    x.maxAmount = tierList.value[i].maxAmount
    x.minAmount = tierList.value[i].minAmount
    x.minOrder = tierList.value[i].minOrder
    x.maxOrder = tierList.value[i].maxOrder
    x.withdrawalDay = tier.value.withdrawalDay
    x.minWithdrawalAmount = tier.value.minWithdrawalAmount
    x.resetCycleDay = tier.value.resetCycleDay
  })

  tier.value.updatedBy = userInfo.username as any

  const result = await updateComTier(tierList.value as any)
  globalAmountPercentage.value = 0
  globalTierPercentage.value = 0
  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  isWarning.value = false
  tier.value = new Tier()
}

async function deleteTierAll(tiers: Tier) {
  const result = await deletComTierAll(tiers.groupId as any, globalName.value)
  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  tier.value = new Tier()
}

async function addTier() {
  let item = new Tier()
  if (tierList.value.length == 0) {
    item.tierType = tiertype.value
    item.id = uuidv4()
  }
  item.id = uuidv4()
  tierList.value.push(item)
}

async function submitForm() {
  tier.value.updatedBy = userInfo.username as any
  tier.value.createdBy = userInfo.username as any

  tierList.value.forEach(async (x) => {
    x.updatedBy = userInfo.username as any
    x.createdBy = userInfo.username as any
    x.groupId = tier.value.groupId
    x.name = tier.value.name
    x.tierType = tiertype.value
    x.minWithdrawalAmount = tier.value.minWithdrawalAmount
    x.withdrawalDay = tier.value.withdrawalDay
    x.resetCycleDay = tier.value.resetCycleDay
  })

  tierList.value.forEach(async (x, i) => {
    isWarningMin.value = false
    isWarningMax.value = false
    isWarningZero.value = false

    if (i > 0) {
      if (
        tierList.value[i].minOrder > 0 ||
        tierList.value[i].maxOrder > 0 ||
        tierList.value[i].percentage > 0
      ) {
        if (tierList.value[i].minOrder < tierList.value[i - 1].maxOrder) {
          isWarningMin.value = true
          isWarningMax.value = false
          isWarningZero.value = false
          return
        }
        if (tierList.value[i].minOrder > tierList.value[i].maxOrder) {
          isWarningMin.value = false
          isWarningMax.value = true
          isWarningZero.value = false
          return
        }
      } else {
        isWarningMin.value = false
        isWarningMax.value = false
        isWarningZero.value = true
        return
      }
    }
  })

  if (
    isWarningMin.value == true ||
    isWarningMax.value == true ||
    isWarningZero.value == true
  ) {
    return
  }
  await createComTier(tierList.value)
  closeManageModal()
}

async function updateTierPer() {
  if (tier.value.tierType == 0) {
    tier.value.percentage = 100 / parseInt(globalTierConfig.tier as any)
  }
  if (tier.value.tierType == 1) {
    tier.value.percentage = 100 / parseInt(globalAmountConfig.amount as any)
  }
}
</script>
<template>
  <TairoContentWrapper>
    <template #left>
      <BaseInput
        v-model="filter"
        class="!text-primary-800 dark:!text-primary-300"
        color-focus
        icon="lucide:search"
        placeholder="Filter Tiers..."
        :classes="{
          wrapper: 'w-full sm:w-auto',
        }"
      />
    </template>
    <template #right>
      <BaseButtonIcon
        @click="openManageModal"
        rounded="lg"
        data-nui-tooltip="Create Tier"
      >
        <Icon name="ph:plus-circle-bold" class="size-8 text-success-500" />
      </BaseButtonIcon>
      <BaseSelect
        class="!text-primary-800 dark:!text-primary-300"
        v-model="perPage"
        label=""
        :classes="{
          wrapper: 'w-full sm:w-40',
        }"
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
              <TairoTableHeading uppercase spaced>Group</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Name</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Tiers</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Type</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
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
            <TairoTableRow v-for="item in data?.tier" :key="item.id">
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
                {{ item.group }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.name }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.tiers }}
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.type == 0"
                  color="warning"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Order Qty
                </BaseTag>
                <BaseTag
                  v-if="item.type == 1"
                  color="warning"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Amount
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.isActive == false"
                  color="danger"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Disabled
                </BaseTag>
                <BaseTag
                  v-if="item.isActive == true"
                  color="success"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Active
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseButtonAction @click="manage(item.id, item.name)" muted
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
    size="xl"
    @close="closeManageModal"
    prevent-close="true"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          TIER
        </h3>

        <BaseButtonClose @click="closeManageModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="flex flex-auto">
      <TairoFormGroup>
        <div
          class="grid grid-cols-1 gap-1"
          style="margin-left: 1%; margin-bottom: 1%"
        >
          <BaseMessage type="warning" v-if="isWarning == true">
            The tier percentage cannot exceed 100% between all levels!
          </BaseMessage>
        </div>

        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseSelect
              v-model="tier.groupId"
              label="Group"
              :disabled="isEditModal"
            >
              <option
                v-for="item in tiergroups"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </option>
            </BaseSelect>
          </div>
          <div class="col-span-12 sm:col-span-6">
            <BaseInput
              v-model="tier.name"
              label="Name"
              type="text"
              placeholder="Tier"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-6">
            <BaseSelect
              class="mb-1"
              :disabled="isEditModal"
              v-model="tiertype"
              rounded="none"
              label="Tier Type"
            >
              <option value="0" selected>Orders</option>
              <option value="1">Amount</option>
            </BaseSelect>
          </div>
          <div class="col-span-12 sm:col-span-5">
            <BaseInput
              color-focus
              v-model="tier.minWithdrawalAmount"
              label="Min Withdrawal Amount"
              step="0.01"
              type="number"
              placeholder="0.00"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-6">
            <BaseInput
              v-model="currentDay"
              size="md"
              rounded="md"
              label="Current Day"
              disabled
            >
            </BaseInput>
          </div>
          <div class="col-span-12 sm:col-span-2">
            <BaseSelect
              v-model="tier.withdrawalDay"
              rounded="md"
              type="number"
              label="Withdrawal Day"
            >
              <option value="1">1</option>
              <option value="2">2</option>
              <option value="3">3</option>
              <option value="4">4</option>
              <option value="5">5</option>
              <option value="6">6</option>
              <option value="7">7</option>
              <option value="8">8</option>
              <option value="9">9</option>
              <option value="10">10</option>
              <option value="11">11</option>
              <option value="12">12</option>
              <option value="13">13</option>
              <option value="14">14</option>
              <option value="15">15</option>
              <option value="16">16</option>
              <option value="17">17</option>
              <option value="18">18</option>
              <option value="19">19</option>
              <option value="20">20</option>
              <option value="21">21</option>
              <option value="22">22</option>
              <option value="23">23</option>
              <option value="24">24</option>
              <option value="25">25</option>
              <option value="26">26</option>
              <option value="27">27</option>
              <option value="28">28</option>
              <option value="29">29</option>
              <option value="30">30</option>
              <option value="31">31</option>
            </BaseSelect>
          </div>
          <div class="col-span-12 sm:col-span-3">
            <BaseInput
              v-model="tier.resetCycleDay"
              size="md"
              rounded="md"
              label="Reset Cycle Day"
            >
            </BaseInput>
          </div>
        </div>
        <div class="col-span-12 sm:col-span-12">
          <TairoTable shape="straight" class="scrollable-table-container">
            <template #header>
              <TairoTableHeading uppercase spaced>Percentage</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Alt. Percentage</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Options</TairoTableHeading>
              <TairoTableHeading uppercase spaced>
                <BaseButtonIcon
                  @click="addTier"
                  rounded="lg"
                  data-nui-tooltip="Add tier"
                  data-nui-tooltip-position="left"
                  data-nui-tooltip-color="primary"
                >
                  <Icon
                    name="ph:plus-circle-bold"
                    class="size-4 text-success-500"
                  />
                </BaseButtonIcon>
              </TairoTableHeading>
            </template>
            <TairoTableRow v-for="item in tierList" :key="item.id">
              <TairoTableCell spaced>
                <BaseInput
                  v-model="item.percentage"
                  label=""
                  step="0.01"
                  type="number"
                />
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseInput
                  v-model="item.altPercentage"
                  label=""
                  step="0.01"
                  type="number"
                />
              </TairoTableCell>

              <TairoTableCell spaced>
                <div v-if="tiertype == 0" class="grid grid-cols-12 gap-3">
                  <div class="col-span-12 sm:col-span-6">
                    <BaseInput
                      v-model="item.minOrder"
                      label=""
                      step="1"
                      type="number"
                    />
                  </div>
                  <div class="col-span-12 sm:col-span-6">
                    <BaseInput
                      v-model="item.maxOrder"
                      label=""
                      step="1"
                      type="number"
                    />
                  </div>
                </div>
                <div v-if="tiertype == 1" class="grid grid-cols-12 gap-3">
                  <div class="col-span-12 sm:col-span-6">
                    <BaseInput
                      v-model="item.minAmount"
                      label=""
                      step="0.01"
                      type="number"
                      placeholder="Amount"
                    />
                  </div>
                  <div class="col-span-12 sm:col-span-6">
                    <BaseInput
                      v-model="item.maxAmount"
                      label=""
                      step="0.01"
                      type="number"
                      placeholder="Amount"
                    />
                  </div>
                </div>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseButtonIcon
                  @click="deleteTier(item.id as any)"
                  rounded="lg"
                  data-nui-tooltip="Delete tier"
                >
                  <Icon
                    name="ph:trash-duotone"
                    class="size-4 text-danger-500"
                  />
                </BaseButtonIcon>
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
        </div>
      </TairoFormGroup>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4">
        <BaseMessage type="warning" v-if="isWarningMin">
          The minimum orders/amount of this tier cannot be less or equal than
          the maximum orders/amount of the previous tier
        </BaseMessage>
        <BaseMessage type="warning" v-if="isWarningMax">
          The minimum orders/amount cannot be more than the maximum
          orders/amount
        </BaseMessage>
        <BaseMessage type="warning" v-if="isWarningZero">
          No value can be Zero or less than Zero
        </BaseMessage>
      </div>
      <div class="p-4 md:p-6">
        <BaseButtonIcon
          v-if="!isEditModal"
          rounded="full"
          color="info"
          data-nui-tooltip="Save tier"
          class="m-1 text-lg"
          @click="submitForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="warning"
          data-nui-tooltip="Update tier"
          class="m-1 text-lg"
          @click="updateForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="danger"
          data-nui-tooltip="Delete tier"
          class="m-1 text-lg"
          @click="deleteTierAll(tier)"
        >
          <Icon name="ph:trash-duotone" class="size-5" />
        </BaseButtonIcon>
      </div>
    </template>
  </TairoModal>
</template>
