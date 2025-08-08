<script setup lang="ts">
import useUser from '~/composables/user/useUser'
import type { Rols } from '~/types/Users'
import { Users } from '~/types/Users'
import { UserInfo } from '~/types/userInfo'

definePageMeta({
  title: 'Onlyfunds - Create Users',
  preview: {
    title: 'Create Users',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})
const config = useRuntimeConfig()
const router = useRouter()
let users = new Users()
const handleUserBlur = ref<boolean>(false)
const userBlurChecked = ref<boolean>(false)
const handlEmailBlur = ref<boolean>(false)
const emailBlurChecked = ref<boolean>(false)
const hasUserError = ref<boolean>(false)
const hasEmailError = ref<boolean>(false)

const toaster = useToaster()
const authUserStore = authUser()
const { getSysRol, checkUserbyUserName, CheckUserbyEmail, createUser } =
  useUser()

const rols: Rols[] = await getSysRol()
const options = ref()
options.value = reactive({ rolId: '' })

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const resize = ref<boolean | undefined>()
resize.value = false

async function checkUserExist() {
  handleUserBlur.value = (await checkUserbyUserName(users.username)) as boolean

  if (handleUserBlur.value === true) {
    toaster.show({
      title: 'User Check',
      message: 'The username is already taken, please retry with new one',
      color: 'danger' as
        | 'primary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'muted',
      icon: 'lucide:ban',
      closable: true,
    })
  } else {
    userBlurChecked.value = true
  }
}
async function checkEmailExist() {
  handlEmailBlur.value = (await CheckUserbyEmail(users?.mail)) as boolean
  if (handlEmailBlur.value === true) {
    toaster.show({
      title: 'Email Check',
      message: 'The email is already registered, please retry with new one',
      color: 'danger' as
        | 'primary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'muted',
      icon: 'lucide:ban',
      closable: true,
    })
  } else {
    emailBlurChecked.value = true
  }
}

async function submitForm() {
  if (!userBlurChecked.value) {
    hasUserError.value = true
    toaster.show({
      title: 'User Check',
      message: 'You need to check the username first!',
      color: 'danger' as
        | 'primary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'muted',
      icon: 'lucide:ban',
      closable: true,
    })
    return
  }

  if (!emailBlurChecked.value) {
    hasEmailError.value = true
    toaster.show({
      title: 'Email Check',
      message: 'You need to check the email first!',
      color: 'danger' as
        | 'primary'
        | 'success'
        | 'info'
        | 'warning'
        | 'danger'
        | 'muted',
      icon: 'lucide:ban',
      closable: true,
    })
    return
  }

  users.rolId = String(options.value.rolId)
  users.createdBy = userInfo.username
  const result = await createUser(users)
  if (result) {
    router.push('/admin/users')
  }
}
</script>
<template>
  <div class="max-w-lg">
    <BaseCard class="p-6" :style="{ width: '800px' }">
      <form
        @submit="submitForm"
        method="POST"
        @submit.prevent
        class="space-y-10"
      >
        <TairoFormGroup label="User Info">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 md:col-span-3">
              <BaseSelect
                v-model="options.rolId"
                rounded="lg"
                label="System Rol"
              >
                <option selected value="">Select Rol</option>
                <option v-for="r in rols" :key="r.id" :value="r.id">
                  {{ r.rol_name }}
                </option>
              </BaseSelect>
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:user-duotone"
                v-model="users.given_name"
                label="First Name"
                placeholder="..."
                type="text"
              />
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:user-duotone"
                v-model="users.family_name"
                label="Last Name"
                placeholder="..."
                type="text"
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:user-focus-duotone"
                v-model="users.username"
                label="User Name"
                placeholder="..."
                :disabled="userBlurChecked"
                type="text"
                :error="hasUserError"
              >
                <template #action>
                  <button
                    type="button"
                    data-nui-tooltip="Verifiy it was taken"
                    @click="checkUserExist"
                    class="text-muted-400 hover:text-primary-500 size-12 absolute end-2 top-3 z-[1] flex items-center justify-center transition-colors duration-300"
                  >
                    <Icon
                      :name="
                        userBlurChecked === true
                          ? 'lucide:check'
                          : 'lucide:search'
                      "
                      class="size-8"
                    />
                  </button>
                </template>
              </BaseInput>
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:envelope-duotone"
                v-model="users.mail"
                label="Email"
                placeholder="..."
                :disabled="emailBlurChecked"
                type="email"
                :error="hasEmailError"
              >
                <template #action>
                  <button
                    type="button"
                    data-nui-tooltip="Verifiy if already registered"
                    @click="checkEmailExist"
                    class="text-muted-400 hover:text-primary-500 size-12 absolute end-2 top-3 z-[1] flex items-center justify-center transition-colors duration-300"
                  >
                    <Icon
                      :name="
                        emailBlurChecked === true
                          ? 'lucide:check'
                          : 'lucide:search'
                      "
                      class="size-8"
                    />
                  </button>
                </template>
              </BaseInput>
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:bookmark-simple"
                v-model="users.description1"
                label="Description 1"
                placeholder="..."
              />
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:bookmark-simple"
                v-model="users.description2"
                label="Description 2"
                placeholder="..."
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-3">
              <BaseSwitchThin
                v-model="users.referral_permision"
                label="Allow referrals?"
              />
            </div>
            <div class="col-span-12 sm:col-span-3">
              <BaseSwitchThin
                v-model="users.coupon_permision"
                label="Allow coupons?"
              />
            </div>
            <!--            <div class="col-span-12 sm:col-span-3">
              <BaseSwitchThin
                v-model="users.kyc_verified"
                label="Require KYC?"
              />
            </div> -->
          </div>
        </TairoFormGroup>
        <TairoFormGroup>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-2">
              <BaseButton
                style="margin: 1% 1%"
                type="submit"
                color="primary"
                class="!h-12 w-full"
              >
                Save
                <Icon name="ph:floppy-disk-duotone" class="ms-2 h-6 w-6" />
              </BaseButton>
            </div>
            <div class="col-span-12 sm:col-span-2">
              <BaseButton
                style="margin: 1% 1%"
                :to="'/admin/users'"
                color="danger"
                class="!h-12 w-full"
              >
                Return
                <Icon
                  name="ph:arrow-counter-clockwise-duotone"
                  class="ms-2 h-6 w-6"
                />
              </BaseButton>
            </div>
          </div>
        </TairoFormGroup>
      </form>
    </BaseCard>
  </div>
</template>
