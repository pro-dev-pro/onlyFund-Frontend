<script setup lang="ts">
definePageMeta({
  title: 'Confirmation',
  preview: {
    title: 'Confirm Account',
    description: 'For account confirmation',
    categories: ['layouts'],
    src: '/img/screens/layouts-utility-confirm.png',
    srcDark: '/img/screens/layouts-utility-confirm-dark.png',
    order: 87,
  },
})
</script>

<template>
  <div class="flex items-center justify-center pb-12">
    <BasePlaceholderPage
      title="Confirm your account"
      subtitle="Registration successful! Please log in using the credentials we sent to your email. Remember to check your junk or spam folder if you don't see the email in your inbox"
    >
      <template #image>
        <img
          class="block dark:hidden"
          src="/img/illustrations/placeholders/flat/placeholder-launch.svg"
          alt="placeholder-image"
        />
        <img
          class="hidden dark:block"
          src="/img/illustrations/placeholders/flat/placeholder-launch.svg"
          alt="placeholder-image"
        />
      </template>

      <div class="mx-auto mt-4 flex w-full max-w-[280px] justify-between gap-2">
        <BaseButton
          href="/auth/login"
          color="primary"
          rounded="lg"
          class="h-11 w-full"
        >
          Confirm your access credentials
        </BaseButton>
      </div>
    </BasePlaceholderPage>
  </div>
</template>
