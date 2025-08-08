<script setup lang="ts">
import { UserInfo } from '~/types/userInfo'
import type { Settings } from '~/types/Settings'
import useSettings from '~/composables/globalsetting/useGlobalSettings'

definePageMeta({
  title: 'Edit Settings Management',
  preview: {
    title: 'Settings Management',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

const authUserStore = authUser()
const { getGlobalSettingsById, updateGlobalSettings } = useSettings()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const route = useRoute()
const router = useRouter()

let item = route.params.id

const setting = ref(await getGlobalSettingsById(item as string))

async function updateTemplate() {
  setting.value.updatedBy = userInfo.username
  const result = await updateGlobalSettings(setting.value as Settings)
  if (result) {
    router.push('/admin/global-settings')
  }
}
</script>
<template>
  <div class="max-w-full">
    <BaseCard class="p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-3">
          <BaseInput v-model="setting.module" label="Name" />
        </div>
        <div class="col-span-12 sm:col-span-3">
          <BaseInput v-model="setting.property" label="Type" />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput v-model="setting.value" label="Type" />
        </div>
      </div>
      <div class="mt-4 grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            type="submit"
            color="primary"
            class="!h-12 w-full"
            @click="updateTemplate"
          >
            Save
          </BaseButton>
        </div>
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            :to="'/admin/global-settings'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>
</template>
