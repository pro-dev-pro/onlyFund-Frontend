<script setup lang="ts">
definePageMeta({
  title: 'SMTP Management',
  preview: {
    title: 'SMTP Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import useSmtp from '~/composables/smtp/useSmtp'
import { Smtp } from '~/types/Smtp'
import { UserInfo } from '~/types/userInfo'
const selected = ref<number[]>([])
const selectAll = ref(false)
const isSmtpOpen = ref(false)
const isSmtpCreate = ref(false)
const isSmtpDel = ref(false)
const isSmtpReadOnly = ref(false)
const smtp = ref<Smtp>(new Smtp())
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const { getallSmtps, getSmtpById, updateSmtp, createSmtp, deleteSmtp } =
  useSmtp()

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
  smtps: Smtp[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = smtps.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = smtps
    .filter((i) => {
      return [i.smtpName, i.login, i.createdBy].some((i) => i?.match(filterRe))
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

  const list = await getallSmtps()
  return {
    total: list.length,
    smtps: filterData(list, filter, page, perPage),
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
    selected.value = data.value.smtps.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.smtps.map((item: any) => item.id) ?? []
}

async function closeSmtpCreate() {
  isSmtpCreate.value = false
}
async function closeSmtpModal() {
  isSmtpOpen.value = false
  isSmtpReadOnly.value = false
}
async function closeSmtpDel() {
  isSmtpDel.value = false
}

async function viewSmtp(id: string) {
  smtp.value = await getSmtpById(id)
  isSmtpOpen.value = true
  isSmtpReadOnly.value = true
}

async function createSmtpOpen() {
  smtp.value = new Smtp()
  isSmtpCreate.value = true
}

async function editSmtpOpen(id: string) {
  smtp.value = await getSmtpById(id)
  isSmtpOpen.value = true
}

async function deleteSmtpOpen(id: string) {
  smtp.value = await getSmtpById(id)
  isSmtpDel.value = true
}

async function delSmtp(id: string) {
  const result = await deleteSmtp(id)

  if (result) {
    isSmtpDel.value = false
    data.value = await defineEventHandler(query)
  }
}

async function createSmtps(smtp: Smtp) {
  smtp.createdBy = userInfo.username
  const result = await createSmtp(smtp)
  if (result) {
    isSmtpCreate.value = false
    data.value = await defineEventHandler(query)
  }
}

async function editSmtp(smtp: Smtp) {
  smtp.updatedBy = userInfo.username
  const result = await updateSmtp(smtp)

  if (result) {
    isSmtpOpen.value = false
    data.value = await defineEventHandler(query)
  }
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
          placeholder="Filter smtps..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
        <BaseButton
          color="primary"
          class="w-full sm:w-32"
          @click="createSmtpOpen"
        >
          <span>Create</span>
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
                <TairoTableHeading uppercase spaced>Name</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Server</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Login</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Port</TairoTableHeading>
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
              <TairoTableRow v-for="item in data?.smtps" :key="item.id">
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
                  {{ item.smtpName }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.server }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.login }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.port }}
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
                    data-nui-tooltip="View Smtp"
                    size="sm"
                    class="m-1"
                    @click="viewSmtp(item.id)"
                  >
                    <Icon name="ph:eye" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    rounded="md"
                    color="primary"
                    data-nui-tooltip="Edit Smtp"
                    size="sm"
                    class="m-1"
                    @click="editSmtpOpen(item.id)"
                  >
                    <Icon name="ph:pencil" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    rounded="md"
                    color="danger"
                    data-nui-tooltip="Delete Smtp"
                    size="sm"
                    class="m-1"
                    @click="deleteSmtpOpen(item.id)"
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

  <TairoModal :open="isSmtpCreate" size="lg" @close="closeSmtpCreate">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Create
        </h3>
        <BaseButtonClose @click="closeSmtpCreate" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            focus
            v-model="smtp.smtpName"
            type="text"
            label="Smtp Name"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput focus v-model="smtp.server" type="text" label="Server" />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput focus v-model="smtp.port" type="text" label="Port" />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput focus v-model="smtp.login" type="text" label="Login" />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            focus
            v-model="smtp.password"
            type="password"
            label="Password"
          />
        </div>
      </div>
      <div class="mt-4 grid grid-cols-12 gap-3 p-2">
        <div class="col-span-12 sm:col-span-6">
          <BaseSwitchThin
            class="text-2xl"
            v-model="smtp.isDefault"
            label="is Default"
            color="success"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2" v-if="!isSmtpReadOnly">
          <BaseButton @click="closeSmtpCreate"> Decline </BaseButton>
          <BaseButton
            color="primary"
            variant="solid"
            @click="createSmtps(smtp)"
          >
            Create
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isSmtpOpen" size="lg" @close="closeSmtpModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          {{ isSmtpReadOnly == true ? 'View Smtp' : 'Edit Smtp' }} -
          {{ smtp.smtpName }}
        </h3>
        <BaseButtonClose @click="closeSmtpModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="smtp.smtpName"
            type="text"
            label="Smtp Name"
            :disabled="isSmtpReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="smtp.server"
            type="text"
            label="Server"
            :disabled="isSmtpReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="smtp.login"
            type="text"
            label="Login"
            :disabled="isSmtpReadOnly"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="smtp.password"
            type="password"
            label="Password"
            :disabled="isSmtpReadOnly"
          />
        </div>
      </div>
      <div class="mt-4 grid grid-cols-12 gap-3 p-2">
        <div class="col-span-12 sm:col-span-6">
          <BaseSwitchThin
            class="text-2xl"
            v-model="smtp.isDefault"
            label="is Default"
            color="success"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2" v-if="!isSmtpReadOnly">
          <BaseButton @click="closeSmtpModal"> Decline </BaseButton>
          <BaseButton color="primary" variant="solid" @click="editSmtp(smtp)">
            Update
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isSmtpDel" size="sm" @close="closeSmtpDel">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Smtp
        </h3>

        <BaseButtonClose @click="closeSmtpDel" />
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
            {{ smtp.smtpName }}
          </div>
          <br />
          Are you sure to delete this Smtp Provider?
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeSmtpDel">Decline</BaseButton>
          <BaseButton
            color="primary"
            flavor="solid"
            @click="delSmtp(smtp.id as any)"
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
