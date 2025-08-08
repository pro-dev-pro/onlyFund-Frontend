<script setup lang="ts">
import { UserInfo } from '~/types/userInfo'
import { Settings } from '~/types/Settings'
import useSettings from '~/composables/globalsetting/useGlobalSettings'
import useCommission from '~/composables/commission/useCommission'
import { AffiliateCommission } from '~/types/Commission'

definePageMeta({
  title: 'Create Settings Management',
  preview: {
    title: 'Create Settings Management',
    description: 'Settings edit ',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})
const { getComUni, getComMulti, getComTier, getComTierbyName } = useCommission()
import type {
  MultiLevelView,
  Tier,
  TierView,
  UniLevel,
} from '~/types/Commission'

const tierFlag = ref(false)
const route = useRoute()
const router = useRouter()
const setting = ref<Settings>(new Settings())
const { createGlobalSettings } = useSettings()
const isConfirmationTierSelect = ref(false)

const affiliateCommission = ref<AffiliateCommission>(new AffiliateCommission())
const authUserStore = authUser()

const unilevelList = ref<UniLevel[]>(await getComUni())
const multilevelList = ref<MultiLevelView[]>(await getComMulti())
const tierList = ref<TierView[]>(await getComTier())
const tiersView = ref<Tier[]>([])
const confirmObj = ref<any[]>([])
const rankList = ref()
const current_rank = ref()
const comType = ref('')

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

async function createSetting() {
  setting.value.createdBy = userInfo.username
  setting.value.updatedBy = userInfo.username
  const result = await createGlobalSettings(setting.value)
  if (result) {
    router.push('/admin/global-settings')
  }
}

async function createSettingTier() {
  setting.value.module = 'commission'
  setting.value.property = 'defaulttier'
  setting.value.value =
    '{"type":"' +
    confirmObj.value[0] +
    '","groupId":"' +
    confirmObj.value[1] +
    '","name":"' +
    confirmObj.value[2] +
    '"}'
  setting.value.createdBy = userInfo.username
  setting.value.updatedBy = userInfo.username
  const result = await createGlobalSettings(setting.value)
  if (result) {
    router.push('/admin/global-settings')
  }
}

async function handleChangeRank(type: string, rank: string) {
  if (type == '2') {
    comType.value = 'Tier'
    current_rank.value = tierList.value.find((x) => {
      return x.id == rank
    }) as TierView
    if (current_rank.value != undefined || current_rank.value != null) {
      tiersView.value = await getComTierbyName(current_rank.value.name)

      confirmObj.value = [
        type,
        tiersView.value[0].groupId,
        tiersView.value[0].name,
      ]
    } else {
      tiersView.value = []
      confirmObj.value = []
    }
  }
  isConfirmationTierSelect.value = true
}

function handleChangeComType(id: string) {
  if (id == '2') {
    rankList.value = tierList.value
  }
}
</script>
<template>
  <div class="max-w-full">
    <div class="p-1">
      <BaseSwitchThin
        v-model="tierFlag"
        label="Change to Default Tier"
      ></BaseSwitchThin>
    </div>
    <br />
    <BaseCard v-if="tierFlag == false" class="p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-3">
          <BaseInput v-model="setting.module" label="Name" />
        </div>
        <div class="col-span-12 sm:col-span-3">
          <BaseInput v-model="setting.property" label="Property" />
        </div>
        <div class="col-span-12 sm:col-span-3">
          <BaseInput v-model="setting.value" label="Value" />
        </div>
      </div>
      <div class="mt-4 grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            type="submit"
            color="primary"
            class="!h-12 w-full"
            @click="createSetting"
          >
            Save
          </BaseButton>
        </div>
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            :to="'/admin/global-settings'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </div>
      </div>
    </BaseCard>

    <BaseCard v-if="tierFlag == true" class="p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseSelect
            label="Tier Type"
            v-model="affiliateCommission.selComType"
            @change="handleChangeComType(affiliateCommission.selComType)"
            class="text-muted-200 bg-muted-300"
          >
            <option value="2">Tiers</option>
          </BaseSelect>
        </div>
        <div class="col-span-12 grid sm:col-span-6">
          <BaseSelect
            label="Group"
            v-model="affiliateCommission.selRank"
            @change="
              handleChangeRank(
                affiliateCommission.selComType,
                affiliateCommission.selRank,
              )
            "
            class="text-muted-200 bg-muted-300"
          >
            <option v-for="rank in rankList" :key="rank.id" :value="rank.id">
              {{ rank.name }}
            </option>
          </BaseSelect>
        </div>
      </div>
      <div class="mt-4 grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            type="submit"
            color="primary"
            class="!h-12 w-full"
            @click="createSettingTier"
          >
            Save
          </BaseButton>
        </div>
        <div class="col-span-12 sm:col-span-2">
          <BaseButton
            style="margin: 1% 1%"
            :to="'/admin/global-settings'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </div>
      </div>
    </BaseCard>
  </div>
</template>
