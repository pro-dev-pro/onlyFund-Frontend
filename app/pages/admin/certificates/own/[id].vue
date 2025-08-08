<script setup lang="ts">
import useCertificates from '~/composables/certificates/useCertificates'
import { CertificatesTemplate } from '~/types/CertificatesTemplate'

definePageMeta({
  title: 'Onlyfunds - Edit Certificate Templates',
  preview: {
    title: 'Edit Certificate Templates',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const route = useRoute()
const router = useRouter()

const certificatesTemplate = ref<CertificatesTemplate>(
  new CertificatesTemplate(),
)
const template = ref<string>('')

const {
  getCertificateTemplateById,
  updateCertificateTemplate,
  createCertificateTemplate,
  createFileCertificateTemplate,
} = useCertificates()

let item = route.params.id

certificatesTemplate.value = await getCertificateTemplateById(item as string)
template.value = (await fileToText(
  certificatesTemplate.value.template as File,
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
  const blob = new Blob([template.value], { type: 'text/html' })
  certificatesTemplate.value.template = new File([blob], 'template', {
    type: 'text/html',
  })
  const templateresult = await updateCertificateTemplate(
    certificatesTemplate.value,
  )
  certificatesTemplate.value.id = templateresult
  const result = await createFileCertificateTemplate(certificatesTemplate.value)
  if (result) {
    router.push('/admin/certificates')
  }
}
</script>
<template>
  <div class="max-w-full">
    <BaseCard class="p-6">
      <BaseTextarea
        v-model="template"
        contrast="muted"
        label="Certificate Template"
        rounded="md"
        rows="20"
        placeholder="Write a template..."
        color-focus
      />

      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-3">
          <BaseInput v-model="certificatesTemplate.certName" label="Name" />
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
            :to="'/admin/certificates'"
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
