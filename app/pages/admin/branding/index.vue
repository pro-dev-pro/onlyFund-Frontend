<script setup lang="ts">
import useBranding from '~/composables/branding/useBranding'
import { Branding } from '~/types/Branding'
import { UserInfo } from '~/types/userInfo'

// set compile time meta information
definePageMeta({
  // static meta information can be added to vue-router, we use it
  // to generate the search index in the demo
  title: 'Branding Settings',
})

useHead({ meta: [{ name: 'description', content: 'Branding Settings' }] })
const loading = ref<boolean | undefined>()
const {
  createBranding,
  updateBranding,
  getBrandings,
  createAppLogo,
  createSignInBck,
  createSignUpBck,
  createResetBck,
  createBuyBannerBck,
  createAdvertisementBanner,
} = useBranding()
const branding = ref<Branding>(new Branding())

const fDappLogo = ref(new FormData())
const fDsignInBck = ref(new FormData())
const fDsignUpBck = ref(new FormData())
const fDresetBck = ref(new FormData())
const fDbuyBannerBck = ref(new FormData())
const fDadvertisementBannerBck = ref(new FormData())

branding.value = await getBrandings()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

async function appLogoChange(event: any) {
  const blobLogo = new Blob([event.target.files[0] as File], {
    type: 'image/svg+xml',
  })

  fDappLogo.value.append(
    'logo',
    new File([blobLogo as Blob], 'appLogo', {
      type: 'image/svg+xml',
    }),
  )
}
async function signInBckChange(event: any) {
  const blobsignInBck = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })
  fDsignInBck.value.append(
    'signin',
    new File([blobsignInBck], 'signInBck', {
      type: 'image/png',
    }),
  )
}
async function signUpBckChange(event: any) {
  const blobsignUpBck = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })
  fDsignUpBck.value.append(
    'signup',
    new File([blobsignUpBck], 'signUpBck', {
      type: 'image/png',
    }),
  )
}
async function resetBckChange(event: any) {
  const blobresetBck = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })
  fDresetBck.value.append(
    'reset',
    new File([blobresetBck], 'resetBck', {
      type: 'image/png',
    }),
  )
}
async function buyBannerBckChange(event: any) {
  const blobbuyBannerBck = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })
  fDbuyBannerBck.value.append(
    'buybanner',
    new File([blobbuyBannerBck], 'buyBannerBck', {
      type: 'image/png',
    }),
  )
}
async function advertisementBannerBckChange(event: any) {
  const blobadvertisementBannerBck = new Blob([event.target.files[0] as File], {
    type: 'image/png',
  })
  fDadvertisementBannerBck.value.append(
    'advertisementbanner',
    new File([blobadvertisementBannerBck], 'advertisementBannerBck', {
      type: 'image/png',
    }),
  )
}

async function createTemplate() {
  branding.value.createdBy = userInfo.username
  const result = await createBranding(branding.value as Branding)

  fDappLogo.value.append('id', result)
  fDappLogo.value.append('updatedBy', userInfo.username as string)
  await createAppLogo(fDappLogo.value)

  fDsignInBck.value.append('id', result)
  fDsignInBck.value.append('updatedBy', userInfo.username as string)
  await createSignInBck(fDsignInBck.value)

  fDsignUpBck.value.append('id', result)
  fDsignUpBck.value.append('updatedBy', userInfo.username as string)
  await createSignUpBck(fDsignUpBck.value)

  fDresetBck.value.append('id', result)
  fDresetBck.value.append('updatedBy', userInfo.username as string)
  await createResetBck(fDresetBck.value)

  fDbuyBannerBck.value.append('id', result)
  fDbuyBannerBck.value.append('updatedBy', userInfo.username as string)
  await createBuyBannerBck(fDbuyBannerBck.value)

  fDadvertisementBannerBck.value.append('id', result)
  fDadvertisementBannerBck.value.append(
    'updatedBy',
    userInfo.username as string,
  )
  await createAdvertisementBanner(fDadvertisementBannerBck.value)

  if (result) {
    navigateTo('/admin/branding')
  }
}
</script>

<template>
  <div>
    <BaseHeading as="h3" size="md" weight="medium">
      Update your branding
    </BaseHeading>
    <BaseText size="xs" class="text-muted-400">
      We are the pioneering prop firm dashboard that has incorporated a
      configuration system, allowing you to update nearly all aspects of your
      brand from a single module. You can change the most crucial images of your
      company within this CRM.
    </BaseText>
    <br />
    <h1>Update The Prop-Firm/Brand Name</h1>
    <BaseInput
      size="md"
      rounded="md"
      placeholder="Ex: Bullrun Funding"
      v-model="branding.brandingName"
    />
    <br />
    <h1>Update Logo image in .svg</h1>
    <BaseInputFile
      :loading="loading"
      @change="appLogoChange"
      accept="image/svg+xml"
    />
    <br />
    <h1>Update Sign-in header image Aspect Ratio (16:9)</h1>
    <BaseInputFile
      :loading="loading"
      @change="signInBckChange"
      accept="image/png"
    />
    <br />
    <h1>Update Sign-up header image Aspect Ratio (16:9)</h1>
    <BaseInputFile
      :loading="loading"
      @change="signUpBckChange"
      accept="image/png"
    />
    <br />
    <h1>Update Reset Password Background image Aspect Ratio (16:9)</h1>
    <BaseInputFile
      :loading="loading"
      @change="resetBckChange"
      accept="image/png"
    />
    <br />
    <h1>User Dashboard Buy Account Image Header Aspect Ratio (8:3)</h1>
    <BaseInputFile
      :loading="loading"
      @change="buyBannerBckChange"
      accept="image/png"
    />
    <br />
    <h1>Advertisement Banner</h1>
    <BaseInputFile
      :loading="loading"
      @change="advertisementBannerBckChange"
      accept="image/png"
    />
    <br />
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
          :to="'/admin'"
          color="primary"
          class="!h-12 w-full"
        >
          Return
        </BaseButton>
      </div>
    </div>
  </div>
</template>
