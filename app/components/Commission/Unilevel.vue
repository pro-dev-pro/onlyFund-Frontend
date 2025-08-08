<script setup lang="ts">
import useCommission from '~/composables/commission/useCommission'
import useTierGroup from '~/composables/commission/useTierGroup'
import useSettings from '~/composables/globalsetting/useGlobalSettings'
import { UniLevel } from '~/types/Commission'
import { UserInfo } from '~/types/userInfo'

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getComUni, updateComUni, createComUni, deletComUni } = useCommission()
const { getTierGroups } = useTierGroup()
const { getGlobalSettings, getGlobalSettingsById, deleteGlobalSettingsById } =
  useSettings()

const tiergroups = ref(await getTierGroups())

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const isEmptyGroup = ref(false)
const isEditModal = ref(false)
const isManageModal = ref(false)
const isMaxComission = ref(false)
const islocked = ref(false)
const selected = ref<number[]>([])
const unilevel = ref<UniLevel>(new UniLevel())

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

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

function filterData(
  unilevel: UniLevel[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = unilevel.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = unilevel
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

  const list = await getComUni()
  if (list.length >= 1) {
    islocked.value = true
  } else {
    islocked.value = false
  }
  return {
    total: list.length,
    unilevel: filterData(list, filter, page, perPage),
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
    selected.value = data.value.unilevel.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.unilevel.map((item: any) => item.id) ?? []
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})

function closeManageModal() {
  isManageModal.value = false
  isEditModal.value = false
  unilevel.value = new UniLevel()
}

function openManageModal() {
  isManageModal.value = true
  if (!isEditModal) {
    unilevel.value = new UniLevel()
  }
}

function getCurrentDay(): string {
  const today = new Date()
  const day = today.getDate()
  return day.toString()
}

let currentDay = getCurrentDay()

async function manage(obj: UniLevel) {
  unilevel.value = obj
  isEditModal.value = true
  tiergroups.value = await getTierGroups()
  openManageModal()
}

const comissionSetting = ref<number | null>(null)

async function loadComissionSetting() {
  const list = await getGlobalSettings()
  const foundSetting = list.find(
    (setting) => setting.property?.toLowerCase() === 'comission',
  )
  if (foundSetting && foundSetting.value) {
    comissionSetting.value = parseInt(foundSetting.value)
  }
}

await loadComissionSetting()

async function updateForm() {
  if (comissionSetting && comissionSetting.value) {
    const maxComission = comissionSetting.value

    if (unilevel.value.percentage > maxComission) {
      isMaxComission.value = true
      return
    } else {
      isMaxComission.value = false
    }
  }

  unilevel.value.updatedBy = userInfo.username

  const result = await updateComUni(unilevel.value)

  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  unilevel.value = new UniLevel()
}

async function deleteForm() {
  try {
    unilevel.value.updatedBy = userInfo.username
    const result = await deletComUni(unilevel.value.id as any)

    if (!result) {
      showToast("Cannot delete this unilevel because it is being used by users")
      return
    }

    data.value = await defineEventHandler(query)
    closeManageModal()
    isEditModal.value = false
    unilevel.value = new UniLevel()
  } catch (error) {
    showToast('An unexpected error occurred')
  }
}

async function submitForm() {
  if (comissionSetting && comissionSetting.value) {
    const maxComission = comissionSetting.value

    if (unilevel.value.percentage > maxComission) {
      isMaxComission.value = true
      return
    } else {
      isMaxComission.value = false
    }
  }

  if (
    unilevel.value.groupId == '' ||
    unilevel.value.groupId == null ||
    unilevel.value.groupId == undefined
  ) {
    isEmptyGroup.value = true
    return 0
  } else {
    isEmptyGroup.value = false
  }
  unilevel.value.updatedBy = userInfo.username
  unilevel.value.createdBy = userInfo.username

  const result = await createComUni(unilevel.value)

  data.value = await defineEventHandler(query)
  closeManageModal()
}
</script>
<template>
  <TairoContentWrapper>
    <template #left>
      <BaseInput
        color-focus
        v-model="filter"
        class="!text-primary-800 dark:!text-primary-300"
        icon="lucide:search"
        placeholder="Filter Unilevel..."
        :classes="{
          wrapper: 'w-full sm:w-auto',
        }"
      />
    </template>
    <template #right>
      <BaseButtonIcon
        rounded="lg"
        data-nui-tooltip="Create uni-level"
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
              <TairoTableHeading uppercase spaced>Level</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Percentage</TairoTableHeading>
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
            <TairoTableRow v-for="item in data?.unilevel" :key="item.id">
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
                {{ item.groupname }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.name }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.level }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.percentage }}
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
                <BaseButtonAction @click="manage(item)" muted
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
          UNILEVEL
        </h3>

        <BaseButtonClose @click="closeManageModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="flex flex-auto">
      <TairoFormGroup>
        <BaseMessage v-if="isEmptyGroup" type="warning" icon rounded="lg">
          You must select a Group
        </BaseMessage>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseSelect
              v-model="unilevel.groupId"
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
              color-focus
              v-model="unilevel.name"
              label="Name"
              type="text"
              placeholder="Name"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseInput
              color-focus
              v-model="unilevel.level"
              label="Level"
              step="1"
              type="number"
              value="1"
              disabled
            />
          </div>
          <div class="col-span-12 sm:col-span-3">
            <BaseInput
              color-focus
              v-model="unilevel.percentage"
              label="Percentage"
              step="0.01"
              type="number"
              placeholder="%"
            />
          </div>
          <div class="col-span-12 sm:col-span-3">
            <BaseInput
              color-focus
              v-model="unilevel.altPercentage"
              label="Alt. Percentage"
              step="0.01"
              type="number"
              placeholder="%"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseInput
              color-focus
              v-model="unilevel.minWithdrawalAmount"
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
              v-model="unilevel.withdrawalDay"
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
        </div>
      </TairoFormGroup>
    </div>

    <template #footer>
      <BaseMessage
        v-if="isMaxComission && comissionSetting !== null"
        type="warning"
        icon
        rounded="lg"
      >
        Maximum allowed comission percentage is {{ comissionSetting }}.
      </BaseMessage>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <BaseButtonIcon
          v-if="!isEditModal"
          rounded="full"
          color="info"
          data-nui-tooltip="Save uni-level"
          class="m-1 text-lg"
          @click="submitForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="warning"
          data-nui-tooltip="Update uni-level"
          class="m-1 text-lg"
          @click="updateForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="danger"
          data-nui-tooltip="Delete uni-level"
          class="m-1 text-lg"
          @click="deleteForm"
        >
          <Icon name="ph:trash-duotone" class="size-5" />
        </BaseButtonIcon>
      </div>
    </template>
  </TairoModal>
</template>
