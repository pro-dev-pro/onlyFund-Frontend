<script setup lang="ts">
import useTemplates from '~/composables/emailtemplates/useTemplates'
import { EmailTemplates } from '~/types/EmailTemplates'

definePageMeta({
  title: 'Onlyfunds - Create Email Templates',
  preview: {
    title: 'Create Email Templates',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const route = useRoute()
const router = useRouter()
const toaster = useToaster()

const emailTemplates = ref<EmailTemplates>(new EmailTemplates())
const template = ref<string>('')
const { createTemplates, createFileTemplate, getAllTemplates } = useTemplates()

async function createTemplate() {
  // Fetch all the templates before proceeding
  const allTemplates = await getAllTemplates()

  // Check if a template with the same name already exists
  const existingTemplate = allTemplates.find(
    (t) => t.templateName === emailTemplates.value.templateName, // Ensure this matches the v-model in the form
  )

  // If a template with the same name exists and has a different ID, show warning
  if (existingTemplate && existingTemplate.id == emailTemplates.value.id) {
    toaster.clearAll()
    toaster.show({
      title: 'Warning',
      message: `Template name already exists.`,
      color: 'warning',
      icon: 'lucide:alert-triangle',
      closable: true,
    })
    return
  }

  // Proceed with template creation
  const blob = new Blob([template.value], { type: 'text/html' })
  emailTemplates.value.template = new File([blob], 'template', {
    type: 'text/html',
  })
  const templateresult = await createTemplates(emailTemplates.value)
  emailTemplates.value.id = templateresult.id
  const result = await createFileTemplate(emailTemplates.value)
  if (result) {
    router.push('/admin/email-templates')
  }
}
</script>
<template>
  <div class="max-w-full">
    <BaseCard class="p-6">
      <BaseTextarea
        class="!text-primary-800 dark:!text-primary-300"
        v-model="template"
        contrast="muted"
        label="Email Template"
        rounded="md"
        rows="20"
        placeholder="Write a template..."
        color-focus
      />

      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-3">
          <BaseInput
            class="!text-primary-800 dark:!text-primary-300"
            v-model="emailTemplates.templateName"
            label="Name"
          />
        </div>
        <div class="col-span-12 sm:col-span-3">
          <BaseSelect
            v-model="emailTemplates.type"
            rounded="sm"
            class="!text-primary-800 dark:!text-primary-300"
            label="Type"
          >
            <option value="smtp">SMTP</option>
            <option value="announcement">Announcement</option>
          </BaseSelect>
        </div>
      </div>
      <div class="mt-4 grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            type="submit"
            color="primary"
            class="!h-12 w-full"
            @click="createTemplate"
          >
            Save
          </BaseButton>
        </div>
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            :to="'/admin/email-templates'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>
</template>
