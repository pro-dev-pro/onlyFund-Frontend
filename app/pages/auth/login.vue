<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { Field, useForm } from 'vee-validate'
import { computed, ref, watch } from 'vue'
import { z } from 'zod'
import useAuth from '~/composables/useAuth'
import { authUser } from '~/stores/authUser'

definePageMeta({
  layout: 'empty',
  title: 'Login',
  preview: {
    title: 'Login',
    description: 'For authentication and sign in',
    categories: ['layouts', 'authentication'],
    src: '/img/screens/auth-login-2.png',
    srcDark: '/img/screens/auth-login-2-dark.png',
    order: 97,
  },
})

const VALIDATION_TEXT = {
  USERNAME_REQUIRED: 'A valid user name is required',
  PASSWORD_REQUIRED: 'A password is required',
  PASSWORD_CONTAINS_EMAIL: 'Password cannot contain your email',
  PASSWORD_LENGTH: 'Password must be at least 8 characters',
}

const zodSchema = z
  .object({
    username: z.string().min(4).max(20),
    password: z.string().min(8, VALIDATION_TEXT.PASSWORD_LENGTH),
    trustDevice: z.boolean().default(false),
  })
  .superRefine((data, ctx) => {
    if (data.username == '') {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_TEXT.USERNAME_REQUIRED,
        path: ['username'],
      })
    }
    if (data.password.includes(data.username)) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: VALIDATION_TEXT.PASSWORD_CONTAINS_EMAIL,
        path: ['password'],
      })
    }
  })

const trust = ref(false)
type FormInput = z.infer<typeof zodSchema>

const validationSchema = toTypedSchema(zodSchema)
const initialValues: any = computed<FormInput>(() => ({
  username: '',
  password: '',
  trustDevice: false,
}))

const { handleSubmit, isSubmitting } = useForm({
  validationSchema,
  initialValues,
})
const showPasswordField = ref(true)

const errorMsg = ref('')
const isError = ref(false)

const { loginAsync } = useAuth()
const authUserStore = authUser()

const onSubmit = handleSubmit(async (values) => {
  try {
    const result: string = await loginAsync(
      values.username,
      values.password,
      trust.value,
    )
    if (result === '/401') {
      isError.value = true
      errorMsg.value = 'Wrong User or Password! Try again.'
    } else {
      isError.value = false
      errorMsg.value = ''
      navigateTo(result, { replace: true })
    }
  } catch (error) {
    isError.value = true
    errorMsg.value = 'An unexpected error occurred. Please try again.'
  }
})

function checkTrusted() {
  trust.value = !trust.value
}

// Watch for changes in user_info to update the component reactively
watch(
  () => authUserStore.user_info,
  (newVal) => {
    if (newVal) {
      // Trigger additional actions or updates here
    }
  },
  { immediate: true },
)
</script>

<template>
  <div class="dark:bg-muted-800 flex min-h-screen bg-white">
    <div
      class="bg-muted-100 dark:bg-muted-900 relative hidden lg:flex lg:w-3/5"
    >
      <div class="size-full flex items-center justify-center">
        <img
          src="/img/illustrations/bgimgfull.png"
          class="h-full w-full object-center"
        />
      </div>
    </div>
    <div
      class="relative flex flex-1 flex-col justify-center px-6 py-12 lg:w-2/5 lg:flex-none"
    >
      <div class="dark:bg-muted-800 relative mx-auto w-full max-w-sm bg-white">
        <div class="flex w-full items-center justify-between">
          <NuxtLink
            to="https://onlyfundsfx.com/"
            class="text-muted-400 hover:text-primary-500 flex items-center gap-2 font-sans font-medium transition-colors duration-300"
          >
            <Icon name="gg:arrow-long-left" class="size-5" />
            <span>Back to Home</span>
          </NuxtLink>
          <BaseThemeToggle />
        </div>
        <div>
          <BaseHeading
            as="h2"
            size="3xl"
            lead="relaxed"
            weight="medium"
            class="text-muted-400 hover:text-primary-500 mt-6 transition-colors duration-300"
          >
            Welcome back!
          </BaseHeading>

          <div class="mt-6">
            <div class="mt-5">
              <form
                method="POST"
                @submit.prevent="onSubmit"
                class="mt-6"
                novalidate
              >
                <div class="space-y-4">
                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="username"
                  >
                    <BaseInput
                      color-focus
                      :model-value="field.value"
                      :error="errorMessage"
                      :disabled="isSubmitting"
                      type="text"
                      label="User Name"
                      placeholder="user12345"
                      :classes="{ input: 'h-12' }"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                      @keyup.enter="onSubmit"
                    />
                  </Field>
                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="password"
                  >
                    <BaseInput
                      color-focus
                      :model-value="field.value"
                      :error="errorMessage"
                      :disabled="isSubmitting"
                      :type="showPasswordField ? 'password' : 'text'"
                      label="Password"
                      placeholder="••••••••••"
                      autocomplete="new-password"
                      :classes="{
                        input: 'h-12',
                      }"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                      @keyup.enter="onSubmit"
                    >
                      <template #action>
                        <button
                          class="leading-0 text-muted-400 peer-focus-within:text-primary-500 absolute end-0 top-0 flex h-10 w-10 items-center justify-center text-center text-xl"
                          @click.prevent="
                            showPasswordField = !showPasswordField
                          "
                        >
                          <div
                            class="relative flex h-full w-full items-center justify-center"
                            :data-nui-tooltip="`${
                              showPasswordField ? 'Show' : 'Hide'
                            } password`"
                          >
                            <Icon
                              :name="
                                showPasswordField
                                  ? 'mdi:eye-outline'
                                  : 'mdi:eye-off-outline'
                              "
                              class="h-5 w-5"
                            />
                          </div>
                        </button>
                      </template>
                    </BaseInput>
                  </Field>
                </div>

                <div class="mt-6 flex items-center justify-between">
                  <div class="text-xs leading-5">
                    <NuxtLink
                      to="/auth/recovery"
                      class="text-primary-600 hover:text-primary-500 font-sans font-medium underline-offset-4 transition duration-150 ease-in-out hover:underline"
                    >
                      Forgot your password?
                    </NuxtLink>
                  </div>
                </div>

                <div v-if="isError" class="mt-4 text-red-600">
                  {{ errorMsg }}
                </div>

                <div class="mt-6">
                  <div class="block w-full rounded-lg">
                    <div class="mt-4">
                      <BaseButton
                        :disabled="isSubmitting"
                        type="submit"
                        label="Sign in"
                        size="lg"
                        color="primary"
                        class="font-medium"
                        >Sign in / Login</BaseButton
                      >
                    </div>
                  </div>
                </div>
              </form>
            </div>
          </div>
        </div>
        <div class="relative z-10 mt-8">
          <NuxtLink
            to="/auth/signup"
            class="text-primary-600 hover:text-primary-500 font-sans font-medium underline-offset-4 transition duration-150 ease-in-out hover:underline"
          >
            No account yet? Join us today!
          </NuxtLink>
        </div>
      </div>
    </div>
  </div>
</template>
