<script setup lang="ts">
interface Props {
  headerTitle: string
  messageTitle: string
  messageInfo: string
  openModal: boolean
}

interface Emits {
  (event: 'closeModal', value: boolean): void
  (event: 'confirmModal', value: boolean): void
}

defineProps<Props>()
defineEmits<Emits>()
</script>

<template>
  <TairoModal :open="openModal" size="sm">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          {{ headerTitle }}
        </h3>

        <BaseButtonClose @click="$emit('closeModal', true)" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <div class="w-11/12 mx-auto p-6">
          <slot name="icon" />
        </div>

        <h3
          class="font-heading text-muted-800 text-lg font-medium leading-6 dark:text-white"
        >
          {{ messageTitle }}
        </h3>

        <p
          class="font-alt text-muted-500 dark:text-muted-400 text-sm leading-5"
        >
          {{ messageInfo }}
        </p>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="$emit('closeModal', true)"> Decline </BaseButton>

          <BaseButton
            color="primary"
            variant="solid"
            @click="$emit('confirmModal', true)"
          >
            Accept
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>

<style scoped></style>
