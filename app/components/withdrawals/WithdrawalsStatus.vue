<script setup lang="ts">
interface Props {
  withdrawalStatus: {
    requested: number
    rejected: number
    approved: number
  }
}

const props = defineProps<Props>()
console.log(props)
</script>
<template>
  <BaseCard class="p-6">
    <div
      class="xs:divide-y divide-muted-200 dark:divide-muted-700 flex w-full flex-col items-center sm:flex-row sm:divide-x"
    >
      <!-- Item -->
      <div class="flex-1">
        <div class="flex flex-col p-4 text-center sm:py-0">
          <Icon
            name="ph:pencil-simple-duotone"
            class="text-primary-500 size-8 mx-auto"
          />
          <h4
            class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
          >
            {{ withdrawalStatus.requested }}
          </h4>
          <p class="text-muted-400 font-sans text-sm">Requested</p>
        </div>
      </div>
      <!-- Item -->
      <div class="flex-1">
        <div class="flex flex-col p-4 text-center sm:py-0">
          <Icon
            name="ph:briefcase-duotone"
            class="text-primary-500 size-8 mx-auto"
          />
          <h4
            class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
          >
            {{ withdrawalStatus.rejected }}
          </h4>
          <p class="text-muted-400 font-sans text-sm">Rejected</p>
        </div>
      </div>
      <!-- Item -->
      <div class="flex-1">
        <div class="flex flex-col p-4 text-center sm:py-0">
          <Icon
            name="ph:ticket-duotone"
            class="text-primary-500 size-8 mx-auto"
          />
          <h4
            class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
          >
            {{ withdrawalStatus.approved }}
          </h4>
          <p class="text-muted-400 font-sans text-sm">Approved</p>
        </div>
      </div>
    </div>
  </BaseCard>
</template>

<style scoped></style>
