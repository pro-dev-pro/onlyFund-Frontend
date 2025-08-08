<script setup lang="ts">
import { ref, watchEffect } from 'vue'
import useTemplates from '~/composables/emailtemplates/useTemplates'
import { useBeforeUnload } from '~/composables/utils/useBeforeUnload'

interface EmailFormValues {
  subject: string
  emails?: string
  sendAll: boolean
}

definePageMeta({
  title: 'Onlyfunds - Send Announcement Email ',
  preview: {
    title: 'Send Announcement Email',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const emailFormValues = ref<EmailFormValues>({
  subject: '',
  emails: '',
  sendAll: false,
})
const nameTemplat = ref<string | null>(null)
const processingEmailSending = ref<boolean>()
const confirmationModalSteps = ref({
  firstConfirmation: false,
  secondConfirmation: false,
})

const route = useRoute()
const toast = reactive({
  title: 'Notification',
  message: '',
  color: 'warning',
  icon: 'lucide:x',
  closable: true,
})

const toaster = useToaster()
const showToast = (message: string) => {
  toaster.show({
    title: toast.title,
    message,
    color: 'warning',
    icon: toast.icon,
    closable: true,
  })
}
let item = route.params.id
const { getAllTemplates, sendAnnouncement } = useTemplates()

const convertirStringAArray = (input: string): string[] => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return input
    .split(';')
    .map((item) => item.trim())
    .filter((item) => emailRegex.test(item))
}

async function getNametemplate() {
  const allTemplates = await getAllTemplates()
  const temo = JSON.parse(JSON.stringify(allTemplates))
  const existingTemplate = temo.find(
    (t: { id: string | string[] }) => t.id === item,
  )

  if (existingTemplate) {
    nameTemplat.value = existingTemplate.templateName
  }
}

watchEffect(() => {
  getNametemplate()
})

const handleEmailFormSubmit = (formValues: EmailFormValues) => {
  emailFormValues.value = formValues
  confirmationModalSteps.value = {
    firstConfirmation: true,
    secondConfirmation: false,
  }
}

const handleFirstConfirmation = () => {
  confirmationModalSteps.value = {
    firstConfirmation: false,
    secondConfirmation: true,
  }
}

const handleSecondConfirmation = async () => {
  confirmationModalSteps.value = {
    firstConfirmation: false,
    secondConfirmation: false,
  }
  processingEmailSending.value = true
  await sendAnnouncementEmail()
  processingEmailSending.value = false
}

async function sendAnnouncementEmail() {
  try {
    let emailList = ''
    if (!emailFormValues.value.sendAll) {
      emailList = convertirStringAArray(emailFormValues.value.emails!).join(';')
    }
    const result = await sendAnnouncement(
      <string>item,
      emailFormValues.value.sendAll,
      emailFormValues.value.subject,
      emailList,
    )
    if (result) {
      toaster.show({
        title: 'Notification',
        message: 'Announcement email has been sent successfully',
        color: 'success',
        icon: 'lucide:check-circle',
        closable: true,
      })
    } else {
      toaster.show({
        title: 'Notification',
        message: 'Error sending announcement email',
        color: 'danger',
        icon: 'lucide:x-circle',
        closable: true,
      })
    }
  } catch (error) {
    console.error('Error sending announcement:', error)
  }
}
useBeforeUnload('Are you sure you want to leave the page?')
</script>

<template>
  <div class="max-w-full">
    <p class="py-4 text-center md:text-start">
      {{ nameTemplat || 'Template no encontrado' }}
    </p>
    <BaseCard class="p-6">
      <EmailSendForm
        @on-form-submit="(values) => handleEmailFormSubmit(values)"
      />

      <ModalsConfirmationModal
        header-title="Send Emails Confirmation"
        message-title="Send Emails"
        message-info="Are you sure you want to proceed?"
        @close-modal="confirmationModalSteps.firstConfirmation = false"
        @confirm-modal="handleFirstConfirmation"
        :open-modal="confirmationModalSteps.firstConfirmation"
      >
        <template #icon>
          <Icon name="material-symbols:mail" class="size-20" />
        </template>
      </ModalsConfirmationModal>
      <ModalsConfirmationModal
        header-title="Send Emails Warning"
        message-title="Send Emails"
        message-info="This process cannot be cancelled, are you sure you want to proceed?"
        @close-modal="confirmationModalSteps.secondConfirmation = false"
        @confirm-modal="handleSecondConfirmation"
        :open-modal="confirmationModalSteps.secondConfirmation"
      >
        <template #icon>
          <Icon
            name="ph:circle-wavy-warning-fill"
            class="size-20 text-warning-500"
          />
        </template>
      </ModalsConfirmationModal>
      <LoadingModal v-if="processingEmailSending" />

      <!-- <form action="">
        <div class="grid gap-6 md:max-w-lg md:grid-cols-2 mb-3">
          <BaseInput
            class="!text-primary-800 dark:!text-primary-300"
            v-model="subject"
            contrast="muted"
            rounded="md"
            placeholder="Subject"
            color-focus
          />
        </div>
        <div class="grid gap-6 md:max-w-lg md:grid-cols-1 mb-3">
          <BaseInput
            v-if="!sendAll"
            class="!text-primary-800 dark:!text-primary-300"
            v-model="emails"
            contrast="muted"
            label="Email separated with ;"
            rounded="md"
            placeholder="E-Mails"
            color-focus
          />
        </div>

        <div class="grid gap-6 md:max-w-lg md:grid-cols-2 mt-5 mb-3">
          <BaseSwitchBall
            v-model="sendAll"
            label="Send to All Users"
            color="primary"
          />
        </div>

        <div class="mt-4 grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-2">
            <BaseButton
              style="margin: 1% 1%"
              type="submit"
              color="primary"
              class="!h-12 w-full"
              @click="sendAnnouncementEmail()"
            >
              Send Announcement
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
      </form> -->
    </BaseCard>
  </div>
</template>
