<script setup lang="ts">
import { useHiddenLinkGroup } from '~/composables/hiddenLinkGroup/useHiddenLinkGroup'
import type { HiddenLinkGroup } from '~/types/HiddenLinkGroup'

type modalType = {
  deleteModal: boolean
  editModal: boolean
  createModal: boolean
}
enum manageGroupActions {
  EDIT = 'edit',
  DELETE = 'delete',
  CREATE = 'create',
}

definePageMeta({
  middleware: ['already-auth'],
  title: 'Hidden Link Groups',
  description: 'Create, update, and delete hidden link groups.',
})

const {
  hiddenLinkGroups,
  getAllHiddenLinkGroups,
  deleteHiddenLinkGroup,
  editHiddenLinkGroup,
  setHiddenLinkGroups,
} = useHiddenLinkGroup()

const showModal = ref<modalType>({
  deleteModal: false,
  editModal: false,
  createModal: false,
})

const selectedHiddenGroup = ref<HiddenLinkGroup>()

const { data: groupData, status } = await useLazyAsyncData(() => {
  return getAllHiddenLinkGroups()
})

const handleGroupManageAction = (
  group: HiddenLinkGroup,
  action: manageGroupActions,
) => {
  showModal.value = {
    deleteModal: action === 'delete',
    editModal: action === 'edit',
    createModal: action === 'create',
  }
  selectedHiddenGroup.value = group
}

const handleGroupEdit = async (group: HiddenLinkGroup) => {
  const data = await editHiddenLinkGroup(group)

  showModal.value.editModal = false
  const updatedItemIndex = hiddenLinkGroups.value.findIndex(
    (item) => item.id == data?.id,
  )
  console.log(data, updatedItemIndex)
  hiddenLinkGroups.value[updatedItemIndex] = data!

  return
}

const handleDeleteGroup = async () => {
  await deleteHiddenLinkGroup(selectedHiddenGroup.value?.id!)
  const hiddenLinkGroupsFiltered = hiddenLinkGroups.value.filter(
    (group) => group.id !== selectedHiddenGroup.value?.id,
  )
  setHiddenLinkGroups(hiddenLinkGroupsFiltered)

  showModal.value.deleteModal = false
}

watch([groupData], (newHiddenLinkGroups) => {
  if (newHiddenLinkGroups.length > 0) {
    hiddenLinkGroups.value = newHiddenLinkGroups[0]!
  }
})
</script>
<template>
  <main>
    <section>
      <UiSkeletonTableLoader
        :number-of-rows="3"
        :number-of-cells="3"
        v-if="status === 'pending'"
      />
      <template v-else>
        <div class="flex justify-end">
          <BaseButtonIcon
            :to="'/admin/hidden-link-group/create'"
            style="margin: 1% 1%"
            shape="curved"
            data-nui-tooltip="Create Group "
          >
            <Icon name="ph:file-plus" class="h-5 w-5 text-sky-500" />
          </BaseButtonIcon>
        </div>
        <TairoTable rounded="sm">
          <template #header>
            <!-- <TairoTableHeading uppercase spaced> id </TairoTableHeading> -->
            <TairoTableHeading uppercase spaced> group name </TairoTableHeading>
            <TairoTableHeading uppercase spaced>
              assigned memberships
            </TairoTableHeading>
            <TairoTableHeading uppercase spaced> manage </TairoTableHeading>
          </template>
          <TairoTableRow v-for="hiddenLinkGroup in hiddenLinkGroups">
            <TairoTableCell spaced> {{ hiddenLinkGroup.name }} </TairoTableCell>
            <TairoTableCell spaced>
              <div class="flex flex-wrap gap-3">
                <BaseTag v-for="membership in hiddenLinkGroup.memberships">
                  {{ membership.name }}
                </BaseTag>
              </div>
            </TairoTableCell>
            <TairoTableCell spaced>
              <div class="flex gap-x-2">
                <BaseButton
                  rounded="md"
                  variant="pastel"
                  data-nui-tooltip="Edit Group"
                  color="primary"
                  size="sm"
                  @click="
                    handleGroupManageAction(
                      hiddenLinkGroup,
                      manageGroupActions.EDIT,
                    )
                  "
                >
                  <Icon name="ph:pencil-fill" />
                </BaseButton>
                <BaseButton
                  @click="
                    handleGroupManageAction(
                      hiddenLinkGroup,
                      manageGroupActions.DELETE,
                    )
                  "
                  rounded="md"
                  variant="pastel"
                  color="danger"
                  data-nui-tooltip="Delete Group"
                  size="sm"
                >
                  <Icon name="ph:trash-fill" />
                </BaseButton>
              </div>
            </TairoTableCell>
          </TairoTableRow>
        </TairoTable>
      </template>
      <!-- NOT FOUND IMAGE -->
      <UiStatusNotFound
        v-if="hiddenLinkGroups.length === 0 && status !== 'pending'"
        message="Looks like we couldn't find any group"
        title="Not Found"
      />
    </section>
    <ModalsConfirmationModal
      header-title="Delete hidden link group"
      message-title="Delete hidden link group"
      message-info="Are you sure you want to delete this group?"
      :open-modal="showModal.deleteModal"
      @close-modal="showModal.deleteModal = false"
      @confirm-modal="handleDeleteGroup"
    >
      <template #icon>
        <Icon
          name="ph:circle-wavy-warning-fill"
          class="size-20 text-warning-500"
        />
      </template>
    </ModalsConfirmationModal>
    <ModalsBaseModal
      header-title="Edit Group"
      :open-modal="showModal.editModal"
      :show-buttons="false"
      @close-modal="showModal.editModal = false"
    >
      <template #content>
        <HiddenGroupsForm
          :selected-memberships="selectedHiddenGroup?.memberships!"
          :group="selectedHiddenGroup"
          @submit-form="
            (values) =>
              handleGroupEdit({
                id: selectedHiddenGroup?.id!,
                name: values.group.name,
                memberships: values.selectedMemberships,
              })
          "
          confirm-button-text="Edit Group"
        />
      </template>
    </ModalsBaseModal>
    <!-- <ModalsConfirmationModal
      header-title="Delete hidden link group"
      message-title="Delete hidden link group"
      message-info="Are you sure you want to delete this group?"
      :open-modal="showModal.editModal"
      @close-modal="showModal.editModal = false"
    >
      <template #icon>
        <Icon
          name="ph:circle-wavy-warning-fill"
          class="size-20 text-warning-500"
        />
      </template>
    </ModalsConfirmationModal> -->
  </main>
</template>

<style scoped></style>
