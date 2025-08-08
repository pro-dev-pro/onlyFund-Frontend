<script setup lang="ts">
import useAddon from '~/composables/addon/useAddon'
import usePurchase from '~/composables/purchase/usePurchase'
import { Addons } from '~/types/Addons'
import type { Pricerates } from '~/types/Pricerates'

import { UserInfo } from '~/types/userInfo'
import { formatPrice } from '~/utils/format-currency'

definePageMeta({
  title: 'Onlyfunds - Create Addons',
  preview: {
    title: 'Create Addons',
    description: 'PriceRates',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 2,
  },
})
const { getMembershipTypes, getPriceRatesByType } = usePurchase()
const { addAddon } = useAddon()
let addons: Addons = new Addons()

const router = useRouter()

const authUserStore = authUser()

const membershipTypes = await getMembershipTypes()
const membershipType = ref()
const priceRates = ref<Pricerates[]>()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

async function submitForm() {
  addons.createdBy = userInfo.username
  addons.updatedBy = userInfo.username
  await addAddon(addons)
}
const amountLabel = ref('Amount (USD)')
const amountIcon = ref(0)
async function updateType(type?: number) {
  if (type == 0) {
    addons.priceType = 0
    amountIcon.value = 0
    amountLabel.value = 'Amount (USD)'
  } else {
    addons.priceType = 1
    amountIcon.value = 1
    amountLabel.value = 'Percentage'
  }
}

async function getPricesRates(memtypeid: string) {
  priceRates.value = await getPriceRatesByType(memtypeid)
}
</script>
<template>
  <div class="max-w-lg">
    <BaseCard class="p-6">
      <form
        @submit="submitForm"
        method="POST"
        @submit.prevent
        class="space-y-10"
      >
        <TairoFormGroup label="Addon">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-5">
              <BaseInput
                v-model="addons.name"
                label="Name"
                placeholder="Enter the addon name..."
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%; margin-top: 6%"
          >
            <div class="col-span-12 sm:col-span-11">
              <BaseTextarea
                v-model="addons.description"
                label="Enter the addon description.."
                shape="rounded"
                label-float
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-2"
            style="margin-left: 2%; margin-bottom: 2%; margin-top: 6%"
          >
            <div class="col-span-12 sm:col-span-6">
              <BaseSelect
                v-model="membershipType"
                rounded="none"
                label="Challenge"
                :onchange="getPricesRates(membershipType)"
              >
                <option
                  v-for="mem in membershipTypes"
                  :key="mem.id"
                  :value="mem.id"
                >
                  {{ mem.type }}
                </option>
              </BaseSelect>
            </div>
            <div class="col-span-12 sm:col-span-6">
              <BaseSelect
                v-model="addons.priceRateId"
                rounded="none"
                label="Account Size"
              >
                <option
                  v-for="rates in priceRates"
                  :key="rates.id"
                  :value="rates.id"
                >
                  {{ rates.account_size }}
                </option>
              </BaseSelect>
            </div>
          </div>
        </TairoFormGroup>
        <TairoFormGroup label="Price Type">
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-5">
              <BaseRadio
                v-model="addons.priceType"
                name="cbox_base"
                label="Fixed Cost (USD)"
                @change="updateType(0)"
              />
            </div>
            <div class="col-span-12 sm:col-span-5">
              <BaseRadio
                v-model="addons.priceType"
                name="cbox_base"
                label="Percentage"
                @change="updateType(1)"
              />
            </div>
          </div>
          <div
            class="grid grid-cols-12 gap-3"
            style="margin-left: 2%; margin-bottom: 2%"
          >
            <div class="col-span-12 sm:col-span-4">
              <BaseButtonGroup>
                <BaseInput
                  v-model="addons.amount"
                  type="number"
                  :step="amountIcon == 0 ? 0.01 : 1"
                  :label="amountLabel"
                />
                <BaseButtonIcon
                  disabled
                  color="primary"
                  flavor="outline"
                  shape="curved"
                  style="margin-top: 24px"
                  data-nui-tooltip-position="right"
                  :data-nui-tooltip="
                    amountIcon == 0
                      ? 'The value will take as money amount'
                      : 'The value will take as Percentage'
                  "
                >
                  <Icon
                    :name="
                      amountIcon == 0
                        ? 'ph:currency-dollar-bold'
                        : 'ph:percent-bold'
                    "
                    class="h-5 w-5"
                  />
                </BaseButtonIcon>
              </BaseButtonGroup>
            </div>
          </div>
        </TairoFormGroup>
        <TairoFormGroup>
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
            :to="'/admin/addons'"
            color="primary"
            class="!h-12 w-full"
          >
            Return
          </BaseButton>
        </TairoFormGroup>
      </form>
    </BaseCard>
  </div>
</template>
