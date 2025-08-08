<script setup lang="ts">
definePageMeta({
  title: 'My Coupons',
  preview: {
    title: 'My Coupons',
    description: 'For order management views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

import { ref } from 'vue'
import useCoupon from '~/composables/coupon/useCoupon'
import { Coupons } from '~/types/Coupons'

import { UserInfo } from '~/types/userInfo'
const route = useRoute()

const isOpenCreateCoupon = ref(false)
const isEditModal = ref(false)
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const filter = ref('')
const perPage = ref(5)
const data = ref()

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const {
  getMyCoupons,
  getMyCouponStat,
  createMyCoupon,
  updateMyCoupon,
  deleteMyCoupon,
  getCouponById,
  validateIfExist,
} = useCoupon()
const myCouponStat = ref()
myCouponStat.value = await getMyCouponStat(userInfo.username as any)

const selected = ref<number[]>([])
const isGenError = ref(false)
const genValue = ref('')
let genErrorMsg: string = ''

const coupon = ref(new Coupons())
const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  coupons: Coupons[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = coupons.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = coupons
    .filter((i) => {
      return [i.code, i.name, i.createdBy].some((i) => i?.match(filterRe))
    })
    .slice(offset, offset + perPage)
  return filtered
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getMyCoupons(userInfo.username as any)
  return {
    total: list.length,
    coupons: filterData(list, filter, page, perPage),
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
    selected.value = data.value.coupons.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.coupons.map((item: any) => item.id) ?? []
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})

function OpenCreateCoupon() {
  isOpenCreateCoupon.value = true
}
async function generateRandomCode() {
  const characters =
    'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'
  let randomCode: string = ''

  for (let i = 0; i < 7; i++) {
    const randomIndex = Math.floor(Math.random() * characters.length)
    randomCode += characters[randomIndex]
  }

  const result = await validateIfExist(randomCode)
  if (result === true) {
    isGenError.value = true
    genErrorMsg = 'The generated code already exist!\nPlease try a new one'
  } else {
    isGenError.value = false
    genValue.value = randomCode
    coupon.value.code = genValue.value as any
  }
}

async function create() {
  coupon.value.code = genValue.value as any
  coupon.value.createdBy = userInfo.username
  coupon.value.updatedBy = userInfo.username
  const result = await createMyCoupon(coupon.value)
  myCouponStat.value = await getMyCouponStat(userInfo.username as any)
  data.value = await defineEventHandler(query)
  isOpenCreateCoupon.value = false
  coupon.value = new Coupons()
}
async function manage(id: string) {
  coupon.value = await getCouponById(id)
  genValue.value = coupon.value.code as any
  isEditModal.value = true
  OpenCreateCoupon()
}

async function updateCoupon() {
  coupon.value.code = genValue.value as any
  coupon.value.updatedBy = userInfo.username
  const result = await updateMyCoupon(coupon.value)
  myCouponStat.value = await getMyCouponStat(userInfo.username as any)
  data.value = await defineEventHandler(query)
  isOpenCreateCoupon.value = false
  isEditModal.value = false
  genValue.value = ''
  coupon.value = new Coupons()
}

async function deleteCoupon(id: string) {
  const result = await deleteMyCoupon(id)
  myCouponStat.value = await getMyCouponStat(userInfo.username as any)
  data.value = await defineEventHandler(query)
  isOpenCreateCoupon.value = false
  coupon.value = new Coupons()
}
</script>

<template>
  <div>
    <BaseCard class="p-6">
      <div
        class="xs:divide-y divide-muted-200 dark:divide-muted-700 flex w-full flex-col items-center sm:flex-row sm:divide-x"
      >
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col p-4 text-center sm:py-0">
            <Icon
              name="ph:pencil-simple-duotone"
              class="text-primary-500 size-8 mx-auto"
            />
            <h4
              class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
            >
              {{ myCouponStat.avaible }}
            </h4>
            <p class="text-muted-400 font-sans text-sm">Avaible</p>
          </div>
        </div>
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col p-4 text-center sm:py-0">
            <Icon
              name="ph:briefcase-duotone"
              class="text-primary-500 size-8 mx-auto"
            />
            <h4
              class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
            >
              {{ myCouponStat.used }}
            </h4>
            <p class="text-muted-400 font-sans text-sm">Used</p>
          </div>
        </div>
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col p-4 text-center sm:py-0">
            <Icon
              name="ph:ticket-duotone"
              class="text-primary-500 size-8 mx-auto"
            />
            <h4
              class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
            >
              {{ myCouponStat.expired }}
            </h4>
            <p class="text-muted-400 font-sans text-sm">Expired</p>
          </div>
        </div>
      </div>
    </BaseCard>
    <br />
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          icon="lucide:search"
          placeholder="Filter Coupon..."
          :classes="{
            wrapper: 'w-full sm:w-auto',
          }"
        />
      </template>
      <template #right>
        <BaseButtonIcon
          rounded="none"
          color="success"
          @click="OpenCreateCoupon"
        >
          <Icon name="lucide:ticket-plus" class="size-7" />
        </BaseButtonIcon>

        <BaseSelect
          class="!text-primary-800 dark:!text-primary-300"
          v-model="perPage"
          label=""
          :classes="{ wrapper: 'w-full sm:w-40' }"
        >
          <option :value="5">5 per page</option>
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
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
            <TairoTable shape="rounded">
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
                <TairoTableHeading type="stable">Name</TairoTableHeading>
                <TairoTableHeading type="stable">Code</TairoTableHeading>
                <TairoTableHeading type="stable">Percentage</TairoTableHeading>
                <TairoTableHeading type="stable">Valid From</TairoTableHeading>
                <TairoTableHeading type="stable">Expiration</TairoTableHeading>
                <TairoTableHeading type="stable">Updated At</TairoTableHeading>
                <TairoTableHeading type="stable">Status</TairoTableHeading>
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
              <TairoTableRow v-for="coup in data?.coupons" :key="coup.id">
                <TairoTableCell spaced>
                  <div class="flex items-center">
                    <BaseCheckbox
                      v-model="selected"
                      shape="rounded"
                      class="text-primary-500"
                    />
                  </div>
                </TairoTableCell>
                <TairoTableCell type="stable" data-content="name">
                  {{ coup.name }}
                </TairoTableCell>

                <TairoTableCell type="stable" data-content="code">
                  {{ coup.code }}
                </TairoTableCell>

                <TairoTableCell type="stable" data-content="percentage">
                  {{ coup.percentage }}%
                </TairoTableCell>

                <TairoTableCell type="stable" data-content="valid_from">
                  {{ coup.valid_from }}
                </TairoTableCell>
                <TairoTableCell type="stable" data-content="expiration">
                  {{ coup.expiration }}
                </TairoTableCell>

                <TairoTableCell type="stable" data-content="updatedAt" light>
                  {{ coup.updatedAt }}
                </TairoTableCell>

                <TairoTableCell type="stable" data-content="Status">
                  <BaseTag
                    v-if="coup.isActive === true"
                    color="success"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Enabled
                  </BaseTag>

                  <BaseTag
                    v-else-if="coup.isActive === false"
                    color="danger"
                    flavor="pastel"
                    shape="full"
                    class="font-medium"
                  >
                    Disabled
                  </BaseTag>
                </TairoTableCell>

                <TairoTableCell spaced>
                  <BaseButtonAction muted @click="manage(coup.id)"
                    >Manage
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
  </div>

  <TairoModal
    :open="isOpenCreateCoupon"
    size="lg"
    @close="isOpenCreateCoupon = false"
    footer-align="start"
  >
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          My Coupons
        </h3>

        <BaseButtonClose @click="isOpenCreateCoupon = false" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <TairoFormGroup label="Coupon">
        <div
          v-if="isGenError"
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-12">
            <BaseMessage type="danger" icon style="font-size: smaller"
              >{{ genErrorMsg }}
            </BaseMessage>
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-5">
            <BaseInput
              v-model="coupon.name"
              label="Name"
              type="text"
              placeholder="Coupon Name"
            />
          </div>
          <div class="col-span-12 sm:col-span-6">
            <BaseButtonGroup>
              <BaseInput
                v-model="genValue"
                type="text"
                placeholder="Coupon code"
                label="Code"
              />
              <BaseButtonIcon
                @click="generateRandomCode"
                color="primary"
                flavor="outline"
                shape="curved"
                style="margin-top: 24px"
                data-nui-tooltip-position="down"
                data-nui-tooltip="Auto-Generate a coupon code "
              >
                <Icon name="ph:arrows-clockwise-bold" class="h-5 w-5" />
              </BaseButtonIcon>
            </BaseButtonGroup>
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%; margin-top: 6%"
        >
          <div class="col-span-12 sm:col-span-11">
            <BaseTextarea
              v-model="coupon.details"
              label="Details..."
              shape="rounded"
              placeholder="details..."
              label-float
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-4">
            <BaseInput
              v-model="coupon.stock"
              type="number"
              step="1"
              label="Stock"
            />
          </div>
          <div class="col-span-12 sm:col-span-4">
            <BaseButtonGroup>
              <BaseInput
                v-model="coupon.percentage"
                type="number"
                step="0.01"
                label="Percentage"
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
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-4">
            <BaseInput
              v-model="coupon.valid_from"
              type="date"
              label="Valid from"
              placeholder="yyyy-mm-dd"
              date-format="YYYY-MM-DD 00:00:00"
            />
          </div>
          <div class="col-span-12 sm:col-span-4">
            <BaseInput
              v-model="coupon.expiration"
              type="date"
              label="Expiration"
              placeholder="yyyy-mm-dd"
              date-format="YYYY-MM-DD 00:00:00"
            />
          </div>
        </div>
        <div
          class="grid grid-cols-12 gap-3"
          style="margin-left: 2%; margin-bottom: 2%"
        >
          <div class="col-span-12 sm:col-span-4">
            <BaseSwitchThin v-model="coupon.isPublic" label="Public" />
          </div>
        </div>
      </TairoFormGroup>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="gap-2 p-4 md:p-6">
        <div class="m-2 flex gap-2">
          <BaseButtonIcon
            rounded="full"
            color="muted"
            data-nui-tooltip="Decline"
            class="m-1 text-lg"
            @click="isOpenCreateCoupon = false"
          >
            <Icon name="ph:key-return-duotone" class="size-5" />
          </BaseButtonIcon>
          <BaseButtonIcon
            v-if="!isEditModal"
            rounded="full"
            color="info"
            data-nui-tooltip="Save coupon"
            class="m-1 text-lg"
            @click="create"
          >
            <Icon name="ph:floppy-disk-back-duotone" class="size-5" />
          </BaseButtonIcon>
          <BaseButtonIcon
            v-if="isEditModal"
            rounded="full"
            color="warning"
            data-nui-tooltip="Update coupon"
            class="m-1 text-lg"
            @click="updateCoupon"
          >
            <Icon name="ph:note-pencil-duotone" class="size-5" />
          </BaseButtonIcon>
          <BaseButtonIcon
            v-if="isEditModal"
            rounded="full"
            color="danger"
            data-nui-tooltip="Delete coupon"
            class="m-1 text-lg"
            @click="deleteCoupon(coupon.id as any)"
          >
            <Icon name="ph:trash-duotone" class="size-5" />
          </BaseButtonIcon>
        </div>
      </div>
    </template>
  </TairoModal>
</template>
<style scoped>
.table-props {
  min-height: 250px;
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
