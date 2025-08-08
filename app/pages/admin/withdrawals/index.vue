<script setup lang="ts">
import momemt from 'moment'
import { ref } from 'vue'
import type { WithdrawalStats, WithdrawalStatus } from '~/types/Withdrawal'

definePageMeta({
  title: 'Withdrawals Management',
  preview: {
    title: 'Withdrawals Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

enum AuditActionCodes {
  APPROVE = 1,
  REJECT = 2,
}

interface WithdrawalAuditionRequestSchema {
  status: number
  trade_account_id: string
  total: number
  withdrawal_id: string
  updated_at: string
  platform: string
  reason?: string
}

//UiTable
const headersArr: string[] = [
  'Account Info',
  'REQUESTED AMOUNT',
  'Requested At',
  'Approved/Rejected at',
  'STATUS',
  'ACTION',
]

type AuditAction = 'approve' | 'reject'

interface withdraw {
  id: string
  total: number
  userId: string
  userName: string
  userEmail: string
  createdAt: string
  status: WithdrawalStatus
  razon: string
  trade_account_id: string
  updatedAt: Date
  platform: string
}
const toast = useToaster()
const withdrawalRequests = ref<withdraw[]>([])
const selectedWithdrawal = ref<withdraw>()
const approvedAmmount = ref<number>()
const requestRejectReason = ref<string>()
const processingRequestAudition = ref<boolean>()
const wihtdrawalRequestStats = ref<WithdrawalStats>({
  requested: 0,
  approved: 0,
  rejected: 0,
})
const isModalApprovedOpen = ref(false)
const isModalRejectedOpen = ref(false)
const config = useRuntimeConfig()

await useFetch(`${config.public.apiurl}/admin/withdrawals/requests`, {
  onResponse({ response }) {
    if (response.status == 200) {
      withdrawalRequests.value = response._data.withdrawals
    }
  },
})

const isRequestNotAuditable = (withdrawalStatus: WithdrawalStatus) => {
  return withdrawalStatus !== 'pending'
}

const isApprovedRequestAmmountValid = computed(() => {
  if (selectedWithdrawal.value && approvedAmmount.value) {
    return (
      approvedAmmount.value > 0 &&
      approvedAmmount.value <= selectedWithdrawal.value.total
    )
  }
})

const handleRequestAuditionRequest = async (
  request: withdraw,
  action: AuditAction,
) => {
  processingRequestAudition.value = true
  const dateUpdated = new Date()
  const body: WithdrawalAuditionRequestSchema = {
    status:
      action === 'approve' ? AuditActionCodes.APPROVE : AuditActionCodes.REJECT,
    trade_account_id: request.trade_account_id,
    total: approvedAmmount.value!,
    withdrawal_id: request.id,
    updated_at: formatDate(dateUpdated),
    platform: request.platform,
    reason: action === 'approve' ? '' : requestRejectReason.value,
  }
  try {
    await $fetch(`${config.public.apiurl}/admin/withdrawals/${request.id}`, {
      method: 'PUT',
      body,
      onResponse({ response }) {
        if (response.ok) {
          toast.show({
            message: 'Audition performed successfully',
            title: 'Success',
            icon: 'ph:check',
            color: 'success',
          })
          updateWithdrawalStatus(
            selectedWithdrawal.value!.id,
            action == 'approve' ? 'approved' : 'rejected',
            dateUpdated,
          )
          closeModal()
        }
      },
    })
  } catch (error) {
    closeModal()
    toast.show({
      message: 'Failed to perform audition',
      title: 'Error',
      icon: 'ph:x',
    })
  }

  processingRequestAudition.value = false
}

const setWithdrawalStats = () => {
  withdrawalRequests.value.forEach((withdraw) => {
    // Withdrawal stats pending state is called requested, we check if the withdraw status is pending and replace the status with requested
    wihtdrawalRequestStats.value.requested++
    if (withdraw.status != 'pending') {
      wihtdrawalRequestStats.value[withdraw.status]++
    }
  })
}

const selectWithdraw = (request: withdraw, action: AuditAction) => {
  selectedWithdrawal.value = request
  if (action == 'approve') {
    isModalApprovedOpen.value = true
  } else {
    if (selectedWithdrawal.value.razon.length > 0) {
      requestRejectReason.value = selectedWithdrawal.value.razon
    }
    isModalRejectedOpen.value = true
  }
}

const getStatusColor = (status: WithdrawalStatus) => {
  switch (status) {
    case 'pending':
      return 'warning'
    case 'approved':
      return 'success'
    case 'rejected':
      return 'danger'
  }
}

const updateWithdrawalStatus = (
  withdrawalId: string,
  status: WithdrawalStatus,
  dateUpdated: Date,
) => {
  const updatedWithdrawalIndex = withdrawalRequests.value.findIndex(
    (withdrawal) => withdrawal.id == withdrawalId,
  )
  withdrawalRequests.value[updatedWithdrawalIndex].status = status
  withdrawalRequests.value[updatedWithdrawalIndex].updatedAt = dateUpdated
}

const closeModal = () => {
  isModalApprovedOpen.value = false
  isModalRejectedOpen.value = false
}

const formatDate = (date: Date) => {
  return momemt(date).format('YYYY-MM-DD HH:mm:ss')
}

onMounted(() => {
  setWithdrawalStats()
})
</script>

<template>
  <WithdrawalsStatus :withdrawal-status="wihtdrawalRequestStats" />
  <UiTable
    :headers="headersArr"
    :total-entries="withdrawalRequests.length"
    :data="withdrawalRequests"
  >
    <template #table-rows="{ tabledata }">
      <TairoTableRow v-for="withdraw in tabledata" :key="withdraw.id">
        <TairoTableCell spaced>
          <div>
            {{ withdraw.trade_account_id }}
            <p class="text-sm text-gray-400">{{ withdraw.userName }}</p>
            <p class="text-sm text-gray-400">{{ withdraw.userEmail }}</p>
          </div>
        </TairoTableCell>
        <TairoTableCell spaced> ${{ withdraw.total }} </TairoTableCell>
        <TairoTableCell spaced>{{ withdraw.createdAt }}</TairoTableCell>
        <TairoTableCell spaced>{{
          withdraw.status == 'pending'
            ? 'Not audited'
            : formatDate(withdraw.updatedAt)
        }}</TairoTableCell>
        <TairoTableCell spaced>
          <BaseTag :color="getStatusColor(withdraw.status)">
            {{ withdraw.status }}
          </BaseTag>
          <p
            class="underline mt-1 cursor-pointer text-xs"
            v-if="withdraw.status === 'rejected'"
            @click="selectWithdraw(withdraw, 'reject')"
          >
            See rejection reason
          </p>
        </TairoTableCell>
        <TairoTableCell spaced>
          <div class="flex gap-x-4">
            <BaseButton
              size="sm"
              rounded="md"
              color="success"
              :disabled="isRequestNotAuditable(withdraw.status)"
              @click="selectWithdraw(withdraw, 'approve')"
            >
              approve
            </BaseButton>
            <BaseButton
              size="sm"
              rounded="md"
              color="danger"
              :disabled="isRequestNotAuditable(withdraw.status)"
              @click="selectWithdraw(withdraw, 'reject')"
            >
              reject
            </BaseButton>
          </div>
        </TairoTableCell>
      </TairoTableRow>
    </template>
  </UiTable>
  <!--Modal for approved withdrawal-->
  <TairoModal :open="isModalApprovedOpen" size="md">
    <BaseCard rounded="md" class="p-6 space-y-6">
      <div class="flex items-center justify-between">
        <BaseHeading
          as="h4"
          size="md"
          weight="light"
          lead="tight"
          class="flex-grow text-lg"
        >
          Approved Ammount
        </BaseHeading>

        <BaseButtonClose @click="closeModal" />
      </div>
      <p class="text-center text-sm text-gray-400 font-light">
        Max Ammount: ${{ selectedWithdrawal?.total }}
      </p>
      <div spaced class="flex flex-row items-center justify-center gap-4">
        <!-- <BaseCheckbox rounded="sm" /> -->
        <BaseInputNumber
          rounded="md"
          icon="mynaui:dollar"
          :max="selectedWithdrawal ? selectedWithdrawal.total : 0"
          :min="0"
          v-model="approvedAmmount"
        />
      </div>

      <div class="flex justify-center gap-4">
        <BaseButton
          size="sm"
          rounded="md"
          color="success"
          :loading="processingRequestAudition"
          :disabled="!isApprovedRequestAmmountValid"
          @click="handleRequestAuditionRequest(selectedWithdrawal!, 'approve')"
        >
          Accept
        </BaseButton>
        <BaseButton size="sm" rounded="md" color="danger" @click="closeModal">
          Cancel
        </BaseButton>
      </div>
    </BaseCard>
  </TairoModal>

  <!--Modal for rejected withdrawal-->
  <TairoModal :open="isModalRejectedOpen" size="lg">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Reason for rejection
        </h3>

        <BaseButtonClose @click="closeModal" />
      </div>
    </template>
    <div class="p-4 md:p-6">
      <BaseTextarea
        rounded="md"
        :disabled="selectedWithdrawal?.razon.length > 0"
        placeholder="Write a message..."
        rows="5"
        v-model="requestRejectReason"
        :classes="{
          textarea: 'resize-none overflow-hidden',
        }"
        autogrow
      />

      <div
        class="py-3 flex justify-end gap-x-3"
        v-if="selectedWithdrawal?.status !== 'rejected'"
      >
        <BaseButton size="sm" rounded="md" color="danger" @click="closeModal">
          Cancel
        </BaseButton>
        <BaseButton
          size="sm"
          rounded="md"
          :loading="processingRequestAudition"
          color="success"
          @click="handleRequestAuditionRequest(selectedWithdrawal!, 'reject')"
        >
          Send
        </BaseButton>
      </div>
    </div>
  </TairoModal>
</template>
