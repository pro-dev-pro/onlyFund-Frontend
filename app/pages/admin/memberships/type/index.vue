<script setup lang="ts">
import { useFetch, useRoute } from 'nuxt/app'
import { MembershipType } from '~/types/MembershipType'
import { UserInfo } from '~/types/userInfo'

let membershipType: MembershipType = new MembershipType()

definePageMeta({
  title: 'Onlyfunds - Create Memberships Types',
  preview: {
    title: 'Create Memberships Types',
    description: 'Memberships',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const route = useRoute()
const router = useRouter()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()
const config = useRuntimeConfig()

async function submitForm() {
  await useFetch(`${config.public.apiurl}/admin/membership/type`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: {
      isActive: true,
      type: membershipType.type,
      createdBy: userInfo.username,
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
  <center>
    <div class="max-w-lg">
      <BaseCard class="p-6">
        <form
          @submit="submitForm"
          method="POST"
          @submit.prevent
          class="space-y-10"
        >
          <TairoFormGroup label="Membership Type">
            <div class="grid grid-cols-12 gap-3">
              <div class="col-span-12">
                <BaseInput v-model="membershipType.type" label="Type" />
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
  </center>
</template>
