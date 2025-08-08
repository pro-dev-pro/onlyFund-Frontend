<script setup lang="ts">
import { useFetch, useRoute } from 'nuxt/app'
import { idsStore } from '~/stores/idsStore'
import { MembershipType } from '~/types/MembershipType'
import { UserInfo } from '~/types/userInfo'

let membershipType: MembershipType
const route = useRoute()
const router = useRouter()
const typesStore = idsStore()

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const config = useRuntimeConfig()

definePageMeta({
  title: 'Onlyfunds - Edit Memberships Types',
  preview: {
    title: 'Edit Memberships Types',
    description: 'Memberships',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 3,
  },
})

let item = typesStore.getId()

await useFetch<MembershipType>(
  `${config.public.apiurl}/admin/membership/type?id=${item}`,
  {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  },
).then((response) => {
  membershipType = new MembershipType()
  membershipType.id = response.data.value?.id
  membershipType.type = response.data.value?.type
  membershipType.isActive = response.data.value?.isActive
  membershipType.createdAt = response.data.value?.createdAt
  membershipType.createdBy = response.data.value?.createdBy
  membershipType.updatedAt = response.data.value?.updatedAt
  membershipType.updatedBy = response.data.value?.updatedBy
})

async function submitForm() {
  await useFetch(`${config.public.apiurl}/admin/membership/type`, {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      id: membershipType.id,
      isActive: membershipType.isActive,
      type: membershipType.type,
      updatedBy: userInfo.username,
    },
  }).then((response) => {
    const status: string = String(response.status.value)
    console.log(status)
    if (status == 'success') {
      console.log('res')
      router.push('/admin/memberships/types')
    }
  })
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
        <TairoFormGroup label="Membership Type">
          <div class="grid grid-cols-12 gap-3">
            <div class="col-span-12">
              <BaseInput v-model="membershipType.type" label="Type" />
            </div>
            <div class="col-span-12">
              <BaseSwitchThin
                v-model="membershipType.isActive"
                label="Status"
              />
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
            :to="'/admin/memberships/types'"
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
