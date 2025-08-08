<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import type { Affiliates, ReferralsList } from '~/types/Affiliates'
import type {
  MultiLevel,
  MultiLevelView,
  Tier,
  TierView,
  UniLevel,
} from '~/types/Commission'
import { UserInfo } from '~/types/userInfo'

import { ref } from 'vue'
import useCommission from '~/composables/commission/useCommission'
import useUser from '~/composables/user/useUser'
import type { UserTier } from '~/types/Commission'
import { AffiliateCommission } from '~/types/Commission'
import { formatPrice } from '~/utils/format-currency'
const props = defineProps({
  affiliateCommissionList: {
    type: Array<AffiliateCommission>,
    default: new Array<AffiliateCommission>(),
  },
})
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const {
  getComUni,
  getComMulti,
  getComTier,
  getUserCurrentRank,
  selectComType,
  getAffiliateCommission,
  getComMultibyName,
  getComTierbyName,
  getComUnibyName,
} = useCommission()

const { getUserType } = useUser()

const affiliateCommission = ref<AffiliateCommission>(new AffiliateCommission())
const unilevelList = ref<UniLevel[]>(await getComUni())
const multilevelList = ref<MultiLevelView[]>(await getComMulti())
const tierList = ref<TierView[]>(await getComTier())
const tierName = ref<string>()

const uniLevelsView = ref<UniLevel[]>([])
const multiLevelsView = ref<MultiLevel[]>([])
const tiersView = ref<Tier[]>([])

const rankList = ref()
const current_rank = ref()

const referralsList = ref<ReferralsList[]>([])
const isAffiliatesModalOpen = ref(false)

const { getReferralsList } = useCommission()

const isManageModal = ref(false)
const isEditModal = ref(false)
const filter = ref('')
const selectedRank = ref()
const comType = ref('')
const perPage = ref(10)
const data = ref()
const confirmObj = ref()
const selected = ref<number[]>([])
const isModalOpen = ref(false)
const isConfirmationTierSelect = ref(false)
const isAffiliatesLoading = ref(false)
const affiliate = ref<Affiliates>()
const sponsorName = ref<string>()
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

function filterData(
  sumary: AffiliateCommission[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = sumary.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = sumary
    .filter((i) => {
      return [i.sponsor, i.user, i.type].some((i) => i?.match(filterRe))
    })
    .slice(offset, offset + perPage)
  return filtered
}
async function closeManageModal() {
  isManageModal.value = false
  isEditModal.value = false
  comType.value = ''
  confirmObj.value = []
  tiersView.value = []
  multiLevelsView.value = []
  uniLevelsView.value = []

  data.value = await defineEventHandler(query)
}

async function closeconfirmation() {
  comType.value = ''
  confirmObj.value = []
  tiersView.value = []
  multiLevelsView.value = []
  uniLevelsView.value = []
  isConfirmationTierSelect.value = false
}

async function openAffiliatesModal(username: string, userId: string) {
  referralsList.value = []
  isAffiliatesModalOpen.value = true
  isAffiliatesLoading.value = true
  referralsList.value = await getReferralsList(userId as any, username as any)
  isAffiliatesLoading.value = false
}

function closeAffiliatesModal() {
  isAffiliatesModalOpen.value = false
}

function openManageModal() {
  isManageModal.value = true
  if (!isEditModal.value) {
  }
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }
  // const list = await getAffiliateCommission()

  const list = await getAffiliateCommission()
  return {
    total: list?.length,
    sumary: filterData(list as any, filter, page, perPage),
  }
}

data.value = await defineEventHandler(query)

const isAllVisibleSelected = computed(() => {
  return selected.value.length === data.value.total
})

function toggleAllVisibleSelection() {
  if (isAllVisibleSelected.value) {
    selected.value = []
  } else {
    selected.value = data.value.sumary.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.sumary.map((item: any) => item.id) ?? []
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})

function handleChangeComType(id: string) {
  if (id == '0') {
    rankList.value = unilevelList.value
  }
  if (id == '1') {
    rankList.value = multilevelList.value
  }
  if (id == '2') {
    rankList.value = tierList.value
  }
}

