<script setup lang="ts">
import { v4 as uuidv4 } from 'uuid'
import useCommission from '~/composables/commission/useCommission'
import useTierGroup from '~/composables/commission/useTierGroup'
import {
  default as useGlobalSettings,
  default as useSettings,
} from '~/composables/globalsetting/useGlobalSettings'
import { MultiLevel, MultiLevelEdit } from '~/types/Commission'
import type { PropSettings } from '~/types/Settings'
import { UserInfo } from '~/types/userInfo'

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()
const {
  getComMulti,
  updateComMulti,
  createComMulti,
  deletComMulti,
  deletComMultiAll,
  getComMultibyGroup,
} = useCommission()
const { getTierGroups } = useTierGroup()
const tiergroups = await getTierGroups()

const multilevelList: Ref<MultiLevel[]> = ref([])
const multiLevelEdit = ref<MultiLevelEdit>(new MultiLevelEdit())
const { getGlobalSettingsByProperty } = useGlobalSettings()
const { getGlobalSettings, getGlobalSettingsById, deleteGlobalSettingsById } =
  useSettings()

const globalLevelConfig: PropSettings =
  await getGlobalSettingsByProperty('level')

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const isEditModal = ref(false)
const isEmptyGroup = ref(false)
const isMaxLevels = ref(false)
const isManageModal = ref(false)
const islocked = ref(false)
const isWarning = ref(false)
const selected = ref<number[]>([])
const multiLevel = ref<MultiLevel>(new MultiLevel())

