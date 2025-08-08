<template>
  <br />
  <BaseTabs
    type="box"
    justify="center"
    model-value="team"
    :tabs="[
      {
        label: 'Show Challenge Accounts',
        value: 'show',
        icon: 'ph:eye-duotone',
      },
      {
        label: 'Hide Challenge Accounts',
        value: 'hide',
        icon: 'ph:eye-closed-duotone',
      },
    ]"
  >
    <template #tab="{ activeValue }">
      <div v-if="activeValue === 'show'">
        <!--Initiate The Credentials We Want to Show-->
        <div
          v-if="demoacc.length == 0"
          class="flex w-full items-center justify-center text-center"
        >
          <BasePlaceholderPage
            title="No matching results"
            subtitle="Looks like we couldn't find any trade account."
          >
            <template #image>
              <img
                class="block dark:hidden"
                src="/img/illustrations/placeholders/flat/placeholder-search-1.svg"
                alt="Placeholder image"
              />
              <img
                class="hidden dark:block"
                src="/img/illustrations/placeholders/flat/placeholder-search-1-dark.svg"
                alt="Placeholder image"
              />
            </template>
          </BasePlaceholderPage>
        </div>

        <TairoFlexTable v-if="demoacc.length != 0">
          <template #header>
            <!-- <TairoFlexTableHeading type="shrink"> ok </TairoFlexTableHeading> -->

            <TairoFlexTableHeading type="grow"
              >Account Type</TairoFlexTableHeading
            >

            <TairoFlexTableHeading type="stable"
              >Platform</TairoFlexTableHeading
            >

            <TairoFlexTableHeading type="stable">Metrics</TairoFlexTableHeading>

            <TairoFlexTableHeading type="stable"
              >Initial Balance</TairoFlexTableHeading
            >

            <TairoFlexTableHeading type="stable"
              >Actual Balance</TairoFlexTableHeading
            >

            <TairoFlexTableHeading type="stable">Result</TairoFlexTableHeading>

            <TairoFlexTableHeading type="stable"
              >Credentials</TairoFlexTableHeading
            >
          </template>

          <TairoFlexTableRow
            v-for="acc in demoacc"
            :key="acc.id"
            shape="curved"
          >
            <TairoFlexTableCell
              type="grow"
              class="w-full"
              data-content="Member"
            >
              <div class="w-full">
                <div class="leading-none">
                  <h4 class="font-sans text-sm font-medium">
                    {{ acc.challenge }} {{ acc.phase_name }}
                  </h4>

                  <p class="text-muted-400 font-sans text-xs font-normal">
                    Login: {{ acc.login }}
                  </p>
                  <p
                    class="text-muted-400 font-sans text-xs font-normal"
                    v-if="acc.previous_account"
                  >
                    Previous Account ID: {{ acc.previous_account }}
                  </p>
                </div>
              </div>
            </TairoFlexTableCell>

            <TairoFlexTableCell type="stable" data-content="Rate">
              <span class="font-medium z-50">
                {{
                  acc.platform === 'mt5'
                    ? 'MT5'
                    : acc.platform === 'tl'
                      ? 'TL'
                      : acc.platform
                }}
              </span>
            </TairoFlexTableCell>

            <TairoFlexTableCell type="stable" data-content="Actions">
              <BaseButton
                :href="'/dashboards/metrics?id=' + userInfo.loginId"
                color="success"
                flavor="outline"
                shape="curved"
                class="scale-90"
              >
                Metrics</BaseButton
              >
            </TairoFlexTableCell>

            <TairoFlexTableCell type="stable" data-content="Rate">
              <span class="font-medium">${{ acc.accountSize }}</span>
            </TairoFlexTableCell>

            <TairoFlexTableCell type="stable" data-content="Rate">
              <span class="font-medium">${{ acc.actualBalance }}</span>
            </TairoFlexTableCell>

            <TairoFlexTableCell type="stable" data-content="Status">
              <BaseTag
                v-if="acc.status === 1 || acc.status === 0"
                color="info"
                flavor="pastel"
                shape="full"
                class="font-medium"
              >
                On Going
              </BaseTag>

              <BaseTag
                v-if="acc.status === 3"
                color="success"
                flavor="pastel"
                shape="full"
                class="font-medium"
              >
                Approved
              </BaseTag>
              <BaseTag
                v-if="acc.status === 2"
                color="danger"
                flavor="pastel"
                shape="full"
                class="font-medium"
              >
                Breached
              </BaseTag>
            </TairoFlexTableCell>

            <TairoFlexTableCell type="stable" data-content="Actions">
              <BaseButton
                color="primary"
                flavor="outline"
                shape="curved"
                class="scale-90"
                @click="viewCredentials(acc)"
              >
                View
              </BaseButton>
            </TairoFlexTableCell>
          </TairoFlexTableRow>
        </TairoFlexTable>
        <!-- Finish Here -->
      </div>

      <div v-else-if="activeValue === 'hide'"></div>
    </template>
  </BaseTabs>

  <TairoModal :open="isCredentialOpen" size="lg" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Login Credentials
        </h3>
        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <TairoTable shape="rounded">
        <template #header> </template>
        <TairoTableRow>
          <TairoTableCell spaced>Login</TairoTableCell>
          <TairoTableCell spaced>{{ credentialDetails.login }}</TairoTableCell>
          <TairoTableCell spaced>
            <BaseButtonIcon
              rounded="sm"
              @click="copyToClipboard(credentialDetails.login)"
            >
              <Icon name="ph-copy-duotone" class="size-5" />
            </BaseButtonIcon>
          </TairoTableCell>
        </TairoTableRow>
        <TairoTableRow>
          <TairoTableCell spaced> Password </TairoTableCell>
          <TairoTableCell spaced>
            <BaseButtonGroup>
              <BaseInput
                v-model="credentialDetails.password"
                :type="showPasswordField ? 'password' : 'text'"
                disabled
              />
              <BaseButtonIcon
                @click.prevent="showPasswordField = !showPasswordField"
                color="primary"
                flavor="outline"
                shape="curved"
              >
                <Icon
                  :name="
                    showPasswordField
                      ? 'mdi:eye-outline'
                      : 'mdi:eye-off-outline'
                  "
                  class="h-5 w-5"
                />
              </BaseButtonIcon>
              <div class="mt-2 w-1/2" v-if="credentialDetails.platform == 'tl'">
                <BaseButton
                  color="danger"
                  class="w-full"
                  size="sm"
                  @click="showResetPasswordModal = true"
                >
                  Reset Password
                </BaseButton>
              </div>
            </BaseButtonGroup>
          </TairoTableCell>
          <TairoTableCell spaced>
            <BaseButtonIcon
              rounded="sm"
              @click="copyToClipboard(credentialDetails.password)"
            >
              <Icon name="ph-copy-duotone" class="size-5" />
            </BaseButtonIcon>
          </TairoTableCell>
        </TairoTableRow>
        <TairoTableRow>
          <TairoTableCell spaced>Server</TairoTableCell>
          <TairoTableCell spaced>{{ credentialDetails.server }}</TairoTableCell>
          <TairoTableCell spaced>
            <BaseButtonIcon
              rounded="sm"
              @click="copyToClipboard(credentialDetails.server)"
            >
              <Icon name="ph-copy-duotone" class="size-5" />
            </BaseButtonIcon>
          </TairoTableCell>
        </TairoTableRow>
        <TairoTableRow>
          <TairoTableCell spaced>Platform</TairoTableCell>
          <TairoTableCell spaced>{{
            credentialDetails.platform
          }}</TairoTableCell>
          <TairoTableCell spaced> </TairoTableCell>
        </TairoTableRow>
      </TairoTable>
    </div>
    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeModal"> Close </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
  <ResetPasswordModal
    :is-open="showResetPasswordModal"
    @close-modal="showResetPasswordModal = false"
    @confirm-modal="handleResetPassword(userInfo.email!)"
  />
