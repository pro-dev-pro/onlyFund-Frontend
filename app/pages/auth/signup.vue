<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { Field, useForm } from 'vee-validate'
import { RecaptchaV2 } from 'vue3-recaptcha-v2'
import { z } from 'zod'
import usePurchase from '~/composables/purchase/usePurchase'
import useSignUp from '~/composables/signup/useSignUp'
import { SignUpModel } from '~/types/SignUp'

definePageMeta({
  layout: 'empty',
  title: 'Signup',
  preview: {
    title: 'Signup',
    description: 'For authentication and sign up',
    categories: ['layouts', 'authentication'],
    src: '/img/screens/auth-signup-2.png',
    srcDark: '/img/screens/auth-signup-2-dark.png',
    order: 101,
  },
})

const { validateEmail, validateUser, validateAffiliate } = usePurchase()
const route = useRoute()
const emailValidation = ref(false)
const usernameValidation = ref(false)
const affiliateValidation = ref(false)
const queryRefered = ref(false)
const isCaptchaValid = ref(false)
let referredquery = route.query.referred

if (referredquery == undefined) {
  referredquery = ''
} else {
  queryRefered.value = true
}
const VALIDATION_TEXT = {
  NAME_EMPTY: 'Name is required',
  LASTNAME_EMPTY: 'Last name is required',
  USERNAME_EMPTY: 'Username is required',
  REFERRED_EMPTY: 'Referral code is required',
  COUNTRY_EMPTY: 'Country is required',
  EMAIL_REQUIRED: 'A valid email is required',
  TERMS_REQUIRED: 'You must agree to the terms and conditions',
}

// This is the Zod schema for the form input
// It's used to define the shape that the form data will have
const zodSchema = z.object({
  given_name: z
    .string()
    .min(2, { message: 'Name must be at least 2 characters long' })
    .regex(/^[A-Za-z]+$/, {
      message:
        'Name must contain only letters and no spaces or special characters',
    })
    .max(50, { message: 'Name must be at most 50 characters long' }),
  family_name: z
    .string()
    .min(2, { message: 'Last name must be at least 2 characters long' })
    .regex(/^[A-Za-z]+$/, {
      message:
        'Last name must contain only letters and no spaces or special characters',
    })
    .max(50, { message: 'Last name must be at most 50 characters long' }),
  nickname: z
    .string()
    .min(6, { message: 'Username must be at least 6 characters long' })
    .regex(/^[A-Za-z0-9]+$/, {
      message:
        'Username must contain only letters and numbers with no spaces or special characters',
    })
    .max(30, { message: 'Username must be at most 30 characters long' })
    .transform((value) => value.replace(/\s+/g, '')),
  email: z
    .string()
    .email({ message: VALIDATION_TEXT.EMAIL_REQUIRED })
    .max(100, { message: 'Email must be at most 100 characters long' }),
  country: z.string().min(1, { message: VALIDATION_TEXT.COUNTRY_EMPTY }),
  referred: z.string().optional(),
  terms: z.boolean().refine((val) => val === true, {
    message: VALIDATION_TEXT.TERMS_REQUIRED,
  }),
  newsletter: z.boolean().optional(),
})

// Zod has a great infer method that will
// infer the shape of the schema into a TypeScript type
type FormInput = z.infer<typeof zodSchema>

const validationSchema = toTypedSchema(zodSchema)
const initialValues: any = computed<FormInput>(() => ({
  given_name: '',
  family_name: '',
  nickname: '',
  email: '',
  country: '',
  referred: String(referredquery),
  terms: false,
  newsletter: false,
}))

const { handleSubmit, isSubmitting } = useForm({
  validationSchema,
  initialValues,
})
const toast = reactive({
  title: 'Warning',
  message: '',
  color: 'danger',
  icon: 'lucide:x',
  closable: true,
})

const toaster = useToaster()
const showToast = (x: string) => {
  toaster.show({
    title: toast.title,
    message: x,
    color: 'danger',
    icon: toast.icon,
    closable: true,
  })
}
const router = useRouter()

let signUpModel = ref(new SignUpModel())

let showMessage = false
let errorMsg = ''

function showMessageFunc(obj: any) {
  showMessage = obj
  return showMessage
}

interface Name {
  common: string
  official: string
}

interface Country {
  name: Name
  flag: string
}

const selectedCountry = ref<string | null>(null)
const countries = ref<Country[]>([])

