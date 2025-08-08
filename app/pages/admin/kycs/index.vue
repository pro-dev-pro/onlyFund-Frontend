<script setup lang="ts">
definePageMeta({
  title: 'Kyc Management',
  preview: {
    title: 'Kyc Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import useKyc from '~/composables/kyc/useKyc'
import { Kyc, KycStats } from '~/types/Kyc'
import { KYC_APPROVED } from '~/types/globalConstants'
import { UserInfo } from '~/types/userInfo'
import { ref } from 'vue'
import * as fs from 'fs'
const pdf = ref()
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const fromFilter = ref()
const toFilter = ref()
const kycStats = ref<KycStats>(new KycStats())
const kycViewer = ref<Kyc>(new Kyc())
const isKycOpen = ref(false)
const isRejectReason = ref(false)
const doc_front = ref()
const doc_back = ref()
const doc_selfie = ref()
const doc_bill = ref()

const authUserStore = authUser()
const router = useRouter()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const {
  getAllKyc,
  getAllKycFiltered,
  getKycbyId,
  aproveKyc,
  rejectKyc,
  viewKyc,
  getKycStats,
  getKycFront,
  getKycBack,
  getKycBill,
  getKycSelfie,
} = useKyc()
kycStats.value = await getKycStats()

const selected = ref<number[]>([])
const scale = ref(1)

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  kycs: Kyc[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = kycs.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = kycs
    .filter((i) => {
      return [i.document, i.userName, i.createdBy].some(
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

  const list = await getAllKyc()
  return {
    total: list.length,
    kycs: filterData(list, filter, page, perPage),
  }
}

const defineEventHandlerFiltered = async (x: any, from: Date, to: Date) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getAllKycFiltered(from, to)
  return {
    total: list.length,
    kycs: filterData(list, filter, page, perPage),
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
    selected.value = data.value.kycs.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.kycs.map((item: any) => item.id) ?? []
}

async function closeModal() {
  isKycOpen.value = false
}

async function rejectOpenModal() {
  isRejectReason.value = true
}

async function convertFileToPDF(file: File): Promise<string> {
  // Check if the file is indeed a PDF
  if (!file.type.startsWith('application/pdf')) {
    throw new Error('Invalid file type. Expected PDF.')
  }

  const blob = await file.arrayBuffer()
  const path = userInfo.username + '_' + file.name + '.pdf'
  const buffer = new Uint8Array(blob)
  let callback = ref()
  fs.appendFileSync(path, buffer, callback.value)

  return path
}

async function manage(id: string) {
  kycViewer.value = await viewKyc(id)
  kycViewer.value.doc_front = await getKycFront(id)
  kycViewer.value.doc_back = await getKycBack(id)
  kycViewer.value.doc_selfie = await getKycSelfie(id)
  kycViewer.value.doc_bill = await getKycBill(id)

  if (kycViewer.value.document == 'goverment') {
    fileToBase64(kycViewer.value.doc_front).then((base64String) => {
      doc_front.value = base64String
    })
    fileToBase64(kycViewer.value.doc_back).then((base64String) => {
      doc_back.value = base64String
    })
    fileToBase64(kycViewer.value.doc_selfie).then((base64String) => {
      doc_selfie.value = base64String
    })
  }
  if (kycViewer.value.document == 'bill') {
    //doc_bill.value = convertFileToPDF(kycViewer.value.doc_bill)
    //const { pdf } = usePDF(doc_bill.value)
    pdf.value = pdf as any
  }

  isKycOpen.value = true
}

function fileToBase64(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Fallo al convertir el archivo a base64.'))
      }
    }
    reader.onerror = (error) => reject(error)
    reader.readAsDataURL(file)
  })
}

async function downloadFront() {
  const blob = new Blob([kycViewer.value?.doc_front as File], {
    type: (kycViewer.value?.doc_front as File).type,
  })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'kyc_front.png'
  a.click()
  window.URL.revokeObjectURL(url)
}

async function downloadBack() {
  const blob = new Blob([kycViewer.value?.doc_back as File], {
    type: (kycViewer.value?.doc_back as File).type,
  })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'kyc_back.png'
  a.click()
  window.URL.revokeObjectURL(url)
}
async function downloadSelfie() {
  const blob = new Blob([kycViewer.value?.doc_selfie as File], {
    type: (kycViewer.value?.doc_selfie as File).type,
  })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'kyc_selfie.png'
  a.click()
  window.URL.revokeObjectURL(url)
}

async function downloadBill() {
  const blob = new Blob([kycViewer.value?.doc_bill as File], {
    type: (kycViewer.value?.doc_bill as File).type,
  })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'kyc_bill.pdf'
  a.click()
  window.URL.revokeObjectURL(url)
}

async function approve() {
  const approveResult = await aproveKyc(
    kycViewer.value.id as string,
    userInfo.username as any,
  )
  if (approveResult) {
    isKycOpen.value = false
    router.push('/admin/kycs')
  }
}

async function reject() {
  const rejectResult = await rejectKyc(
    kycViewer.value.id as string,
    kycViewer.value.rejectReason as string,
    userInfo.username as any,
  )
  if (rejectResult) {
    isRejectReason.value = false
    isKycOpen.value = false
    router.push('/admin/kycs')
  }
}

async function updateFilter() {
  data.value = await defineEventHandlerFiltered(
    query as any,
    fromFilter.value as Date,
    toFilter.value as Date,
  )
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
              {{ kycStats.requested }}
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
              {{ kycStats.rejected }}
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
              {{ kycStats.approved }}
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
        <BaseInput
          class="mb-5"
          color-focus
          v-model="fromFilter"
          type="date"
          label="From"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseInput
          class="mb-5"
          color-focus
          v-model="toFilter"
          type="date"
          label="To"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseButtonIcon rounded="sm" @click="updateFilter">
          <Icon name="ph:funnel-duotone" class="size-7 me-1" />
        </BaseButtonIcon>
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
                <TairoTableHeading uppercase spaced>Document</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Kyc Status</TairoTableHeading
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
              <TairoTableRow v-for="item in data?.kycs" :key="item.id">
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
                  {{ item.document }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseTag
                    v-if="item.isRejected == 0 && item.isAproved == 0"
                    color="danger"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Draft
                  </BaseTag>
                  <BaseTag
                    v-if="item.isRejected == 1"
                    color="danger"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Rejected
                  </BaseTag>
                  <BaseTag
                    v-if="item.isAproved == 1"
                    color="success"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Approved
                  </BaseTag>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseButtonAction @click="manage(item.id)" muted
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
  </div>
  <!-- Modal component -->
  <TairoModal
    :open="isKycOpen"
    size="3xl"
    @close="closeModal"
    class="modal-body"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Kyc - {{ kycViewer?.userName }}
        </h3>
        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div v-if="kycViewer?.document == 'goverment'">
        <div class="grid grid-cols-12 gap-10">
          <div class="col-span-12 md:col-span-4">
            <div class="grid grid-cols-12 gap-1">
              <div class="col-span-12 flex md:col-span-6">
                <span>Front</span>
              </div>
              <div class="col-span-12 flex items-end justify-end md:col-span-6">
                <BaseButtonIcon
                  rounded="md"
                  color="info"
                  data-nui-tooltip="Download front"
                  size="md"
                  @click="downloadFront"
                >
                  <Icon name="ph:download-simple-bold" size="lg"></Icon>
                </BaseButtonIcon>
              </div>
            </div>
          </div>
          <div class="col-span-12 md:col-span-4">
            <div class="grid grid-cols-12 gap-1">
              <div class="col-span-12 flex md:col-span-6">
                <span>Back</span>
              </div>
              <div class="col-span-12 flex items-end justify-end md:col-span-6">
                <BaseButtonIcon
                  rounded="md"
                  color="info"
                  data-nui-tooltip="Download back"
                  size="md"
                  @click="downloadBack"
                >
                  <Icon name="ph:download-simple-bold" size="lg"></Icon>
                </BaseButtonIcon>
              </div>
            </div>
          </div>
          <div class="col-span-12 md:col-span-4">
            <div class="grid grid-cols-12 gap-1">
              <div class="col-span-12 flex md:col-span-6">
                <span>Selfie</span>
              </div>
              <div class="col-span-12 flex items-end justify-end md:col-span-6">
                <BaseButtonIcon
                  rounded="md"
                  color="info"
                  data-nui-tooltip="Download selfie"
                  size="md"
                  @click="downloadSelfie"
                >
                  <Icon name="ph:download-simple-bold" size="lg"></Icon>
                </BaseButtonIcon>
              </div>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-12 gap-10">
          <div
            class="col-span-12 flex items-center justify-center md:col-span-4"
          >
            <img shape="rounded" class="picture-size" :src="doc_front" />
          </div>
          <div
            class="col-span-12 flex items-center justify-center md:col-span-4"
          >
            <img shape="rounded" class="picture-size" :src="doc_back" />
          </div>
          <div
            class="col-span-12 flex items-center justify-center md:col-span-4"
          >
            <img shape="rounded" class="picture-size" :src="doc_selfie" />
          </div>
        </div>
      </div>
      <div v-if="kycViewer?.document == 'bill'">
        <div class="grid grid-cols-12 gap-10">
          <div class="col-span-12 md:col-span-4">
            <div class="grid grid-cols-12 gap-1">
              <div class="col-span-12 flex md:col-span-6">
                <span>Utility Bill</span>
              </div>
              <div class="col-span-12 flex items-end justify-end md:col-span-6">
                <BaseButtonIcon
                  rounded="md"
                  color="info"
                  data-nui-tooltip="Download front"
                  size="md"
                  @click="downloadBill"
                >
                  <Icon name="ph:download-simple-bold" size="lg"></Icon>
                </BaseButtonIcon>
              </div>
            </div>
          </div>
        </div>
        <div class="grid grid-cols-12 gap-10">
          <div
            class="col-span-12 flex items-center justify-center md:col-span-4"
          >
            <VuePDF
              :pdf="pdf"
              :scale="scale - 0.75"
              class="size-20 h-200 w-200 rounded-xl object-cover object-center"
            />
          </div>
        </div>
      </div>
      <BaseTextarea
        v-if="kycViewer.isRejected == true"
        v-model="kycViewer.rejectReason"
        contrast="default-contrast"
        class="m-2"
        label="Reject Razon"
        rounded="md"
        placeholder="Write a message..."
        color-focus
      />
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton
            v-if="kycViewer.isAproved != KYC_APPROVED"
            @click="rejectOpenModal"
          >
            Reject
          </BaseButton>
          <BaseButton
            v-if="kycViewer.isAproved != KYC_APPROVED"
            color="primary"
            variant="solid"
            @click="approve"
          >
            Approve
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isRejectReason" size="md" @close="isRejectReason = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Reject Reason
        </h3>

        <BaseButtonClose @click="isRejectReason = false" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <BaseTextarea
          v-model="kycViewer.rejectReason"
          contrast="default-contrast"
          class="m-2"
          label="Reject Razon"
          rounded="md"
          placeholder="Write a message..."
          color-focus
        />
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="isRejectReason = false"> Decline </BaseButton>

          <BaseButton color="primary" variant="solid" @click="reject">
            Accept
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>
<style scoped>
.picture-size {
  width: 60px;
  height: 60px;
}
.modal-body {
  overflow-y: auto;
}

.table-props {
  min-height: 60px;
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
