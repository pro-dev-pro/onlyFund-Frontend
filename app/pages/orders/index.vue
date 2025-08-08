<script setup lang="ts">
import { useNuxtApp } from '#imports'
import useGlobalSettings from '~/composables/globalsetting/useGlobalSettings'
import { useHiddenLinkGroup } from '~/composables/hiddenLinkGroup/useHiddenLinkGroup'
import usePackages from '~/composables/packages/usePackages'
import usePayment from '~/composables/paymentmethod/usePayment'
import usePurchase from '~/composables/purchase/usePurchase'
import useUser from '~/composables/user/useUser'
import { CardInfo } from '~/types/CardInfo'
import type { CouponModel } from '~/types/CouponModel'
import { InvoiceResponse } from '~/types/InvoiceResponse'
import type { MembershipType } from '~/types/Membership'
import { OrderSumary, ProcessOrder } from '~/types/OrderSummary'
import { FiatPurchaseRequest, Passthrough } from '~/types/Purchase'
import type { PropSettings } from '~/types/Settings'
import { UserInfo } from '~/types/userInfo'
import type { Users } from '~/types/Users'
import { formatPrice } from '~/utils/format-currency'

definePageMeta({
  title: 'Orders - Buy Your Challenge',
  preview: {
    title: 'Orders Page',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
  middleware: [
    //Checks if user exists and have permission to show hidden packages
    async function (_, from) {
      const { getUsersbyUsername } = useUser()
      const { getGroupMemberships } = useHiddenLinkGroup()
      // It checks if there's query params and validates them
      if (Object.entries(from.query).length > 0) {
        if (from.query.referred?.length === 0) return navigateTo('/')

        // Only validates referred query param
        if (from.query.referred) {
          const {
            id: userId,
            showHiddenPackages,
            hiddenLinkGroupId,
          } = await getUsersbyUsername(from.query.referred as string)

          if (!userId) return navigateTo('/')

          // If user have permissions to show hidden packages and the url is a hidden package link
          if (showHiddenPackages && from.query.package_id) {
            if (!hiddenLinkGroupId) return navigateTo('/')

            const groupMemberships =
              await getGroupMemberships(hiddenLinkGroupId)
            const findUrlMembership = groupMemberships.find(
              (membership) =>
                membership.membershipTypeId === from.query.package_id,
            )
            if (!findUrlMembership) return navigateTo('/')
          }
        }
      }
    },
  ],
})

const authUserStore = authUser()
const userInfo = ref<UserInfo>(new UserInfo())
const { query } = useRoute()

userInfo.value =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const nuxtApp = useNuxtApp()
nuxtApp.$fb.enable()

const { getAllPackagesList } = usePackages()
const {
  getMemberships,
  getMembershipTypesSorted,
  getPriceRatesByType,
  getBrokers,
  validateAffiliate,
  validateCoupon,
  getCoins,
  makePurchaseCrypto,
  makePurchaseFiat,
  getInvoice,
  getInvoiceQr,
  generateCryptoCredentials,
} = usePurchase()
const { getallPayments } = usePayment()

const { getGlobalSettingsByProperty } = useGlobalSettings()
const globalSettings: PropSettings =
  await getGlobalSettingsByProperty('maxccbuy')

const memberships = await getAllPackagesList()

const handleVisibleMemberships = async (): Promise<MembershipType[]> => {
  const membershipTypes = await getMembershipTypesSorted()
  //If url params contains a hidden package id, only return that package
  if (query.package_id) {
    return membershipTypes.filter(
      (membership) => membership.id == query.package_id,
    )
  }
  const filteredMemberships = memberships.filter(
    (membership) => membership.isPublic,
  )
  return membershipTypes.filter((membershipType) => {
    return filteredMemberships.find(
      (membership) => membership.membershipTypeId == membershipType.id,
    )
  })
}

const membershipTypes = await handleVisibleMemberships()

const brokers = await getBrokers()
const affiliateid = ref('')
const payments = await getallPayments()
const avaibleCoins = await getCoins()
const affiliateValidation = ref(false)
const isProcessingOrder = ref(false)
const isOnCompleted = ref(false)
const blockUserInfo = ref(false)
const loadingModal = ref(false)
const discountApplied = ref(false)
const invoice = ref<InvoiceResponse>(new InvoiceResponse())
const firstName = ref('')
const lastName = ref('')
const email = ref('')
const currency = ref('')
const discount = ref(0)
const memId = ref('')
const pricerate = ref('')
const paymentGateway = ref('')
const cardInfo = ref<CardInfo>(new CardInfo())
cardInfo.value.expiryMonth = new Date().getMonth().toString()
cardInfo.value.expiryMonth = new Date().getFullYear().toString()
const asAddon = ref()
const orderSumary = ref(new OrderSumary())
const termsApproval = ref(false)
const passthrough = new Passthrough()

const showPasswordField = ref(true)
const paymentMethod = ref('')
const couponCode = ref('')
const qr_wallet = ref()
let processOrder = ref(new ProcessOrder())
let couponCodeValidation = ref(false)

let priceRates = ref(await getPriceRatesByType(membershipTypes[0].id as any))
selectedPackage(membershipTypes[0].id as any)
if (priceRates.value[0] != undefined) {
  selectedPrice(priceRates.value[0].id as any)
  selectedPlaform('mt5')
}
//TODO: Add MT4, DXT and TLocker OK
//NOTE: use lowercase for the platform names, backend happy when platform is lowercase OK
const platforms = ref<readonly string[]>(['mt5', 'tl'] as const)
let addons = ref<string[]>(['None', 'News'])
const selectedAddon = ref('None')
const addonCost = ref<Number>(0)

interface Country {
  name: string
  flag: string
}

let sevenPercentage = 0

// const isTotalHigherThanMax = computed(() => {
//   if (orderSumary.value.total >= Number(globalSettings.maxccbuy)) {
//     paymentMethod.value = 'CRYPTO'
//     return true
//   }
// })

const selectedCountry = ref<string | null>('')
const countries = ref<Country[]>([])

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
// const delay = async (milliseconds: number) => {
//   await new Promise((resolve) => {
//     setTimeout(resolve, milliseconds)
//   })
// }
const { getUsersbyIdVal } = useUser()
const user: Users = await getUsersbyIdVal(userInfo.value.loginId)

if (user.username_referral_link != undefined) {
  affiliateid.value = user.username_referral_link as any
  affiliateValidation.value = true
} else if (user.username_referral_link == undefined) {
  affiliateid.value = query.referred as any
  affiliateValidation.value = true
}

if (affiliateid.value == undefined) {
  affiliateValidation.value = false
}

if (user.mail != undefined) {
  firstName.value = user.given_name as any
  lastName.value = user.family_name as any
  selectedCountry.value = user.country as any
  email.value = user.mail as any
  blockUserInfo.value = true
}

// async function selectedBroker(brokerId: string) {
//   platforms.value = []
//   const broker = brokers.find((obj) => obj.id === brokerId)
//   if (broker?.asCtrader) {
//     platforms.value.push('CTrader')
//   }
//   if (broker?.asDxtrader) {
//     platforms.value.push('DxTrader')
//   }
//   if (broker?.asMetaquotes) {
//     platforms.value.push('MT5')
//   }
//   if (broker?.asMetaquotesfour) {
//     platforms.value.push('MT4')
//   }
//   processOrder.value.brokerId = broker?.id
//   processOrder.value.brokerName = broker?.brokerName
// }

async function selectedPlaform(platform: string) {
  processOrder.value.platform = platform
}

async function selectAddon(addon: string) {
  selectedAddon.value = addon
  couponCodeValidation.value = false
  couponCode.value = ''

  if (selectedAddon.value != 'None') {
    orderSumary.value.total = addonCost.value
  } else {
    orderSumary.value.total = processOrder.value.price
  }
}

async function selectAddonSeven(addon: string) {
  selectedAddon.value = addon
  let total = Number(orderSumary.value.total)

  if (selectedAddon.value != 'None') {
    console.log(addonCost.value)
    orderSumary.value.total = sevenPercentage + total
  } else {
    orderSumary.value.total = processOrder.value.price
  }
}

async function selectedPackage(typeId: string) {
  if (processOrder.value.typeId === typeId) {
    return
  }
  couponCodeValidation.value = false
  couponCode.value = ''
  const pack = membershipTypes.find((obj) => obj.id === typeId)

  asAddon.value = memberships.filter(
    (item) => item.membershipTypeId === pack?.id,
  )

  memId.value = memberships.find((item) => item.membershipTypeId === pack?.id)
    ?.id as any

  priceRates.value = await getPriceRatesByType(typeId)
  if (priceRates.value[0] != undefined) {
    selectedPrice(priceRates.value[0].id as any)
  }
  processOrder.value.typeId = pack?.id
  processOrder.value.packageName = pack?.type
}

//TODO: This should be refactored
async function selectedPrice(priceId: string) {
  couponCodeValidation.value = false
  couponCode.value = ''

  const priceRate = priceRates.value.find(
    (obj: any) => obj.id === priceId,
  ) as any
  pricerate.value = priceId

  processOrder.value.priceRateId = priceRate.Id as any
  processOrder.value.price = priceRate.price as any
  processOrder.value.accountSize = priceRate.account_size as any

  let price = Number(processOrder.value.price)

  sevenPercentage = price * 0.07
  addonCost.value = price + sevenPercentage

  orderSumary.value.price = priceRate.price as any
  orderSumary.value.total =
    selectedAddon.value !== 'None' ? addonCost.value : priceRate.price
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

function updatePriceDiscount(percentage: number) {
  discount.value = (orderSumary.value.price as any) * percentage
  if (selectedAddon.value != 'None') {
    selectAddonSeven('None')
    orderSumary.value.price -= (orderSumary.value.price as any) * percentage
    orderSumary.value.total =
      (orderSumary.value.price as any) +
      (orderSumary.value.price as any) * (orderSumary.value.tax as any)
    selectAddonSeven('News')
  } else {
    orderSumary.value.price -= (orderSumary.value.price as any) * percentage
    orderSumary.value.total =
      (orderSumary.value.price as any) +
      (orderSumary.value.price as any) * (orderSumary.value.tax as any)
  }
  discountApplied.value = true
}

async function validateCouponCode() {
  loadingModal.value = true
  const obj: CouponModel = await validateCoupon(couponCode.value)
  loadingModal.value = false
  const fechaActual = new Date()
  const fechaVencimiento = new Date(obj.expiration as any)
  if (couponCode.value != obj.code) {
    showToast('The coupon entered is not valid')
    return
  }
  if (fechaVencimiento < fechaActual) {
    showToast(`The coupon ${couponCode.value} entered is expired`)
    couponCodeValidation.value = false
    return
  } else {
    updatePriceDiscount(Number.parseFloat(obj.percentage) / 100, 'd')
    couponCodeValidation.value = true
  }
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

async function getWalletQr(id: string) {
  fileToBase64(await getInvoiceQr(id)).then((base64String) => {
    qr_wallet.value = base64String
  })
}

async function submitForm() {
  // if (paymentMethod.value == 'CRYPTO') {
  //   if (!termsApproval.value) {
  //     toaster.show({
  //       title: 'Warning',
  //       message: `Accept the terms and conditions to continue`,
  //       color: 'warning',
  //       icon: 'lucide:triangle-alert',
  //       closable: false,
  //     })
  //     return 0
  //   }
  //   if (
  //     firstName.value === null ||
  //     lastName.value === null ||
  //     selectedCountry.value === null ||
  //     email.value === null
  //   ) {
  //     toaster.show({
  //       title: 'Warning',
  //       message: `Please complete the requiered fields`,
  //       color: 'warning',
  //       icon: 'lucide:triangle-alert',
  //       closable: false,
  //     })
  //     return
  //   }

  //   if (
  //     firstName.value.trim() === '' ||
  //     lastName.value.trim() === '' ||
  //     selectedCountry.value.trim() === '' ||
  //     email.value.trim() === ''
  //   ) {
  //     toaster.show({
  //       title: 'Warning',
  //       message: `Please complete the requiered fields`,
  //       color: 'warning',
  //       icon: 'lucide:triangle-alert',
  //       closable: false,
  //     })
  //     return
  //   }

  //   const config = useRuntimeConfig()
  //   const cryptoPurchaseRequest = new CryptoPurchaseRequest()
  //   cryptoPurchaseRequest.amount = orderSumary.value.total
  //   cryptoPurchaseRequest.kind = currency.value
  //   cryptoPurchaseRequest.currency = 'USD'
  //   cryptoPurchaseRequest.notes = ''
  //   cryptoPurchaseRequest.profile_id = `${config.public.cryptochillprofile}`
  //   cryptoPurchaseRequest.reference_id = 'unique-payout-id'
  //   passthrough.first_name = firstName.value
  //   passthrough.last_name = lastName.value
  //   passthrough.country = selectedCountry.value
  //   passthrough.email = email.value
  //   passthrough.total = orderSumary.value.total
  //   passthrough.tax = orderSumary.value.tax
  //   passthrough.discount = discount.value
  //   passthrough.unitPrice = orderSumary.value.price
  //   passthrough.item = processOrder.value.packageName as any
  //   passthrough.couponCode = couponCode.value
  //   passthrough.affiliateCode = affiliateid.value
  //   passthrough.priceRateId = pricerate.value
  //   passthrough.membershipId = memId.value
  //   passthrough.affiliateCode = affiliateid.value || ''
  //   passthrough.userId = null
  //   cryptoPurchaseRequest.passthrough = passthrough

  //   isProcessingOrder.value = true
  //   invoice.value = await makePurchaseCrypto(cryptoPurchaseRequest)

  //   while (invoice.value.status != 'complete') {
  //     if (qr_wallet.value == undefined || qr_wallet.value == null) {
  //       await getWalletQr(invoice.value.id)
  //     }
  //     invoice.value = reactive(await getInvoice(invoice.value.id as any))
  //     await delay(5000)
  //   }

  //   // When cryptochill order status change to complete we need to generate user order, credentials and send email
  //   if (invoice.value.status === 'complete') {
  //     await generateCryptoCredentials({
  //       ...cryptoPurchaseRequest.passthrough,
  //       notes: invoice.value.notes,
  //     })
  //   }

  //   isOnCompleted.value = true
  //   isProcessingOrder.value = false
  //   await delay(2500)
  //   isOnCompleted.value = false
  //   navigateTo('/confirmation', { replace: true })
  // }

  if (isProcessingOrder.value) return

  if (!termsApproval.value) {
    toaster.show({
      title: 'Warning',
      message: 'Accept the terms and conditions to continue',
      color: 'warning',
      icon: 'lucide:triangle-alert',
      closable: false,
    })
    return
  }

  if (
    !firstName.value ||
    !lastName.value ||
    !selectedCountry.value ||
    !email.value
  ) {
    toaster.show({
      title: 'Warning',
      message: `Please complete the required fields: ${!firstName.value ? 'First Name' : ''} ${!lastName.value ? 'Last Name' : ''} ${!selectedCountry.value ? 'Country' : ''} ${!email.value ? 'Email' : ''}`,
      color: 'warning',
      icon: 'lucide:triangle-alert',
      closable: false,
    })
    return
  }

  isProcessingOrder.value = true
  // const cryptoPurchaseRequest = new CryptoPurchaseRequest()
  // cryptoPurchaseRequest.amount = orderSumary.value.total

  const fiatPurchaseRequest = ref(new FiatPurchaseRequest())

  affiliateid.value = affiliateid.value ?? null
  couponCode.value = couponCode.value ?? undefined

  fiatPurchaseRequest.value.passthrough.paymentGateway = paymentGateway.value
  fiatPurchaseRequest.value.passthrough.firstName = firstName.value as any
  fiatPurchaseRequest.value.passthrough.lastName = lastName.value
  fiatPurchaseRequest.value.passthrough.country = selectedCountry.value
  fiatPurchaseRequest.value.passthrough.email = email.value
  fiatPurchaseRequest.value.passthrough.total = orderSumary.value.total
  fiatPurchaseRequest.value.passthrough.discount = discount.value
  fiatPurchaseRequest.value.passthrough.unitPrice = orderSumary.value.price
  fiatPurchaseRequest.value.passthrough.item = processOrder.value
    .packageName as any
  fiatPurchaseRequest.value.passthrough.platform = processOrder.value.platform
  fiatPurchaseRequest.value.passthrough.couponCode = couponCode.value
  fiatPurchaseRequest.value.passthrough.affiliateCode = affiliateid.value
  fiatPurchaseRequest.value.passthrough.priceRateId = pricerate.value
  fiatPurchaseRequest.value.passthrough.membershipId = memId.value
  fiatPurchaseRequest.value.passthrough.affiliateCode = affiliateid.value || ''
  fiatPurchaseRequest.value.passthrough.addons = selectedAddon.value
  fiatPurchaseRequest.value.passthrough.userId = null

  try {
    const result = ref(await makePurchaseFiat(fiatPurchaseRequest.value as any))
    nuxtApp.$fb.track('PageView', {
      value: fiatPurchaseRequest.value.passthrough.total.toString(),
      currency: 'USD',
    })

    if (!result.value) {
      isProcessingOrder.value = false
      toaster.show({
        title: 'Alert',
        message:
          'Payment processing failed. Please contact support for assistance.',
        color: 'danger',
        icon: 'ph:x-bold',
        closable: false,
      })
      return
    }

    if (result.value.paymentUrl) {
      window.location.href = result.value.paymentUrl
    } else {
      toaster.show({
        title: 'Alert',
        message:
          'Payment URL is missing. Please contact support for assistance.',
        color: 'danger',
        icon: 'ph:x-bold',
        closable: false,
      })
    }
  } catch (error) {
    toaster.show({
      title: 'Error',
      message: 'An unexpected error occurred. Please try again later.',
      color: 'danger',
      icon: 'ph:x-bold',
      closable: false,
    })
  } finally {
    isProcessingOrder.value = false
  }
}

onMounted(fetchCountries)
</script>
<template>
  <div class="flex w-full items-end gap-6">
    <div class="grid grid-cols-12 gap-6">
      <div class="col-span-12 md:col-span-6">
        <form>
          <legend
            class="text-muted-800 dark:text-muted-100 text-md mb-4 flex items-center justify-between border-b py-4 font-sans font-medium"
          >
            Select Your Challenge
          </legend>
          <div class="grid gap-6 sm:grid-cols-3">
            <div v-for="mtype in membershipTypes" :key="mtype.id">
              <BaseRadioHeadless
                name="radio_challenge"
                @click="selectedPackage(mtype.id as any)"
                :checked="mtype === membershipTypes[0]"
              >
                <BaseCard
                  rounded="lg"
                  class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative !h-24 border-2 p-5 sm:!h-24 peer-checked:[&_.child]:!opacity-100"
                >
                  <div class="flex flex-col">
                    <h4
                      class="text-primary-800 dark:text-primary-400 mb-3 font-sans text-sm font-medium leading-tight"
                    >
                      <center>{{ mtype.type }}</center>
                    </h4>
                  </div>

                  <div class="child absolute end-2 top-3 opacity-0">
                    <Icon
                      name="ph:check-circle-duotone"
                      class="text-success-500 size-7"
                    />
                  </div>
                </BaseCard>
              </BaseRadioHeadless>
            </div>
          </div>
          <br />

          <div
            class="border-muted-200 dark:border-muted-700 mb-4 flex items-center justify-between border-b py-4"
          >
            <legend
              class="text-muted-800 dark:text-muted-100 text-md font-sans font-medium"
            >
              Account Size
            </legend>

            <NuxtLink
              to="#"
              class="text-primary-500 font-sans text-sm font-medium underline-offset-4 hover:underline"
            >
            </NuxtLink>
          </div>

          <div class="grid gap-3 sm:grid-cols-3">
            <div v-for="price in priceRates" :key="price.id">
              <BaseRadioHeadless
                name="radio_aCCOUNT"
                @click="selectedPrice(price.id as any)"
                :checked="price === priceRates[0]"
              >
                <BaseCard
                  rounded="lg"
                  class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 w-200 relative !h-32 border-2 p-5 sm:!h-32 peer-checked:[&_.child]:!opacity-100"
                >
                  <center>
                    <div class="flex flex-col">
                      <BaseParagraph
                        class="text-primary-500 dark:text-primary-400 mb-3 font-sans font-medium leading-tight"
                      >
                        {{ formatPrice(price.account_size as any) }}
                      </BaseParagraph>
                      <BaseParagraph
                        class="text-muted-800 dark:text-muted-100 font-sans font-bold"
                      >
                        <span class="text-sm">Price: </span>

                        <span class="text-sm uppercase">{{
                          formatPrice(price.price)
                        }}</span>
                      </BaseParagraph>
                    </div>
                  </center>

                  <div class="child absolute end-2 top-3 opacity-0">
                    <Icon
                      name="ph:check-circle-duotone"
                      class="text-success-500 size-7"
                    />
                  </div>
                </BaseCard>
              </BaseRadioHeadless>
            </div>
          </div>

          <legend
            class="text-primary-800 mb-4 flex items-center justify-between border-b py-4 dark:text-white"
          >
            Platform
          </legend>

          <div class="grid gap-6 md:grid-cols-4">
            <div v-for="platform in platforms" :key="platform">
              <BaseRadioHeadless
                name="radio_platform"
                @click="selectedPlaform(platform)"
                :checked="platform === platforms[0]"
              >
                <BaseCard
                  rounded="lg"
                  class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative w-auto border-2 p-5 peer-checked:[&_.child]:!opacity-100"
                >
                  <div class="flex flex-col items-center">
                    <h4
                      class="text-primary-800 dark:text-primary-400 mb-3 font-sans text-sm text-center font-medium leading-tight"
                    >
                      {{ platform.toUpperCase() }}
                    </h4>
                  </div>

                  <div class="child absolute end-2 top-3 opacity-0">
                    <Icon
                      name="ph:check-circle-duotone"
                      class="text-success-500 size-7"
                    />
                  </div>
                </BaseCard>
              </BaseRadioHeadless>
            </div>
          </div>

          <!-- <legend
            class="text-primary-800 mb-4 flex items-center justify-between border-b py-4 dark:text-white"
          >
            Add-on
          </legend>
          <div class="grid gap-6 md:grid-cols-4">
            <div v-for="addon in addons" :key="addon">
              <BaseRadioHeadless
                name="radio_platform"
                @click="selectAddon(addon)"
                :checked="addon === selectedAddon"
              >
                <BaseCard
                  rounded="lg"
                  class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative w-auto border-2 p-5 peer-checked:[&_.child]:!opacity-100"
                >
                  <div class="flex flex-col">
                    <h4
                      class="text-primary-800 dark:text-primary-400 mb-3 font-sans text-sm font-medium leading-tight"
                    >
                      <center>{{ addon }}</center>
                    </h4>
                  </div>

                  <div class="child absolute end-2 top-3 opacity-0">
                    <Icon
                      name="ph:check-circle-duotone"
                      class="text-success-500 size-7"
                    />
                  </div>
                </BaseCard>
              </BaseRadioHeadless>
            </div>
          </div> -->
        </form>
        <!--  <div
          v-if="asAddon"
          class="border-muted-200 dark:border-muted-700 mb-4 flex items-center justify-between border-b py-4"
        >
          <legend
            class="text-muted-800 dark:text-muted-100 text-md font-sans font-medium"
          >
            Extra Addons
          </legend>

          <NuxtLink
            to="#"
            class="text-primary-500 font-sans text-sm font-medium underline-offset-4 hover:underline"
          >
          </NuxtLink>
        </div>
        <div v-if="asAddon" class="col-span-12 mt-4 md:col-span-6">
          <BaseSwitchThin color="primary" label="News trading Addon" />
        </div> -->
      </div>

      <!-- start col-6 div -->

      <div class="col-span-12 md:col-span-6">
        <BaseCard color="muted-contrast" rounded="md" class="p-6">
          <BaseHeading
            as="h4"
            size="md"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-1 dark:text-primary-500"
          >
            Order Summary
          </BaseHeading>
          <BaseParagraph
            size="sm"
            lead="tight"
            class="text-muted-600 mb-2 dark:text-gray"
          >
            Check your order details
          </BaseParagraph>

          <BaseList
            class="grid grid-cols-2 grid-rows-2 justify-center items-center"
          >
            <BaseListItem title="Broker Name" subtitle="Onlyfunds">
              <Icon
                name="ph:arrow-elbow-down-right-duotone"
                class="text-primary-500 size-6"
              />
            </BaseListItem>
            <BaseListItem
              title="Platform"
              :subtitle="processOrder.platform?.toUpperCase()"
            >
              <Icon
                name="ph:arrow-elbow-down-right-duotone"
                class="text-primary-500 size-6"
              />
            </BaseListItem>
            <BaseListItem
              title="Challenge Name"
              :subtitle="processOrder.packageName"
            >
              <Icon
                name="ph:arrow-elbow-down-right-duotone"
                class="text-primary-500 size-6"
              />
            </BaseListItem>
            <BaseListItem
              title="Account Size"
              :subtitle="formatPrice(processOrder.accountSize as any)"
            >
              <Icon
                name="ph:arrow-elbow-down-right-duotone"
                class="text-primary-500 size-6"
              />
            </BaseListItem>
            <!-- <BaseListItem
              title="Addons"
              :subtitle="formatPrice(processOrder.accountSize as any)"
            >
              <Icon
                name="ph:arrow-elbow-down-right-duotone"
                class="text-primary-500 size-6"
              />
            </BaseListItem> -->
          </BaseList>
        </BaseCard>
        <br />
        <div class="">
          <TairoFormGroup label="Your Profile Info">
            <div class="flex flex-col gap-2 w-full justify-center">
              <div class="flex gap-4 w-full">
                <div class="w-1/2">
                  <BaseInput
                    v-model="firstName"
                    rounded="full"
                    label="First Name *"
                    type="text"
                    placeholder="John"
                    :disabled="blockUserInfo"
                    required
                  />
                </div>
                <div class="w-1/2">
                  <BaseInput
                    v-model="lastName"
                    rounded="full"
                    label="Last Name *"
                    placeholder="Doe"
                    type="text"
                    :disabled="blockUserInfo"
                    required
                  />
                </div>
              </div>
              <div class="col-span-6">
                <BaseSelect
                  v-model="selectedCountry"
                  rounded="full"
                  label="Country *"
                  :disabled="user.country?.length > 0"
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
              <div class="col-span-6">
                <BaseInput
                  v-model="email"
                  rounded="full"
                  label="Email *"
                  placeholder="support@onlyfundsfx.com"
                  type="email"
                  :disabled="blockUserInfo"
                  required
                />
              </div>
            </div>
          </TairoFormGroup>
        </div>
        <br />
        <div class="col-span-12 sm:col-span-6">
          <div class="grid grid-cols-12 gap-3">
            <div class="col-span-12 sm:col-span-6">
              <BaseButtonGroup>
                <BaseInput
                  v-model="couponCode"
                  shape="rounded"
                  label="Discount Code"
                  :disabled="couponCodeValidation"
                  placeholder="Enter your discount code..."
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
            <div class="col-span-12 sm:col-span-6">
              <BaseButtonGroup>
                <BaseInput
                  v-model="affiliateid"
                  shape="rounded"
                  label="Affiliate ID"
                  :disabled="affiliateValidation"
                  placeholder="Enter your referall id..."
                  icon="lucide:user"
                  color-focus
                />
                <BaseButtonIcon
                  @click="validateAff()"
                  :color="affiliateValidation ? 'success' : 'primary'"
                  flavor="outline"
                  shape="curved"
                  :disabled="affiliateValidation"
                  style="margin-top: 24px"
                  data-nui-tooltip-position="down"
                  data-nui-tooltip="Validate affiliate ID"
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
              </BaseButtonGroup>
            </div>
          </div>
          <br />
          <!-- <BaseParagraph class="p-2"
            >Select Your Payment Option:
          </BaseParagraph>
          <div class="grid grid-cols-12 gap-3">
            <div class="col-span-12 sm:col-span-6">
              <BaseRadioHeadless
                name="radio_custom"
                v-model="paymentMethod"
                value="FIAT"
                class="disabled:cursor-not-allowed disabled:bg-gray/50"
                :disabled="isTotalHigherThanMax"
              >
                <BaseCard
                  color="muted-contrast"
                  rounded="md"
                  class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
                >
                  <div class="flex flex-col">
                    <BaseHeading
                      as="h4"
                      size="sm"
                      weight="semibold"
                      lead="tight"
                      class="text-muted-800 mb-2 dark:text-white"
                    >
                      <center>CREDIT CARD</center>
                    </BaseHeading>
                    <h3
                      class="text-muted-800 dark:text-muted-100 font-sans font-bold"
                    ></h3>
                  </div>
                  <div class="child absolute end-2 top-3 opacity-0">
                    <Icon
                      name="ph:check-circle-duotone"
                      class="text-success-500 h-7 w-7"
                    />
                  </div>
                </BaseCard>
              </BaseRadioHeadless>
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseRadioHeadless
                name="radio_custom"
                v-model="paymentMethod"
                value="CRYPTO"
              >
                <BaseCard
                  color="muted-contrast"
                  rounded="md"
                  class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
                >
                  <div class="flex flex-col">
                    <BaseHeading
                      as="h4"
                      size="sm"
                      weight="semibold"
                      lead="tight"
                      class="text-muted-800 mb-2 dark:text-white"
                    >
                      <center>CRYPTO</center>
                    </BaseHeading>

                    <h3
                      class="text-muted-800 dark:text-muted-100 font-sans font-bold"
                    ></h3>
                  </div>
                  <div class="child absolute end-2 top-3 opacity-0">
                    <Icon
                      name="ph:check-circle-duotone"
                      class="text-success-500 h-7 w-7"
                    />
                  </div>
                </BaseCard>
              </BaseRadioHeadless>
            </div>
          </div>
          <br />
          <div
            v-if="paymentMethod == 'FIAT' && !isTotalHigherThanMax"
            class="flex items-end justify-between"
          >
            <div>
              <form>
                <div class="grid grid-cols-12 gap-4">
                  <div class="col-span-6">
                    <div class="col-span-12">
                      <BaseInput
                        color-focus
                        v-model="cardInfo.address1"
                        label="Address 1"
                        placeholder="ex: Street"
                      />
                    </div>
                  </div>
                  <div class="col-span-6">
                    <div class="col-span-12">
                      <BaseInput
                        color-focus
                        v-model="cardInfo.address2"
                        label="Address 2"
                        placeholder="ex: Street"
                      />
                    </div>
                  </div>
                  <div class="col-span-12">
                    <BaseInput
                      color-focus
                      v-model="cardInfo.city"
                      label="City"
                      placeholder="ex: MIA"
                    />
                  </div>
                </div>
                <div class="grid grid-cols-12 gap-4">
                  <div class="col-span-6">
                    <BaseInput
                      color-focus
                      v-model="cardInfo.state"
                      label="State"
                      placeholder="ex: FL"
                    />
                  </div>
                  <div class="col-span-6">
                    <BaseInput
                      color-focus
                      v-model="cardInfo.zip"
                      label="Zip Code"
                      placeholder="ex: 33192"
                    />
                  </div>
                </div>
                <div class="grid grid-cols-12 gap-4">
                  <div class="col-span-12">
                    <BaseInput
                      color-focus
                      v-model="cardInfo.name"
                      label="Name on card"
                      placeholder="ex: John Doe"
                    />
                  </div>
                  <div class="col-span-12">
                    <BaseInput
                      color-focus
                      v-model="cardInfo.cnumber"
                      label="Card number"
                      :type="showPasswordField ? 'password' : 'text'"
                      placeholder="ex: 4242 4242 4242 4242"
                    >
                      <template #action>
                        <button
                          class="leading-0 text-muted-400 peer-focus-within:text-primary-500 absolute right-0 top-0 flex h-10 w-10 items-center justify-center text-center text-xl"
                          @click.prevent="
                            showPasswordField = !showPasswordField
                          "
                        >
                          <div
                            class="relative flex h-full w-full items-center justify-center"
                            :data-nui-tooltip="`${
                              showPasswordField ? 'Show' : 'Hide'
                            } password`"
                          >
                            <Icon
                              :name="
                                showPasswordField
                                  ? 'mdi:eye-outline'
                                  : 'mdi:eye-off-outline'
                              "
                              class="h-5 w-5"
                            />
                          </div>
                        </button> </template
                    ></BaseInput>
                  </div>
                  <div class="col-span-12">
                    <div class="grid gap-4 sm:grid-cols-3">
                      <div>
                        <BaseSelect
                          v-model="cardInfo.expiryMonth"
                          label="Exp. month"
                        >
                          <option value="">Month</option>
                          <option value="01">01</option>
                          <option value="02">02</option>
                          <option value="03">03</option>
                          <option value="04">04</option>
                          <option value="05">05</option>
                          <option value="06">06</option>
                          <option value="07">07</option>
                          <option value="08">08</option>
                          <option value="09">09</option>
                          <option value="10">10</option>
                          <option value="11">11</option>
                          <option value="12">12</option>
                        </BaseSelect>
                      </div>
                      <div>
                        <BaseSelect
                          v-model="cardInfo.expiryYear"
                          label="Exp. year"
                        >
                          <option value="">Year</option>
                          <option value="23">23</option>
                          <option value="24">24</option>
                          <option value="25">25</option>
                          <option value="26">26</option>
                          <option value="27">27</option>
                          <option value="28">28</option>
                          <option value="29">29</option>
                          <option value="30">30</option>
                        </BaseSelect>
                      </div>
                      <div>
                        <BaseInput
                          color-focus
                          v-model="cardInfo.cvc"
                          label="CVC"
                          type="password"
                          placeholder="ex: 239"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
          <div
            v-if="paymentMethod == 'CRYPTO'"
            class="flex items-end justify-between"
          >
            <TairoFormGroup label="Select Payment Currency">
              <BaseSelect
                label="Currency"
                as="h4"
                size="sm"
                weight="semibold"
                lead="tight"
                class="text-muted-800 mb-2 dark:text-white"
                v-model="currency"
              >
                <option v-for="coin in avaibleCoins" :key="coin.kind">
                  {{ coin.kind }}
                </option>
              </BaseSelect>
            </TairoFormGroup>
          </div>
          <br /> -->
          <div class="flex items-center justify-between">
            <BaseHeading as="h3" size="sm" weight="medium" lead="none">
              To pay (USD)
            </BaseHeading>
            <BaseText size="md" class="text-muted-800 dark:text-muted-100">
              <span class="font-semibold"
                >{{ formatPrice(orderSumary?.total) }}
              </span>
            </BaseText>
          </div>

          <div
            class="text-primary-500 my-4 flex items-center font-sans text-sm font-medium underline-offset-4"
          >
            <div class="flex outline-2 outline-offset-2">
              <BaseCheckbox v-model="termsApproval" class="shadow-black" />

              <legend class="text-primary">
                I agree to the
                <NuxtLink
                  class="font-extrabold hover:underline"
                  to="#termsandservices"
                >
                  terms and service.
                </NuxtLink>
              </legend>
            </div>
          </div>
          <div class="grid grid-cols-12 gap-4">
            <div class="col-span-12 md:col-span-6 py-2">
              <BaseButton
                @click="
                  () => {
                    paymentGateway = 'tygapay'
                    submitForm()
                  }
                "
                :disabled="isProcessingOrder"
                class="!h-12 w-full font-extrabold"
                style="background-color: #131a23"
                >Pay With Tygapay</BaseButton
              >
            </div>
            <div class="col-span-12 md:col-span-6 py-2">
              <BaseButton
                @click="
                  () => {
                    paymentGateway = 'stripe'
                    submitForm()
                  }
                "
                :disabled="isProcessingOrder"
                class="!h-12 w-full font-extrabold"
                style="background-color: #6772e5"
                >Pay With Stripe</BaseButton
              >
            </div>
          </div>
          <!-- <div class="my-4 flex items-center px-8"></div> -->
        </div>
      </div>
      <!-- end col-6 div -->
    </div>
  </div>
  <TairoModal
    :open="isProcessingOrder"
    size="lg"
    :backdrop="true"
    :backdropClosable="false"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Processing your order 🛒
        </h3>
        <!-- <BaseButtonClose @click="isProcessingOrder = false" /> -->
      </div>
    </template>
    <!-- Body -->
    <div class="flex flex-auto p-4 md:p-6">
      <div class="mx-auto w-full max-w-lg">
        <p class="mt-2 text-center">
          <strong>
            <h3 class="text-center">
              Please wait while we redirect you to {{ paymentGateway }} payment
              gateway...
            </h3>
          </strong>
        </p>
        <div class="mt-2">
          <center>
            <img
              width="128"
              height="128"
              src="/img/icons/animated/diamond.gif"
            />
          </center>
        </div>
      </div>
    </div>
  </TairoModal>
  <!-- <TairoModal :open="isOnCompleted" size="sm">
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <img src="/img/complete.gif" class="w-100 h-100" />
      </div>
    </div>
  </TairoModal> -->
  <!-- <LoadingModal v-if="loadingModal"></LoadingModal> -->
</template>
<style>
.primary-underline {
  text-decoration: underline;
  text-decoration-color: var(--color-primary);
}
.compledpurchase {
  width: 400px;
  height: 400px;
}
.picture-size {
  width: 200px;
  height: 200px;
}
.nui-tooltip {
  background-color: deepskyblue;
}
</style>