async function fetchCountries() {
  try {
    const response = await fetch(
      'https://restcountries.com/v3.1/all?fields=name,flags',
    )
    if (!response.ok) throw new Error('Failed to fetch countries')
    const data = await response.json()
    // Sort countries alphabetically by their common name
    countries.value = data.sort((a: Country, b: Country) => {
      const nameA = a.name.common.toLowerCase()
      const nameB = b.name.common.toLowerCase()
      return nameA.localeCompare(nameB)
    })
  } catch (error) {
    console.error(error)
  }
}

const handleWidgetId = (widgetId: number) => {
  console.log('Widget ID: ', widgetId)
}
const handleErrorCalback = () => {
  console.log('Error callback')
}
const handleExpiredCallback = () => {
  console.log('Expired callback')
}
const handleLoadCallback = (response: unknown) => {
  console.log('Load callback', response)
}

// This is where you would send the form data to the server
const onSubmit = handleSubmit(async (values) => {
  // if (!isCaptchaValid.value) {
  //   toaster.show({
  //     title: 'Warning',
  //     message: 'You need to validate captcha!!',
  //     color: 'danger',
  //     icon: 'lucide:x',
  //     closable: true,
  //   })
  //   return
  // }

  const { signUpAsync } = useSignUp()

  await valEmail(values.email as any)
  await valUserName(values.nickname as any)

  if (values.referred != '') {
    await valAffiliate(values.referred as any)
  }

  if (emailValidation.value == false || usernameValidation.value == false) {
    showToast('You need to validate email and user name for submit!!')
    return
  }

  signUpModel.value.mail = values.email
  signUpModel.value.given_name = values.given_name
  signUpModel.value.family_name = values.family_name
  signUpModel.value.country = values.country
  signUpModel.value.username = values.nickname
  signUpModel.value.username_referral_link =
    referredquery == undefined
      ? values.referred == undefined
        ? ''
        : values.referred
      : String(referredquery)
  signUpModel.value.asAgrements = values.terms
  signUpModel.value.asNewsletter = values.newsletter

  try {
    await new Promise((resolve) => setTimeout(resolve, 1000))
    await signUpAsync(signUpModel.value)
    router.push('/confirmation/signup')
  } catch (error: any) {}
})

async function valEmail(email: string) {
  const resp = await validateEmail(email)
  if (resp) {
    showToast('The email ' + email + ' already taken!!')
  } else {
    emailValidation.value = true
  }
}

async function valUserName(username: string) {
  const resp = await validateUser(username)
  if (resp) {
    showToast('The username ' + username + ' already taken!!')
  } else {
    usernameValidation.value = true
  }
}

async function valAffiliate(username_referral_link: string) {
  const resp = await validateAffiliate(username_referral_link)
  if (resp) {
    affiliateValidation.value = true
  } else {
    showToast('The referal code ' + username_referral_link + ' not exist!!')
    return 0
  }
}

onMounted(fetchCountries)
</script>

