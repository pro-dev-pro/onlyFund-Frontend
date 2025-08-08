<script setup lang="ts">
import useTierGroup from '~/composables/commission/useTierGroup'
import useUser from '~/composables/user/useUser'
import { TierGroup } from '~/types/Affiliates'
import { UserInfo } from '~/types/userInfo'

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getTierGroups, createTierGroup, updateTierGroup, deleteTierGroup } =
  useTierGroup()
const { getJustAdminUsers } = useUser()

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const isEditModal = ref(false)
const isManageModal = ref(false)
const islocked = ref(false)
const selected = ref<number[]>([])
const tiergroup = ref<TierGroup>(new TierGroup())
const adminUserList = await getJustAdminUsers()

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  tiergroup: TierGroup[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = tiergroup.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = tiergroup
    .filter((i) => {
      return [i.name, i.name, i.createdBy].some((i) => i?.match(filterRe))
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

  const list = await getTierGroups()
  if (list.length >= 1) {
    islocked.value = true
  } else {
    islocked.value = false
  }
  return {
    total: list.length,
    tiergroup: filterData(list, filter, page, perPage),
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
    selected.value = data.value.tiergroup.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.tiergroup.map((item: any) => item.id) ?? []
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})

function closeManageModal() {
  isManageModal.value = false
  isEditModal.value = false
  tiergroup.value = new TierGroup()
}

function openManageModal() {
  isManageModal.value = true
  if (!isEditModal) {
    tiergroup.value = new TierGroup()
  }
}

function manage(obj: TierGroup) {
  tiergroup.value = obj
  isEditModal.value = true
  openManageModal()
}

async function updateForm() {
  tiergroup.value.updatedBy = userInfo.username
  tiergroup.value.percentage = tiergroup.value.percentage
  tiergroup.value.altPercentage = tiergroup.value.altPercentage
  tiergroup.value.userAttach = tiergroup.value.userAttach

  const result = await updateTierGroup(tiergroup.value)

  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  tiergroup.value = new TierGroup()
}

async function deleteForm() {
  tiergroup.value.updatedBy = userInfo.username

  const result = await deleteTierGroup(tiergroup.value.id as any)

  data.value = await defineEventHandler(query)
  closeManageModal()
  isEditModal.value = false
  tiergroup.value = new TierGroup()
}

async function submitForm() {
  tiergroup.value.updatedBy = userInfo.username
  tiergroup.value.createdBy = userInfo.username

  const result = await createTierGroup(tiergroup.value)

  data.value = await defineEventHandler(query)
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
        placeholder="Filter Master Group..."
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

              <TairoTableHeading uppercase spaced>Name</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Global Percentage</TairoTableHeading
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
            <TairoTableRow v-for="item in data?.tiergroup" :key="item.id">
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
    size="sm"
    @close="closeManageModal"
    prevent-close="true"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Tier Group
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
          <div class="col-span-12 sm:col-span-8">
            <BaseInput
              v-model="tiergroup.name"
              label="Group"
              type="text"
              placeholder="Group"
              :disabled="isEditModal"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-8">
            <BaseInput
              v-model="tiergroup.percentage"
              label="Percentage"
              type="number"
              step="0.01"
              placeholder="0%"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-8">
            <BaseInput
              v-model="tiergroup.altPercentage"
              label="Alternative Percentage"
              type="number"
              step="0.01"
              placeholder="0%"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-1"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-10">
            <BaseSelect v-model="tiergroup.userAttach" label="User Owner">
              <option
                v-for="item in adminUserList"
                :key="item.id"
                :value="item.id"
              >
                {{ item.name }}
              </option>
            </BaseSelect>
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
          data-nui-tooltip="Save uni-level"
          class="m-1 text-lg"
          @click="submitForm"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>

        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="info"
          data-nui-tooltip="Save uni-level"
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
