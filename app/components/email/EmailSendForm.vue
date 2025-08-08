<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'

interface Emit {
  (
    event: 'onFormSubmit',
    values: {
      subject: string
      sendAll: boolean
      emails?: string
    },
  ): void
}

const emit = defineEmits<Emit>()

enum FIELD_ERROR_MESSAGES {
  required = 'This field is required',
}

const emailSendValidationSchema = z.object({
  subject: z
    .string({ message: FIELD_ERROR_MESSAGES.required })
    .min(1, FIELD_ERROR_MESSAGES.required),
  emails: z.string().optional(),
})
const { defineField, handleSubmit, errors } = useForm({
  validationSchema: toTypedSchema(emailSendValidationSchema),
  validateOnMount: true,
})

const [subject] = defineField('subject')
const [emails] = defineField('emails')
const sendAll = ref<boolean>(false)

const isFormInvalid = computed(() => {
  return Object.entries(errors.value).length > 0
})

// const isFormInvalid = computed(() => {
//   const errorsArray = Object.entries(errors.value)
//   if (sendAll.value) {
//     emails.value = ''
//     // it checks only errors that are different from [emails] input errors
//     const filteredErrors = errorsArray.filter(([key]) => key !== 'emails')
//     return filteredErrors.length > 0
//   }
//   return errorsArray.length > 0
// })

const handleEmailFormSubmit = handleSubmit((values) => {
  emit('onFormSubmit', {
    ...values,
    sendAll: sendAll.value,
  })
})
</script>

<template>
  <form @submit.prevent="handleEmailFormSubmit">
    <div class="grid gap-6 md:max-w-lg md:grid-cols-2 mb-3">
      <BaseInput
        class="!text-primary-800 dark:!text-primary-300"
        v-model="subject"
        contrast="muted"
        rounded="md"
        placeholder="Subject"
        color-focus
        :error="errors.subject && errors.subject"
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
        :error="errors.emails && errors.emails"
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
          :disabled="isFormInvalid"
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
  </form>
</template>

<style scoped></style>
