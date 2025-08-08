<script setup lang="ts">
import { useFetch } from 'nuxt/app'

import { UserInfo } from '~/types/userInfo'

import { ref } from 'vue'
import PhaseForm from '~/components/Packages/PhaseForm.vue'
import useBroker from '~/composables/broker/useBroker'
import useChallenge from '~/composables/challenge/useChallenge'
import type { MembershipType } from '~/types/MembershipType'
import { Packages, Phases } from '~/types/Packages'
import type { TradingGroups } from '~/types/TradingGroups'

definePageMeta({
  title: 'Onlyfunds - Update Packages Plan',
  preview: {
    title: 'Update Package ',
    description: 'Packages',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 4,
  },
})

const toast = reactive({
  title: 'Warning',
  message: '',
  color: 'warning',
  icon: 'lucide:triangle-alert',
  closable: true,
})

const toaster = useToaster()
const showToast = (x: string) => {
  toaster.show({
    title: toast.title,
    message: x,
    color: 'warning',
    icon: toast.icon,
    closable: true,
  })
}

const config = useRuntimeConfig()
const authUserStore = authUser()
const { getAllMembershipType, getTradingGroups } = useChallenge()
const { getBrokers } = useBroker()

const route = useRoute()
const router = useRouter()

let item = route.params.id
let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

let types: MembershipType[] = await getAllMembershipType()
let packages: Packages = new Packages()

const phasesList = ref<Phases[]>([])
const featureList = ref([])
const featureIcon = ref(false)
const brokerList = await getBrokers()
let phases: Phases[] = []

await useFetch<Packages>(
  `${config.public.apiurl}/admin/membership?id=${item}`,
  {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  },
).then((response) => {
  packages.name = response.data.value?.name
  packages.description = response.data.value?.description
  packages.features = response.data.value?.features
  packages.membershipTypeId = response.data.value?.membershipTypeId
  packages.id = response.data.value?.id
  packages.updatedBy = response.data.value?.updatedBy
  packages.createdBy = response.data.value?.createdBy
  packages.createdAt = response.data.value?.createdAt
  packages.updatedAt = response.data.value?.updatedAt
  packages.isActive = response.data.value?.isActive
  packages.isPublic = response.data.value?.isPublic
  packages.isSpecial = response.data.value?.isSpecial
  packages.asAddons = response.data.value?.asAddons
  packages.asVerification = response.data.value?.asVerification
  packages.phases = []

  let idx = 0
  response.data.value?.phases.forEach((phase) => {
    const tab = {
      id: idx,
      label: 'Phase ' + (idx + 1),
      value: 'phase_' + idx,
      phase: phase,
    }
    phasesList.value.push(tab)
    packages.phases.push(phase)
    idx += 1
  })

  const feat = JSON.parse(packages.features as any)
  const icon = feat.icon
  let idx_feature = 0
  for (const f of feat.features) {
    const tab = {
      id: idx_feature,
      label: 'Feature ' + (idx_feature + 1),
      value: 'feature_' + idx_feature,
      text: f.feature,
      toggle: ref(f.icon == 'check' ? true : false),
      icon: ref(f.icon),
    }
    featureList.value.push(tab)
    idx_feature += 1
  }
})
let tradingGroup: TradingGroups[] = await getTradingGroups()

let mt5groups = tradingGroup.mt5
let tlgroups = tradingGroup.tl

function updateTypeModelValue(id?: string, name?: string) {
  packages.membershipTypeId = id
  packages.name = name
}

let idx = phasesList.value.length

function createPhase() {
  const tab = {
    id: idx,
    label: 'Phase ' + (idx + 1),
    value: 'phase_' + idx,
    phase: new Phases(),
  }

  phasesList.value.push(tab)
  idx += 1
}
function resetPhase() {
  phasesList.value.splice(0, phasesList.value.length)
  idx = 1
}

function deletePhase() {
  phasesList.value.splice(phasesList.value.length - 1, phasesList.value.length)
  idx -= 1
}

function updatePhaseJson(value: Phases, idx: number) {
  phasesList.value.fill(value, idx, idx)
}

let idx_feature = featureList.value.length

function createFeature() {
  const tab = {
    id: idx_feature,
    label: 'Feature ' + (idx_feature + 1),
    value: 'feature_' + idx_feature,
    text: '',
    toggle: ref(false),
    icon: ref(''),
  }
  featureList.value.push(tab)
  idx_feature += 1
}

function resetFeature() {
  featureList.value.splice(0, featureList.value.length)
  idx_feature = 1
}

function deleteFeature() {
  featureList.value.splice(
    featureList.value.length - 1,
    featureList.value.length,
  )
  idx_feature -= 1
}

function updateFeatureJson(value?: string, idx: number) {
  featureList.value.fill(value, idx, idx)
}

