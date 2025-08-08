<template>
  <TairoModal :open="isOpen">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Confirmation
        </h3>

        <BaseButtonClose @click="$emit('closeModal')" />
      </div>
    </template>
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <h3
          class="font-heading text-muted-800 text-lg font-medium leading-6 dark:text-white"
        >
          Are you sure you want to reset your password?
        </h3>

        <p
          class="font-alt text-muted-500 dark:text-muted-400 text-sm leading-5"
        >
          This action can't be reversed
        </p>
      </div>
    </div>
    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="$emit('closeModal')"> Decline </BaseButton>

          <BaseButton
            color="primary"
            variant="solid"
            @click="$emit('confirmModal')"
          >
            Accept
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>

<script setup lang="ts">
interface Props {
  isOpen: boolean
}

interface Emits {
  (e: 'closeModal'): void
  (e: 'confirmModal'): void
}

defineEmits<Emits>()
defineProps<Props>()
</script>

<style scoped></style>
