<script setup lang="ts">
import useCommission from '~/composables/commission/useCommission'
import type { ReferralsList } from '~/types/Affiliates'
import { UserInfo } from '~/types/userInfo'

const referralsList = ref<ReferralsList[]>([])

definePageMeta({
  title: 'My Referrals List',
  middleware: ['already-auth'],
  description: 'For Referals below you',
})

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getReferralsList } = useCommission()

referralsList.value = await getReferralsList(
  userInfo.loginId as any,
  userInfo.username as any,
)
</script>

<template>
  <main>
    <TairoTable rounded="sm" v-if="referralsList.length > 0">
      <template #header>
        <TairoTableHeading uppercase spaced> username </TairoTableHeading>
        <TairoTableHeading uppercase spaced> sign up date </TairoTableHeading>
        <TairoTableHeading
          v-if="referralsList[0].multilevel === true"
          uppercase
          spaced
        >
          level
        </TairoTableHeading>
      </template>
      <TairoTableRow v-for="item in referralsList">
        <TairoTableCell spaced> {{ item.username }} </TairoTableCell>
        <TairoTableCell spaced> {{ item.createdAt }} </TairoTableCell>
        <TairoTableCell v-if="item.multilevel === true" spaced>
          {{ item.level }}
        </TairoTableCell>
      </TairoTableRow>
    </TairoTable>

    <!-- NOT FOUND IMAGE -->
    <UiStatusNotFound
      v-else
      message="Looks like you don't have any referred user yet"
      title="Not Found"
    />
  </main>
</template>

<style scoped></style>
