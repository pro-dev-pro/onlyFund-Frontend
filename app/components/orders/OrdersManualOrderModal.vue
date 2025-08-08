<script setup lang="ts">
import usePackages from '~/composables/packages/usePackages'
import usePurchase from '~/composables/purchase/usePurchase'
import type { CouponModel } from '~/types/CouponModel'
import { Membership, MembershipType } from '~/types/Membership'
import type { Phases } from '~/types/Packages'
//deploy comment
interface UserData {
  name: string
  lastName: string
  email: string
  country: string
}

interface OrderData {
  platform: Platform
  affiliate: string
  total: number
  coupon: {
    code: string
    discount: number
  }
  paymentMethod: string
  membership: Membership
  packageType: MembershipType
  priceRate: {
    price: number
    id: string
    account_size: string
  }
  transactionId: number
  phaseId: string
}

interface Platform {
  name: string
  value: string
}

interface Country {
  name: string
}

interface Props {
  isModalOpen: boolean
}
interface Emits {
  (e: 'closeModal', value: boolean): void
  (e: 'fetchingData', value: boolean): void
}

const {
  validateAffiliate,
  validateCoupon,
  getMemberships,
  getMembershipTypes,
} = usePurchase()
const { getPackageById } = usePackages()
const {
  public: { apiurl },
} = useRuntimeConfig()
const toaster = useToaster()

const userData = ref<UserData>({
  name: '',
  lastName: '',
  email: '',
  country: '',
})

const orderData = ref<OrderData>({
  platform: {
    name: '',
    value: '',
  },
  affiliate: '',
  total: 0,
  coupon: {
    code: '',
    discount: 0,
  },
  paymentMethod: '',
  membership: {},
  packageType: {},
  priceRate: {
    price: 0,
    id: '',
    account_size: '',
  },
  transactionId: 0,
  phaseId: '',
})

const isCreatingTradingAccount = ref<boolean>(false)
const isAffiliateOrder = ref<boolean>(false)
const isAffiliateValid = ref<boolean>(false)
const isCouponCodeValid = ref<boolean>(false)

const memberships = ref<Membership[]>(await getMemberships())
const membershipsType = ref<MembershipType[]>()
const priceRatesList = ref([])
const phasesList = ref<Phases[]>([])

const accountSizeType = ref('default')
const customAccountSize = ref(0)
const customPrice = ref(0)
const props = defineProps<Props>()
const emit = defineEmits<Emits>()

const countries = ref<Country[]>([])
const platforms = ref<Platform[]>([
  { name: 'Tradelocker', value: 'tl' },
  { name: 'MT5', value: 'mt5' },
])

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

async function validateCouponCode() {
  emit('fetchingData', true)
  const fetchedCoupon: CouponModel = await validateCoupon(
    orderData.value.coupon.code,
  )
  emit('fetchingData', false)

  const fechaActual = new Date()
  const fechaVencimiento = new Date(fetchedCoupon.expiration as any)
  if (orderData.value.coupon.code != fetchedCoupon.code) {
    toaster.show({
      title: 'warning',
      message: `Coupon is not valid`,
      color: 'warning',
      icon: 'lucide:triangle-alert',
      closable: true,
    })
    return (orderData.value.coupon.code = '')
  }
  if (fechaVencimiento < fechaActual) {
    toaster.show({
      title: 'warning',
      message: `Coupon is not expired`,
      color: 'warning',
      icon: 'lucide:triangle-alert',
      closable: true,
    })
    return (orderData.value.coupon.code = '')
  } else {
    orderData.value.coupon = {
      code: fetchedCoupon.code,
      discount: Number(fetchedCoupon.percentage),
    }
    orderData.value.total = applyDiscountToTotal(
      orderData.value.total,
      orderData.value.coupon.discount,
    )

    isCouponCodeValid.value = true
  }
}

const applyDiscountToTotal = (total: number, discountPercentage: number) => {
  const discountAmount = total * (discountPercentage / 100)
  console.log(discountAmount, total, discountAmount)
  return total - discountAmount
}