</template>

<script setup lang="ts">
import { Credentials } from '~/types/Credentials'
import { UserInfo } from '~/types/userInfo'
const props = defineProps<{
  demoAccList: Credentials[]
}>()

const authUserStore = authUser()
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()
const showResetPasswordModal = ref(false)

const handleResetPassword = async (mail: string) => {
  showResetPasswordModal.value = false
  await $fetch(`${apiurl}/tradinguser?platform=tl`, {
    body: {
      mail,
    },
    method: 'PUT',
  })

  setTimeout(() => {
    window.location.reload()
  }, 500)
}

const demoacc = ref<Credentials[]>([])
const credentialDetails = ref<Credentials>(new Credentials())
demoacc.value = props.demoAccList
const selected = ref([])
const selectAll = ref(false)
const isCredentialOpen = ref(false)
const showPasswordField = ref(true)
const toaster = useToaster()

async function viewCredentials(credentials: Credentials) {
  credentialDetails.value = credentials
  isCredentialOpen.value = true
}
async function closeModal() {
  credentialDetails.value = new Credentials()
  isCredentialOpen.value = false
}

const copyToClipboard = (textToCopy: any) => {
  const el = document.createElement('textarea')
  el.value = textToCopy
  document.body.appendChild(el)
  el.select()
  document.execCommand('copy')
  document.body.removeChild(el)

  toaster.clearAll()
  toaster.show({
    title: 'Copied!!',
    message: `Value copied to Clipboard`,
    color: 'info',
    icon: 'ph-copy-duotone',
    closable: true,
  })
}

async function openLink(link: string) {
  window.open(link, '_blank')
}
</script>
