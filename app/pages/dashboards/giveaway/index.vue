<script setup lang="ts">
import usePurchase from '~/composables/purchase/usePurchase'
import { UserInfo } from '~/types/userInfo'

const isGiveawayProcessing = ref<boolean>(false)
const isOnCompleted = ref<boolean>(false)
const giveawayCode = ref('')
const authUserStore = authUser()

const delay = async (milliseconds: number) => {
  await new Promise((resolve) => {
    setTimeout(resolve, milliseconds)
  })
}

definePageMeta({
  title: 'Giveaway - Use your code',
  preview: {
    title: 'Giveaway - Use your code',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

const { makeGiveaway } = usePurchase()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const toast = reactive({
  title: 'Error',
  message: '',
  color: 'danger',
  icon: 'lucide:x',
  closable: true,
})

const toaster = useToaster()
async function applyGiveAway() {
  toaster.clearAll()

  isGiveawayProcessing.value = true
  // await new Promise((resolve) => setTimeout(resolve, 5000))
  const { result, error } = await makeGiveaway({
    username: userInfo.username,
    email: userInfo.email,
    code: giveawayCode.value,
  })
  isGiveawayProcessing.value = false
  console.log('test')
  if (error === true) {
    toaster.show({
      title: 'Validation',
      message: result,
      color: 'warning',
      icon: 'ph-copy-duotone',
      closable: true,
    })
    return
  }
  // else {
  //   isGiveawayProcessing.value = true
  //   await delay(2500)
  // }

  isGiveawayProcessing.value = false
  isOnCompleted.value = true
  await delay(2500)
  isOnCompleted.value = false
  return await navigateTo('/dashboards')
}
const headers = useRequestHeaders()
console.log(headers)
</script>
<template>
  <center>
    <BaseCard class="w-fit flex-1 content-center p-4 text-center">
      <BaseHeading
        as="h4"
        size="sm"
        weight="semibold"
        lead="tight"
        class="text-muted-800 mb-2 dark:text-white"
      >
      </BaseHeading>

      <div>
        <div>
          <BaseInput
            v-model="giveawayCode"
            shape="rounded"
            label="Enter your giveaway code"
            placeholder=""
            color-focus
            icon="ph:sword-duotone"
          />
        </div>
      </div>

      <div class="mt-4 grid gap-2">
        <div>
          <BaseButton
            @click="applyGiveAway"
            style="margin: 1% 1%"
            type="submit"
            color="primary"
            :disabled="isGiveawayProcessing || giveawayCode.length <= 0"
            class="!h-12 w-full"
          >
            Apply
          </BaseButton>
        </div>
        <div>
          <BaseButton
            style="margin: 1% 1%"
            :to="'/dashboards'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </center>
  <TairoModal :open="isOnCompleted" size="sm">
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
  </TairoModal>
  <LoadingModal v-if="isGiveawayProcessing" />

  <TairoModal :open="isOnCompleted" size="sm">
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <img src="/img/complete.gif" class="w-100 h-100" />
      </div>
    </div>
  </TairoModal>
</template>
<style>
.custom {
  margin-top: 15%;
  margin-left: 37.5%;
}
</style>
