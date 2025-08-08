<style>
.placeholder {
  max-width: 500px;
  max-height: 500px;
  margin: 2%;
}
</style>
<template>
  <div class="flex items-center justify-center pb-12">
    <UserLocked class="placeholder h-50 w-50"></UserLocked>
  </div>
  <div class="me-auto ms-auto mt-4 w-full max-w-md">
    <div class="text-center">
      <BaseHeading as="h2" size="3xl" weight="medium">
        Login Alert
      </BaseHeading>
      <BaseParagraph size="sm" class="text-muted-400 mb-6">
        Your user has been blocked. Please contact the support team in the form
        below, they will get back to you as soon as possible.
      </BaseParagraph>
    </div>
    <form method="POST" @submit.prevent>
      <div class="grid grid-cols-12 items-end gap-2">
        <div class="col-span-12 sm:col-span-10">
          <BaseInput label="Email" placeholder="Enter the your email..." />
        </div>
        <div class="col-span-12 sm:col-span-2">
          <BaseButton type="submit" color="primary">
            <span>Send</span>
            <Icon name="ph:paper-plane-tilt-fill" class="size-8 -ms-1" />
          </BaseButton>
        </div>
      </div>
    </form>
  </div>
</template>
<script setup lang="ts">
import UserLocked from './UserLocked.vue'
import useAuth from '~/composables/useAuth'
definePageMeta({
  layout: 'empty',
  title: 'Lock',
  preview: {
    title: 'Lock',
    description: 'For authentication and sign in',
    categories: ['layouts', 'authentication'],
    src: '/img/screens/auth-login-2.png',
    srcDark: '/img/screens/auth-login-2-dark.png',
    order: 98,
  },
})
</script>
