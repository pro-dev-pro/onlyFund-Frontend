<script setup lang="ts">
import { useFetch, useRoute } from 'nuxt/app'
import { MembershipType } from '~/types/MembershipType'
import type { Pricerates } from '~/types/Pricerates'
import { UserInfo } from '~/types/userInfo'

let pricerates: Pricerates = new MembershipType()
const pricerateStore = idsStore()

definePageMeta({
  title: 'Onlyfunds - Create Price Rates',
  preview: {
    title: 'Create Price Rates',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const config = useRuntimeConfig()
let types: MembershipType[] = []
const route = useRoute()
const router = useRouter()

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const activeTypes = computed(() => types.filter((member) => member.isActive))

await useFetch<MembershipType[]>(
  `${config.public.apiurl}/admin/membership/type`,
).then((response) => {
  response.data.value?.forEach((e) => {
    let item = new MembershipType()
    item.id = e.id
    item.type = e.type
    item.isActive = e.isActive
    item.createdAt = e.createdAt
    item.createdBy = e.createdBy
    item.updatedAt = e.updatedAt
    item.updatedBy = e.updatedBy
    item.isChecked = false
    types.push(item)
  })
})

const item = pricerateStore.getId()
await useFetch<Pricerates>(
  `${config.public.apiurl}/admin/pricerates?id=${item}`,
  {
    method: 'GET',
  },
).then((response) => {
  const status: string = String(response.status.value)
  if (status == 'success') {
    pricerates.account_size = response.data.value?.account_size
    pricerates.price = response.data.value?.price
    pricerates.id = response.data.value?.id
    pricerates.membershipTypeId = response.data.value?.membershipTypeId
    pricerates.updatedAt = response.data.value?.updatedAt
    pricerates.updatedBy = response.data.value?.updatedBy
    pricerates.isActive = response.data.value?.isActive
  }
})

function updateTypeModelValue(id?: string, name?: string) {
  pricerates.membershipTypeId = id
}

async function submitForm() {
  await useFetch(`${config.public.apiurl}/admin/pricerates`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      id: pricerates.id,
      isActive: pricerates.isActive,
      updatedBy: userInfo.username,
      account_size: pricerates.account_size,
      price: pricerates.price,
      membershipTypeId: pricerates.membershipTypeId,
    },
  }).then((response) => {
    const status: string = String(response.status.value)
    console.log(status)
    if (status == 'success') {
      router.push('/admin/pricerates')
    }
  })
}
</script>
<template>
  <center>
    <div class="">
      <BaseCard class="max-w-md p-6">
        <form
          @submit="submitForm"
          method="POST"
          @submit.prevent
          class="space-y-10"
        >
          <TairoFormGroup label="Price Rate">
            <div class="grid grid-cols-12 gap-3">
              <div class="col-span-12 sm:col-span-8">
                <BaseSelect
                  v-model="pricerates.membershipTypeId"
                  label="Package Type"
                  class="mb-2"
                  label-class="text-left"
                >
                  <option
                    v-for="member in activeTypes"
                    :key="member.id"
                    :value="member.id"
                  >
                    {{ member.type }}
                  </option>
                </BaseSelect>
              </div>
            </div>
            <div class="grid grid-cols-12 gap-3">
              <div class="col-span-12 sm:col-span-8">
                <BaseInput
                  v-model="pricerates.account_size"
                  label="Account Size"
                  class="mb-2"
                />
              </div>
            </div>
            <div class="grid grid-cols-12 gap-3">
              <div class="col-span-12 sm:col-span-8">
                <BaseInput
                  v-model="pricerates.price"
                  label="Price"
                  class="mb-2"
                />
              </div>
            </div>
            <br />
            <div class="grid grid-cols-12 gap-3">
              <div class="col-span-12 sm:col-span-8">
                <BaseSwitchThin v-model="pricerates.isActive" label="Status" />
              </div>
            </div>
          </TairoFormGroup>
          <TairoFormGroup>
            <BaseButton
              type="submit"
              color="primary"
              size="lg"
              class="mb-4 h-12 w-full"
            >
              Save
            </BaseButton>
            <BaseButton
              :to="'/admin/pricerates'"
              size="lg"
              color="primary"
              class="h-12 w-full"
            >
              Return
            </BaseButton>
          </TairoFormGroup>
        </form>
      </BaseCard>
    </div>
  </center>
</template>
