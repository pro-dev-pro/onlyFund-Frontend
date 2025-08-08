<script setup lang="ts">
definePageMeta({
  title: 'Refunds Management',
  preview: {
    title: 'Refunds Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import useCertificates from '~/composables/certificates/useCertificates'
import useRefunds from '~/composables/refund/useRefunds'
import type { Refund } from '~/types/Refunds'
import {
  REFUND_APPROVED,
  REFUND_CANCELED,
  REFUND_DRAFT,
} from '~/types/globalConstants'
import { UserInfo } from '~/types/userInfo'
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const cryptoHash = ref()
const filter = ref('')
const perPage = ref(5)
const data = ref()
const isWithDrawalOpen = ref(false)
const refundList: Array<Refund> = []
const refund = ref()
const authUserStore = authUser()
const router = useRouter()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getRefunds, getRefundStat, getRefundById, approveRefund } = useRefunds()
const refundStats = await getRefundStat()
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
  refunds: Refund[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = refunds.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = refunds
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

  const list = await getRefunds()
  return {
    total: list.length,
    refunds: filterData(list, filter, page, perPage),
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
    selected.value = data.value.refunds.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.refunds.map((item: any) => item.id) ?? []
}

async function manage(id: string) {
  refund.value = await getRefundById(id)
  isWithDrawalOpen.value = true
}

async function closeModal() {
  isWithDrawalOpen.value = false
}

async function approve() {
  if (refund.value.refundStatus == 1) {
    refund.value.isAproved = false
    refund.value.isRejected = true
    cryptoHash.value = ''
  }
  if (refund.value.refundStatus == 2) {
    refund.value.isAproved = true
    refund.value.isRejected = false
  }
  refund.value.createdBy = userInfo.username
  await approveRefund(refund.value, cryptoHash.value)
  isWithDrawalOpen.value = false
  router.push('/admin/kycs')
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
          class="!text-primary-800 dark:!text-primary-300"
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter withdrawls..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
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
                <TairoTableHeading uppercase spaced> User </TairoTableHeading>
                <TairoTableHeading uppercase spaced>Total</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Refunds Status</TairoTableHeading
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
              <TairoTableRow v-for="item in data?.refunds" :key="item.id">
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
                    v-if="item.refundStatus === REFUND_DRAFT"
                    color="info"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Draft
                  </BaseTag>
                  <BaseTag
                    v-if="item.refundStatus === REFUND_CANCELED"
                    color="danger"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Rejected
                  </BaseTag>
                  <BaseTag
                    v-if="item.refundStatus === REFUND_APPROVED"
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
                  <BaseButtonAction
                    v-if="item.refundStatus != 2"
                    @click="manage(item.id)"
                    muted
                    >Manage
                  </BaseButtonAction>
                  <BaseButtonIcon
                    v-if="item.refundStatus == 2"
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

  <!-- Modal component -->
  <TairoModal :open="isWithDrawalOpen" size="lg" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Refund - {{ refund.username }}
        </h3>
        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <div class="col-span-12 grid grid-cols-1 p-2">
          <div class="col-span-3">Requested by:</div>
          <div class="col-span-6">{{ refund.username }}</div>
        </div>
        <div class="col-span-12 grid grid-cols-1 p-2">
          <div class="col-span-3">Amount:</div>
          <div class="col-span-6">${{ refund.total }}</div>
        </div>

        <BaseSelect
          v-model="refund.refundStatus"
          rounded="lg"
          label="Refund Approval"
          class="m-2"
        >
          <option selected value="0">Select Rol</option>
          <option value="1">Reject</option>
          <option value="2">Approve</option>
        </BaseSelect>

        <BaseTextarea
          v-if="refund.refundStatus == 1"
          v-model="refund.razon"
          contrast="default-contrast"
          class="m-2"
          label="Reject Razon"
          rounded="md"
          placeholder="Write a message..."
          color-focus
        />

        <BaseInput
          v-if="refund.refundStatus == 2"
          v-model="cryptoHash"
          label="Hash"
        />
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeModal"> Decline </BaseButton>
          <BaseButton color="primary" variant="solid" @click="approve">
            Save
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
