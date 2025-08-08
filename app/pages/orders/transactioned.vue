<template>
  <div class="flex flex-col items-center justify-center pb-12 space-y-8 mt-4">
    <BasePlaceholderPage
      :title="
        estado == 'true'
          ? 'Thanks for your purchase, Please Confirm your account'
          : 'The transaction was cancelled or expired.'
      "
      :subtitle="
        estado == 'true'
          ? 'Hi ' +
            firstName +
            ' ' +
            lastName +
            ', we are glad to have you on board! Please confirm your account to continue using our app.'
          : 'Hi ' +
            firstName +
            ' ' +
            lastName +
            ', if this was unexpected, please contact our support team!'
      "
    >
      <template #image>
        <img
          class="block dark:hidden"
          :src="
            estado == 'true'
              ? '/img/illustrations/placeholders/flat/placeholder-launch.svg'
              : '/img/illustrations/placeholders/flat/placeholder-payment-error.svg'
          "
          alt="placeholder-image"
        />
        <img
          class="hidden dark:block"
          :src="
            estado == 'true'
              ? '/img/illustrations/placeholders/flat/placeholder-launch-dark.svg'
              : '/img/illustrations/placeholders/flat/placeholder-payment-error.svg'
          "
          alt="placeholder-image"
        />
      </template>
    </BasePlaceholderPage>
    <div
      class="w-full max-w-lg p-6 bg-white rounded-lg shadow-md dark:bg-gray-800"
    >
      <h3 class="text-2xl font-bold mb-4">Order Details</h3>
      <p class="mb-2">
        <strong>Full Name:</strong> {{ `${firstName} ${lastName}` }}
      </p>
      <p class="mb-2"><strong>Email:</strong> {{ email }}</p>
      <p class="mb-2"><strong>Order ID:</strong> {{ orderId }}</p>
      <p class="mb-2">
        <strong>Total:</strong>
        {{ `$${parseFloat(totalPaid as string).toFixed(2)}` }}
      </p>
      <p class="mb-2">
        <strong>Status:</strong> {{ estado == 'true' ? 'Success' : 'Failed' }}
      </p>
      <p class="mb-4"><strong>Items:</strong> {{ item }}</p>
      <div class="w-full">
        <BaseButton
          v-if="estado === 'true'"
          @click="handleEmailAndConfirm"
          color="primary"
          shape="curved"
          class="h-12 w-full"
        >
          Confirm Account
        </BaseButton>
        <BaseButton
          v-else
          @click="handleGoBack"
          color="danger"
          shape="curved"
          class="h-12 w-full"
        >
          Go Back to Dashboard
        </BaseButton>
      </div>
    </div>
  </div>

  <!-- <TairoModal :open="isOnWorking" size="sm">
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <img src="/img/compledpurchase.gif" class="w-100 h-100" />
        <p>
          <strong>
            <h3>
              We are completing your order 🛒, do not close the browser 🌏 until
              finished.
            </h3>
          </strong>
        </p>
    </div> -->

  <!-- <TairoModal :open="isOnWorking" size="sm">
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <img src="/img/compledpurchase.gif" class="w-100 h-100" />
        <p>
          <strong>
            <h3>
              We are completing your order 🛒, do not close the browser 🌏 until
              finished.
            </h3>
          </strong>
        </p>
      </div>
      </div>
    </div>
  </TairoModal>
  </div>
    </div>
  </TairoModal> -->

  <TairoModal :open="isOnCompleted" size="sm">
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <img src="/img/complete.gif" class="w-100 h-100" />
      </div>
      <div class="mt-4">
        <p>
          <strong>
            <h3>
              Your account has been successfully created 🎉, you will be
              redirected to the login page in a few seconds.
            </h3>
          </strong>
        </p>
      </div>
    </div>
  </TairoModal>
</template>

<script setup lang="ts">
import { useNuxtApp } from '#imports';
import { useRoute } from 'nuxt/app';
// import useOrder from '~/composables/order/useOrder'
import useUser from '~/composables/user/useUser';
// import type { Order } from '~/types/Order'
// import { PAGO_APROBADO } from '~/types/globalConstants'

