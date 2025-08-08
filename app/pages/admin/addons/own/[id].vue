<script setup lang="ts">
import { useFetch, useRoute } from 'nuxt/app'
import { Addons } from '~/types/Addons'
import type { SessionInfo } from '~/types/userInfo'
import { UserInfo } from '~/types/userInfo'

let addons: Addons = new Addons()
const route = useRoute()
const router = useRouter()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

definePageMeta({
  title: 'Onlyfunds - Update Addons',
  preview: {
    title: 'Update Addons',
    description: 'Addons',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

let item = route.params.id
const config = useRuntimeConfig()
await useFetch<Addons>(`${config.public.apiurl}/admin/addons?id=${item}`, {
  method: 'GET',
}).then((response) => {
  const status: string = String(response.status.value)
  if (status == 'success') {
    addons.id = response.data.value?.id
    addons.name = response.data.value?.name
    addons.amount = response.data.value?.amount
    addons.description = response.data.value?.description
    addons.priceType = response.data.value?.priceType

    addons.createdBy = response.data.value?.createdBy
    addons.updatedBy = response.data.value?.updatedBy
    addons.createdAt = response.data.value?.createdAt
    addons.updatedAt = response.data.value?.updatedAt
    addons.isActive = response.data.value?.isActive
  }
})

async function submitForm() {
  await useFetch(`${config.public.apiurl}/admin/addons`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      id: addons.id,
      name: addons.name,
      amount: addons.amount,
      priceType: addons.priceType,
      description: addons.description,
      isActive: addons.isActive,
      updatedBy: userInfo.username,
    },
  }).then((response) => {
    const status: string = String(response.status.value)
    console.log(status)
    if (status == 'success') {
      router.push('/admin/addons')
    }
  })
}

const amountLabel = ref(addons.priceType == 0 ? 'Amount (USD)' : 'Percentage')
const amountIcon = ref(addons.priceType)
async function updateType(type?: number) {
  if (type == 0) {
    addons.priceType = 0
    amountIcon.value = 0
    amountLabel.value = 'Amount (USD)'
  } else {
    addons.priceType = 1
    amountIcon.value = 1
    amountLabel.value = 'Percentage'
  }
}
</script>
<template>
  <div class="max-w-lg">
    <BaseCard class="p-6">
      <form
        @submit="submitForm"
        method="PUT"
        @submit.prevent
        class="space-y-10"
      >
        <TairoFormGroup label="Addon">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-5">
              <BaseInput
                v-model="addons.name"
                label="Name"
                placeholder="Enter the addon name..."
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%; margin-top: 6%"
          >
            <div class="col-span-12 sm:col-span-11">
              <BaseTextarea
                v-model="addons.description"
                label="Enter the addon description.."
                shape="rounded"
                label-float
              />
            </div>
          </div>
        </TairoFormGroup>
        <TairoFormGroup label="Price Type">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-5">
              <BaseRadio
                v-model="addons.priceType"
                :checked="amountIcon == 0 ? true : false"
                name="cbox_base"
                label="Fixed Cost (USD)"
                @change="updateType(0)"
              />
            </div>
            <div class="col-span-12 sm:col-span-5">
              <BaseRadio
                v-model="addons.priceType"
                :checked="amountIcon == 1 ? true : false"
                name="cbox_base"
                label="Percentage"
                @change="updateType(1)"
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-4">
              <BaseButtonGroup>
                <BaseInput
                  v-model="addons.amount"
                  type="number"
                  :step="amountIcon == 0 ? 0.01 : 1"
                  :label="amountLabel"
                />
                <BaseButtonIcon
                  disabled
                  color="primary"
                  flavor="outline"
                  shape="curved"
                  style="margin-top: 24px"
                  data-nui-tooltip-position="right"
                  :data-nui-tooltip="
                    amountIcon == 0
                      ? 'The value will take as money amount'
                      : 'The value will take as Percentage'
                  "
                >
                  <Icon
                    :name="
                      amountIcon == 0
                        ? 'ph:currency-dollar-bold'
                        : 'ph:percent-bold'
                    "
                    class="h-5 w-5"
                  />
                </BaseButtonIcon>
              </BaseButtonGroup>
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%; margin-top: 4%"
          >
            <div class="col-span-12 sm:col-span-8">
              <BaseSwitchThin v-model="addons.isActive" label="Status" />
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
            :to="'/admin/addons'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </TairoFormGroup>
      </form>
    </BaseCard>
  </div>
</template>
