<script setup lang="ts">
definePageMeta({
  title: 'Payment Method Management',
  preview: {
    title: 'Payment Method Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import { useRouter } from 'vue-router'
import usePayment from '~/composables/paymentmethod/usePayment'
import { Payment } from '~/types/Payment'
import { UserInfo } from '~/types/userInfo'
const selected = ref<number[]>([])
const selectAll = ref(false)
const isPaymentOpen = ref(false)
const isPaymentCreate = ref(false)
const isPaymentDel = ref(false)
const isPaymentReadOnly = ref(false)
const payment = ref<Payment>(new Payment())
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const {
  getallPayments,
  getPaymentById,
  updatePayment,
  createPayment,
  deletePayment,
} = usePayment()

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
  payments: Payment[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = payments.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = payments
    .filter((i) => {
      return [i.paymentName, String(i.login), i.createdBy].some(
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

  const list = await getallPayments()
  return {
    total: list.length,
    payments: filterData(list, filter, page, perPage),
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
    selected.value = data.value.payments.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.payments.map((item: any) => item.id) ?? []
}

async function closePaymentCreate() {
  isPaymentCreate.value = false
}
async function closePaymentModal() {
  isPaymentOpen.value = false
  isPaymentReadOnly.value = false
}
async function closePaymentDel() {
  isPaymentDel.value = false
}

async function viewPayment(id: string) {
  payment.value = await getPaymentById(id)
  isPaymentOpen.value = true
  isPaymentReadOnly.value = true
}

async function createPaymentOpen() {
  payment.value = new Payment()
  isPaymentCreate.value = true
}

async function editPaymentOpen(id: string) {
  payment.value = await getPaymentById(id)
  isPaymentOpen.value = true
}

async function deletePaymentOpen(id: string) {
  payment.value = await getPaymentById(id)
  isPaymentDel.value = true
}

async function delPayment(id: string) {
  const result = await deletePayment(id)

  if (result) {
    data.value = await defineEventHandler(query)
    isPaymentDel.value = false
  }
}

async function createPayments(payment: Payment) {
  payment.createdBy = userInfo.username
  const result = await createPayment(payment)
  if (result) {
    data.value = await defineEventHandler(query)
    isPaymentCreate.value = false
  }
}

async function editPayment(payment: Payment) {
  payment.updatedBy = userInfo.username
  const result = await updatePayment(payment)

  if (result) {
    data.value = await defineEventHandler(query)
    isPaymentOpen.value = false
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
          color-focus
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter payments..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
        <BaseButton
          color="primary"
          class="w-full sm:w-32"
          @click="createPaymentOpen"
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
                <TairoTableHeading uppercase spaced>Type</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Login</TairoTableHeading>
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
              <TairoTableRow v-for="item in data?.payments" :key="item.id">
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
                  {{ item.paymentName }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.server }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  <BaseTag
                    v-if="item.type === 'crypto'"
                    rounded="md"
                    variant="solid"
                    color="warning"
                  >
                    Crypto
                  </BaseTag>
                  <BaseTag
                    v-if="item.type === 'fiat'"
                    rounded="md"
                    variant="solid"
                    color="success"
                  >
                    Fiat
                  </BaseTag>
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.login }}
                </TairoTableCell>

                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <BaseSwitchThin v-model="item.isActive" color="primary" />
                  </div>
                </TairoTableCell>
                <TairoTableCell spaced>
                  <div class="flex flex-wrap items-center">
                    <div class="grid grid-cols-3 gap-3">
                  <BaseButtonIcon
                    color="primary"
                    data-nui-tooltip="View Payment"
                    size="sm"
                    @click="viewPayment(item.id)"
                  >
                    <Icon name="ph:eye" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
               
                    color="primary"
                    data-nui-tooltip="Edit Payment"
                    size="sm"
              
                    @click="editPaymentOpen(item.id)"
                  >
                    <Icon name="ph:pencil" class="size-5"></Icon>
                  </BaseButtonIcon>
                  <BaseButtonIcon
                    color="danger"
                    data-nui-tooltip="Delete Payment"
                    size="sm"
                    @click="deletePaymentOpen(item.id)"
                  >
                    <Icon name="ph:trash" class="size-5"></Icon>
                  </BaseButtonIcon>
                </div></div>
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

  <TairoModal :open="isPaymentCreate" size="lg" @close="closePaymentCreate">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Create
        </h3>
        <BaseButtonClose @click="closePaymentCreate" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.paymentName"
            type="text"
            label="Payment Name"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.server"
            type="text"
            label="Server"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.login"
            type="text"
            label="Login"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.password"
            type="password"
            label="Password"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.key"
            type="text"
            label="Key"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.secret"
            type="text"
            label="Secret"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.networkFee"
            type="number"
            step="0.01"
            label="Network Fee"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseRadio
            v-model="payment.type"
            name="checkbox_base"
            label="Crypto Currency"
            value="crypto"
            color="primary"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseRadio
            v-model="payment.type"
            name="checkbox_base"
            label="FIAT"
            value="fiat"
            color="primary"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2" v-if="!isPaymentReadOnly">
          <BaseButton @click="closePaymentCreate"> Decline </BaseButton>
          <BaseButton
            color="primary"
            variant="solid"
            @click="createPayments(payment)"
          >
            Create
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isPaymentOpen" size="lg" @close="closePaymentModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          {{ isPaymentReadOnly == true ? 'View Payment' : 'Edit Payment' }} -
          {{ payment.paymentName }}
        </h3>
        <BaseButtonClose @click="closePaymentModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.paymentName"
            type="text"
            label="Payment Name"
            :disabled="isPaymentReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.server"
            type="text"
            label="Server"
            :disabled="isPaymentReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.login"
            type="text"
            label="Login"
            :disabled="isPaymentReadOnly"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.password"
            type="password"
            label="Password"
            :disabled="isPaymentReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.key"
            type="text"
            label="Key"
            :disabled="isPaymentReadOnly"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.secret"
            type="text"
            label="Secret"
            :disabled="isPaymentReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            color-focus
            v-model="payment.networkFee"
            type="number"
            step="0.01"
            label="Network Fee"
            :disabled="isPaymentReadOnly"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseRadio
            v-model="payment.type"
            name="checkbox_base"
            label="Crypto Currency"
            value="crypto"
            color="primary"
            :disabled="isPaymentReadOnly"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseRadio
            v-model="payment.type"
            name="checkbox_base"
            label="FIAT"
            value="fiat"
            color="primary"
            :disabled="isPaymentReadOnly"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2" v-if="!isPaymentReadOnly">
          <BaseButton @click="closePaymentModal"> Decline </BaseButton>
          <BaseButton
            color="primary"
            variant="solid"
            @click="editPayment(payment)"
          >
            Update
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isPaymentDel" size="sm" @close="closePaymentDel">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Payment
        </h3>

        <BaseButtonClose @click="closePaymentDel" />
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
            {{ payment.paymentName }}
          </div>
          <br />
          Are you sure to delete this Payment Provider?
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closePaymentDel">Decline</BaseButton>
          <BaseButton
            color="primary"
            flavor="solid"
            @click="delPayment(payment.id as any)"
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