definePageMeta({
  title: 'Complete your Purchase',
  layout: 'empty',
})

const route = useRoute()
//data from order query
const firstName = route.query.firstName
const lastName = route.query.lastName
const orderEmail = route.query.email
const item = route.query.item
const totalPaid = route.query.total

// data from tygapay redirect url query
const orderId = route.query.invoice_id
const status = route.query.paymentSuccessful

// let totalPaid = route.query['totalPaid']
// let cdsc = route.query['CDSC']
// let transactionId: string[] = String(cdsc).split('|')
// let usuario: string[] = String(route.query['Usuario']).split(' ')

// let name = ref(usuario[0])
// let lastname = ref(usuario[1])
// let username = ref('')
// let email = ref(route.query['Email'])
// let estado = ref(route.query['Estado'])

let username = ref('')
let email = ref(orderEmail)
let estado = ref(status)

const handlEmailBlur = ref<boolean>(false)
const emailBlurChecked = ref<boolean>(false)
const emailExist = ref<boolean>(false)
// const isOnWorking = ref<boolean>(false)
const isOnCompleted = ref<boolean>(false)
const toaster = useToaster()
username.value = String(
  (String(firstName)?.charAt(0) ?? '') + (String(lastName) ?? ''),
).toLocaleLowerCase()

const nuxtApp = useNuxtApp()
nuxtApp.$fb.setUserData({
  em: orderEmail,
  fn: firstName,
  ln: lastName,
})
nuxtApp.$fb.enable()

// const { getPreOrder, completePurchase } = useOrder()
const { CheckUserbyEmail } = useUser()
// const order: Order = await getPreOrder(orderId as string)
// const addons = JSON.parse(order.addons)

// name.value = order.firstName
// lastname.value = order.lastName
// email.value = order.email
// username.value = String(name.value.charAt(0) + lastname.value).toLocaleLowerCase()

// if (estado.value === 'true') {
//   order.orderStatus = 'completed'
//   order.paymentStatus = 'paid'
//   order.total = Number.parseFloat(totalPaid as string)
// } else {
//   order.orderStatus = 'completed'
//   order.paymentStatus = 'unpaid'
//   order.total = Number.parseFloat(totalPaid as string)
// }

// const body = {
//   bundle: addons['bundle'],
//   douleLevarage: addons['douleLevarage'],
//   increaseOverall: addons['increaseOverall'],
//   noStopLoss: addons['noStopLoss'],
//   payoutSplit: addons['payoutSplit'],
//   brokerId: addons['brokerId'],
//   rateId: addons['rateId'],
//   emailExist: emailExist.value,
//   email: email.value,
//   given_name: name.value,
//   family_name: lastname.value,
//   username: username.value,
//   referred: order.affiliateCode,
//   membershipName: order.items,
//   orderId: order.id,
//   orderTotal: order.total,
//   orderTax: order.tax,
//   orderStatus: order.orderStatus,
//   paymentStatus: order.paymentStatus,
// }

const delay = async (milliseconds: number) => {
  await new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

async function handleEmailAndConfirm() {
  handlEmailBlur.value = (await CheckUserbyEmail(
    email.value as string,
  )) as boolean
  if (handlEmailBlur.value === true) {
    toaster.show({
      title: 'Email Check',
      message:
        'The email is already registered, this package will be added to your existing account',
      color: 'info' as
        | 'primary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'muted',
      icon: 'lucide:message-circle-warning',
      closable: true,
    })
    emailExist.value = true
  } else {
    emailBlurChecked.value = true
  }

  if (emailBlurChecked.value === false && emailExist.value === false) {
    toaster.show({
      title: 'Email Check',
      message: 'You need to check this email to complete your order',
      color: 'warning' as
        | 'primary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'muted',
      icon: 'lucide:message-circle-warning',
      closable: true,
    })
    return
  }

  if (status === 'true') {
    isOnCompleted.value = true
    await delay(3000)
    await navigateTo('/confirmation')
  }
}

async function handleGoBack() {
  await navigateTo('/dashboards')
}
</script>
