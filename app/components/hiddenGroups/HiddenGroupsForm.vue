<script lang="ts" setup>
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import usePackages from '~/composables/packages/usePackages'
import type { HiddenLinkGroup } from '~/types/HiddenLinkGroup'
import type { PackagesList } from '~/types/Packages'

interface Props {
  confirmButtonText: string
  //In case the form is used to edit pass the group to edit values
  group?: Pick<HiddenLinkGroup, 'name'>
  selectedMemberships?: PackagesList[]
}
interface Emits {
  (
    event: 'submitForm',
    values: {
      group: Pick<HiddenLinkGroup, 'name'>
      selectedMemberships: PackagesList[]
    },
  ): void
}

const props = defineProps<Props>()

const { getAllPackagesList } = usePackages()
const memberships = (await getAllPackagesList()).filter(
  (membership) => !membership.isPublic,
)

const emit = defineEmits<Emits>()
const selectedMemberships = ref<PackagesList[]>(
  props.selectedMemberships ? props.selectedMemberships : [],
)
console.log(selectedMemberships.value)

const validationSchema = z.object({
  name: z.string({ message: 'This field is required' }).min(3).max(50),
})

const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(validationSchema),
  initialValues: {
    name: props.group ? props.group.name : '',
  },
})

const handleFormSubmit = handleSubmit((values) => {
  emit('submitForm', {
    group: {
      name: values.name,
    },
    selectedMemberships: selectedMemberships.value,
  })
})

const [name] = defineField('name')
</script>

<template>
  <form class="" @submit.prevent="handleFormSubmit">
    <div class="flex flex-col gap-y-5">
      <BaseInput
        color-focus
        v-model="name"
        type="text"
        label="Name"
        :error="errors.name && errors.name"
      />
      <h4>Select Packages</h4>
      <div v-for="membership in memberships">
        <BaseCheckbox
          v-model="selectedMemberships"
          :value="membership"
          :label="membership.name"
          :checked="true"
          class="block"
        />
      </div>
    </div>
    <div class="pt-4 flex gap-x-4">
      <BaseButton
        type="submit"
        color="primary"
        :disabled="
          Object.entries(errors).length > 0 || selectedMemberships.length <= 0
        "
      >
        {{ confirmButtonText }}
      </BaseButton>
      <BaseButton color="danger" to="/admin/hidden-link-group">
        Return
      </BaseButton>
    </div>
  </form>
</template>

<style scoped></style>
