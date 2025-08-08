<script setup lang="ts">
import useCertificates from '~/composables/certificates/useCertificates'
import { CertificatesTemplate } from '~/types/CertificatesTemplate'
import { UserInfo } from '~/types/userInfo'

definePageMeta({
  title: 'Onlyfunds - Create Certificate Templates',
  preview: {
    title: 'Create Certificate Templates',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const route = useRoute()
const router = useRouter()

const certificatesTemplate = ref<CertificatesTemplate>(
  new CertificatesTemplate(),
)
const template = ref<string>('')

const { createCertificateTemplate, createFileCertificateTemplate } =
  useCertificates()

async function createTemplate() {
  const blob = new Blob([template.value], { type: 'text/html' })
  certificatesTemplate.value.template = new File([blob], 'template', {
    type: 'text/html',
  })
  certificatesTemplate.value.createdBy = userInfo.username
  certificatesTemplate.value.updatedBy = userInfo.username

  const templateresult = await createCertificateTemplate(
    certificatesTemplate.value,
  )
  certificatesTemplate.value.id = templateresult.id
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
            @click="createTemplate"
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