async function handleChangeRank(type: string, rank: string, userId: string) {
  if (type == '0') {
    comType.value = 'UniLevel'
    current_rank.value = unilevelList.value.find((x) => {
      return x.id == rank
    }) as UniLevel
    if (current_rank.value != undefined || current_rank.value != null) {
      uniLevelsView.value = await getComUnibyName(
        current_rank.value.name,
        userId,
      )
      confirmObj.value = [
        type,
        uniLevelsView.value[0].groupId,
        uniLevelsView.value[0].name,
        userId,
      ]
    } else {
      uniLevelsView.value = []
      confirmObj.value = []
    }
    //get the items of selected
  }
  if (type == '1') {
    comType.value = 'MultiLevel'
    current_rank.value = multilevelList.value.find((x) => {
      return x.id == rank
    }) as MultiLevelView
    if (current_rank.value != undefined || current_rank.value != null) {
      multiLevelsView.value = await getComMultibyName(current_rank.value.name)
      confirmObj.value = [
        type,
        multiLevelsView.value[0].groupId,
        multiLevelsView.value[0].name,
        userId,
      ]
    } else {
      multiLevelsView.value = []
      confirmObj.value = []
    }
  }
  if (type == '2') {
    comType.value = 'Tier'
    // current_rank.value = tierList.value.find((x) => {
    //   return x.id == rank
    // }) as TierView
    if (tierName.value) {
      tiersView.value = await getComTierbyName(tierName.value)
      confirmObj.value = [
        type,
        tiersView.value[0].groupId,
        tiersView.value[0].name,
        userId,
      ]
    } else {
      tiersView.value = []
      confirmObj.value = []
    }
  }
  isConfirmationTierSelect.value = true
}

async function confirmComSelect(obj: any) {
  const result = await selectComType(obj[0], obj[1], obj[2], obj[3])
  if (result == true) {
    isConfirmationTierSelect.value = false
    // const refreshedAffiliateList = await getAffiliateCommission
    data.value = await defineEventHandler(query)
  }
  isConfirmationTierSelect.value = false
}

async function manage(item: AffiliateCommission) {
  isConfirmationTierSelect.value = true
  affiliateCommission.value = item

  const userType: UserTier = await getUserType(affiliateCommission.value.userId)

  // Determinar el tipo de comisión y asignar la lista correspondiente
  if (userType.uni_result != null) {
    affiliateCommission.value.selComType = '0'
    rankList.value = unilevelList.value
  } else if (userType.multi_result != null) {
    affiliateCommission.value.selComType = '1'
    rankList.value = multilevelList.value
  } else if (userType.tier_result != null) {
    affiliateCommission.value.selComType = '2'
    rankList.value = tierList.value
  }

  // Llamar a setDefaultRank con el userId y el comType
  await setDefaultRank(
    affiliateCommission.value.userId,
    affiliateCommission.value.selComType,
  )

  // Cargar los datos de la selección actual
  await handleChangeRank(
    affiliateCommission.value.selComType,
    affiliateCommission.value.selRank,
    affiliateCommission.value.userId,
  )
}

// Función para establecer un valor por defecto para `selRank`
async function setDefaultRank(userId: string, comType: string) {
  // Obtener el rango actual del usuario desde la base de datos
  const currentRank = await getUserCurrentRank(userId, comType)

  // Si se encuentra un rango actual, se asigna; si no, se usa el primer valor de la lista
  if (currentRank) {
    affiliateCommission.value.selRank = currentRank
  } else if (rankList.value.length > 0) {
    affiliateCommission.value.selRank = rankList.value[0].id // Usa el primer valor como predeterminado
  }
}

// Agrega un watch para reaccionar a cambios en el tipo de comisión seleccionado
watch(
  () => affiliateCommission.value.selComType,
  async (newComType) => {
    await handleChangeComType(newComType)
  },
)
</script>