async function handleAffiliateValidation() {
  emit('fetchingData', true)
  const isValid = await validateAffiliate(orderData.value.affiliate)
  emit('fetchingData', false)

  if (!isValid) {
    toaster.show({
      title: 'warning',
      message: `Affiliate: ${orderData.value.affiliate} is not valid`,
      color: 'warning',
      icon: 'lucide:triangle-alert',
      closable: true,
    })
    return
  }

  isAffiliateValid.value = isValid
}

const generateManualOrder = async (
  queryParams: {
    paymentMethod: string
    platform: string
    affiliate: string
  },
  requestBody: {},
) => {
  const { data, error } = await useFetch(`${apiurl}/purchase`, {
    method: 'POST',
    query: {
      fiat: true,
      manual: true,
      paymentMethod: queryParams.paymentMethod,
      platform: queryParams.platform,
      affiliate: queryParams.affiliate,
      trading_account: isCreatingTradingAccount.value,
      priceRateId: orderData.value.priceRate.id,
    },
    body: requestBody,
  })
  return {
    data: data.value ? data.value : {},
    error: error.value,
  }
}

const getSelectedMembership = computed(() => {
  return memberships.value!.find(
    (membership) =>
      membership.membershipTypeId === orderData.value.packageType.id,
  )
})

const processManualOrder = async () => {
  //todo: change this to a better validation with zod
  // for (const key in userData.value) {
  //   if (!userData.value[key as keyof UserData]) {
  //     toaster.show({
  //       title: 'error',
  //       message: `Please fill all user data fields`,
  //       color: 'danger',
  //       icon: 'lucide:x-circle',
  //       closable: true,
  //     })
  //     return
  //   }
  // }

  if (!orderData.value.packageType.id) {
    toaster.show({
      title: 'error',
      message: `Please select a package type`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  if (!orderData.value.priceRate.id && accountSizeType.value === 'default') {
    toaster.show({
      title: 'error',
      message: `Please select a price rate`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  if (!customAccountSize.value && accountSizeType.value === 'custom') {
    toaster.show({
      title: 'error',
      message: `Please enter a custom account size`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  if (!customPrice.value && accountSizeType.value === 'custom') {
    toaster.show({
      title: 'error',
      message: `Please enter a custom price`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  if (!orderData.value.phaseId) {
    toaster.show({
      title: 'error',
      message: `Please select a phase`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  if (!orderData.value.paymentMethod) {
    toaster.show({
      title: 'error',
      message: `Please select a payment method`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  if (!orderData.value.transactionId) {
    toaster.show({
      title: 'error',
      message: `Please enter a transaction ID`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }

  emit('fetchingData', true)
  if (accountSizeType.value === 'custom') {
    orderData.value.priceRate.id = ''
    orderData.value.priceRate.price = customAccountSize.value
    orderData.value.total = customPrice.value
  } else {
    orderData.value.priceRate.price = 0
  }
  const manualOrderRequestBody = {
    first_name: userData.value.name,
    last_name: userData.value.lastName,
    email: userData.value.email,
    country: userData.value.country,
    membershipId: orderData.value.packageType.id,
    item: getSelectedMembership.value!.name,
    total: orderData.value.total,
    discount: orderData.value.coupon.discount,
    unitPrice: orderData.value.total,
    phaseId: orderData.value.phaseId,
    affiliateCode: isAffiliateOrder.value ? orderData.value.affiliate : null,
    tax: 0,
    addons: null,
    // isCreatingTradeAccount: isCreatingTradingAccount.value,
    priceRateId: orderData.value.priceRate.id,
    priceRate: orderData.value.priceRate.price,
    paymentMethod: orderData.value.paymentMethod,
    // isCreatingTradeAccount: isCreatingTradingAccount.value,
  }
  emit('closeModal', true)

  const manualOrderResponse = await generateManualOrder(
    {
      paymentMethod: orderData.value.paymentMethod,
      platform: orderData.value.platform.value,
      affiliate: orderData.value.affiliate,
    },
    manualOrderRequestBody,
  )
  emit('fetchingData', false)
  if (manualOrderResponse.error) {
    toaster.show({
      title: 'error',
      message: `An error occurred while creating the order`,
      color: 'danger',
      icon: 'lucide:x-circle',
      closable: true,
    })
    return
  }
  toaster.show({
    title: 'success',
    message: `Order created successfully`,
    color: 'success',
    icon: 'lucide:check-circle',
    closable: true,
  })
}
watch(
  () => orderData.value.packageType,
  async () => {
    priceRatesList.value = orderData.value.packageType.priceRates!.map(
      (price) => {
        return {
          price: price.price!,
          id: price.id!,
          account_size: price.account_size!,
        }
      },
    )
    const findMembershipByPackageType = memberships.value.find(
      (membership) =>
        membership.membershipTypeId == orderData.value.packageType.id,
    )
    const selectedMembershipData = await getPackageById(
      <string>findMembershipByPackageType!.id,
    )
    phasesList.value = selectedMembershipData.phases
  },
)

watch(
  () => orderData.value.priceRate,
  () => {
    if (orderData.value.coupon.discount > 0) {
      orderData.value.total = applyDiscountToTotal(
        Number(orderData.value.priceRate.price),
        orderData.value.coupon.discount,
      )
    } else {
      orderData.value.total = Number(orderData.value.priceRate.price)
    }
  },
  {
    deep: true,
  },
)

watch(
  () => isCreatingTradingAccount.value,
  () => {
    if (!isCreatingTradingAccount) {
      orderData.value.platform = {
        name: '',
        value: '',
      }
    } else {
      orderData.value.platform = {
        name: platforms.value[0].name,
        value: platforms.value[0].value,
      }
    }
  },
)

onMounted(async () => {
  await fetchCountries()
  memberships.value = await getMemberships()
  membershipsType.value = await getMembershipTypes()
})

//test comment
</script>

<template>
  <TairoModal
    :open="isModalOpen"
    size="3xl"
    class="h-full"
    @close="$emit('closeModal', true)"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          New Order
        </h3>
        <BaseButtonClose @click="$emit('closeModal', true)" />
      </div>
    </template>
    <!-- Body -->
    <div class="p-4">
      <div class="mx-auto w-full">
        <div class="grid grid-cols-12 gap-3">
          <div class="flex justify-between sm:col-span-6">
            <TairoFormGroup label="">
              <div class="flex w-full">
                <div class="col-span-12">
                  <BaseInput
                    color-focus
                    v-model="userData.name"
                    label="Name *"
                    type="text"
                    placeholder="John"
                    required
                  />
                </div>
                <div class="col-span-12">
                  <BaseInput
                    color-focus
                    v-model="userData.lastName"
                    label="Last Name *"
                    placeholder="Doe"
                    type="text"
                    required
                  />
                </div>
              </div>

              <div class="col-span-12 p-2">
                <BaseInput
                  color-focus
                  v-model="userData.email"
                  label="Email *"
                  placeholder="support@onlyfundsfx.com"
                  type="email"
                  required
                />
              </div>
              <div class="col-span-12 p-2">
                <BaseSelect
                  v-model="userData.country"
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
                  v-model="isCreatingTradingAccount"
                  label="Create Trading Account"
                />
              </div>
              <div
                id="platform-div"
                v-if="isCreatingTradingAccount"
                class="flex flex-wrap"
              >
                <div
                  v-for="platform in platforms"
                  :key="platform.name"
                  class="p-2"
                >
                  <BaseRadio
                    name="radio_platform"
                    v-model="orderData.platform"
                    :value="platform"
                    :checked="platform === platforms[0]"
                  >
                    <div class="flex flex-col">
                      <h4
                        class="text-primary-800 dark:text-primary-400 mb-3 font-sans text-sm font-medium leading-tight"
                      >
                        <center>{{ platform.name }}</center>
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
                <div class="flex">
                  <div class="w-1/2 block">
                    <BaseInput
                      v-model="orderData.affiliate"
                      shape="rounded"
                      label="Affiliate ID"
                      :disabled="isAffiliateValid"
                      placeholder="Enter the affiliate id..."
                      icon="lucide:user"
                      color-focus
                      @input="isAffiliateOrder = !!orderData.affiliate"
                    />
                  </div>
                  <div>
                    <BaseButtonIcon
                      @click="handleAffiliateValidation()"
                      :color="isAffiliateValid ? 'success' : 'primary'"
                      flavor="outline"
                      shape="curved"
                      :disabled="isAffiliateValid"
                      class="w-1/2 block"
                      style="margin-top: 24px"
                      data-nui-tooltip-position="down"
                      data-nui-tooltip="Validate the Affiliate ID"
                    >
                      <Icon
                        :name="
                          isAffiliateValid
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
                    v-model="orderData.coupon.code"
                    shape="rounded"
                    label="Discount Code"
                    :disabled="isCouponCodeValid"
                    placeholder="Enter the discount code..."
                    icon="ph:sword-duotone"
                  />
                  <BaseButtonIcon
                    @click="validateCouponCode()"
                    :color="isCouponCodeValid ? 'success' : 'primary'"
                    flavor="outline"
                    shape="curved"
                    :disabled="isCouponCodeValid"
                    style="margin-top: 24px"
                    data-nui-tooltip-position="down"
                    data-nui-tooltip="Validate Your Coupon"
                  >
                    <Icon
                      :name="
                        isCouponCodeValid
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
              v-model="orderData.packageType"
            >
              <option
                v-for="membershipType in membershipsType"
                :key="membershipType.id"
                :value="membershipType"
              >
                {{ membershipType.type }}
              </option>
            </BaseSelect>
            <div class="col-span-12 sm:col-span-5 mb-4 flex">
              <div class="mr-4">
                <BaseRadio
                  v-model="accountSizeType"
                  name="account_size_type"
                  label="Default Account Size"
                  value="default"
                />
              </div>
              <div>
                <BaseRadio
                  v-model="accountSizeType"
                  name="account_size_type"
                  label="Custom Account Size"
                  value="custom"
                />
              </div>
            </div>
            <div
              class="col-span-12 sm:col-span-5"
              v-if="accountSizeType === 'default'"
            >
              <BaseSelect
                label="Default Account Size"
                class="mb-4"
                v-model="orderData.priceRate"
                :disabled="accountSizeType !== 'default'"
              >
                <option
                  v-for="price in priceRatesList"
                  :key="price.id"
                  :value="price"
                  :checked="price === priceRatesList[0]"
                >
                  {{ formatPrice(price.account_size as any) }}
                </option>
              </BaseSelect>
            </div>
            <div
              class="col-span-12 sm:col-span-5"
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
            <div class="col-span-12 sm:col-span-5" v-if="phasesList.length > 0">
              <BaseSelect
                v-model="orderData.phaseId"
                label="Phases"
                class="mb-4"
              >
                <option v-for="phase in phasesList" :value="phase.id">
                  {{ phase.title }}
                </option>
              </BaseSelect>
            </div>
            <div class="col-span-12 sm:col-span-5">
              <BaseSelect
                v-model="orderData.paymentMethod"
                label="Payment Method"
                class="mb-4"
              >
                <option value="crypto">Crypto</option>
                <option value="fiat">Credit Card - Fiat</option>
              </BaseSelect>
            </div>
            <div class="col-span-12 sm:col-span-5">
              <BaseInput
                v-model="orderData.transactionId"
                color-focus
                label="Transaction ID"
                placeholder="0000000000"
                type="text"
                required
              />
            </div>
          </div>
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseText size="md" class="text-muted-800 dark:text-muted-100">
            <span class="font-semibold" v-if="accountSizeType === 'custom'">
              {{ formatPrice(customPrice) }}
            </span>
            <span class="font-semibold" v-else>
              {{ formatPrice(orderData.total) }}
            </span>
          </BaseText>
          <BaseButton @click="$emit('closeModal', true)">Cancel</BaseButton>
          <BaseButton
            color="primary"
            variant="solid"
            @click="processManualOrder()"
          >
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>

<style scoped></style>
