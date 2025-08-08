<script setup lang="ts">
definePageMeta({
  title: 'Users Management',
  preview: {
    title: 'Users Management',
    description: 'For user management',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})
import { ref } from 'vue'
import useUser from '~/composables/user/useUser'
import { userStore } from '~/stores/userIdStore'
import type { UsersManagementViewUser } from '~/types/Users'
const {
  getFilteredUsersCsv,
  getFilteredUsers,
  updateReferralPermision,
  updateCouponPermision,
  updateUserEnable,
  getUserAvatar,
} = useUser()
const route = useRoute()

const fromFilter = ref()
const toFilter = ref()
const isOnWorking = ref<boolean>(false)
const useUserStore = userStore()

const data = ref()
const selected = ref<number[]>([])

const tableHeaders = [
  'User',
  'Number',
  'Referred',
  'Role',
  'Affiliate Permission',
  'Coupon Permission',
  'Disable User',
  'Action',
]

const totalUsers = ref<number>(0)
const isUsersFetching = ref<boolean>(false)
const fetchUsers = async (
  filter: string,
  page: number,
  per_page: number,
): Promise<UsersManagementViewUser[]> => {
  const userList = await getFilteredUsers(page, per_page, filter)
  totalUsers.value = userList.total

  return userList.list
}

async function affiliatePermsionChange(isChecked: boolean, username: string) {
  await updateReferralPermision(username, isChecked)
}
async function couponPermsionChange(isChecked: boolean, username: string) {
  await updateCouponPermision(username, isChecked)
}
async function UserEnableChange(isChecked: boolean, username: string) {
  await updateUserEnable(username, isChecked)
}

function manage(id: string) {
  isOnWorking.value = true
  useUserStore.setUserId(id)
}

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

const removeDates = async () => {
  fromFilter.value = ''
  toFilter.value = ''
  data.value = await fetchUsers('', 1, 10)
}

async function downloadCSV() {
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

  const fileCsv = await getFilteredUsersCsv(fromFilter.value, toFilter.value)
  const blob = new Blob([fileCsv], { type: 'text/csv;charset=utf-8' })

  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'Users.csv'

  link.click()
  window.URL.revokeObjectURL(url)
}

</script>

<template>
  <UiTable
    :headers="tableHeaders"
    :total-entries="totalUsers"
    :fetch-data-function="fetchUsers"
    @loading-data="(isLoading) => (isUsersFetching = isLoading)"
  >
    <template #custom-filters>
      <BaseButton
        color="primary"
        class="w-full sm:w-32 self-center mt-5"
        to="/admin/users/own"
      >
        <span>Create User</span>
      </BaseButton>
        <BaseInput
          color-focus
          v-model="fromFilter"
          type="date"
          label="From"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:0 0"
        />
        <BaseInput
          color-focus
          v-model="toFilter"
          type="date"
          label="To"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseButtonIcon color="danger"
        @click="removeDates"
        rounded="sm"
        data-nui-tooltip="Clear dates">
          <Icon name="ph:eraser-duotone" class="size-6" />
        </BaseButtonIcon>
        <BaseButton color="primary" @click="downloadCSV">
          <span>Export</span>
          <Icon name="ph:export-duotone" class="size-6" />
        </BaseButton>
    </template>
    <template #table-rows="{ tabledata }">
      <TairoTableRow v-for="item in tabledata" :key="item.id">
        <TairoTableCell spaced>
          <div class="flex items-center space-x-4">
            <BaseAvatar
              :src="getUserAvatar(item) ? getUserAvatar(item) : ''"
              :text="item.username"
              :class="getRandomColor()"
              size="lg"
            />
            <div class="flex flex-col space-y-1">
              <h4 class="font-sans text-md font-bold tracking-tight">
                {{ item.given_name }} {{ item.family_name }}
              </h4>
              <div class="space-y-0.5">
                <p class="text-muted-400 font-sans text-sm flex items-center">
                  <span class="font-medium mr-1">Username:</span>
                  {{ item.username }}
                </p>
                <p class="text-muted-400 font-sans text-sm flex items-center">
                  <span class="font-medium mr-1">Mail:</span>
                  {{ item.mail }}
                </p>
              </div>
            </div>
          </div>
        </TairoTableCell>
        <TairoTableCell spaced>
          <div class="flex items-center">
            <div class="ms-3 leading-none">
              <h4 class="font-sans text-sm font-medium">
              {{ item.number_key }}
              </h4>
            </div>
          </div>
        </TairoTableCell>
        <TairoTableCell light spaced>
          <div class="flex items-center">
            <div class="ms-3 leading-none">
              <h4
                v-if="item.username_referral_link"
                class="font-sans text-sm font-medium"
              >
                {{ item.username_referral_link }}
              </h4>
              <p v-else class="text-muted-400 font-sans text-xs">
                No referral link
              </p>
            </div>
          </div>
        </TairoTableCell>
        <TairoTableCell light spaced>
          <div class="flex items-center">
            <div class="ms-3 leading-none">
              <h4 class="font-sans text-sm font-medium">
                {{ item.rol_name }}
              </h4>
            </div>
          </div>
        </TairoTableCell>
        <TairoTableCell spaced>
          <div class="grid gap-6 md:max-w-lg md:grid-cols-2">
            <BaseSwitchThin
              @change="
                affiliatePermsionChange($event.target.checked, item.username)
              "
              v-model:model-value="item.referral_permision"
              color="primary"
            />
          </div>
        </TairoTableCell>
        <TairoTableCell spaced>
          <div class="grid gap-6 md:max-w-lg md:grid-cols-2">
            <BaseSwitchThin
              @change="
                couponPermsionChange($event.target.checked, item.username)
              "
              color="primary"
              v-model:model-value="item.coupon_permision"
            />
          </div>
        </TairoTableCell>

        <TairoTableCell spaced>
          <div class="grid gap-6 md:max-w-lg md:grid-cols-2">
            <BaseSwitchThin
              @change="UserEnableChange($event.target.checked, item.username)"
              color="primary"
              v-model:model-value="item.isActive"
            />
          </div>
        </TairoTableCell>

        <TairoTableCell spaced>
          <BaseButtonAction
            :to="'/admin/users/own/' + item.id"
            muted
            @click="manage(item.id)"
            >Manage</BaseButtonAction
          >
        </TairoTableCell>
      </TairoTableRow>
    </template>
  </UiTable>
  <!-- <div> -->
  <!-- <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter users..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
        <BaseInput
          color-focus
          v-model="fromFilter"
          type="date"
          label="From"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:0 0"
        />
        <BaseInput
          color-focus
          v-model="toFilter"
          type="date"
          label="To"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseButtonIcon color="danger"
        @click="removeDates"
        rounded="sm"
        data-nui-tooltip="Clear dates">
          <Icon name="ph:eraser-duotone" class="size-6" />
        </BaseButtonIcon>
        <BaseButton color="primary" @click="downloadCSV">
          <span>Export</span>
          <Icon name="ph:export-duotone" class="size-6" />
        </BaseButton>
      </template>

      <template #right>
        <BaseButton
          color="primary"
          class="w-full sm:w-32"
          to="/admin/users/own"
        >
          <span>Create User</span>
        </BaseButton>
        <BaseSelect
          class="!text-primary-800 dark:!text-primary-300"
          v-model="perPage"
          label=""
          :classes="{ wrapper: 'w-full sm:w-40' }"
        >
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </BaseSelect>
      </template>
      <div>
        <div v-if="data?.sumary.length === 0">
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
                <TairoTableHeading uppercase spaced> User </TairoTableHeading>
                <TairoTableHeading uppercase spaced>
                  Referred
                </TairoTableHeading>
                <TairoTableHeading uppercase spaced>Role</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Affiliate Permission</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Coupon Permission</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>
                  Disable User
                </TairoTableHeading>
                <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
              </template>
              <TairoTableRow v-for="item in data.sumary" :key="item.id">
                <TairoTableCell spaced>
                  <div class="flex items-center space-x-4">
                  <BaseAvatar
                    :src="getUserAvatar(item) ? getUserAvatar(item) : ''"
                    :text="item.given_name"
                    :class="getRandomColor()"
                    size="lg"
                  />
                  <div class="flex flex-col space-y-1">
                    <h4 class="font-sans text-md font-bold tracking-tight">
                    {{ item.given_name }} {{ item.family_name }}
                    </h4>
                    <div class="space-y-0.5">
                    <p class="text-muted-400 font-sans text-sm flex items-center">
                      <span class="font-medium mr-1">Username:</span>
                      {{ item.username }}
                    </p>
                    <p class="text-muted-400 font-sans text-sm flex items-center">
                      <span class="font-medium mr-1">Mail:</span>
                      {{ item.mail }}
                    </p>
                    </div>
                  </div>
                  </div>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <div class="ms-3 leading-none">
                      <h4 class="font-sans text-sm font-medium">
                      {{ item.number_key }}
                      </h4>
                    </div>
                  </div>
                </TairoTableCell>
                <TairoTableCell light spaced>
                  <div class="flex items-center">
                    <div class="ms-3 leading-none">
                      <h4 v-if="item.username_referral_link" class="font-sans text-sm font-medium">
                        {{ item.username_referral_link }}
                      </h4>
                      <p v-else class="text-muted-400 font-sans text-xs">
                        No referral link
                      </p>
                    </div>
                  </div>
                </TairoTableCell>
                <TairoTableCell light spaced>
                  <div class="flex items-center">
                    <div class="ms-3 leading-none">
                      <h4 class="font-sans text-sm font-medium">
                        {{ item.rol_name }}
                      </h4>
                    </div>
                  </div>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <div class="grid gap-6 md:max-w-lg md:grid-cols-2">
                    <BaseSwitchThin
                      @change="
                        affiliatePermsionChange(
                          $event.target.checked,
                          item.username,
                        )
                      "
                      v-model:model-value="item.referral_permision"
                      color="primary"
                    />
                  </div>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <div class="grid gap-6 md:max-w-lg md:grid-cols-2">
                    <BaseSwitchThin
                      @change="
                        couponPermsionChange(
                          $event.target.checked,
                          item.username,
                        )
                      "
                      color="primary"
                      v-model:model-value="item.coupon_permision"
                    />
                  </div>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <div class="grid gap-6 md:max-w-lg md:grid-cols-2">
                    <BaseSwitchThin
                      @change="
                        UserEnableChange($event.target.checked, item.username)
                      "
                      color="primary"
                      v-model:model-value="item.isActive"
                    />
                  </div>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseButtonAction
                    :to="'/admin/users/own/' + item.id"
                    muted
                    @click="manage(item.id)"
                    >Manage</BaseButtonAction
                  >
                </TairoTableCell>
              </TairoTableRow>
            </TairoTable>
          </div>
          <div class="mt-6">
            <BasePagination
              :total-items="data?.total ?? 0"
              :item-per-page="perPage"
              :current-page="page"
              shape="curved"
            />
          </div>
        </div>
      </div>
    </TairoContentWrapper>
  </div> -->
  <TairoModal :open="isUsersFetching" size="sm">
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <img src="/img/compledpurchase.gif" class="w-100 h-100" />
        <p>
          <strong>
            <h3>We are working in your request 🌏 !!</h3>
          </strong>
        </p>
      </div>
    </div>
  </TairoModal>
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
