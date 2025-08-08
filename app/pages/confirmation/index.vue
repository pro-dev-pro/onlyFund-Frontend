<script setup lang="ts">
import { useNuxtApp } from '#imports';
import { UserInfo } from '~/types/userInfo';

definePageMeta({
  title: 'Order Confirmation',
  preview: {
    title: 'Order Confirmation',
    description: 'Order Confirmation',
    categories: ['layouts'],
    src: '/img/screens/layouts-subpages-action-1.png',
    srcDark: '/img/screens/layouts-subpages-action-1-dark.png',
    order: 85,
  },
})

const authUserStore = authUser()
const userInfo = ref<UserInfo>(new UserInfo())

userInfo.value =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const nuxtApp = useNuxtApp()
nuxtApp.$fb.enable()
</script>

<template>
  <div class="flex items-center justify-center py-8">
    <div class="mx-auto w-full max-w-md">
      <BaseCard class="p-6">
        <div class="flex flex-col py-2">
          <img src="/img/logos/OnlyFunds.png" />
          <div class="mx-auto mb-4 max-w-xs text-center">
            <BaseHeading tag="h2" size="md" weight="medium" class="mt-4">
              Thank You for Your Purchase and Welcome to
              <span class="text-primary-500">Onlyfunds.</span>
              Enjoy your journey with us.
            </BaseHeading>
          </div>
          <div class="mx-auto max-w-sm">
            <BaseCard elevated class="p-6">
              <BaseHeading
                tag="h3"
                size="xs"
                weight="medium"
                class="text-muted-400 mb-2 !text-[0.65rem] uppercase"
              >
                Message from Onlyfunds
              </BaseHeading>
              <BaseParagraph
                size="xs"
                class="text-muted-500 dark:text-muted-400"
              >
                Thank you for your purchase! Please check your email for your
                login credentials. If you don't see the email in your inbox,
                remember to check your junk or spam folder.
              </BaseParagraph>
            </BaseCard>
            <div class="mt-6 flex items-center justify-center gap-3">
              <BaseAvatar
                src="/img/avatars/25.svg"
                size="xs"
              />
              <BaseAvatar
                size="xs"
                text="OF"
                :class="getRandomColor()"
              />
              <BaseAvatar
                src="/img/avatars/11.svg"
                size="xs"
              />
            </div>
            <div class="mt-2 text-center">
              <BaseText size="xs" class="text-muted-400">
                Our Team is Ready to Support You!
              </BaseText>
            </div>
            <div class="mt-6 flex items-center justify-between gap-2">
              <BaseButton href="/auth/login" color="primary" class="w-full">
                Thanks
              </BaseButton>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
