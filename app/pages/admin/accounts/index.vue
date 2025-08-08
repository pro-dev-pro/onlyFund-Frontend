<script setup lang="ts">
import { userStore } from '#imports'
import type { Color } from '~/types/tairo'
definePageMeta({
  title: 'Accounts Status',
  preview: {
    title: 'Accounts status',
    description: 'For view accounts status',
  },
})

interface ChallengeAccountsResponse {
  accounts: ChallengeAccount[]
  total_entries: number
}

interface ChallengeAccount {
  account_id: string
  challenge: string
  account_size: number
  actual_balance: number
  platform: string
  status: number
  user_id: string
  username: string
  full_name: string
  email: string
  createdAt: string
  phase_id: string
  previous_account?: string
  phase_name: string
}

type Status = {
  status: string
  color: Color
}

const {
  public: { apiurl },
} = useRuntimeConfig()
const useUserStore = userStore()
const accountStatusFilter = ref<string>('all')
const urlParams = ref({
  accounts: true,
  page: 1,
  perPage: 10,
  filter: '',
  account_status: accountStatusFilter.value,
})

const refsToWatch = ref<Ref[]>([accountStatusFilter])
const showNextPhaseModal = ref<boolean>(false)
const showEditBalanceModal = ref<boolean>(false)
const fromFilter = ref<string>('')
const toFilter = ref<string>('')
const accountBalance = ref<number>()
const selectedAccount = ref<ChallengeAccount>()
const isSelectedAccountEligable = ref<{
  verification: boolean
  delivered: boolean
}>()
const isFetching = ref<boolean>()

const toaster = useToaster()

// const { data: accounts, status } = await useLazyFetch<ChallengeAccount[]>(
//   `${apiurl}/tlocker?accounts=true`,
// )

const {
  data: accounts,
  status,
  execute: fetchAccounts,
} = await useAsyncData<ChallengeAccountsResponse>(
  'accounts',
  () => {
    return $fetch(`${apiurl}/tradinguser`, {
      params: urlParams.value,
    })
  },
  { immediate: false },
)

const getAllUsersAccountsByDate = async (fromDate: string, toDate: string) => {
  const data = await $fetch<File>(`${apiurl}/admin/users`, {
    params: {
      mtaccs: true,
      fromdate: fromDate,
      todate: toDate,
    },
  })
  return data as File
}

const tableHeadings = [
  'Created At',
  'account ID',
  'challenge',
  'account size',
  'balance',
  'status',
  'user',
  'Actions',
]
const checkAccountStatus = (status: number): Status => {
  if (status === 3) {
    return {
      status: 'passed',
      color: 'success',
    }
  }
  if (status === 2) {
    return {
      status: 'breached',
      color: 'danger',
    }
  }

  return {
    status: 'On Going',
    color: 'primary',
  }
}

const handleAccountFetching = async (
  filter: string,
  page: number,
  per_page: number,
): Promise<ChallengeAccount[]> => {
  //Changes url params and fetch function with new params
  urlParams.value = {
    ...urlParams.value,
    page,
    filter,
    perPage: per_page,
    account_status: accountStatusFilter.value,
  }

  await fetchAccounts()
  return accounts.value ? accounts.value.accounts : []
}

const checkAccountIsEligable = async () => {
  const response = await $fetch<{ verification: boolean; delivered: boolean }>(
    `${apiurl}/admin/membership`,
    {
      query: {
        verification: true,
        id: selectedAccount.value?.account_id,
        platform: selectedAccount.value?.platform,
      },
    },
  )

  return {
    verification: response.verification,
    delivered: response.delivered,
  }
}

const handleViewAccountAction = (userid: number) => {
  useUserStore.setUserId(userid)
  navigateTo(`/admin/users/own/${userid}`)
}

