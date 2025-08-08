<script setup lang="ts">
definePageMeta({
  title: 'Email Template Management',
  preview: {
    title: 'Email Template Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import useTemplates from '~/composables/emailtemplates/useTemplates'
import { EmailTemplates, EmailTemplatesTable } from '~/types/EmailTemplates'
import { UserInfo } from '~/types/userInfo'
const selected = ref<number[]>([])
const route = useRoute()
const isTemplateDel = ref(false)
const isTemplateView = ref(false)
const testId = ref('')
const template = ref<string>('')
const loadingModal = ref(false)
const templateUsageStatus = ref<{ [key: string]: string }>({})
const emailTemplates = ref<EmailTemplates>(new EmailTemplates())
const emailTemplatesTable = ref<EmailTemplatesTable>(new EmailTemplatesTable())
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const {
  getAllTemplates,
  getTemplateById,
  deleteTemplates,
  testtemplates,
  getPhasesByTemplate,
  getEmailTemplatesWithPhases,
} = useTemplates()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()
const filter = ref('')
const perPage = ref(25)
const data = ref()
const router = useRouter()

const toast = reactive({
  title: 'Notification',
  message: '',
  color: 'info',
  icon: 'lucide:x',
  closable: true,
})

const toaster = useToaster()
const showToast = (x: string) => {
  toaster.show({
    title: toast.title,
    message: x,
    color: 'info',
    icon: toast.icon,
    closable: true,
  })
}

onMounted(async () => {
  loadingModal.value = true
  data.value = await defineEventHandler(query)
  // checkTemplateUsageStatus(data)
  loadingModal.value = false
})

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  emailTemplates: EmailTemplatesTable[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    return emailTemplates.slice(offset, offset + perPage)
  }

  const filterRe = new RegExp(filter, 'i')
  const filtered = emailTemplates
    .filter((i) => {
      return [i.templateName, i.type, i.createdBy].some((i) =>
        i?.match(filterRe),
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

  const list = await getEmailTemplatesWithPhases()

  const templatesWithStatus = list.map((templateData: any) => {
    const template = templateData
    const phases = template.phases || []
    return {
      ...template,
      used: phases.length > 0,
    }
  })

  return {
    total: templatesWithStatus.length,
    emailTemplates: filterData(templatesWithStatus, filter, page, perPage),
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
    selected.value = data.value.emailTemplates.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.emailTemplates.map((item: any) => item.id) ?? []
}

async function closeTemplateDel(id: string) {
  isTemplateDel.value = false
}
async function closeTemplateView() {
  isTemplateView.value = false
}

async function openTemplateView(id: string) {
  emailTemplates.value = await getTemplateById(id)
  template.value = (await fileToText(
    emailTemplates.value.template as File,
  )) as string
  isTemplateView.value = true
  testId.value = id
}

async function openTemplateDel(id: string) {
  emailTemplates.value = await getTemplateById(id)
  isTemplateDel.value = true
}
async function delTemplate(id: string) {
  const result = await deleteTemplates(id)
  if (result) {
    isTemplateDel.value = false
    data.value = await defineEventHandler(query)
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

async function testTemplate() {
  await testtemplates(emailTemplates.value.id as any, userInfo.email as any)
  showToast('The email was send!!')
}

// async function checkTemplateUsageStatus(data: any) {
//   for (const template of data.value.emailTemplates) {
//     const phases = await getPhasesByTemplate(template.id)
//     templateUsageStatus.value[template.id] =
//       phases.length > 0 ? 'Used' : 'Unused'
//   }
// }

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
  // checkTemplateUsageStatus(data)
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
          to="/admin/email-templates/own"
        >
          <span>Create</span>
        </BaseButton>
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
                <TairoTableHeading uppercase spaced>Used</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Type</TairoTableHeading>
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
              <TairoTableRow
                v-for="item in data?.emailTemplates"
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
                  {{ item.templateName }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseTag
                    v-if="item.used"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Used
                  </BaseTag>
                  <BaseTag
                    v-else
                    color="warning"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Unused
                  </BaseTag>
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.type }}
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
                    data-nui-tooltip="View EmailTemplates"
                    size="sm"
                    class="m-1"
                    @click="openTemplateView(item.id)"
                  >
                    <Icon name="ph:eye" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    rounded="md"
                    color="primary"
                    data-nui-tooltip="Edit EmailTemplates"
                    size="sm"
                    :to="'/admin/email-templates/own/' + item.id"
                    class="m-1"
                  >
                    <Icon name="ph:pencil" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    v-if="item.used === false"
                    rounded="md"
                    color="danger"
                    data-nui-tooltip="Delete EmailTemplates"
                    size="sm"
                    @click="openTemplateDel(item.id)"
                    class="m-1"
                  >
                    <Icon name="ph:trash" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    v-else
                    rounded="md"
                    color="danger"
                    data-nui-tooltip="Delete EmailTemplates"
                    size="sm"
                    @click="openTemplateDel(item.id)"
                    class="m-1"
                    disabled
                  >
                    <Icon name="ph:trash" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    v-if="item.type == 'announcement'"
                    rounded="md"
                    color="primary"
                    data-nui-tooltip="Send Announcement"
                    data-nui-tooltip-position="left"
                    size="sm"
                    class="m-1"
                    :to="'/admin/email-templates/ann/' + item.id"
                  >
                    <Icon name="ph:paper-plane-tilt-duotone" class="size-5" />
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    v-else
                    rounded="md"
                    color="none"
                    data-nui-tooltip="Send Announcement - Unavailable"
                    data-nui-tooltip-position="left"
                    size="sm"
                    class="m-1"
                    :to="'/admin/email-templates/ann/' + item.id"
                    disabled
                  >
                    <Icon name="ph:paper-plane-tilt-duotone" class="size-5" />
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
          class="!text-primary-800 dark:!text-primary-300"
          v-model="template"
          contrast="default"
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
              class="!text-primary-800 dark:!text-primary-300"
              v-model="emailTemplates.templateName"
              label="Name"
              disabled
            />
          </div>
          <div class="col-span-12 sm:col-span-3">
            <BaseInput
              class="!text-primary-800 dark:!text-primary-300"
              v-model="emailTemplates.type"
              label="Type"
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
          <BaseButton @click="testTemplate">Test Template</BaseButton>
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
            {{ emailTemplates?.templateName }}
          </div>
          <br />
          Are you sure you want to delete this Email Template?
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
            @click="delTemplate(emailTemplates.id as any)"
            >Accept</BaseButton
          >
        </div>
      </div>
    </template>
  </TairoModal>
  <LoadingModal v-if="loadingModal"></LoadingModal>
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