<template>
  <TairoContentWrapper>
    <template #left>
      <BaseInput
        v-model="filter"
        class="!text-primary-800 dark:!text-primary-300"
        color-focus
        icon="lucide:search"
        placeholder="Filter users..."
        :classes="{
          wrapper: 'w-full sm:w-auto',
        }"
      />
    </template>

    <template #right>
      <BaseButtonIcon rounded="none" data-nui-tooltip="Export Data">
        <Icon name="ph:export-duotone" class="size-6 text-emerald-500" />
      </BaseButtonIcon>
      <BaseSelect
        class="!text-primary-800 dark:!text-primary-300"
        v-model="perPage"
        label=""
        :classes="{
          wrapper: 'w-full sm:w-40',
        }"
      >
        <option :value="5">5 per page</option>
        <option :value="10">10 per page</option>
        <option :value="25">25 per page</option>
        <option :value="50">50 per page</option>
      </BaseSelect>
    </template>
    <div>
      <div v-if="data.total === 0">
        <BasePlaceholderPage
          title="No matching results"
          subtitle="Looks like we couldn't find any matching results for your search terms. Try other search terms."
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
      <div v-else>
        <div class="w-full">
          <TairoTable shape="rounded" rounded="sm">
            <template #header>
              <TairoTableHeading uppercase spaced class="p-4">
                <div class="flex items-center">
                  <BaseCheckbox
                    :model-value="isAllVisibleSelected"
                    :indeterminate="
                      selected.length > 0 && !isAllVisibleSelected
                    "
                    name="table-1-main"
                    shape="rounded"
                    class="text-primary-500"
                    @click="toggleAllVisibleSelection"
                  />
                </div>
              </TairoTableHeading>
              <TairoTableHeading uppercase spaced> User</TairoTableHeading>
              <TairoTableHeading uppercase spaced> Sponsor</TairoTableHeading>
              <TairoTableHeading uppercase spaced> Paid</TairoTableHeading>
              <TairoTableHeading uppercase spaced> Pending</TairoTableHeading>
              <TairoTableHeading uppercase spaced> Status</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
            </template>
            <TairoTableRow v-if="selected.length > 0" :hoverable="false">
              <TairoTableCell
                colspan="9"
                class="bg-success-100 text-success-700 dark:bg-success-700 dark:text-success-100 p-4"
              >
                You have selected {{ selected.length }} items of the total
                {{ data?.total }} items.

                <a
                  href="#"
                  @click="selectAllItems"
                  class="outline-none hover:underline focus:underline"
                  >Click here to everything</a
                >
              </TairoTableCell>
            </TairoTableRow>
            <TairoTableRow v-for="item in data.sumary" :key="item.id">
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <BaseCheckbox
                    v-model="selected"
                    shape="rounded"
                    class="text-primary-500"
                  />
                </div>
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                {{ item.user }}
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                {{ item.sponsor }}
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                {{ formatPrice(item.paid) }}
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                {{ formatPrice(item.pending) }}
              </TairoTableCell>

              <TairoTableCell spaced class="item-center">
                <BaseTag
                  rounded="lg"
                  shadow="flat"
                  :color="item.status === 'Active' ? 'info' : 'warning'"
                >
                  {{ item.status === 'Active' ? 'Active' : 'Pending' }}
                </BaseTag>
                <!-- <BaseTag v-else rounded="lg" shadow="flat" color="warning">
                  Pending
                </BaseTag> -->
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                <BaseButtonAction
                  @click="manage(item as AffiliateCommission)"
                  muted
                >
                  Manage
                </BaseButtonAction>
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
        </div>
        <div class="mt-6">
          <BasePagination
            :total-items="data.total ?? 0"
            :item-per-page="perPage"
            :current-page="page"
            shape="curved"
          />
        </div>
      </div>
    </div>
  </TairoContentWrapper>
  <TairoModal
    :open="isManageModal"
    size="xl"
    @close="closeManageModal"
    prevent-close="true"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          TIER
        </h3>

        <BaseButtonClose @click="closeManageModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="flex flex-auto">
      <TairoFormGroup>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <!-- <BaseSelect
              v-model="item.selComType"
              @change="handleChangeComType(item.selComType)"
              class="text-muted-200 bg-muted-300"
            >
              <option value="0">Uni-Level</option>
              <option value="1">Multi-Level</option>
              <option value="2">Tiers</option>
            </BaseSelect> -->
          </div>
          <div class="col-span-12 sm:col-span-6">
            <!-- <BaseSelect
              v-model="item.selRank"
              @change="
                handleChangeRank(item.selComType, item.selRank, item.userId)
              "
              class="text-muted-200 bg-muted-300"
            >
              <option v-for="rank in rankList" :key="rank.id" :value="rank.id">
                {{ rank.name }}
              </option>
            </BaseSelect> -->
          </div>
        </div>
      </TairoFormGroup>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <BaseButtonIcon
          v-if="!isEditModal"
          rounded="full"
          color="info"
          data-nui-tooltip="Save tier"
          class="m-1 text-lg"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="warning"
          data-nui-tooltip="Update tier"
          class="m-1 text-lg"
        >
          <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
        </BaseButtonIcon>
        <BaseButtonIcon
          v-if="isEditModal"
          rounded="full"
          color="danger"
          data-nui-tooltip="Delete tier"
          class="m-1 text-lg"
        >
          <Icon name="ph:trash-duotone" class="size-5" />
        </BaseButtonIcon>
      </div>
    </template>
  </TairoModal>
  <TairoModal
    :open="isConfirmationTierSelect"
    size="lg"
    @close="closeconfirmation"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Commission Type Confirmation
        </h3>

        <BaseButtonClose @click="closeconfirmation" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseSelect
            v-model="affiliateCommission.selComType"
            @change="handleChangeComType(affiliateCommission.selComType)"
            class="text-muted-200 bg-muted-300"
          >
            <option value="0">Uni-Level</option>
            <option value="1">Multi-Level</option>
            <option value="2">Tiers</option>
          </BaseSelect>
        </div>
        <div class="col-span-12 grid sm:col-span-6">
          <BaseSelect
            v-model="affiliateCommission.selRank"
            v-if="affiliateCommission.selComType != '2'"
            @change="
              handleChangeRank(
                affiliateCommission.selComType,
                affiliateCommission.selRank,
                affiliateCommission.userId,
              )
            "
            class="text-muted-200 bg-muted-300"
          >
            <option v-for="rank in rankList" :key="rank.id" :value="rank.id">
              {{ rank.name }}
            </option>
          </BaseSelect>
          <BaseSelect
            v-model="tierName"
            v-else
            @change="
              handleChangeRank(
                affiliateCommission.selComType,
                affiliateCommission.selRank,
                affiliateCommission.userId,
              )
            "
            class="text-muted-200 bg-muted-300"
          >
            <option v-for="rank in rankList" :key="rank.id" :value="rank.name">
              {{ rank.name }}
            </option>
          </BaseSelect>
        </div>
      </div>
      <br />
      <TairoTable shape="rounded">
        <template #header>
          <TairoTableHeading uppercase spaced>Level/Rank</TairoTableHeading>
          <TairoTableHeading uppercase spaced>Percentage</TairoTableHeading>
        </template>
        <template v-if="comType == 'UniLevel'">
          <TairoTableRow v-for="uni in uniLevelsView" :key="uni.id">
            <TairoTableCell spaced
              >{{ uni.level }}-{{ uni.name }}</TairoTableCell
            >
            <TairoTableCell spaced>{{ uni.percentage }} %</TairoTableCell>
          </TairoTableRow>
        </template>
        <template v-if="comType == 'MultiLevel'">
          <TairoTableRow v-for="multi in multiLevelsView" :key="multi.id">
            <TairoTableCell spaced
              >{{ multi.level }}-{{ multi.name }}</TairoTableCell
            >
            <TairoTableCell spaced>{{ multi.percentage }} %</TairoTableCell>
          </TairoTableRow>
        </template>
        <template v-if="comType == 'Tier'">
          <TairoTableRow v-for="tier in tiersView" :key="tier.id">
            <TairoTableCell spaced>{{ tier.name }}</TairoTableCell>
            <TairoTableCell spaced>{{ tier.percentage }} %</TairoTableCell>
          </TairoTableRow>
        </template>
      </TairoTable>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeconfirmation"> Decline </BaseButton>
          <BaseButton
            color="info"
            variant="solid"
            @click="
              openAffiliatesModal(
                affiliateCommission.user,
                affiliateCommission.userId,
              )
            "
          >
            View Affiliates
          </BaseButton>
          <BaseButton
            color="primary"
            variant="solid"
            @click="confirmComSelect(confirmObj)"
          >
            Accept
          </BaseButton>
        </div>
      </div>
    </template>

    <TairoModal
      :open="isAffiliatesModalOpen"
      size="xl"
      @close="closeAffiliatesModal"
    >
      <template #header>
        <!-- Header del modal -->
        <div class="flex w-full items-center justify-between p-4 md:p-6">
          <h3
            class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
          >
            My Referrals List
          </h3>
          <BaseButtonClose @click="closeAffiliatesModal" />
        </div>
      </template>

      <!-- Cuerpo del modal con la tabla de referidos -->
      <div class="p-4 md:p-6 overflow-y-scroll max-h-80">
        <TairoTable rounded="sm" v-if="referralsList.length > 0">
          <template #header>
            <TairoTableHeading uppercase spaced> username </TairoTableHeading>
            <TairoTableHeading uppercase spaced>
              sign up date
            </TairoTableHeading>
            <TairoTableHeading
              v-if="referralsList[0].multilevel === true"
              uppercase
              spaced
            >
              level
            </TairoTableHeading>
          </template>
          <TairoTableRow v-for="item in referralsList" :key="item.username">
            <TairoTableCell spaced> {{ item.username }} </TairoTableCell>
            <TairoTableCell spaced> {{ item.createdAt }} </TairoTableCell>
            <TairoTableCell v-if="item.multilevel === true" spaced>
              {{ item.level }}
            </TairoTableCell>
          </TairoTableRow>
        </TairoTable>
        <UiSkeletonTableLoader
          :number-of-cells="3"
          :number-of-rows="2"
          v-if="isAffiliatesLoading && referralsList.length <= 0"
        />

        <!-- Mensaje cuando no se encuentren referidos -->
        <UiStatusNotFound
          v-if="!isAffiliatesLoading && referralsList.length <= 0"
          message="Looks like you don't have any referred users yet"
          title="Not Found"
        />
      </div>

      <template #footer>
        <!-- Footer -->
        <div class="p-4 md:p-6">
          <BaseButton @click="closeAffiliatesModal"> Close </BaseButton>
        </div>
      </template>
    </TairoModal>
  </TairoModal>
</template>

<style scoped>
.table-props {
  min-height: auto;
}

.dropdown-container {
  position: absolute;
  vertical-align: middle;
  margin-top: -1.5%;
}

.dropdown-container .dropdown {
  position: fixed;
  z-index: 1000;
  /* Ajusta según sea necesario */
}
</style>
