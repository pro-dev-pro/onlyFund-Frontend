<script setup lang="ts">
import { useHiddenLinkGroup } from '~/composables/hiddenLinkGroup/useHiddenLinkGroup'
import type { HiddenLinkGroup } from '~/types/HiddenLinkGroup'
import type { PackagesList } from '~/types/Packages'

definePageMeta({
  title: 'Create New Hidden Link Group',
  meta: [
    { name: 'description', content: 'Create a new hidden link group' },
    { property: 'og:title', content: 'Create New Hidden Link Group' },
    { property: 'og:description', content: 'Create a new hidden link group' },
  ],
})

const showAddMembershipModal = ref<boolean>(false)

const { createHiddenLinkGroup, actionProcessStatus } = useHiddenLinkGroup()

const handleCreateNewGroup = async (formValues: {
  group: Pick<HiddenLinkGroup, 'name'>
  selectedMemberships: PackagesList[]
}) => {
  await createHiddenLinkGroup(formValues.group, formValues.selectedMemberships)
  return navigateTo('/admin/Hidden-link-group')
}
</script>
<template>
  <BaseCard class="p-6 w-max">
    <HiddenGroupsForm
      confirm-button-text="Create"
      @submit-form="(values) => handleCreateNewGroup(values)"
    />
    <LoadingModal v-if="actionProcessStatus.creating" />
    <TairoModal :open="showAddMembershipModal"> </TairoModal>
  </BaseCard>
</template>

<style scoped></style>
