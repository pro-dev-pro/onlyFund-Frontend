<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod';
import { SwappingSquaresSpinner } from 'epic-spinners';
import { useForm } from 'vee-validate';
import { z } from 'zod';

const router = useRouter()

function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

const promise = delay(5000)
promise.then(() => router.push('/auth/login'))

definePageMeta({
  layout: 'empty',
  title: 'Not Login Session',
  preview: {
    title: 'Login Session',
    description: 'For password recovery',
    categories: ['layouts', 'authentication'],
    src: '/img/screens/auth-recover.png',
    srcDark: '/img/screens/auth-recover-dark.png',
    order: 103,
  },
})

const VALIDATION_TEXT = {
  EMAIL_REQUIRED: 'A valid email is required',
}

// This is the Zod schema for the form input
// It's used to define the shape that the form data will have
const zodSchema = z.object({
  email: z.string().email(VALIDATION_TEXT.EMAIL_REQUIRED),
})

// Zod has a great infer method that will
// infer the shape of the schema into a TypeScript type
type FormInput = z.infer<typeof zodSchema>

const validationSchema = toTypedSchema(zodSchema)
const initialValues = computed<FormInput>(() => ({
  email: '',
}))

const { handleSubmit, isSubmitting } = useForm({
  validationSchema,
  initialValues,
})

const success = ref(false)

// This is where you would send the form data to the server
const onSubmit = handleSubmit(async (values) => {
  // here you have access to the validated form values
  console.log('recover-success', values)

  try {
    // fake delay, this will make isSubmitting value to be true
    await new Promise((resolve) => setTimeout(resolve, 4000))
  } catch {
    // discard errors
  }

  // always display success message
  success.value = true
})
</script>

<template>
  <div class="bg-muted-100 dark:bg-muted-900 relative min-h-screen w-full overflow-hidden px-4">
    <div class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4">
      <NuxtLink to="/dashboards"
        class="text-muted-400 hover:text-primary-500 dark:text-muted-700 dark:hover:text-primary-500 transition-colors duration-300">
        <TairoLogo class="h-10 w-10" />
      </NuxtLink>
      <div>
        <BaseThemeToggle />
      </div>
    </div>
    <div class="flex w-full items-center justify-center">
      <div class="relative mx-auto w-full max-w-2xl">
        <!--Form-->
        <div class="me-auto ms-auto mt-4 w-full">
          <div class="me-auto ms-auto mt-4 w-full max-w-md">
            <div class="text-center">
              <BaseHeading as="h2" size="3xl" weight="medium">
                Login Alert
              </BaseHeading>
              <BaseParagraph size="sm" class="text-muted-400 mb-6">
                You are not login in valid account, you will redirect to login
                page
              </BaseParagraph>
            </div>
            <div class="flex w-full items-center justify-center">
              <swapping-squares-spinner :animation-duration="1000" :size="65" color="#ff1d5e" />
            </div>
            <Transition mode="out-in" enter-active-class="transition-all duration-300 ease-out"
              enter-from-class="scale-0 opacity-0" enter-to-class="scale-100 opacity-100"
              leave-active-class="transition-all duration-75 ease-in" leave-from-class="scale-100 opacity-100"
              leave-to-class="scale-0 opacity-0">
            </Transition>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
