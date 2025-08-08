<script setup lang="ts">
import useTemplates from '~/composables/emailtemplates/useTemplates'
import { EmailTemplates } from '~/types/EmailTemplates'

definePageMeta({
  title: 'Onlyfunds - Edit Email Templates',
  preview: {
    title: 'Edit Email Templates',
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

const {
  getTemplateById,
  updateTemplates,
  createFileTemplate,
  getAllTemplates,
} = useTemplates()

let item = route.params.id

const list = await getAllTemplates()

emailTemplates.value = await getTemplateById(item as string)
template.value = (await fileToText(
  emailTemplates.value.template as File,
)) as string

async function fileToText(file: File): Promise<string> {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result)
      } else {
        reject(new Error('Fallo al convertir el archivo a base64.'))
      }
    }
    reader.onerror = (error) => reject(error)
    reader.readAsText(file, 'utf-8')
  })
}

async function updateTemplate() {
  // Obtener todos los templates antes de proceder
  const allTemplates = await getAllTemplates()

  // Verificar si un template con el mismo nombre ya existe
  const existingTemplate = allTemplates.find(
    (t) => t.templateName === emailTemplates.value.templateName,
  )
  if (existingTemplate && existingTemplate.id != emailTemplates.value.id) {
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
  const blob = new Blob([template.value], { type: 'text/html' })
  emailTemplates.value.template = new File([blob], 'template', {
    type: 'text/html',
  })
  const templateresult = await updateTemplates(emailTemplates.value)
  emailTemplates.value.id = templateresult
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
            @click="updateTemplate"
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
