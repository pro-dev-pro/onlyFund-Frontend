<script setup lang="ts">
import type { DashboardAffPurchase } from '~/types/dashboard'

const props = withDefaults(
  defineProps<{
    userPruchaseList: DashboardAffPurchase[]
    shape?: 'straight' | 'rounded' | 'curved' | 'full'
  }>(),
  {
    shape: 'rounded',
  },
)

// eslint-disable-next-line vue/no-dupe-keys
const userPruchaseList = ref<DashboardAffPurchase[]>([])
userPruchaseList.value = props.userPruchaseList
</script>

<template>
  <div class="space-y-6">
    <div v-if="userPruchaseList.length == 0" class="flex items-center gap-2">
      <BasePlaceholderPage
        title="No matching results"
        subtitle="Looks like we couldn't find any matching."
      >
        <template #image>
          <img
            class="block dark:hidden"
            src="/img/illustrations/placeholders/flat/placeholder-search-1.svg"
            alt="Placeholder image"
          />
          <img
            class="hidden dark:block"
            src="/img/illustrations/placeholders/flat/placeholder-search-1-dark.svg"
            alt="Placeholder image"
          />
        </template>
      </BasePlaceholderPage>
    </div>
    <div
      v-for="user in userPruchaseList"
      :key="user.id"
      class="flex items-center gap-2"
    >
      <BaseAvatar :src="user.avatar" size="sm" :shape="props.shape" />
      <div>
        <BaseHeading
          as="h3"
          size="sm"
          weight="medium"
          lead="tight"
          class="text-muted-800 dark:text-muted-100"
        >
          <span>{{ user.name }}</span>
        </BaseHeading>
        <BaseText size="xs" class="text-muted-400">
          <span>{{ user.challenge }}</span>
        </BaseText>
      </div>
      <div class="ms-auto flex items-center justify-end gap-4">
        <div>
          <BaseHeading
            as="h3"
            size="sm"
            weight="bold"
            lead="normal"
            :class="user.cost > 0 ? 'text-success-500' : 'text-danger-500'"
          >
            <span>${{ user.cost }}</span>
          </BaseHeading>
          <BaseText size="xs" class="text-muted-400">
            <span>Total Cost</span>
          </BaseText>
        </div>
      </div>
    </div>
  </div>
</template>
