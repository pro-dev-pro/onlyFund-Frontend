<script setup lang="ts">
interface Props {
  headerTitle: string
  openModal: boolean
  showButtons?: boolean
}
interface Emits {
  (e: 'closeModal'): void
  (e: 'confirmModal'): void
}

defineEmits<Emits>()
withDefaults(defineProps<Props>(), {
  openModal: false,
  showButtons: true,
})
</script>
<template>
  <TairoModal :open="openModal" @close="$emit('closeModal')">
    <template #header>
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          {{ headerTitle }}
        </h3>
        <BaseButtonClose @click="$emit('closeModal')" />
      </div>
    </template>

    <div class="p-4 md:p-6">
      <slot name="content" />
    </div>

    <template #footer v-if="showButtons">
      <div class="flex w-full items-center justify-end gap-x-5 p-4 md:p-6">
        <BaseButton @click="$emit('closeModal')" color="danger">
          Cancel
        </BaseButton>
        <BaseButton @click="$emit('confirmModal')" color="primary">
          Confirm
        </BaseButton>
      </div>
    </template>
  </TairoModal>
</template>

<style scoped></style>