const handleDeliverNextPhase = async (account: ChallengeAccount) => {
  showNextPhaseModal.value = false
  isFetching.value = true

  try {
    await $fetch<{ result: string }>(`${apiurl}/purchase`, {
      body: {
        platform: account.platform,
        accountid: account.account_id,
        phaseId: account.phase_id,
      },
      method: 'POST',
      query: {
        nextPhase: true,
      },
    })
    isFetching.value = false
    toaster.show({
      message: 'Next phase delivered successfully',
      color: 'success',
    })
  } catch (e) {
    // API error respons contains an error key with the error message, force type on error
    const error = e as { data: { error: string } }
    isFetching.value = false
    toaster.show({
      message: `Failed to deliver next phase: ${error.data.error ? error.data.error : 'internal server error'}`,
      color: 'danger',
    })
    return
  }
  // const response = await $fetch<{ result: string }>(`${apiurl}/purchase`, {
  //   body: {
  //     platform: account.platform,
  //     accountid: account.account_id,
  //     phaseId: account.phase_id,
  //   },
  //   method: 'POST',
  //   query: {
  //     nextPhase: true,
  //   },
  // })
  // isFetching.value = false

  // if (response.result === 'Success') {
  //   toaster.show({
  //     message: 'Next phase delivered successfully',
  //     color: 'success',
  //   })
  // } else {
  //   toaster.show({
  //     message: 'Failed to deliver next phase',
  //     color: 'danger',
  //   })
  // }
}

const handleEditBalanceAccount = async (account: ChallengeAccount) => {
  if (accountBalance.value === account.actual_balance) {
    toaster.show({
      message: 'New balance cannot be the same as current balance.',
      color: 'warning',
    })
    return
  }

  showEditBalanceModal.value = false
  isFetching.value = true

  // TODO: use patch or put method
  const response = await $fetch<{ result: string }>(`${apiurl}/tradinguser`, {
    body: {
      platform: account.platform,
      account_id: account.account_id,
      balance: accountBalance.value,
    },
    method: 'PATCH',
    query: {
      editBalance: true,
    },
  })
  isFetching.value = false

  if (response.result === 'Success') {
    toaster.show({
      message: 'Balance edited successfully',
      color: 'success',
    })
  } else {
    toaster.show({
      message: 'Failed to edit balance',
      color: 'danger',
    })
  }
}

const removeDates = async () => {
  fromFilter.value = ''
  toFilter.value = ''
}

async function downloadCSV() {
  if (!fromFilter.value) {
    toaster.show({
      message: 'Please fill the FROM date to proceed!',
      color: 'warning',
    })
    return
  }
  if (!toFilter.value) {
    toaster.show({
      message: 'Please fill the TO date to proceed!',
      color: 'warning',
    })
    return
  }
  if (fromFilter.value > toFilter.value) {
    toaster.show({
      message: 'FROM date cannot be greater than TO date!',
      color: 'warning',
    })
    return
  }
  const fileCsv = await getAllUsersAccountsByDate(
    fromFilter.value,
    toFilter.value,
  )
  const blob = new Blob([fileCsv], { type: 'text/csv;charset=utf-8' })

  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'filtered.csv'

  link.click()
  window.URL.revokeObjectURL(url)
}

const handleShowNextPhaseModal = async (account: ChallengeAccount) => {
  selectedAccount.value = account
  isFetching.value = true
  isSelectedAccountEligable.value = await checkAccountIsEligable()
  isFetching.value = false
  showNextPhaseModal.value = true
}

const handleShowEditBalanceModal = (account: ChallengeAccount) => {
  selectedAccount.value = account
  showEditBalanceModal.value = true
}

// watch(accounts, (newAccounts) => {
//   usersAccounts.value = newAccounts!
// })
// ok
</script>

