<script setup lang="ts">
import moment from 'moment'
import type { Credentials } from '~/types/Credentials'
import type {
  WithdrawalAccountsResponse,
  WithdrawalHistoryResponse,
  WithdrawalStats,
  WithdrawalStatsResponse,
} from '~/types/Withdrawal'

definePageMeta({
  title: 'My Withdrawals',
  preview: {
    title: 'My Withdrawals',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

const witdrawalStats = ref<WithdrawalStats>({
  approved: 0,
  rejected: 0,
  requested: 0,
})
const config = useRuntimeConfig()
const authUserStore = authUser()

const userInfo = authUserStore.user_info.userInfo
const credentials = ref<Credentials[]>([])
const withdrawableAccountsTableHeadings = [
  'Account Info',
  'Balance',
  'Status',
  'Withdrawable Ammount',
  'Action',
]
const withdrawalHistoryTableHeadings = [
  'Account ID',
  'requested balance',
  'approved balance',
  'status',
  'requested at',
]
const withdrawalAmmount = ref<number>(0)
const toaster = useToaster()
const processingWithdrawal = ref<boolean>(false)
const withdrawalHistory = ref<WithdrawalHistoryResponse>({ withdrawals: [] })

//Get withdrawable accounts
const { data: accounts, status } = await useFetch<WithdrawalAccountsResponse[]>(
  `${config.public.apiurl}/tradingaccount`,
  {
    query: {
      username: userInfo.username,
      withdrawable_only: true,
    },
  },
)
await useFetch<WithdrawalHistoryResponse>(
  `${config.public.apiurl}/withdrawals/${userInfo.loginId}/history`,
  {
    onResponse({ response }) {
      withdrawalHistory.value = response._data ?? { withdrawals: [] }
    },
  },
)
await useFetch<WithdrawalStatsResponse>(
  `${config.public.apiurl}/withdrawals/${userInfo.loginId}/stats`,
  {
    onResponse({ response }) {
      witdrawalStats.value = response._data.user_stats ?? {
        approved: 0,
        rejected: 0,
        requested: 0,
      }
    },
  },
)

const ensureAccountNotBreached = (account: WithdrawalAccountsResponse) => {
  return account.phase_status != 2
}

const ensureAccountIsOnProfit = (account: WithdrawalAccountsResponse) => {
  return account.balance! > account.account_size!
}

const handleWithdrawalRequest = async (account: WithdrawalAccountsResponse) => {
  toaster.clearAll()
  withdrawalAmmount.value = getWithdrawableAmmount(account)
  processingWithdrawal.value = true

  const requestedAt = moment(new Date()).format('YYYY-MM-DD HH:mm:ss')

  try {
    const response = await $fetch<{ message: string }>(
      `${config.public.apiurl}/withdrawals/request`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: {
          userId: userInfo.loginId,
          trade_account_id: account.id,
          total: withdrawalAmmount.value,
          requestedAt: requestedAt,
        },
      },
    )

    if (response) {
      withdrawalHistory.value.withdrawals.unshift({
        trade_account_id: account.account_id,
        requested_balance: withdrawalAmmount.value,
        created_at: requestedAt,
        status: 'pending',
        totalApproved: 0,
      })

      toaster.show({
        message: `${account.account_id}: ${response.message}`,
        icon: 'ph:check-circle',
      })
      witdrawalStats.value.requested++
    }
  } catch (e) {
    const error = e as { data: { error: string } }
    toaster.show({
      message: `Failed to withdraw from account ${account.account_id}, reason: ${error.data.error}`,
      icon: 'ph:warning',
      color: 'warning',
    })
  }
  processingWithdrawal.value = false
}

const getWithdrawableAmmount = (account: WithdrawalAccountsResponse) => {
  if (ensureAccountIsOnProfit(account)) {
    return account.balance - account.account_size
  }
  return 0
}

const checkCredentialsEntries = computed(() => {
  return credentials.value ? credentials.value.length : 0
})

const checkWithdrawalHistoryEntries = computed(() => {
  return withdrawalHistory.value
    ? withdrawalHistory.value.withdrawals.length
    : 0
})
</script>

<template>
  <div class="flex flex-col gap-y-4">
    <WithdrawalsStatus :withdrawal-status="witdrawalStats" />
    <UiTable
      :data="accounts!"
      :headers="withdrawableAccountsTableHeadings"
      :total-entries="checkCredentialsEntries"
    >
      <template #table-rows="{ tabledata }">
        <TairoTableRow v-for="account in tabledata">
          <TairoTableCell spaced>
            <div class="w-2/3">
              <p>{{ account.account_id }}</p>
              <p class="text-sm text-gray-300">
                Email: {{ account.user.email }}
              </p>
              <p class="text-sm text-gray-300">
                User: {{ account.user.username }}
              </p>
            </div>
          </TairoTableCell>
          <TairoTableCell spaced>
            {{ account.balance }}
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseTag
              :color="checkAccountStatus(Number(account.phase_status)).color"
            >
              {{
                checkAccountStatus(Number(account.phase_status)).status
              }}</BaseTag
            >
          </TairoTableCell>
          <TairoTableCell spaced>
            ${{ getWithdrawableAmmount(account) }}
          </TairoTableCell>
          <TairoTableCell>
            <div class="flex flex-col items-center">
              <BaseButton
                color="primary"
                flavor="outline"
                shape="curved"
                :disabled="
                  !ensureAccountNotBreached(account) ||
                  !ensureAccountIsOnProfit(account)
                "
                @click="handleWithdrawalRequest(account)"
              >
                Request Withdrawal
              </BaseButton>
            </div>
          </TairoTableCell>
        </TairoTableRow>
      </template>
    </UiTable>
    <div v-if="checkWithdrawalHistoryEntries">
      <div class="flex items-center justify-center gap-x-4">
        <Icon name="ph:arrow-counter-clockwise" class="size-5" />
        <h3 class="text-xl text-center">Withdrawal History</h3>
      </div>
      <UiTable
        :data="
          withdrawalHistory?.withdrawals ? withdrawalHistory.withdrawals : []
        "
        :headers="withdrawalHistoryTableHeadings"
        :total-entries="checkWithdrawalHistoryEntries"
      >
        <template #table-rows="{ tabledata }">
          <TairoTableRow v-for="entry in tabledata">
            <TairoTableCell spaced>
              {{ entry.trade_account_id }}
            </TairoTableCell>
            <TairoTableCell spaced>
              ${{ entry.requested_balance }}
            </TairoTableCell>
            <TairoTableCell spaced> ${{ entry.totalApproved }} </TairoTableCell>
            <TairoTableCell spaced>
              <BaseTag> {{ entry.status }}</BaseTag>
            </TairoTableCell>
            <TairoTableCell spaced>
              {{ entry.created_at }}
            </TairoTableCell>
          </TairoTableRow>
        </template>
      </UiTable>
    </div>
    <LoadingModal v-if="status == 'pending' || processingWithdrawal" />
  </div>
</template>
<style scoped></style>
