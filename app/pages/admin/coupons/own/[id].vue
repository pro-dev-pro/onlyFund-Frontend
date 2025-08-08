<script setup lang="ts">
import { useFetch, useRoute } from 'nuxt/app'
import { idsStore } from '~/stores/idsStore'
import { Coupons } from '~/types/Coupons'
import { UserInfo } from '~/types/userInfo'

const coupons = reactive(new Coupons())
const route = useRoute()
const router = useRouter()
const couponStore = idsStore()

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

definePageMeta({
  title: 'Onlyfunds - Update Coupons',
  preview: {
    title: 'Update Coupons',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const item = couponStore.getId()
const config = useRuntimeConfig()

onMounted(async () => {
  if (item) {
    await useFetch<Coupons>(`${config.public.apiurl}/coupons?id=${item}`, {
      method: 'GET',
    })
      .then((response) => {
        const status: string = String(response.status.value)
        if (status === 'success' && response.data.value) {
          coupons.id = response.data.value?.id
          coupons.name = response.data.value?.name
          coupons.details = response.data.value?.details
          coupons.code = response.data.value?.code
          coupons.percentage = response.data.value?.percentage
          coupons.stock = response.data.value?.stock
          coupons.valid_from = response.data.value?.valid_from
          coupons.expiration = response.data.value?.expiration
          coupons.isPublic = response.data.value?.isPublic
          coupons.sharedCommision = response.data.value?.sharedCommision
          coupons.createdBy = response.data.value?.createdBy
          coupons.updatedBy = response.data.value?.updatedBy
          coupons.createdAt = response.data.value?.createdAt
          coupons.updatedAt = response.data.value?.updatedAt
          coupons.isActive = response.data.value?.isActive
        } else {
          console.error('Failed to fetch coupon data:', response)
        }
      })
      .catch((error) => {
        console.error('Error fetching coupon data:', error)
      })
  } else {
    console.log(item)
    console.error('No coupon ID found in route params.')
  }
})

const toast = reactive({
  title: 'Notification',
  message: '',
  color: 'warning',
  icon: 'lucide:x',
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

async function submitForm() {
  if (coupons.percentage === undefined) {
    showToast('The coupon percentage must be defined')
    return
  } else if (coupons.percentage === undefined || coupons.percentage >= 100) {
    showToast('The coupon percentage must be less than 100%.')
    return
  } else if (coupons.percentage <= 0) {
    showToast('The coupon percentage must be more than 0%.')
    return
  }

  await useFetch(`${config.public.apiurl}/coupons`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      id: coupons.id,
      name: coupons.name,
      code: coupons.code,
      percentage: coupons.percentage,
      stock: coupons.stock,
      valid_from: coupons.valid_from,
      expiration: coupons.expiration,
      isPublic: coupons.isPublic,
      details: coupons.details,
      sharedCommision: coupons.sharedCommision,
      isActive: true,
      updatedBy: userInfo.username,
    },
  }).then((response) => {
    const status: string = String(response.status.value)
    console.log(status)
    if (status == 'success') {
      router.push('/admin/coupons')
    }
  })
}

const isGenError = ref(false)
let genErrorMsg: string = ''

async function generateRandomCode(): Promise<void> {
  const characters =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let randomCode: string = ''

  for (let i = 0; i < 7; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length)
    randomCode += characters[randomIndex]
  }

  await useFetch(`${config.public.apiurl}/coupons?code=${randomCode}`, {
    method: 'GET',
  }).then((response) => {
    const status: string = String(response.status.value)
    if (status == 'success') {
      if (response.data.value === true) {
        isGenError.value = true
        genErrorMsg = 'The generated code already exist!\nPlease try a new one'
      } else {
        isGenError.value = false
        coupons.code = randomCode
      }
    }
  })
}
</script>
<template>
  <center>
    <div class="flex max-w-xl">
      <BaseCard class="p-6">
        <form
          @submit="submitForm"
          method="POST"
          @submit.prevent
          class="space-y-10"
        >
          <TairoFormGroup label="Coupon">
            <div
              v-if="isGenError"
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-12">
                <BaseMessage type="danger" icon style="font-size: smaller"
                  >{{ genErrorMsg }}
                </BaseMessage>
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-5">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  color-focus
                  v-model="coupons.name"
                  label="Name"
                />
              </div>
              <div class="col-span-12 sm:col-span-6">
                <BaseButtonGroup>
                  <BaseInput
                    class="!text-primary-800 dark:!text-primary-300"
                    color-focus
                    v-model="coupons.code"
                    label="Code"
                  />
                  <BaseButtonIcon
                    @click="generateRandomCode"
                    color="primary"
                    flavor="outline"
                    shape="curved"
                    style="margin-top: 24px"
                    data-nui-tooltip-position="down"
                    data-nui-tooltip="Auto-Generate a coupon code "
                  >
                    <Icon name="ph:arrows-clockwise-bold" class="h-5 w-5" />
                  </BaseButtonIcon>
                </BaseButtonGroup>
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%; margin-top: 6%"
            >
              <div class="col-span-12 sm:col-span-11">
                <BaseTextarea
                  class="!text-primary-800 dark:!text-primary-300"
                  v-model="coupons.details"
                  label="Details..."
                  shape="rounded"
                  placeholder="details..."
                  label-float
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  color-focus
                  v-model="coupons.stock"
                  label="Stock"
                />
              </div>
              <div class="col-span-12 sm:col-span-4">
                <BaseButtonGroup>
                  <BaseInput
                    class="!text-primary-800 dark:!text-primary-300"
                    color-focus
                    v-model="coupons.percentage"
                    label="Percentage"
                  />
                  <BaseButtonIcon
                    disabled
                    color="primary"
                    flavor="outline"
                    shape="curved"
                    style="margin-top: 24px"
                  >
                    <Icon name="ph:percent-bold" class="h-5 w-5" />
                  </BaseButtonIcon>
                </BaseButtonGroup>
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  v-model="coupons.valid_from"
                  type="date"
                  label="Valid from"
                  placeholder="yyyy-mm-dd"
                  date-format="YYYY-MM-DD 00:00:00"
                />
              </div>
              <div class="col-span-12 sm:col-span-4">
                <BaseInput
                  class="!text-primary-800 dark:!text-primary-300"
                  v-model="coupons.expiration"
                  type="date"
                  label="Expiration"
                  placeholder="yyyy-mm-dd"
                  date-format="YYYY-MM-DD 00:00:00"
                />
              </div>
            </div>
            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div
                class="col-span-12 sm:col-span-4"
                data-nui-tooltip-position="left"
                data-nui-tooltip="A not registered user can reedem this coupon."
              >
                <BaseSwitchThin v-model="coupons.isPublic" label="Public" />
              </div>
              <!-- <div class="col-span-12 sm:col-span-6">
                <BaseSwitchThin
                  v-model="coupons.sharedCommision"
                  label="Shared Commision"
                />
              </div> -->
            </div>

            <div
              class="grid grid-cols-12 gap-3"
              style="margin-left: 2%; margin-bottom: 2%"
            >
              <div
                class="col-span-12 sm:col-span-8"
                data-nui-tooltip-position="left"
                data-nui-tooltip="Enable and disable this coupon."
              >
                <BaseSwitchThin v-model="coupons.isActive" label="Status" />
              </div>
            </div>
          </TairoFormGroup>
          <TairoFormGroup>
            <BaseButton
              style="margin: 1% 1%"
              type="submit"
              color="primary"
              class="!h-12 w-full"
            >
              Save
            </BaseButton>
            <BaseButton
              style="margin: 1% 1%"
              :to="'/admin/coupons'"
              color="primary"
              class="!h-12 w-full"
            >
              Return
            </BaseButton>
          </TairoFormGroup>
        </form>
      </BaseCard>
    </div>
  </center>
</template>