function buildJson() {
  let feat: string = ''

  featureList.value.forEach((feature, idx) => {
    if (idx == featureList.value.length - 1) {
      feat +=
        '{"label":"' +
        feature.label +
        '","feature":"' +
        feature.text +
        '","icon":"' +
        feature.icon +
        '"}'
    } else {
      feat +=
        '{"label":"' +
        feature.label +
        '","feature":"' +
        feature.text +
        '","icon":"' +
        feature.icon +
        '"},'
    }
  })

  return '{ "features":[' + feat + ']}'
}

async function submitForm() {
  packages.features = buildJson()
  phases = []
  phasesList.value.forEach((phase, idx) => {
    phases.push(phase.phase)
  })
  packages.phases = phases
  packages.createdBy = userInfo.username

  try {
    const response = await useFetch(`${config.public.apiurl}/admin/membership`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(packages),
    })
    if (response.status.value === 'success') {
      router.push('/admin/packages')
    } else {
      showToast('Failed to submit the form. Please try again.')
    }
  } catch (error) {
    showToast('An error occurred while submitting the form. Please try again.')
  }
}

function verifyAndSubmit() {
  if (!packages.membershipTypeId || !packages.description) {
    showToast('Please complete all package fields.')
    return
  }
  if (phasesList.value.length === 0) {
    showToast('Please complete all phase fields.')
    return
  }
  console.log(phasesList.value);
  for (const phase of phasesList.value) {
    console.log(phase);
    if (!phase.phase.title || !phase.phase.challengeCerficateId || !phase.phase.challengefailTemplateId || !phase.phase.challengeapproveTemplateId) {
      showToast(`Please complete the required phase fields in phase ${phase.label}. Missing fields: ${!phase.phase.title ? 'Title' : ''}${!phase.phase.challengeCerficateId ? ', Challenge Certificate' : ''}${!phase.phase.challengefailTemplateId ? ', Challenge Fail Template' : ''}${!phase.phase.challengeapproveTemplateId ? ', Challenge Approve Template' : ''}`)
      return
    }
  }
  submitForm()
}

