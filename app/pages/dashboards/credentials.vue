<script setup lang="ts">
import useUser from '~/composables/user/useUser'
import type { Credentials } from '~/types/Credentials'
import { UserInfo } from '~/types/userInfo'

definePageMeta({
  title: 'Onlyfunds - Trading Credentials',
})

useHead({
  meta: [
    { name: 'description', content: 'Onlyfunds - Dashboard Credentials.' },
  ],
  script: [{ innerHTML: "console.log('Welcome to Onlyfunds Credentials')" }],
})

const { getUserCredentials } = useUser()
const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const tradingInfo = ref<Credentials[]>([])
const liveacc = ref<Credentials[]>([])
const demoacc = ref<Credentials[]>([])

const response = await getUserCredentials(userInfo.username)

// Handle the response with multiple users
if (response) {
  Object.keys(response).forEach((email) => {
    // Iterate over the array of accounts for each email
    response[email].forEach((account: Credentials) => {
      if (account.type === 'LIVE') {
        liveacc.value.push(account)
      } else if (account.type === 'DEMO') {
        demoacc.value.push(account)
      }
    })
  })
}
</script>

<template>
  <div>
    <MetricsCredentials :demo-acc-list="demoacc" />
    <br />
    <MetricsCredentialsFunded :live-acc-list="liveacc" />
    <CreateChallenge />
  </div>
</template>