const toast = reactive({
  title: 'Notification',
  message: '',
  color: 'warning',
  icon: 'lucide:x',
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
const globalPercentage = ref(0)
const globalName = ref('')

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  multiLevel: MultiLevel[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = multiLevel.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = multiLevel
    .filter((i) => {
      return [i.name, i.createdBy].some((i) => i?.match(filterRe))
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

  const list = await getComMulti()
  list.forEach((x) => {
    globalPercentage.value += parseFloat(x.percentage as any)
  })

  if (list.length >= Number(globalLevelConfig.level)) {
    islocked.value = true
  } else {
    islocked.value = false
  }

  return {
    total: list.length,
    multiLevel: filterData(list, filter, page, perPage),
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
    selected.value = data.value.multiLevel.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.multiLevel.map((item: any) => item.id) ?? []
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})

async function closeManageModal() {
  multilevelList.value = []

  isEmptyGroup.value = false
  isManageModal.value = false
  isEditModal.value = false
  isWarning.value = false
  globalPercentage.value = 0
  data.value = await defineEventHandler(query)
  multiLevel.value = new MultiLevel()
}

function calculatedPer(item: number) {
  if (globalPercentage.value + item > 100) {
    isWarning.value = true
  } else {
    isWarning.value = false
  }
}

function openManageModal() {
  isManageModal.value = true

  if (!isEditModal) {
    multiLevel.value = new MultiLevel()
  }
}

function getCurrentDay(): string {
  const today = new Date()
  const day = today.getDate()
  return day.toString()
}

let currentDay = getCurrentDay()

async function manage(groupId: string, name: string) {
  try {
    isWarning.value = false
    multilevelList.value = []

    const result = await getComMultibyGroup(groupId, name)

    if (result) {
      multiLevelEdit.value = result
      if (result.multilevel.length > 0) {
        multilevelList.value = result.multilevel
        globalName.value = result.name
        multiLevel.value.groupId = result.id
        multiLevel.value.minWithdrawalAmount =
          result.multilevel[0].minWithdrawalAmount
        multiLevel.value.withdrawalDay = result.multilevel[0].withdrawalDay
      } else {
        isWarning.value = true
      }
    } else {
      console.warn()
      isWarning.value = true
    }

    isEditModal.value = true
    openManageModal()
  } catch (error) {
    console.error('Error al gestionar el grupo:', error)
    isWarning.value = true
  }
}

async function updateForm() {
  const list = await getGlobalSettings()
  // Verificar la cantidad máxima de niveles permitidos según el setting
  const levelSetting = list.find(
    (setting) => setting.property?.toLowerCase() === 'level',
  )

  if (levelSetting && levelSetting.value) {
    const maxLevels = parseInt(levelSetting.value)

    if (multilevelList.value.length > maxLevels) {
      isMaxLevels.value = true
      return
    } else {
      isMaxLevels.value = false
    }
  }

  let sum = 0
  multilevelList.value.forEach(async (x) => {
    sum += Number(x.percentage)
  })

  if (sum > multiLevelEdit.value.percentage) {
    isWarning.value == true
    return
  } else {
    isWarning.value == false
  }

  multilevelList.value.forEach(async (x) => {
    x.updatedBy = userInfo.username
    x.name = globalName.value
    x.groupId = multiLevel.value.groupId
  })
  const result = await updateComMulti(multilevelList.value as any)
  globalPercentage.value = 0
  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  isWarning.value = false
  multiLevel.value = new MultiLevel()
}

async function deleteForm(multi: MultiLevel) {
  const result = await deletComMultiAll(
    multiLevel.value.groupId as any,
    globalName.value,
  )

  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  multiLevel.value = new MultiLevel()
}

async function addMultilevel() {
  let item = new MultiLevel()
  if (multilevelList.value.length == 0) {
    item.level = 1
  } else {
    item.level = multilevelList.value.length + 1
  }
  item.id = uuidv4()
  multilevelList.value.push(item)
  const multiLevel = new MultiLevel()
}

async function deleteMultilevel(id: string) {
  const index = multilevelList.value.findIndex((x) => x.id === id)
  if (index !== -1) {
    multilevelList.value.splice(index, 1)
  }
  if (isEditModal.value == true) {
    await deletComMulti(id)
  }
}

const levelSetting = ref<number | null>(null)

async function loadLevelSetting() {
  const list = await getGlobalSettings()
  const foundSetting = list.find(
    (setting) => setting.property?.toLowerCase() === 'level',
  )
  if (foundSetting && foundSetting.value) {
    levelSetting.value = parseInt(foundSetting.value)
  }
}

await loadLevelSetting()

async function submitForm() {
  if (levelSetting.value !== null) {
    const maxLevels = levelSetting.value

    if (data.value.length > maxLevels + 1) {
      isMaxLevels.value = true
      return
    } else {
      isMaxLevels.value = false
    }
  }

  if (
    multiLevel.value.groupId == null ||
    multiLevel.value.groupId == undefined ||
    multiLevel.value.groupId == ''
  ) {
    isEmptyGroup.value = true
  } else {
    isEmptyGroup.value = false
  }

  multiLevel.value.updatedBy = userInfo.username
  multiLevel.value.createdBy = userInfo.username

  multilevelList.value.forEach(async (x) => {
    x.updatedBy = userInfo.username
    x.createdBy = userInfo.username
    x.name = globalName.value
    x.groupId = multiLevel.value.groupId
    x.minWithdrawalAmount = multiLevel.value.minWithdrawalAmount
    x.withdrawalDay = multiLevel.value.withdrawalDay
  })
  await createComMulti(multilevelList.value)
  isMaxLevels.value = false
  //data.value = await defineEventHandler(query)
  closeManageModal()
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
        placeholder="Filter Multilevel..."
        :classes="{
          wrapper: 'w-full sm:w-auto',
        }"
      />
    </template>
    <template #right>
      <BaseButtonIcon
        v-if="!islocked"
        rounded="lg"
        data-nui-tooltip="Create multi-level"
        @click="openManageModal"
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
              <TairoTableHeading uppercase spaced>Level Qty</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Total Percentage</TairoTableHeading
              >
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
            <TairoTableRow v-for="item in data?.multiLevel" :key="item.id">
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
                <!-- THIS SHOULD BE REFACTORED -->
                {{
                  tiergroups.find((tiergroup) => tiergroup.id === item.groupId)
                    ?.name
                }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.name }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.level }}
              </TairoTableCell>
              <TairoTableCell spaced> {{ item.percentage }}% </TairoTableCell>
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
                <BaseButtonAction @click="manage(item.groupId, item.name)" muted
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
    size="lg"
    @close="closeManageModal"
    prevent-close="true"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          MULTILEVEL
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
          <BaseMessage v-if="isEmptyGroup" type="warning" icon rounded="lg">
            You must select a Group
          </BaseMessage>
          <BaseMessage type="warning" v-if="isWarning == true">
            The multilevel percentage cannot exceed 100% between all levels!
          </BaseMessage>
        </div>

        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseSelect
              v-model="multiLevel.groupId"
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
            <BaseInput v-model="globalName" label="Name" type="text" />
          </div>
          <div class="col-span-12 sm:col-span-5">
            <BaseInput
              v-model="multiLevel.minWithdrawalAmount"
              label="Min Withdrawal Amount"
              step="0.01"
              type="number"
              placeholder="0.00"
            />
          </div>
          <div class="col-span-12 sm:col-span-3">
            <BaseInput
              v-model="currentDay"
              size="md"
              rounded="md"
              label="Current Day"
              disabled
            >
            </BaseInput>
          </div>
          <div class="col-span-12 sm:col-span-3">
            <BaseSelect
              v-model="multiLevel.withdrawalDay"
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
          <div class="col-span-12 sm:col-span-12">
            <TairoTable shape="straight" class="scrollable-table-container">
              <template #header>
                <TairoTableHeading uppercase spaced>Level</TairoTableHeading>

                <TairoTableHeading uppercase spaced
                  >Percentage</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Alt. Percentage</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>
                  <BaseButtonIcon
                    @click="addMultilevel"
                    rounded="lg"
                    data-nui-tooltip="Add multi-level"
                  >
                    <Icon
                      name="ph:plus-circle-bold"
                      class="size-4 text-success-500"
                    />
                  </BaseButtonIcon>
                </TairoTableHeading>
              </template>
              <TairoTableRow v-for="item in multilevelList" :key="item.id">
                <TairoTableCell spaced>
                  <BaseInput
                    readonly
                    v-model="item.level"
                    label="Level"
                    step="1"
                    type="number"
                    placeholder="0"
                  />
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseInput
                    v-model="item.percentage"
                    label="Percentage"
                    step="0.01"
                    type="number"
                  />
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseInput
                    v-model="item.altPercentage"
                    label="Alt. Percentage"
                    step="0.01"
                    type="number"
                  />
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseButtonIcon
                    @click="deleteMultilevel(item.id as any)"
                    rounded="lg"
                    data-nui-tooltip="Delete multi-level"
                    color="danger"
                  >
                    <Icon name="ph:trash-duotone" class="size-4" />
                  </BaseButtonIcon>
                </TairoTableCell>
              </TairoTableRow>
            </TairoTable>
          </div>
        </div>
      </TairoFormGroup>
    </div>

    <BaseMessage v-if="isWarning" type="warning" icon rounded="lg">
      The sum of all the percentages did not exceed the overall group!
    </BaseMessage>
    <BaseMessage
      v-if="isMaxLevels && levelSetting !== null"
      type="warning"
      icon
      rounded="lg"
    >
      Maximum allowed levels are {{ levelSetting }}.
    </BaseMessage>
    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <BaseButtonIcon
          v-if="!isEditModal"
          rounded="full"
          color="info"
          data-nui-tooltip="Save multi-level"
          class="m-1 text-lg"
          @click="submitForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="warning"
          data-nui-tooltip="Update multi-level"
          data-nui-tooltip-position="left"
          class="m-1 text-lg"
          @click="updateForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="danger"
          data-nui-tooltip="Delete multi-level"
          data-nui-tooltip-position="left"
          class="m-1 text-lg"
          @click="deleteForm(multiLevel)"
        >
          <Icon name="ph:trash-duotone" class="size-5" />
        </BaseButtonIcon>
      </div>
    </template>
  </TairoModal>
</template>
<style scoped>
.scrollable-table-container {
  max-height: 300px;
  overflow-y: auto;
  position: relative;
}

/* Estilo del scrollbar */
.scrollable-table-container::-webkit-scrollbar {
  width: 8px;
}

.scrollable-table-container::-webkit-scrollbar-thumb {
  background-color: #888;
  border-radius: 4px;
}

.scrollable-table-container::-webkit-scrollbar-thumb:hover {
  background-color: #555;
}
</style>
