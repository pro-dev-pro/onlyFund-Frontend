<script setup lang="ts">
definePageMeta({
  title: 'My Refund',
  preview: {
    title: 'My Refund',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import useCertificates from '~/composables/certificates/useCertificates'
import useRefunds from '~/composables/refund/useRefunds'
import useUser from '~/composables/user/useUser'
import { Refund } from '~/types/Refunds'
import { Users } from '~/types/Users'
import { formatPrice } from '~/utils/format-currency'

import {
  WITHDRAWAL_APPROVED,
  WITHDRAWAL_CANCELED,
  WITHDRAWAL_DRAFT,
} from '~/types/globalConstants'
import { UserInfo } from '~/types/userInfo'
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const cryptoHash = ref()
const filter = ref('')
const perPage = ref(5)
const data = ref()

const isWithDrawalOpen = ref(false)
const refund = ref<Refund>(new Refund())
const authUserStore = authUser()
const router = useRouter()
const currentUser = ref<Users>(new Users())
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getUsersbyUsername } = useUser()
const { getRefundStat, getRefundStatUser, createRefund, getRefundsUser } =
  useRefunds()

const refundStats = await getRefundStatUser(userInfo.username as any)
const { downloadCertificates } = useCertificates()
const selected = ref<number[]>([])

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  refund: Refund[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = refund.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = refund
    .filter((i) => {
      return [i.username, i.paymentMethod, i.createdBy].some(
        (i) => i?.match(filterRe),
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

  const list = await getRefundsUser(userInfo.username as any)
  return {
    total: list.length,
    refund: filterData(list, filter, page, perPage),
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
    selected.value = data.value.refund.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.refund.map((item: any) => item.id) ?? []
}

async function downloadCert(refund: Refund) {
  const result: File = await downloadCertificates(
    refund.userId,
    refund.sequence,
  )
  const blob = new Blob([result], { type: result.type })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'certificate.pdf'
  a.click()
  window.URL.revokeObjectURL(url)
}

async function openRequestWithdrawal() {
  currentUser.value = await getUsersbyUsername(userInfo.username)
  isWithDrawalOpen.value = true
}

async function requestWithdrawal() {
  refund.value.createdBy = userInfo.username
  refund.value.total = String(currentUser.value.totalEarned)
  refund.value.refundStatus = 0
  refund.value.username = currentUser.value.username
  refund.value.userId = currentUser.value.id
  refund.value.paymentMethod = 'crypto'
  refund.value.razon = 'trades'
  const result = await createRefund(refund.value)
  if (result == true) {
    navigateTo('/dashboards/refund')
  }
  isWithDrawalOpen.value = false
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
</script>

<template>
  <div>
    <BaseCard class="p-6">
      <div
        class="xs:divide-y divide-muted-200 dark:divide-muted-700 flex w-full flex-col items-center sm:flex-row sm:divide-x"
      >
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col p-4 text-center sm:py-0">
            <Icon
              name="ph:pencil-simple-duotone"
              class="text-primary-500 size-8 mx-auto"
            />
            <h4
              class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
            >
              {{ refundStats.requested }}
            </h4>
            <p class="text-muted-400 font-sans text-sm">Requested</p>
          </div>
        </div>
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col p-4 text-center sm:py-0">
            <Icon
              name="ph:briefcase-duotone"
              class="text-primary-500 size-8 mx-auto"
            />
            <h4
              class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
            >
              {{ refundStats.rejected }}
            </h4>
            <p class="text-muted-400 font-sans text-sm">Rejected</p>
          </div>
        </div>
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col p-4 text-center sm:py-0">
            <Icon
              name="ph:ticket-duotone"
              class="text-primary-500 size-8 mx-auto"
            />
            <h4
              class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
            >
              {{ refundStats.approved }}
            </h4>
            <p class="text-muted-400 font-sans text-sm">Approved</p>
          </div>
        </div>
      </div>
    </BaseCard>
    <br />
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter withdrawls..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
        <BaseButton
          color="primary"
          class="w-full sm:w-32"
          @click="openRequestWithdrawal"
        >
          <span>Request Refund+</span>
        </BaseButton>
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
                <TairoTableHeading uppercase spaced>User</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Total</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Refund Status</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Payment Method</TairoTableHeading
                >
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
              <TairoTableRow v-for="item in data?.refund" :key="item.id">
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
                  {{ item.username }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.total }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseTag
                    v-if="item.withdrawalStatus === WITHDRAWAL_DRAFT"
                    color="info"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Draft
                  </BaseTag>
                  <BaseTag
                    v-if="item.withdrawalStatus === WITHDRAWAL_CANCELED"
                    color="danger"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Rejected
                  </BaseTag>
                  <BaseTag
                    v-if="item.withdrawalStatus === WITHDRAWAL_APPROVED"
                    color="success"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Approved
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <span>{{
                    item.paymentMethod == 'card'
                      ? 'Credit Card'
                      : 'Crypto Currency'
                  }}</span>
                  <Icon
                    :name="
                      item.paymentMethod == 'card'
                        ? 'ph:credit-card-duotone'
                        : 'ph:currency-btc-bold'
                    "
                    class="block h-6 w-6 text-yellow-500"
                  />
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseButtonIcon
                    v-if="item.withdrawalStatus == 2"
                    @click="downloadCert(item)"
                    rounded="md"
                    color="info"
                    data-nui-tooltip="Download certificate"
                  >
                    <Icon name="ph:download-simple-bold" class="size-3"></Icon>
                  </BaseButtonIcon>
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

  <TairoModal
    :open="isWithDrawalOpen"
    size="lg"
    @close="isWithDrawalOpen = false"
    footer-align="start"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Refund Request
        </h3>

        <BaseButtonClose @click="isWithDrawalOpen = false" />
      </div>
    </template>

    <!-- Body -->
    <div class="justify-center p-4 text-center md:p-6">
      <BaseCard
        rounded="lg"
        color="success"
        lead="tight"
        class="border-success-500 bg-success-500/10 relative border-2 p-5 [&_.child]:opacity-100"
      >
        <div class="flex flex-col">
          <h4
            class="text-muted-500 dark:text-muted-200 mb-3 font-sans text-sm font-medium uppercase leading-tight"
          >
            Avaible
          </h4>

          <h3 class="text-muted-800 dark:text-muted-100 font-sans font-bold">
            <span class="text-4xl uppercase">
              {{ formatPrice(currentUser.totalEarned as any) }}</span
            >
          </h3>
        </div>

        <div class="child absolute end-2 top-3 opacity-0">
          <Icon
            name="ph:check-circle-duotone"
            class="text-success-500 size-7"
          />
        </div>
      </BaseCard>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="gap-2 p-4 md:p-6">
        <!-- <div class="m-2 flex gap-2">
          <BaseMessage v-if="!currentUser.kyc_verified" type="warning">
            You need to perform KYC verification to request the Refund
          </BaseMessage>
          <BaseMessage v-if="currentUser.totalEarned == 0" type="warning">
            You do not have avaible funds for refund
          </BaseMessage>
        </div> -->
        <div class="m-2 flex gap-2">
          <BaseButton @click="isWithDrawalOpen = false"> Decline </BaseButton>
          <!-- <BaseButton
            v-if="!currentUser.kyc_verified"
            :to="'/dashboards/kyc/' + currentUser.id"
            color="warning"
            variant="solid"
          >
            Perform KYC!
          </BaseButton> -->
          <BaseButton
            color="primary"
            variant="solid"
            @click="requestWithdrawal"
          >
            Request
          </BaseButton>
        </div>
      </div>
    </template>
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