<template>
  <section>
    <UiTable
      :fetch-data-function="handleAccountFetching"
      :headers="tableHeadings"
      :total-entries="accounts ? accounts.total_entries : 0"
      :filter-keys="['account_id']"
      :refs-to-watch="refsToWatch"
    >
      <template #custom-filters>
        <BaseSelect
          class="!text-primary-800 dark:!text-primary-300"
          v-model="accountStatusFilter"
          label="Account Type"
          :classes="{ wrapper: 'w-full sm:w-40' }"
        >
          <option value="1">OnGoing</option>
          <option value="2">Breached</option>
          <option value="3">Passed</option>
          <option value="all">All</option>
        </BaseSelect>
        <BaseInput
          color-focus
          v-model="fromFilter"
          type="date"
          label="From"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseInput
          color-focus
          v-model="toFilter"
          type="date"
          label="To"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseButtonIcon
          color="danger"
          @click="removeDates"
          rounded="sm"
          data-nui-tooltip="Clear dates"
        >
          <Icon name="ph:eraser-duotone" class="size-6" />
        </BaseButtonIcon>
        <BaseButton color="primary" @click="downloadCSV">
          <span>Export</span>
          <Icon name="ph:export-duotone" class="size-6" />
        </BaseButton>
      </template>
      <template #table-rows="{ tabledata }">
        <TairoTableRow v-for="account in tabledata" :key="account.id">
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{
              account.createdAt.split(' ')[0]
            }}</BaseParagraph>
            <BaseParagraph size="sm" class="text-muted-400 font-sans text-xs">{{
              account.createdAt.split(' ')[1]
            }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm">
              {{ account.account_id }}
            </BaseParagraph>
            <span
              class="text-muted-400 font-sans text-xs font-normal block"
              v-if="account.previous_account"
            >
              Previous ID:<br />
              {{ account.previous_account }}
            </span>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm"
              >{{ account.challenge }} {{ account.phase_name }}</BaseParagraph
            >
            <span class="text-muted-400 font-sans text-xs font-normal">
              Platform: {{ account.platform.toUpperCase() }}
            </span>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{
              account.account_size.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })
            }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{
              account.actual_balance.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })
            }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseTag
              size="sm"
              variant="pastel"
              :color="checkAccountStatus(account.status).color"
              class="w-full text-center"
            >
              {{ checkAccountStatus(account.status).status }}
            </BaseTag>
          </TairoTableCell>
          <TairoTableCell spaced>
            <div>
              <h4 class="text-md font-semibold text-gray-800 dark:text-gray-200">
                {{ account.username }}
              </h4>
              <p class="text-sm text-gray-400">email: {{ account.email }}</p>
              <p class="text-sm text-gray-400">
                full name: {{ account.full_name }}
              </p>
            </div>
          </TairoTableCell>
          <TairoTableCell spaced class="grid grid-cols-2 gap-4">
            <BaseButtonAction
              @click="handleViewAccountAction(account.user_id)"
              color="light"
              flavor="outline"
              shape="curved"
              class="w-full py-4 text-center text-sm"
            >
              View User
            </BaseButtonAction>
            <BaseButtonAction
              @click="
                navigateTo(
                  `/admin/userview/metrics?id=${account.user_id}&account_id=${account.platform == 'tl' ? account.account_id.split('#')[1] : account.account_id}`,
                )
              "
              color="success"
              flavor="outline"
              shape="curved"
              class="w-full py-4 text-center text-sm"
            >
              Metrics
            </BaseButtonAction>
            <BaseButtonAction
              color="primary"
              flavor="outline"
              shape="curved"
              class="w-full py-4 text-center text-sm"
              :loading="
                isFetching && selectedAccount?.account_id == account.account_id
              "
              @click="handleShowNextPhaseModal(account)"
              :disabled="checkAccountStatus(account.status).status != 'passed'"
            >
              Next Phase
            </BaseButtonAction>
            <BaseButtonAction
              color="dark"
              flavor="outline"
              shape="curved"
              class="w-full py-4 text-center text-sm"
              :loading="
                isFetching && selectedAccount?.account_id == account.account_id
              "
              @click="handleShowEditBalanceModal(account)"
              :disabled="
                checkAccountStatus(account.status).status != 'On Going'
              "
            >
              Edit Balance
            </BaseButtonAction>
          </TairoTableCell>
        </TairoTableRow>
      </template>
    </UiTable>
    <ModalsBaseModal
      :open-modal="showNextPhaseModal"
      @close-modal="showNextPhaseModal = false"
      @confirm-modal="handleDeliverNextPhase(selectedAccount!)"
      :show-buttons="!isSelectedAccountEligable?.delivered"
      header-title="Send new phase credentials"
    >
      <template #content>
        <div v-if="!isSelectedAccountEligable?.delivered">
          <div class="flex flex-col w-5/4 mx-auto justify-center pb-2">
            <BaseTag
              v-if="isSelectedAccountEligable?.verification"
              color="warning"
              class="text-center"
              variant="outline"
            >
              <BaseIcon icon="exclamation-triangle" />
              This account needs to be manually audited before sending any
              credentials.
            </BaseTag>
          </div>

          <p class="text-center">
            Do you want to create a new phase account for this user?
          </p>
        </div>
        <div v-else class="text-center pb-4">
          Next phase already delivered to this user. If you want to deliver the
          next phase of this account again, you'll have to do it from the orders
          management module.
          <div class="flex flex-col w-5/4 mx-auto justify-center pb-2 mt-4">
            <BaseTag
              v-if="isSelectedAccountEligable?.verification"
              color="warning"
              class="text-center"
              variant="outline"
            >
              <BaseIcon icon="exclamation-triangle" />
              Disclaimer: If you deliver a new account, it won't be linked to
              the previous one because the account has been already delivered.
            </BaseTag>
          </div>
        </div>
      </template>
    </ModalsBaseModal>
    <ModalsBaseModal
      :open-modal="showEditBalanceModal"
      @close-modal="showEditBalanceModal = false"
      @confirm-modal="handleEditBalanceAccount(selectedAccount!)"
      header-title="Edit Balance"
    >
      <template #content>
        <div class="flex flex-col w-5/4 mx-auto justify-center pb-2">
          <BaseParagraph size="sm"
            >Account ID: {{ selectedAccount?.account_id }}</BaseParagraph
          >
          <BaseParagraph size="sm"
            >Platform:
            {{ selectedAccount?.platform.toUpperCase() }}</BaseParagraph
          >
          <BaseParagraph size="sm"
            >Challenge: {{ selectedAccount?.challenge }}</BaseParagraph
          >
          <BaseParagraph size="sm"
            >Account Size:
            {{
              selectedAccount?.account_size.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })
            }}</BaseParagraph
          >
          <BaseParagraph size="sm"
            >Actual Balance:
            {{
              selectedAccount?.actual_balance.toLocaleString('en-US', {
                style: 'currency',
                currency: 'USD',
              })
            }}</BaseParagraph
          >
          <BaseParagraph size="sm"
            >User Email: {{ selectedAccount?.email }}</BaseParagraph
          >
        </div>
        <div class="flex flex-col w-5/4 mx-auto justify-center pb-2">
          <BaseInput
            v-model="accountBalance"
            type="number"
            label="Balance"
            placeholder="Enter new balance"
          />
        </div>
      </template>
    </ModalsBaseModal>
    <!-- <BaseCard>
      <TairoTable>
        <template #header>
          <TairoTableHeading uppercase v-for="heading in tableHeadings" spaced>
            {{ heading }}
          </TairoTableHeading>
        </template>
        <TairoTableRow v-for="account in usersAccounts" :key="account.id">
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{ account.account_id }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{ account.challenge }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{ account.accountSize }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseParagraph size="sm">{{ account.actualBalance }}</BaseParagraph>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseTag :color="checkAccountStatus(account.status).color">
              {{ checkAccountStatus(account.status).status }}</BaseTag
            >
          </TairoTableCell>
          <TairoTableCell spaced>
            <div>
              <h4 class="">{{ account.user }}</h4>
              <p class="text-sm text-gray-500">{{ account.email }}</p>
            </div>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseButtonAction @click="handleViewAccountAction(account.user_id)">
              View User
            </BaseButtonAction>
          </TairoTableCell>
        </TairoTableRow>
      </TairoTable>
    </BaseCard> -->
    <LoadingModal v-if="status === 'pending'" />
    <LoadingModal v-if="isFetching" />
  </section>
</template>

<style scoped></style>
