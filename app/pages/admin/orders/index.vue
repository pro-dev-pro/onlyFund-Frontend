<!-- eslint-disable vue/valid-v-bind -->
<script setup lang="ts">
definePageMeta({
  title: 'Order Management',
  preview: {
    title: 'Order Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import debounce from 'lodash/debounce'
import { ref } from 'vue'
import useOrder from '~/composables/order/useOrder'
import usePackages from '~/composables/packages/usePackages'
import usePayment from '~/composables/paymentmethod/usePayment'
import usePurchase from '~/composables/purchase/usePurchase'
import { CardInfo } from '~/types/CardInfo'
import type { CouponModel } from '~/types/CouponModel'
import { Giveaway } from '~/types/Giveaway'
import type { OrderList } from '~/types/Order'
import { Order } from '~/types/Order'
import { OrderSumary, ProcessOrder } from '~/types/OrderSummary'
import type { Pricerates } from '~/types/Pricerates'
import { FiatPurchaseRequest } from '~/types/Purchase'
import { UserSelect } from '~/types/Users'

interface Country {
  name: string
  flag: string
}

const {
  getMemberships,
  getMembershipTypes,
  getPriceRatesByType,
  getBrokers,
  makeManualPurchase,
  validateAffiliate,
  validateCoupon,
} = usePurchase()
const { getallPayments } = usePayment()
const { getPackageById } = usePackages()

const membershipTypes = await getMembershipTypes()
const memberships = await getMemberships()
const brokers = await getBrokers()
const giveaway = ref<Giveaway>(new Giveaway())
const blockUserInfo = ref(false)
const loadingModal = ref(false)
const processOrder = ref(new ProcessOrder())
const paymentMethod = ref('')
const phase = ref('')
const phases = ref([])
const orderSumary = ref(new OrderSumary())
const cardInfo = ref<CardInfo>(new CardInfo())
const route = useRoute()
const page = computed(() =>
  Number.parseInt((route.query.page as string) ?? '1'),
)

const affiliateid = ref(route.query.referred as any)
affiliateid.value = route.query.referred ?? ''

const affiliateValidation = ref(false)
const filter = ref('')
const firstName = ref('')
const lastName = ref('')
const email = ref('')
const trx = ref('')
const randomCode = ref('')
const discount = ref(0)
const fromFilter = ref()
const pricerate = ref('')
const accountSizeType = ref('default')
const customAccountSize = ref(0)
const customPrice = ref(0)
const toFilter = ref()
const perPage = ref(25)
const isLoading = ref(false)
const userSelect = ref<UserSelect>(new UserSelect())
const mtAccount = ref(false)
const affiliate = ref(false)
const couponPercentage = ref(0)

const couponCodeValidation = ref(false)
const platforms = ref<string[]>(['Tradelocker'])
const priceRatesList = ref<Pricerates[]>([])
const selectedPackageType = ref('')
const selectedPriceType = ref('')

const pack = ref()
const data = ref()
const isNewOrder = ref(false)

const selectedCountry = ref<string | null>(null)
const countries = ref<Country[]>([])

const orderList: Array<Order> = []
const {
  getAllOrders,
  getOrdersBySearch,
  downloadInvoice,
  cancelOrder,
  completeOrder,
  getFilteredOrders,
} = useOrder()
const order = ref<Order>(new Order())
const isOrderOpen = ref(false)
const selected = ref<number[]>([])
const router = useRouter()
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

async function fetchCountries() {
  try {
    const response = await fetch(
      'https://countriesnow.space/api/v0.1/countries/flag/images',
    )
    if (!response.ok) throw new Error('Failed to fetch countries')
    const data = await response.json()

    countries.value = data.data
  } catch (error) {
    console.error(error)
  }
}

const toast = reactive({
  title: 'Warning',
  message: '',
  color: 'warning',
  icon: 'lucide:triangle-alert',
  closable: true,
})

const toaster = useToaster()
const showToast = (x: string) => {
  toaster.show({
    title: toast.title,
    message: x,
    color: 'warning',
    icon: toast.icon,
    closable: true,
  })
}

async function selectedPackage(typeId: string) {
  couponCodeValidation.value = false
  randomCode.value = ''
  pack.value = membershipTypes.find((obj) => obj.id === typeId)
  priceRatesList.value = reactive(await getPriceRatesByType(typeId as any))
  processOrder.value.packageName = pack.value.type
  if (priceRatesList.value[0] != undefined) {
    selectedPrice(priceRatesList.value[0].id as any)
  }
  selectedPackageType.value = typeId
}

async function selectedPrice(priceId: string) {
  selectedPriceType.value = priceId
  couponCodeValidation.value = false
  randomCode.value = ''
  const priceRate = priceRatesList.value.find((obj: any) => obj.id === priceId)
  pricerate.value = priceId
  processOrder.value.priceRateId = priceRate.Id as any
  processOrder.value.price = priceRate.price as any
  processOrder.value.accountSize = priceRate.account_size as any

  if (accountSizeType.value === 'default') {
    processOrder.value.accountSize = priceRate.account_size as any
  } else {
    processOrder.value.accountSize = customAccountSize.value as any
  }

  orderSumary.value.price = priceRate.price as any
  orderSumary.value.total = priceRate.price as any
  orderSumary.value.tax = 0.0
}

async function validateAff() {
  loadingModal.value = true
  const resp = await validateAffiliate(affiliateid.value)
  loadingModal.value = false
  if (resp) {
    affiliateValidation.value = resp
  } else {
    showToast('The Affiliate referal ' + affiliateid.value + ' not found!!')
  }
}

function updatePriceAddon(percentage: number, updateType: string) {
  discount.value = (orderSumary.value.price as any) * percentage
  orderSumary.value.price -= (orderSumary.value.price as any) * percentage
  orderSumary.value.total =
    (orderSumary.value.price as any) +
    (orderSumary.value.price as any) * (orderSumary.value.tax as any)
}

async function validateCouponCode() {
  loadingModal.value = true
  const obj: CouponModel = await validateCoupon(randomCode.value)
  loadingModal.value = false
  const fechaActual = new Date()
  const fechaVencimiento = new Date(obj.expiration as any)
  if (randomCode.value != obj.code) {
    showToast('The coupon entered is not valid')
    return
  }
  if (fechaVencimiento < fechaActual) {
    showToast('The coupon ' + randomCode.value + ' entered is expired')
    couponCodeValidation.value = false
    return
  } else {
    couponPercentage.value = Number.parseFloat(obj.percentage)
    updatePriceAddon(Number.parseFloat(obj.percentage) / 100, 'd')
    couponCodeValidation.value = true
  }
}

const delay = async (milliseconds: number) => {
  await new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

function filterData(orders: OrderList[], page: number, perPage: number) {
  let offset = (page - 1) * perPage
  let list = orders.slice(offset, offset + perPage)
  return list
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  if (filter !== '') {
    const list = await getOrdersBySearch(filter)
    return {
      total: list.length,
      orders: filterData(list, page, perPage),
    }
  }

  const list = await getAllOrders()
  return {
    total: list.length,
    orders: filterData(list, page, perPage),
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
    selected.value = data.value.orders.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.orders.map((item: any) => item.id) ?? []
}
async function closeModal() {
  isOrderOpen.value = false
}

async function download(seq: any) {
  const result: File = await downloadInvoice(seq)
  const blob = new Blob([result], { type: result.type })
  const url = window.URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'invoice.pdf'
  a.click()
  window.URL.revokeObjectURL(url)
}

const removeDates = async () => {
  fromFilter.value = ''
  toFilter.value = ''
  isLoading.value = true
  data.value = await defineEventHandler(query)
  isLoading.value = false
}

async function downloadCSV() {
  if (!fromFilter.value) {
    showToast('Please fill the FROM date to proceed!')
    return
  }
  if (!toFilter.value) {
    showToast('Please fill the TO date to proceed!')
    return
  }
  if (fromFilter.value > toFilter.value) {
    showToast('The FROM date must be less than the TO date!')
    return
  }
  const fileCsv = await getFilteredOrders(fromFilter.value, toFilter.value)
  const blob = new Blob([fileCsv], { type: 'text/csv;charset=utf-8' })

  const url = window.URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = 'filtered.csv'

  link.click()
  window.URL.revokeObjectURL(url)
}

async function manage(id: string) {
  isOrderOpen.value = true
  priceRatesList.value = reactive(
    await getPriceRatesByType(giveaway.value.membershiptypeId as any),
  )
  order.value = data.value.orders.find((o: Order) => o.id === id)
}

async function updateOrder() {
  if (order.value?.orderStatus == 'completed') {
    isOrderOpen.value = false
    const com = await completeOrder(order.value.id as string)
    if (com) {
      router.push('/admin/orders')
    }
  }
  if (order.value?.orderStatus == 'canceled') {
    isOrderOpen.value = false
    const can = await cancelOrder(order.value.id as string)
    if (can) {
      router.push('/admin/orders')
    }
  }
}

async function closeOrderModal() {
  giveaway.value = new Giveaway()
  isNewOrder.value = false
  orderSumary.value = new OrderSumary()
  processOrder.value = new ProcessOrder()
  firstName.value = ''
  lastName.value = ''
  email.value = ''
  discount.value = 0
  randomCode.value = ''
  affiliateid.value = ''
  pricerate.value = ''
  pack.value = ''
  phases.value = []
  phase.value = ''
  isNewOrder.value = false
  isLoading.value = false
  paymentMethod.value = ''
  accountSizeType.value = 'default'
  customAccountSize.value = 0
  customPrice.value = 0
  selectedPackageType.value = ''
  selectedPriceType.value = ''
  trx.value = ''
}

async function createModal() {
  affiliateValidation.value = false
  if (countries.value.length <= 0) {
    await fetchCountries()
  }
  orderSumary.value = new OrderSumary()
  processOrder.value = new ProcessOrder()
  firstName.value = ''
  lastName.value = ''
  email.value = ''
  discount.value = 0
  randomCode.value = ''
  affiliateid.value = ''
  pricerate.value = ''
  pack.value = ''
  isNewOrder.value = false
  isLoading.value = false
  paymentMethod.value = ''
  selectedPackageType.value = ''
  selectedPriceType.value = ''
  trx.value = ''
  isNewOrder.value = true
}

async function create() {
  //Is newOrder handles the create manual order modal
  isNewOrder.value = false
  isLoading.value = true
  // await new Promise((resolve) => setTimeout(resolve, 5000))
  const fiatPurchaseRequest = ref(new FiatPurchaseRequest())
  if (accountSizeType.value === 'custom') {
    fiatPurchaseRequest.value.passthrough.priceRateId = ''
    fiatPurchaseRequest.value.passthrough.priceRate = customAccountSize.value
    orderSumary.value.total = customPrice.value
    orderSumary.value.price = customPrice.value
    orderSumary.value.tax = 0.0

    processOrder.value.accountSize = customAccountSize.value
    processOrder.value.price = customPrice.value
  } else {
    fiatPurchaseRequest.value.passthrough.priceRateId = pricerate.value
    fiatPurchaseRequest.value.passthrough.priceRate = 0
  }
  fiatPurchaseRequest.value.passthrough.first_name = firstName.value as any
  fiatPurchaseRequest.value.passthrough.last_name = lastName.value
  fiatPurchaseRequest.value.passthrough.email = email.value
  fiatPurchaseRequest.value.passthrough.total = orderSumary.value.total
  fiatPurchaseRequest.value.passthrough.tax = orderSumary.value.tax
  fiatPurchaseRequest.value.passthrough.discount = discount.value
  fiatPurchaseRequest.value.passthrough.unitPrice = orderSumary.value.price
  fiatPurchaseRequest.value.passthrough.item = processOrder.value
    .packageName as any
  fiatPurchaseRequest.value.passthrough.couponCode = randomCode.value
  fiatPurchaseRequest.value.passthrough.affiliateCode = affiliateid.value as any
  fiatPurchaseRequest.value.passthrough.membershipId = pack.value.id
  fiatPurchaseRequest.value.passthrough.phaseId = phase.value
  fiatPurchaseRequest.value.passthrough.country = selectedCountry.value
  fiatPurchaseRequest.value.passthrough.addons = null
  fiatPurchaseRequest.value.passthrough.userId = null
  fiatPurchaseRequest.value.payment = null

  const result = ref(
    await makeManualPurchase(
      fiatPurchaseRequest.value as any,
      paymentMethod.value,
      mtAccount.value as boolean,
      trx.value as string,
      affiliate.value,
    ),
  )
  orderSumary.value = new OrderSumary()
  processOrder.value = new ProcessOrder()
  firstName.value = ''
  lastName.value = ''
  email.value = ''
  discount.value = 0
  randomCode.value = ''
  affiliateid.value = ''
  pricerate.value = ''
  pack.value = ''
  isNewOrder.value = false
  isLoading.value = false
  accountSizeType.value = 'default'
  customAccountSize.value = 0
  customPrice.value = 0
  paymentMethod.value = ''
  selectedPackageType.value = ''
  selectedPriceType.value = ''
  trx.value = ''

  isLoading.value = false
}

const debouncedHandleSearch = debounce(async () => {
  if (query.value) {
    isLoading.value = true
    await router.replace({
      query: {
        ...route.query,
        page: '1',
      },
    })
    query.value.page = 1
    data.value = await defineEventHandler(query)
    isLoading.value = false
  }
}, 1000)

watch([filter], () => {
  debouncedHandleSearch()
})

watch([perPage, page], async () => {
  isLoading.value = true
  data.value = await defineEventHandler(query)
  isLoading.value = false
})
//We whatch the package type to get the phases and be able to select them on create order modal
watch([selectedPackageType], async () => {
  phase.value = ''
  const findMembershipByName = memberships.find(
    (membership) => membership.membershipTypeId === selectedPackageType.value,
  )
  const membership = await getPackageById(findMembershipByzName.id)
  phases.value = membership.phases
})
/**
 * Check if the package phase is not the first phase, if it's not the first phase set the total to 0,
 * otherwise set the selected pricerate to order total
 */

watch([phase], () => {
  const phaseIndex = phases.value.findIndex(
    (currentPhase) => currentPhase.id === phase.value,
  )
  const priceRate = priceRatesList.value.find(
    (obj: any) => obj.id === selectedPriceType.value,
  )
  orderSumary.value.total = <number>priceRate?.price

  if (couponPercentage.value) {
    const discountAmount =
      (couponPercentage.value / 100) * orderSumary.value.total
    orderSumary.value.total -= discountAmount
  }

  if (phaseIndex > 0) {
    orderSumary.value.total = 0
  }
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
          placeholder="Filter orders..."
          class="w-20"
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
        <BaseButtonIcon
          color="danger"
          @click="removeDates"
          rounded="sm"
          data-nui-tooltip="Clear dates"
        >
          <Icon name="ph:eraser-duotone" class="size-7 me-1" />
        </BaseButtonIcon>
        <BaseButton color="primary" @click="downloadCSV">
          <span>Export</span>
          <Icon name="ph:export-duotone" class="size-7 me-1" />
        </BaseButton>
      </template>
      <template #right>
        <BaseButtonIcon
          @click="isNewOrder = true"
          data-nui-tooltip-position="down"
          data-nui-tooltip="Create Manual Order"
          color="success"
          rounded="sm"
        >
          <Icon name="ph:plus-circle-bold" class="size-7 me-1" />
        </BaseButtonIcon>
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
                <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Created At</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>User</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Email</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Items</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Hash</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Order Id</TairoTableHeading>
                <TairoTableHeading uppercase spaced>
                  Order Type
                </TairoTableHeading>
                <TairoTableHeading uppercase spaced
                  >Order Status</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Payment Method</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced
                  >Unit Price</TairoTableHeading
                >
                <TairoTableHeading uppercase spaced>Discount</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Tax</TairoTableHeading>
                <TairoTableHeading uppercase spaced>Total</TairoTableHeading>
                <TairoTableHeading uppercase spaced>referal</TairoTableHeading>
              </template>
              <TairoTableRow v-if="selected.length > 0">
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
              <TairoTableRow v-for="item in data?.orders" :key="item.id">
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
                  <BaseButtonAction
                    v-if="item.orderStatus != 'completed'"
                    muted
                    @click="manage(item.id)"
                    >Manage
                  </BaseButtonAction>
                  <BaseButtonIcon
                    v-if="item.asInvoice == true"
                    rounded="md"
                    color="info"
                    @click="download(item.trasactionId)"
                    data-nui-tooltip="Download Invoice"
                  >
                    <Icon name="ph:download-simple-bold" class="size-3"></Icon>
                  </BaseButtonIcon>
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.createdAt }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.createdBy }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.email }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.items }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.paymentId }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.trasactionId }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.orderType }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.orderStatus }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  <!--change to multiple payment options-->
                  {{ item.paymentMethod == 'fiat' ? 'Card' : 'Crypto' }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.unitPrice }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.discount }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.tax }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.total }}
                </TairoTableCell>
                <TairoTableCell spaced>
                  {{ item.affiliateCode ? item.affiliateCode : 'No Referal' }}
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

  <TairoModal :open="isOrderOpen" size="lg" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Order - #{{ order?.trasactionId }}
        </h3>
        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeModal"> Decline </BaseButton>
          <BaseButton color="primary" variant="solid" @click="updateOrder">
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
  <OrdersManualOrderModal
    :is-modal-open="isNewOrder"
    @close-modal="isNewOrder = false"
    @fetching-data="(isFetching: boolean) => (isLoading = isFetching)"
  />

  <!-- <TairoModal
    :open="isNewOrder"
    size="3xl"
    class="h-full"
    @close="closeOrderModal"
  >
    <template #header>
      Header
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          New Order
        </h3>
        <BaseButtonClose @click="closeOrderModal" />
      </div>
    </template>

    Body
    <div class="p-4">
      <div class="mx-auto w-full">
        <div class="grid grid-cols-12 gap-3">
          <div class="flex justify-between sm:col-span-6">
            <TairoFormGroup label="">
              <div class="flex w-full">
                <div class="col-span-12">
                  <BaseInput
                    color-focus
                    v-model="firstName"
                    label="Name *"
                    type="text"
                    placeholder="John"
                    :disabled="blockUserInfo"
                    required
                  />
                </div>
                <div class="col-span-12">
                  <BaseInput
                    color-focus
                    v-model="lastName"
                    label="Last Name *"
                    placeholder="Doe"
                    type="text"
                    :disabled="blockUserInfo"
                    required
                  />
                </div>
              </div>

              <div class="col-span-12 p-2">
                <BaseInput
                  color-focus
                  v-model="email"
                  label="Email *"
                  placeholder="support@onlyfundsfx.com"
                  type="email"
                  :disabled="blockUserInfo"
                  required
                />
              </div>
              <div class="col-span-12 p-2">
                <BaseSelect
                  v-model="selectedCountry"
                  label="Country *"
                  required
                >
                  <option
                    v-for="country in countries"
                    :key="country.name"
                    :value="country.name"
                  >
                    {{ country.name }}
                  </option>
                </BaseSelect>
              </div>
              <div class="col-span-12 my-5 sm:col-span-8">
                <BaseSwitchThin
                  v-model="mtAccount"
                  label="Create Trading Account"
                />
              </div>
              <div id="platform-div" v-if="mtAccount" class="flex flex-wrap">
                <div v-for="platform in platforms" :key="platform" class="p-2">
                  <BaseRadio
                    name="radio_platform"
                    :checked="platform === platforms[1]"
                  >
                    <div class="flex flex-col">
                      <h4
                        class="text-primary-800 dark:text-primary-400 mb-3 font-sans text-sm font-medium leading-tight"
                      >
                        <center>{{ platform }}</center>
                      </h4>
                    </div>

                    <div class="child absolute end-2 top-3 opacity-0">
                      <Icon
                        name="ph:check-circle-duotone"
                        class="text-success-500 size-7"
                      />
                    </div>
                  </BaseRadio>
                </div>
              </div>
              <section>
                <div
                  class="col-span-12 my-5 sm:col-span-8"
                  v-if="orderSumary.total > 0"
                >
                  <BaseSwitchThin
                    v-model="affiliate"
                    label="Link an affiliate"
                  />
                </div>
                <div v-if="affiliate && orderSumary.total > 0" class="flex">
                  <div class="w-1/2 block">
                    <BaseInput
                      v-model="affiliateid"
                      shape="rounded"
                      label="Affiliate ID"
                      :disabled="affiliateValidation"
                      placeholder="Enter the affiliate id..."
                      icon="lucide:user"
                      color-focus
                    />
                  </div>
                  <div>
                    <BaseButtonIcon
                      @click="validateAff()"
                      :color="affiliateValidation ? 'success' : 'primary'"
                      flavor="outline"
                      shape="curved"
                      :disabled="affiliateValidation"
                      class="w-1/2 block"
                      style="margin-top: 24px"
                      data-nui-tooltip-position="down"
                      data-nui-tooltip="Validate the Affiliate ID"
                    >
                      <Icon
                        :name="
                          affiliateValidation
                            ? 'ph:check'
                            : 'ph:magnifying-glass-duotone'
                        "
                        class="h-5 w-5"
                      />
                    </BaseButtonIcon>
                  </div>
                </div>
              </section>
              <div class="col-span-12 sm:col-span-6">
                <BaseButtonGroup>
                  <BaseInput
                    color-focus
                    v-model="randomCode"
                    shape="rounded"
                    label="Discount Code"
                    :disabled="couponCodeValidation"
                    placeholder="Enter the discount code..."
                    icon="ph:sword-duotone"
                  />
                  <BaseButtonIcon
                    @click="validateCouponCode()"
                    :color="couponCodeValidation ? 'success' : 'primary'"
                    flavor="outline"
                    shape="curved"
                    :disabled="couponCodeValidation"
                    style="margin-top: 24px"
                    data-nui-tooltip-position="down"
                    data-nui-tooltip="Validate Your Coupon"
                  >
                    <Icon
                      :name="
                        couponCodeValidation
                          ? 'ph:check'
                          : 'ph:magnifying-glass-duotone'
                      "
                      class="h-5 w-5"
                    />
                  </BaseButtonIcon>
                </BaseButtonGroup>
              </div>
            </TairoFormGroup>
          </div>
          <div class="col-span-12 sm:col-span-5">
            <BaseSelect
              label="Package Type"
              class="mb-4"
              label-class="text-left"
              v-model="selectedPackageType"
              @change="selectedPackage(selectedPackageType)"
            >
              <option
                v-for="mtype in membershipTypes"
                :key="mtype.id"
                :value="mtype.id"
              >
                {{ mtype.type }}
              </option>
            </BaseSelect>
            <div class="col-span-12 sm:col-span-5">
              <div class="mb-4">
                <BaseRadio
                v-model="accountSizeType"
                name="account_size_type"
                label="Default Account Size"
                value="default"
                class="mr-4"
                />
                <BaseRadio
                v-model="accountSizeType"
                name="account_size_type"
                label="Custom Account Size"
                value="custom"
                />
              </div>
            </div>
            <div class="col-span-12 sm:col-span-5"
            v-if="accountSizeType === 'default'"
            >
              <BaseSelect
                v-model="selectedPriceType"
                label="Default Account Size"
                class="mb-4"
                @change="selectedPrice(selectedPriceType)"
                :disabled="accountSizeType !== 'default'"
              >
                <option
                  v-for="price in priceRatesList"
                  :key="price.id"
                  :value="price.id"
                  :checked="price === priceRatesList[0]"
                >
                  {{ formatPrice(price.account_size as any) }}
                </option>
              </BaseSelect>
            </div>
            <div class="col-span-12 sm:col-span-5"
            v-if="accountSizeType === 'custom'"
            >
              <BaseInputNumber
                v-model="customAccountSize"
                label="Custom Account Size"
                placeholder="$0.00"
                icon="ph:currency-circle-dollar-duotone"
                :min="0"
                :step="0.01"
                :disabled="accountSizeType !== 'custom'"
              />
              <BaseInputNumber
                v-model="customPrice"
                label="Total Price"
                placeholder="$0.00"
                icon="ph:currency-circle-dollar-duotone"
                :min="0"
                :step="0.01"
                :disabled="accountSizeType !== 'custom'"
              />
            </div>
            <div class="col-span-12 sm:col-span-5" v-if="phases.length > 0">
              <BaseSelect v-model="phase" label="Phases" class="mb-4">
                <option v-for="phase in phases" :value="phase.id">
                  {{ phase.title }}
                </option>
              </BaseSelect>
            </div>
            <div class="col-span-12 sm:col-span-5">
              <BaseSelect
                v-model="paymentMethod"
                label="Payment Method"
                class="mb-4"
              >
                <option value="crypto">Crypto</option>
                <option value="creditCard">Credit Card</option>
                <option value="wiretransfer">WireTransfer</option>
                <option value="payPal">PayPal</option>
                <option value="cash">Cash</option>
              </BaseSelect>
            </div>
            <div class="col-span-12 sm:col-span-5">
              <BaseInput
                v-model="trx"
                color-focus
                label="Transaction ID"
                placeholder="0000000000"
                type="text"
                :disabled="blockUserInfo"
                required
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      Footer
      <div class="p-4 md:p-6">
        <div class="flex gap-x-4">
          <BaseText size="lg" class="text-muted-800 dark:text-muted-100 self-center">
            <span class="font-semibold"
              v-if="accountSizeType === 'custom'"
              >{{ formatPrice(customPrice) }}
            </span>
            <span class="font-semibold"
              v-else
              >{{ formatPrice(orderSumary?.total) }}
            </span>
          </BaseText>
          <BaseButton @click="closeOrderModal">Cancel</BaseButton>
          <BaseButton color="primary" variant="solid" @click="create">
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>  -->
  <LoadingModal v-if="isLoading" class="z-[100]"></LoadingModal>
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
