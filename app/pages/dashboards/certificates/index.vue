<script setup lang="ts">
definePageMeta({
  title: 'Certificates',
  preview: {
    title: 'Certificates',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import useCertificates from '~/composables/certificates/useCertificates'

import type { Certificates } from '~/types/Certificates'

import {
  WITHDRAWAL_CERT,
  CHALLENGE_CERT,
  FUNDED_CERT,
  KYC_CERT,
} from '~/types/globalConstants'

import { UserInfo } from '~/types/userInfo'
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(5)
const data = ref()
const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { downloadCertificatesbyCerName, getCertificatesByUser } =
  useCertificates()
const selected = ref<number[]>([])

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  certificates: Certificates[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = certificates.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = certificates
    .filter((i) => {
      return [i.name, i.certName, i.createdBy].some((i) => i?.match(filterRe))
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

  const list = await getCertificatesByUser(userInfo.username as any)
  return {
    total: list.length,
    certificates: filterData(list, filter, page, perPage),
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
    selected.value = data.value.certificates.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.certificates.map((item: any) => item.id) ?? []
}

async function downloadCert(cert: Certificates) {
  const result: File = await downloadCertificatesbyCerName(
    cert.userId,
    cert.certName,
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
  <TairoContentWrapper>
    <template #left>
      <BaseInput
        v-model="filter"
        class="!text-primary-800 dark:!text-primary-300"
        color-focus
        icon="lucide:search"
        placeholder="Filter certificates..."
        :classes="{
          wrapper: 'w-full sm:w-auto',
        }"
      />
    </template>
    <template #right>
      <BaseSelect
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
              <TairoTableHeading uppercase spaced>User</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Certificate</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Type</TairoTableHeading>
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
            <TairoTableRow v-for="item in data?.certificates" :key="item.id">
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
              <TairoTableCell spaced>
                {{ item.certName }}
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.certificateType === WITHDRAWAL_CERT"
                  color="info"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Withdrawals
                </BaseTag>
                <BaseTag
                  v-if="item.certificateType === CHALLENGE_CERT"
                  color="info"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Challenge
                </BaseTag>
                <BaseTag
                  v-if="item.certificateType === FUNDED_CERT"
                  color="info"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Funded
                </BaseTag>
                <BaseTag
                  v-if="item.certificateType === KYC_CERT"
                  color="info"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  KYC Certification
                </BaseTag>
              </TairoTableCell>

              <TairoTableCell spaced>
                <BaseButtonIcon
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
