<script setup lang="ts">
import { useRoute } from 'nuxt/app'
import { useHiddenLinkGroup } from '~/composables/hiddenLinkGroup/useHiddenLinkGroup'
import usePurchase from '~/composables/purchase/usePurchase'
import useUser from '~/composables/user/useUser'
import { userStore } from '~/stores/userIdStore'
import type { HiddenLinkGroup } from '~/types/HiddenLinkGroup'
import { MtAccount } from '~/types/MetaQuotes'
import { UserInfo } from '~/types/userInfo'
import type { Rols } from '~/types/Users'
import { Users } from '~/types/Users'
import { formatPrice } from '~/utils/format-currency'

type orderUserStatus = 1 | 2 | 3

definePageMeta({
  title: 'Onlyfunds - Update User',
  preview: {
    title: 'Update User',
    description: 'User',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})

const {
  getUsersbyId,
  updateUser,
  getMeMtAccounts,
  resetPassword,
  getUserAvatar,
  resendPassword,
  getSysRol,
  getUserRol,
  updateUserHiddenGroup,
  updateUserShowHiddenPackagePermissions,
  updateOrdersUserStatus,
} = useUser()
const { getAllHiddenLinkGroups } = useHiddenLinkGroup()

//Get all the hidden link groups
const { data: hiddenLinkGroups } = await useAsyncData(
  'hiddenLinkGroups',
  () => {
    return getAllHiddenLinkGroups()
  },
)

const { ChangeAffiliate } = usePurchase()

const useUserStore = userStore()

const toast = reactive({
  title: 'Warning',
  message: '',
  color: 'warning',
  icon: 'lucide:triangle-alert',
  closable: true,
})

const toaster = useToaster()

const showToast = (message: string) => {
  toaster.show({
    title: toast.title,
    message: message,
    color: 'warning',
    icon: toast.icon,
    closable: true,
  })
}

const route = useRoute()
const affiliateValidation = ref(false)
const affiliateid = ref('')
const router = useRouter()
const authUserStore = authUser()
const selectedUserOrderStatus = ref(1)

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

let userId = useUserStore.getUserId()

let users = new Users()

users = await getUsersbyId(userId as any)

const selectedHiddenGroup = ref<HiddenLinkGroup>()
selectedHiddenGroup.value = hiddenLinkGroups.value?.find(
  (group) => group.id === users.hiddenLinkGroupId,
)

const rols: Rols[] = await getSysRol()
const mtAccounts = ref<MtAccount[]>(
  await getMeMtAccounts(users.username as any),
)
console.log(mtAccounts.value)

const userRol: Rols = await getUserRol(users.id as any)

const isManageMt = ref<boolean>(false)
const toggleShowHiddenPackages = ref<boolean>(false)
const mtAccount = ref<MtAccount>(new MtAccount())

const options = ref()
options.value = reactive({
  id: userRol.id,
})

async function validateAff() {
  const resp = await ChangeAffiliate(userId, affiliateid.value)
  if (resp) {
    affiliateValidation.value = resp
  } else {
    showToast('The Affiliate referal ' + affiliateid.value + ' not found!!')
  }
}

async function submitForm() {
  users.rolId = String(options.value.id)
  await updateUser(users)
  router.push('/admin/users')
}

async function manage(meMtAccounts: MtAccount) {
  mtAccount.value = meMtAccounts

  selectedUserOrderStatus.value = mtAccount.value.status!
  isManageMt.value = true
}

//Handles the update of showHiddenPackages column
watch(
  () => toggleShowHiddenPackages.value,
  async () => {
    if (users.id) {
      await updateUserShowHiddenPackagePermissions(
        users.id,
        toggleShowHiddenPackages.value,
      )
    }
  },
)

const handleUpdateUserHiddenLinkGroup = async (
  userId: string,
  groupId: string,
) => {
  await updateUserHiddenGroup(userId, groupId)
}
/**
 * Wrapper for the updateOrderUserStatus function - useOrder composable
 * @param loginId
 */
const handleUpdateUserOrderStatus = async (account: any) => {
  await updateOrdersUserStatus(
    account.login,
    <orderUserStatus>selectedUserOrderStatus.value,
    account.account_id,
    account.platform,
  )
  const unwrappedAccountsArray = []

  //Find the id of the modified account for frontend status change
  Object.keys(mtAccounts.value).forEach((key) => {
    mtAccounts.value[key].forEach((element, index) => {
      if (element.account_id == account.account_id) {
        mtAccounts.value[key][index].status = selectedUserOrderStatus.value
      }
      console.log(mtAccounts.value[key][index])
    })
  })

  const modifiedAccountIndex = unwrappedAccountsArray.findIndex(
    (acc) => acc.account_id == account.account_id,
  )
  // const modifiedAccountIndex = mtAccounts.value.findIndex((acc) => {
  //   return acc.id == account.id
  // })
  // console.log(modifiedAccountIndex, mtAccounts.value)
  isManageMt.value = false
  // if (Array.isArray(mtAccounts.value)) {
  //   const modifiedAccountIndex = mtAccounts.value.findIndex(
  //     (account: any) => account?.[0]?.account_id === account.account_id,
  //   )
  //   if (modifiedAccountIndex !== -1) {
  //     mtAccounts.value[modifiedAccountIndex][0].status =
  //       selectedUserOrderStatus.value
  //   }
  // }
}

onMounted(() => {
  affiliateid.value = users.username_referral_link
  if (users.showHiddenPackages) {
    toggleShowHiddenPackages.value = users.showHiddenPackages
  }
})
</script>
<template>
  <div class="max-w-3xl mx-auto">
    <BaseCard class="p-6" :style="{ width: '800px' }">
      <TairoFormGroup label="Profile picture">
        <BaseAvatar
          :src="getUserAvatar(userInfo)"
          shape="full"
          size="xl"
          style="margin-left: 2%; margin-bottom: 2%"
        />
      </TairoFormGroup>

      <section>
        <div class="flex items-center gap-x-5">
          <p>Go to user metrics</p>
          <BaseButtonIcon
            :to="'/admin/userview/metrics?id=' + userId"
            rounded="full"
            class="text-lg"
            color="success"
            data-nui-tooltip="View Metrics"
            data-nui-tooltip-position="down"
          >
            <Icon name="ph:presentation-chart-fill" class="size-7" />
          </BaseButtonIcon>
        </div>
      </section>

      <TairoFormGroup label="User Challenges" class="mt-4">
        <div v-if="mtAccounts.length == 0" class="w-full">
          <BaseMessage type="warning" class="text-lg" icon>
            <strong>This user does not yet have acquired challenges!</strong>
          </BaseMessage>
        </div>
        <div v-if="mtAccounts.length != 0" class="w-full">
          <TairoTable
            rounded="md"
            class="border-collapse border border-slate-500"
          >
            <!-- Encabezado -->
            <template #header>
              <TairoTableHeading uppercase spaced>Challenge</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Account Size</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Balance</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Creation Date</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
            </template>

            <!-- Filas -->
            <TairoTableRow
              v-for="account in Object.values(mtAccounts).flat()"
              :key="account.id"
            >
              <TairoTableCell class="flex flex-col gap-1" spaced>
                <h4 class="font-sans text-sm font-medium">
                  {{ account.challenge }} {{ account.phase_name }}
                </h4>
                <span class="text-muted-400 font-sans text-xs font-normal">
                  ID: {{ account.account_id }}
                </span>
                <span class="text-muted-400 font-sans text-xs font-normal">
                  Platform: {{ account.platform.toUpperCase() }}
                </span>
                <span
                  class="text-muted-400 font-sans text-xs font-normal"
                  v-if="account.previous_account"
                >
                  Previous: {{ account.previous_account }}
                </span>
              </TairoTableCell>
              <TairoTableCell spaced>{{
                formatPrice(account.accountSize)
              }}</TairoTableCell>
              <TairoTableCell spaced>{{
                formatPrice(account.actualBalance)
              }}</TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  :color="
                    account.status == 1 || account.status == 0
                      ? 'info'
                      : account.status == 2
                        ? 'danger'
                        : 'success'
                  "
                  variant="pastel"
                  rounded="full"
                >
                  {{
                    account.status == 1 || account.status == 0
                      ? 'On Going'
                      : account.status == 2
                        ? 'Breached'
                        : 'Approved'
                  }}
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced>{{ account.createdAt }}</TairoTableCell>
              <TairoTableCell spaced>
                <BaseButtonAction muted @click="manage(account)"
                  >Manage</BaseButtonAction
                >
                <BaseButton
                  @click="
                    navigateTo(
                      `/admin/userview/metrics?id=${route.params.id}&account_id=${account.platform == 'tl' ? account.account_id.split('#')[1] : account.account_id}`,
                    )
                  "
                  color="success"
                  flavor="outline"
                  shape="curved"
                  class="scale-90"
                >
                  See Metric
                </BaseButton>
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
        </div>
      </TairoFormGroup>

      <TairoFormGroup label="User Security" class="mt-4">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div class="">
            <BaseSelect v-model="options.id" rounded="lg" label="System Rol">
              <option
                v-for="r in rols"
                :key="r.id"
                :value="r.id"
                :selected="r.id == userRol.id"
              >
                {{ r.rol_name }}
              </option>
            </BaseSelect>
          </div>
          <div class="">
            <BaseButtonGroup>
              <BaseInput
                v-model="affiliateid"
                shape="rounded"
                label="Affiliate ID"
                :disabled="affiliateValidation"
                placeholder="Enter your referall id..."
                icon="lucide:user"
                color-focus
              />
              <BaseButtonIcon
                @click="validateAff()"
                :color="affiliateValidation ? 'success' : 'primary'"
                flavor="outline"
                shape="curved"
                :disabled="affiliateValidation"
                style="margin-top: 24px"
                data-nui-tooltip-position="down"
                data-nui-tooltip="Validate affiliate ID"
              >
                <Icon
                  :name="
                    affiliateValidation
                      ? 'ph:check'
                      : 'ph:magnifying-glass-duotone'
                  "
                  class="h-5 w-5"
                />
              </BaseButtonIcon>
            </BaseButtonGroup>
          </div>
          <div class="flex flex-col gap-y-3 justify-center md:mt-4">
            <BaseSwitchThin
              label="Show Hidden Packages"
              color="primary"
              v-model="toggleShowHiddenPackages"
            />
          </div>
          <Transition mode="in-out">
            <BaseSelect
              v-if="toggleShowHiddenPackages"
              label="Assign Hidden Links Group"
              v-model="selectedHiddenGroup"
              @change="
                handleUpdateUserHiddenLinkGroup(
                  users.id!,
                  selectedHiddenGroup?.id!,
                )
              "
            >
              <option
                v-for="group in hiddenLinkGroups"
                :key="group.id"
                :value="group"
                :selected="group.id == users.hiddenLinkGroupId"
              >
                {{ group.name }}
              </option>
            </BaseSelect>
          </Transition>
          <!--  <div
            class="col-span-12 sm:col-span-3"
            style="display: flex; vertical-align: bottom"
          >
            <BaseButtonAction
              muted
              @click="resetCredentials(users.mail as any)"
              class="mt-8"
              >Reset Password
              <Icon name="ph:arrows-counter-clockwise-duotone" class="size-5" />
            </BaseButtonAction>
          </div>
          <div
            class="col-span-12 sm:col-span-3"
            style="display: flex; vertical-align: bottom"
          >
            <BaseButtonAction
              muted
              class="mt-8"
              @click="resendCredentials(users.mail as any, users.id as any)"
              >Resend Credentials
              <Icon name="ph:paper-plane-tilt" class="size-5" />
            </BaseButtonAction>
          </div> -->
        </div>
      </TairoFormGroup>

      <form
        @submit="submitForm"
        method="PUT"
        @submit.prevent
        class="mt-4 space-y-10"
      >
        <TairoFormGroup label="User Info">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-12">
              <BaseTextarea
                v-model="users.bio"
                label="Bio Description"
                shape="rounded"
                :autogrow="false"
                :resize="false"
                rows="3"
              />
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
                disabled
              />
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:user-duotone"
                v-model="users.family_name"
                label="Last Name"
                placeholder="..."
                type="text"
                disabled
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
                type="text"
                :disabled="userInfo.rol === 'superadmin' ? false : true"
              />
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseInput
                icon="ph:envelope-duotone"
                v-model="users.mail"
                label="Email"
                placeholder="..."
                type="email"
                :disabled="userInfo.rol === 'superadmin' ? false : true"
              />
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
            <div class="col-span-12 sm:col-span-12">
              <BaseInput
                icon="ph:wallet-duotone"
                v-model="users.wallet"
                label="TRC-20 Wallet"
                placeholder="..."
              />
            </div>
          </div>
        </TairoFormGroup>
        <!-- <TairoFormGroup label="Custom Settings">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-4">
              <BaseButtonGroup>
                <BaseInput
                  v-model="users.customPercentage"
                  type="number"
                  step="1"
                  label="Commission Percentage"
                />
                <BaseButtonIcon
                  disabled
                  color="primary"
                  flavor="outline"
                  shape="curved"
                  style="margin-top: 24px"
                >
                  <Icon name="ph:percent-bold" class="h-5 w-5" />
                </BaseButtonIcon>
              </BaseButtonGroup>
            </div>
            <div class="col-span-12 sm:col-span-3">
              <BaseButtonGroup>
                <BaseInput
                  v-model="users.couponPercentage"
                  type="number"
                  step="1"
                  label="Coupon Percentage"
                />
                <BaseButtonIcon
                  disabled
                  color="primary"
                  flavor="outline"
                  shape="curved"
                  style="margin-top: 24px"
                >
                  <Icon name="ph:percent-bold" class="h-5 w-5" />
                </BaseButtonIcon>
              </BaseButtonGroup>
            </div>
            <div class="col-span-12 sm:col-span-3">
              <BaseButtonGroup>
                <BaseInput
                  v-model="users.maxCouponAllowed"
                  type="number"
                  step="1"
                  label="Max Coupon allowed"
                />
                <BaseButtonIcon
                  disabled
                  color="primary"
                  flavor="outline"
                  shape="curved"
                  style="margin-top: 24px"
                >
                  <Icon name="ph:list-numbers-bold" class="h-5 w-5" />
                </BaseButtonIcon>
              </BaseButtonGroup>
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-5">
              <BaseMessage
                :type="users.asAgrements ? 'success' : 'danger'"
                icon
                rounded="full"
                style="margin: 1%"
              >
                Accept Agrements
              </BaseMessage>
              <BaseMessage
                :type="users.asNewsletter ? 'success' : 'danger'"
                icon
                rounded="full"
                style="margin: 1%"
              >
                Accept Newsletter
              </BaseMessage>
              <BaseMessage
                :type="users.email_verified ? 'success' : 'danger'"
                icon
                rounded="full"
                style="margin: 1%"
              >
                Email Verified
              </BaseMessage>
                            <BaseMessage
                :type="users.kyc_verified ? 'success' : 'danger'"
                icon
                rounded="full"
                style="margin: 1%"
              >
                KYC Verified
              </BaseMessage>
            </div>
          </div>
        </TairoFormGroup> -->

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

  <ModalsBaseModal
    :open-modal="isManageMt"
    header-title="Account Information"
    @close-modal="isManageMt = false"
    @confirm-modal="handleUpdateUserOrderStatus(mtAccount)"
  >
    <template #content>
      <div class="flex flex-col items-center gap-y-5 w-full mx-auto">
        <div>
          <BaseAvatar :src="getUserAvatar(users)" size="md" />
        </div>

        <div class="">
          <h4 class="font-sans text-sm font-medium">
            {{ mtAccount.challenge }}
          </h4>

          <p class="text-muted-400 font-sans text-xs font-normal">
            {{ String(mtAccount.id) }}
          </p>
        </div>
        <div>
          <BaseSelect label="Status" v-model="selectedUserOrderStatus">
            <option value="1">On Going</option>
            <option value="2">Breached</option>
            <option value="3">Approve</option>
            <!-- <option value="3">Hidden</option> -->
          </BaseSelect>
          <!-- <BaseSwitchBall> Enable Trading </BaseSwitchBall> -->
        </div>
      </div>
      <!-- <TairoFormGroup
        label="Accoun Information"
        class="text-muted-500 mt-4 p-4 text-center dark:text-white"
      >
        <BaseAvatar
          :src="
            users.picture == undefined ? '/img/avatars/8.svg' : users.picture
          "
          shape="full"
          size="lg"
        />
      </TairoFormGroup>
      <TairoFormGroup class="text-muted-500 p-4 dark:text-white">
        <BaseList class="justify-start text-left">
          <BaseListItem
            class="text-muted-500 p-4 dark:text-white"
            title="Challenge"
            :subtitle="mtAccount.challenge"
          />
          <BaseListItem
            class="text-muted-500 p-4 dark:text-white"
            title="Login Account"
            :subtitle="String(mtAccount.login).trim()"
          />
        </BaseList>
      </TairoFormGroup>
      <TairoFormGroup
        label="Trade Account"
        class="text-muted-500 mt-4 p-4 text-center dark:text-white"
      >
        <div class="text-center">
          <div class="grid grid-cols-12 gap-3">
            <div class="col-span-12 sm:col-span-4">
              <BaseButtonIcon
                rounded="full"
                class="text-lg"
                color="success"
                data-nui-tooltip="Disable Account"
                data-nui-tooltip-position="down"
              >
                <Icon name="ph:x-circle-fill" class="size-7" />
              </BaseButtonIcon>
            </div>
            <div class="col-span-12 sm:col-span-4">
              <BaseButtonIcon
                rounded="full"
                class="text-lg"
                color="success"
                data-nui-tooltip="Export Trading Data"
                data-nui-tooltip-position="down"
              >
                <Icon name="ph:export-bold" class="size-7" />
              </BaseButtonIcon>
            </div>
            <div class="col-span-12 sm:col-span-4">
              <BaseButtonIcon
                :to="'/admin/userview/metrics?id=' + item"
                rounded="full"
                class="text-lg"
                color="success"
                data-nui-tooltip="View Metrics"
                data-nui-tooltip-position="down"
              >
                <Icon name="ph:presentation-chart-fill" class="size-7" />
              </BaseButtonIcon>
            </div>
          </div>
        </div>
      </TairoFormGroup> -->
    </template>
    <!-- <template #footer>
      <div class="p-4 md:p-6">
        <BaseButtonIcon
          rounded="full"
          color="info"
          data-nui-tooltip="Return"
          data-nui-tooltip-position="down"
          class="m-1 text-lg"
          @click="isManageMt = false"
        >
          <Icon name="ph:key-return" class="size-6" />
        </BaseButtonIcon>
      </div>
    </template> -->
  </ModalsBaseModal>
</template>