<template>
  <div
    class="custom-background-class relative min-h-screen w-full overflow-hidden px-4"
  >
    <div
      class="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4"
    >
      <NuxtLink
        to="/"
        class="text-muted-400 hover:text-primary-500 dark:text-muted-700 dark:hover:text-primary-500 transition-colors duration-300"
      >
      </NuxtLink>
      <div>
        <BaseThemeToggle />
      </div>
    </div>
    <div class="flex w-full items-center justify-center">
      <div class="relative mx-auto w-full max-w-2xl">
        <!--Form-->
        <BaseCard shape="curved" color="muted">
          <div class="me-auto ms-auto mt-4 w-full">
            <form
              method="POST"
              action=""
              @submit.prevent="onSubmit"
              class="me-auto ms-auto mt-4 w-full max-w-md"
              novalidate
            >
              <div class="text-center">
                <BaseHeading
                  as="h2"
                  size="3xl"
                  weight="medium"
                  class="text-black dark:text-white"
                >
                  Welcome to Onlyfunds
                </BaseHeading>
                <BaseParagraph
                  size="sm"
                  class="mb-6 text-black dark:text-white"
                >
                  Let's start by creating you account
                </BaseParagraph>
              </div>
              <div class="px-8 py-4">
                <BaseMessage v-show="showMessage" type="danger" icon>
                  {{ errorMsg }}</BaseMessage
                >
                <div class="mb-4 space-y-4">
                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="given_name"
                  >
                    <BaseInput
                      color-focus
                      class="!text-primary-300 dark:!text-white"
                      :model-value="field.value"
                      :error="errorMessage"
                      :disabled="isSubmitting"
                      type="text"
                      label="Name"
                      placeholder="John"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                    />
                  </Field>

                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="family_name"
                  >
                    <BaseInput
                      class="!text-primary-300 dark:!text-white"
                      color-focus
                      :model-value="field.value"
                      :error="errorMessage"
                      :disabled="isSubmitting"
                      type="text"
                      label="Last Name"
                      placeholder="Doe"
                      :classes="{ input: 'h-12' }"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                    />
                  </Field>

                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="nickname"
                  >
                    <BaseInput
                      class="!text-primary-300 dark:!text-white"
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
                    />
                  </Field>

                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="country"
                  >
                    <BaseSelect
                      :model-value="field.value"
                      :error="errorMessage"
                      :disabled="isSubmitting"
                      label="Select a Country"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                    >
                      <option
                        v-for="country in countries"
                        :key="country.name.common"
                        :value="country.name.common"
                      >
                        {{ country.name.common }}
                      </option>
                    </BaseSelect>
                  </Field>

                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="email"
                  >
                    <BaseInput
                      class="!text-primary-300 dark:!text-white"
                      color-focus
                      :model-value="field.value"
                      :error="errorMessage"
                      :disabled="isSubmitting || emailValidation"
                      type="email"
                      label="Email address"
                      placeholder="ex: info@mycompany.com"
                      autocomplete="email"
                      :classes="{
                        input: 'h-12',
                      }"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                    />
                  </Field>
                  <Field
                    v-slot="{ field, errorMessage, handleChange, handleBlur }"
                    name="referred"
                  >
                    <BaseInput
                      class="!text-primary-300 dark:!text-white"
                      color-focus
                      :disabled="queryRefered"
                      :model-value="field.value"
                      :error="errorMessage"
                      type="referred"
                      label="Referal Code"
                      placeholder="jhondoe01"
                      :classes="{
                        input: 'h-12',
                      }"
                      @update:model-value="handleChange"
                      @blur="handleBlur"
                    />
                  </Field>
                </div>
                <div class="mb-6">
                  <div class="mt-6 flex items-center justify-between">
                    <Field
                      v-slot="{ field, errorMessage, handleChange, handleBlur }"
                      name="terms"
                    >
                      <BaseCheckbox
                        :model-value="field.value"
                        :disabled="isSubmitting"
                        :error="errorMessage"
                        shape="rounded"
                        color="primary"
                        @update:model-value="handleChange"
                        @blur="handleBlur"
                      >
                        <span>
                          <span>I accept the</span>
                          <!-- href="https://fundedforex.com/terms" -->
                          <a
                            target="_blank"
                            class="text-primary-500 hover:underline focus:underline"
                          >
                            Terms of Service
                          </a>
                        </span>
                      </BaseCheckbox>
                    </Field>
                  </div>
                  <div class="mt-6 flex items-center justify-between">
                    <Field v-slot="{ field }" name="newsletter">
                      <BaseCheckbox
                        :model-value="field.value"
                        :disabled="isSubmitting"
                        shape="rounded"
                        color="primary"
                      >
                        <span>
                          <span>I accept the</span>
                          Subscribe to our Newsletter
                        </span>
                      </BaseCheckbox>
                    </Field>
                  </div>
                </div>
                <div class="my-5">
                  <RecaptchaV2
                    @widget-id="handleWidgetId"
                    @error-callback="() => (isCaptchaValid = false)"
                    @expired-callback="handleExpiredCallback"
                    @load-callback="() => (isCaptchaValid = true)"
                  />
                </div>
                <div class="mb-6">
                  <BaseButton
                    :disabled="isSubmitting"
                    :loading="isSubmitting"
                    type="submit"
                    color="primary"
                    class="!h-12 w-full"
                  >
                    Sign Up
                  </BaseButton>
                </div>

                <!--No account link-->
                <p
                  class="text-muted-400 mt-4 flex justify-between font-sans text-sm leading-5"
                >
                  <span>Already have an account?</span>
                  <NuxtLink
                    to="/auth/login"
                    class="text-primary-600 hover:text-primary-500 font-medium underline-offset-4 transition duration-150 ease-in-out hover:underline"
                  >
                    Sign in
                  </NuxtLink>
                </p>
              </div>
            </form>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>

<style>
.custom-background-class {
  background-image: url('');
  /* Replace with your image path */
  background-size: cover;
  /* Cover the entire space */
  background-position: center;
  /* Center the image */
  background-repeat: no-repeat;
  /* Do not repeat the image */
}
</style>