</script>
<template>
  <BaseCard class="p-6">
    <form @submit="verifyAndSubmit" method="POST" @submit.prevent class="space-y-10">
      <BaseTabs
        model-value="package"
        :tabs="[
          { label: 'Package', value: 'package' },
          { label: 'Phases', value: 'phases' },
          { label: 'Features', value: 'features' },
        ]"
      >
        <template #tab="{ activeValue }">
          <p
            v-if="activeValue === 'package'"
            class="font-sans text-sm text-gray-500 dark:text-gray-400"
          >
            <TairoFormGroup label="Package">
              <div class="grid grid-cols-12 gap-3">
                <div class="col-span-12 sm:col-span-3">
                  <BaseSelect
                    label="Package Type"
                    v-model="packages.membershipTypeId"
                  >
                    <option
                      v-for="member in types"
                      :key="member.id"
                      @click="updateTypeModelValue(member.id, member.type)"
                      :value="member.id"
                    >
                      {{ member.type }}
                    </option>
                  </BaseSelect>
                </div>
              </div>
              <br /><br />
              <div class="grid grid-cols-12 gap-3">
                <div class="col-span-12 sm:col-span-6">
                  <BaseTextarea
                    v-model="packages.description"
                    label="Description"
                    shape="rounded"
                    placeholder="description..."
                    label-float
                  />
                </div>
              </div>
              <div class="grid grid-cols-12 gap-3">
                <div
                  class="col-span-12 sm:col-span-2"
                  style="margin: 18% 4%"
                  data-nui-tooltip-position="down"
                  data-nui-tooltip="Status of the Package (Enabled/Disabled)"
                >
                  <BaseSwitchThin v-model="packages.isActive" label="Status" />
                </div>
                <div
                  class="col-span-12 sm:col-span-2"
                  style="margin: 18% 4%"
                  data-nui-tooltip-position="down"
                  data-nui-tooltip="Open to any kind of Package"
                >
                  <BaseSwitchThin v-model="packages.isPublic" label="Public" />
                </div>
                <div
                  class="col-span-12 sm:col-span-2"
                  style="margin: 18% 4%"
                  data-nui-tooltip-position="down"
                  data-nui-tooltip="❓Manual verification is required for the Passed Challenge"
                >
                  <BaseSwitchThin
                    v-model="packages.asVerification"
                    label="Verification"
                  />
                </div>
                <div
                  class="col-span-12 sm:col-span-2"
                  style="margin: 18% 4%"
                  data-nui-tooltip-position="down"
                  data-nui-tooltip="Enable extra features to the package"
                >
                  <BaseSwitchThin v-model="packages.asAddons" label="Addons" />
                </div>
                <div
                  class="col-span-12 sm:col-span-2"
                  style="margin: 18% 4%"
                  data-nui-tooltip-position="down"
                  data-nui-tooltip="Enable alternative commissions for this package"
                >
                  <BaseSwitchThin
                    v-model="packages.isSpecial"
                    label="Special"
                  />
                </div>
              </div>
            </TairoFormGroup>
          </p>

          <p
            v-else-if="activeValue === 'phases'"
            class="font-sans text-sm text-gray-500 dark:text-gray-400"
          >
            <TairoFormGroup>
              <BaseButtonIcon
                style="margin: 0.5% 0.5%"
                shape="curved"
                @click="createPhase"
              >
                <Icon name="ph:plus-circle-bold" class="h-5 w-5" />
              </BaseButtonIcon>
              <BaseButtonIcon
                v-if="phasesList.length > 0"
                style="margin: 0.5% 0.5%"
                shape="curved"
                @click="deletePhase"
                color="danger"
              >
                <Icon name="ph:trash-duotone" class="h-5 w-5" />
              </BaseButtonIcon>
              <BaseButtonIcon
                v-if="phasesList.length > 0"
                style="margin: 0.5% 0.5%"
                shape="curved"
                color="danger"
                @click="resetPhase"
              >
                <Icon name="ph:trash-simple-duotone" class="h-5 w-5" />
              </BaseButtonIcon>
              <BaseTabs model-value="phase" :tabs="phasesList">
                <template #tab="{ activeValue }">
                  <div v-for="phase in phasesList" :key="phase.id">
                    <p
                      v-if="activeValue === 'phase_' + phase.id"
                      class="font-sans text-sm text-gray-500 dark:text-gray-400"
                    >
                      <PhaseForm
                        :phases="phase.phase"
                        :mtgroups="mt5groups"
                        :tlgroups="tlgroups"
                        :is-update="true"
                      >
                      </PhaseForm>
                    </p>
                  </div>
                </template>
              </BaseTabs>
            </TairoFormGroup>
          </p>
          <!-- <p
            v-else-if="activeValue === 'features'"
            class="font-sans text-sm text-gray-500 dark:text-gray-400"
          >
            <TairoFormGroup>
              <BaseButtonIcon
                style="margin: 0.5% 0.5%"
                shape="curved"
                @click="createFeature"
              >
                <Icon name="ph:plus-circle-bold" class="h-5 w-5" />
              </BaseButtonIcon>
              <BaseButtonIcon
                v-if="featureList.length > 0"
                style="margin: 0.5% 0.5%"
                shape="curved"
                @click="deleteFeature"
                color="danger"
              >
                <Icon name="ph:trash-duotone" class="h-5 w-5" />
              </BaseButtonIcon>
              <BaseButtonIcon
                v-if="featureList.length > 0"
                style="margin: 0.5% 0.5%"
                shape="curved"
                color="danger"
                @click="resetFeature"
              >
                <Icon name="ph:trash-simple-duotone" class="h-5 w-5" />
              </BaseButtonIcon>
              <br />

              <div v-for="feature in featureList" :key="feature">
                <TairoFormGroup>
                  <div class="grid grid-cols-12 gap-3">
                    <div class="col-span-12 sm:col-span-6">
                      <BaseButtonGroup
                        style="
                          display: flex;
                          justify-content: space-between;
                          width: 100%;
                        "
                      >
                        <BaseInput
                          v-model="feature.text"
                          :label="feature.label"
                          type="text"
                          @input="updateFeatureJson(feature.text, feature.id)"
                          style="display: flex; width: 300%"
                        />
                        <BaseButtonIcon
                          style="margin-top: 3.5%; margin-right: 3%"
                          shape="curved"
                          :color="featureIcon ? 'success' : 'info'"
                        >
                          <Icon
                            :name="
                              feature.toggle
                                ? 'ph:check-fat-duotone'
                                : 'ph:x-bold'
                            "
                            class="h-6 w-6"
                          />
                        </BaseButtonIcon>
                      </BaseButtonGroup>
                      <input
                        type="hidden"
                        v-on="feature.toggle"
                        :value="
                          (feature.icon = feature.toggle ? 'check' : 'bullet')
                        "
                      />
                    </div>
                    <div
                      class="col-span-12 sm:col-span-2"
                      style="margin: 14% 1%"
                    >
                      <BaseSwitchThin
                        v-model="feature.toggle"
                        label="Bullet Point"
                      />
                    </div>
                  </div>
                </TairoFormGroup>
              </div>
            </TairoFormGroup>
          </p> -->
        </template>
      </BaseTabs>
      <TairoFormGroup class="w-1/2">
        <BaseButton
          style="margin: 1% 1%"
          type="submit"
          color="primary"
          class="!h-12 w-full"
        >
          Save
        </BaseButton>
        <BaseButton
          style="margin: 1% 1%"
          :to="'/admin/packages'"
          color="primary"
          class="!h-12 w-full"
        >
          Return
        </BaseButton>
      </TairoFormGroup>
    </form>
  </BaseCard>
</template>
