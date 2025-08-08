<script setup lang="ts">
definePageMeta({
  title: 'Certificate Template Management',
  preview: {
    title: 'Certificate Template Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import useCertificates from '~/composables/certificates/useCertificates'
import { CertificatesTemplate } from '~/types/CertificatesTemplate'
import { UserInfo } from '~/types/userInfo'
const selected = ref<number[]>([])
const route = useRoute()
const isTemplateDel = ref(false)
const isTemplateView = ref(false)
const template = ref<string>('')
const certificatesTemplate = ref<CertificatesTemplate>(
  new CertificatesTemplate(),
)
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const {
  getCertificateTemplates,
  getCertificateTemplateById,
  deleteCertificateTemplate,
} = useCertificates()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()
const filter = ref('')
const perPage = ref(5)
const data = ref()
const router = useRouter()

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  certificatesTemplate: CertificatesTemplate[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = certificatesTemplate.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = certificatesTemplate
    .filter((i) => {
      return [i.certName, i.createdBy].some((i) => i?.match(filterRe))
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

  const list = await getCertificateTemplates()
  return {
    total: list.length,
    certificatesTemplate: filterData(list, filter, page, perPage),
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
    selected.value =
      data.value.certificatesTemplate.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value =
    listedAll.certificatesTemplate.map((item: any) => item.id) ?? []
}

async function closeTemplateDel(id: string) {
  isTemplateDel.value = false
}
async function closeTemplateView() {
  isTemplateView.value = false
}

async function openTemplateView(id: string) {
  certificatesTemplate.value = await getCertificateTemplateById(id)
  template.value = (await fileToText(
    certificatesTemplate.value.template as File,
  )) as string
  isTemplateView.value = true
}

async function openTemplateDel(id: string) {
  certificatesTemplate.value = await getCertificateTemplateById(id)
  isTemplateDel.value = true
}
async function delTemplate(id: string) {
  const result = await deleteCertificateTemplate(id)
  if (result) {
    isTemplateDel.value = false
    navigateTo('/admin/certificates')
  }
}

async function fileToText(file: File): Promise<string> {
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
    reader.readAsText(file, 'utf-8')
  })
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
</script>

<template>
  <div>
    <br />
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter templates..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
        <BaseButton
          color="primary"
          class="w-full sm:w-32"
          to="/admin/certificates/own"
        >
          <span>Create</span>
        </BaseButton>
        <BaseSelect
          contrast="muted"
          v-model="perPage"
          label=""
          :classes="{
            wrapper: 'w-full sm:w-40',
          }"
        >
          <option class="dark:text-primary-400" :value="5">5 per page</option>
          <option class="dark:text-primary-400" :value="10">10 per page</option>
          <option class="dark:text-primary-400" :value="25">25 per page</option>
          <option class="dark:text-primary-400" :value="50">50 per page</option>
          <option class="dark:text-primary-400" :value="100">
            100 per page
          </option>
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

                <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Actions</TairoTableHeading>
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
              <TairoTableRow
                v-for="item in data?.certificatesTemplate"
                :key="item.id"
              >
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
                  {{ item.certName }}
                </TairoTableCell>

                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <BaseSwitchThin v-model="item.isActive" color="primary" />
                  </div>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseButtonIcon
                    rounded="md"
                    color="primary"
                    data-nui-tooltip="View CertificatesTemplate"
                    size="sm"
                    class="m-1"
                    @click="openTemplateView(item.id)"
                  >
                    <Icon name="ph:eye" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    rounded="md"
                    color="primary"
                    data-nui-tooltip="Edit CertificatesTemplate"
                    size="sm"
                    :to="'/admin/certificates/own/' + item.id"
                    class="m-1"
                  >
                    <Icon name="ph:pencil" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    rounded="md"
                    color="danger"
                    data-nui-tooltip="Delete CertificatesTemplate"
                    size="sm"
                    @click="openTemplateDel(item.id)"
                    class="m-1"
                  >
                    <Icon name="ph:trash" class="size-5"></Icon>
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
  <TairoModal :open="isTemplateView" size="2xl" @close="closeTemplateView">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Template
        </h3>

        <BaseButtonClose @click="closeTemplateView" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <BaseCard class="p-6">
        <BaseTextarea
          v-model="template"
          contrast="muted"
          label="Email Template"
          rounded="md"
          rows="10"
          placeholder="Write a template..."
          color-focus
          disabled
        />

        <div class="grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-3">
            <BaseInput
              v-model="certificatesTemplate.certName"
              label="Name"
              disabled
            />
          </div>
        </div>
      </BaseCard>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeTemplateView">Close</BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isTemplateDel" size="sm" @close="closeTemplateDel">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Template
        </h3>

        <BaseButtonClose @click="closeTemplateDel" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div
        class="mx-auto w-full max-w-xs text-center"
        style="align-items: center"
      >
        <div
          class="relative mx-auto mb-1 flex h-24 w-24"
          style="align-items: center"
        >
          <BaseIconBox size="xl" shape="full" flavor="solid" color="danger">
            <Icon name="ph:x-circle-duotone" class="h-12 w-12" />
          </BaseIconBox>
        </div>

        <div
          class="font-alt text-muted-500 dark:text-muted-400 text-center text-sm leading-5"
          style="margin: 2% 2%; align-items: center"
        >
          <div style="color: crimson; font-weight: bolder">
            {{ certificatesTemplate?.certName }}
          </div>
          <br />
          Are you sure to delete this Certificate Template?
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeTemplateDel">Decline</BaseButton>
          <BaseButton
            color="primary"
            flavor="solid"
            @click="delTemplate(certificatesTemplate.id as any)"
            >Accept</BaseButton
          >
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
