<script setup lang="ts">
import { computed, ref } from 'vue'
import { useHiddenLinkGroup } from '~/composables/hiddenLinkGroup/useHiddenLinkGroup'
import usePackages from '~/composables/packages/usePackages'
import useUser from '~/composables/user/useUser'
import type { MyAffiliatesList } from '~/types/Affiliates'
import { Tier } from '~/types/Commission'
import type { PackagesList } from '~/types/Packages'
import { UserInfo } from '~/types/userInfo'

definePageMeta({
  title: 'My Affiliate Commissions',
  preview: {
    title: 'My Affiliate Commissions',
    description: 'For affiliate commissions views',
    categories: ['layouts', 'lists'],
    src: '/img/screens/layouts-table-list-1.png',
    srcDark: '/img/screens/layouts-table-list-1-dark.png',
  },
})

const authUserStore = authUser()

const userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const {
  getMyAffiliateList,
  getMyAffiliateStat,
  getUsersbyId,
  getUsersbyUsername,
  getPayoutDays,
} = useUser()

const toaster = useToaster()
const {
  getAllPackagesList,
  filterPackagesByPublicStatus,
  buildHiddenPackageUrl,
} = usePackages()

const { getGroupMemberships } = useHiddenLinkGroup()

const hiddenPackages = ref<PackagesList[]>([])
const myAffiliateStat = await getMyAffiliateStat(userInfo.loginId)

const user = await getUsersbyUsername(userInfo.username)

const tier = ref<Tier>(new Tier())
const userPayday = await getPayoutDays(userInfo.loginId as any)
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const fromFilter = ref()
const toFilter = ref()
const perPage = ref(10)

const data = ref()

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})
// TODO: move this to an util function
function filterData(
  affiliates: MyAffiliatesList[],
  filter: string,
  page: number,
  perPage: number,
) {
  console.log('Affiliates:', affiliates)
  console.log('Filter:', filter)
  console.log('Page:', page)
  console.log('Per Page:', perPage)

  if (!Array.isArray(affiliates)) {
    console.error('Expected affiliates to be an array but got:', affiliates)
    return []
  }

  let offset = (page - 1) * perPage
  if (!filter) {
    let list = affiliates.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = affiliates
    .filter((i) => {
      return [i.customer, i.mail].some((i) => i?.match(filterRe))
    })
    .slice(offset, offset + perPage)
  return filtered as MyAffiliatesList[]
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getMyAffiliateList(userInfo.loginId)

  return {
    total: list.length,
    affiliates: filterData(list, filter, page, perPage),
  }
}

/* const defineEventHandlerFiltered = async (x: any, from: Date, to: Date) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '5', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = []//await getMyAffiliateListFiltered(userInfo.username, from, to)
  return {
    total: list.length,
    affiliates: filterData(list, filter, page, perPage),
  }
} */

data.value = await defineEventHandler(query)
console.log(data.value)

const isAllVisibleSelected = computed(() => {
  return selected.value.length === data.value.total
})

function toggleAllVisibleSelection() {
  if (isAllVisibleSelected.value) {
    selected.value = []
  } else {
    selected.value = data.value.affiliates.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.affiliates.map((item: any) => item.id) ?? []
}

const selected = ref<number[]>([])

const config = useRuntimeConfig()
const url_signup = ref(
  `${config.public.propfirmdash}/auth/signup?referred=${userInfo.username}`,
)
const url_orders = ref(
  `${config.public.propfirmdash}/orders?referred=${userInfo.username}`,
)

const handleCopyToClipboard = async (textToCopy: string) => {
  await copyToClipboard(textToCopy)
  toaster.clearAll()
  toaster.show({
    title: 'Success',
    message: `Copied!`,
    color: 'success',
    icon: 'ph:check',
    closable: true,
  })
}

//Get all the packages and find the hidden ones only
hiddenPackages.value = await getGroupMemberships(user.hiddenLinkGroupId)
// function manage(id: string) {}
watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
</script>
<template>
  <div>
    <!-- Grid -->
    <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      <!-- Tile -->
      <div class="">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Total in Sales</span>
            </BaseHeading>
            <Icon
              name="ph:shopping-cart-duotone"
              class="h-7 w-7 text-teal-500"
            />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ formatPrice(myAffiliateStat.totalAmount) }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>

      <!-- Tile -->
      <div class="">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Total Orders Sold</span>
            </BaseHeading>
            <Icon name="ph:package-duotone" class="h-7 w-7 text-sky-500" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ myAffiliateStat.totalOrders }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Total Paid in Commissions</span>
            </BaseHeading>
            <Icon name="ph:money-duotone" class="h-7 w-7 text-indigo-500" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ formatPrice(myAffiliateStat.totalCommissionEarned) }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>
      <!-- Tile -->
      <div class="">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Sales Before Cut</span>
            </BaseHeading>
            <Icon
              name="ph:shopping-cart-simple-duotone"
              class="h-7 w-7 text-purple-500"
            />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ formatPrice(myAffiliateStat.monthlyAmount) }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>
      <div class="">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Orders Before Cut</span>
            </BaseHeading>
            <Icon
              name="ph:codesandbox-logo-duotone"
              class="h-7 w-7 text-fuchsia-500"
            />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ myAffiliateStat.monthlyOrders }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>
      <div class="">
        <BaseCard class="p-6">
          <div class="flex items-center justify-between">
            <BaseHeading
              as="h4"
              size="sm"
              weight="medium"
              lead="tight"
              class="text-muted-400 mb-1"
            >
              <span>Available for Withdrawal</span>
            </BaseHeading>
            <Icon name="ph:wallet-duotone" class="h-7 w-7 text-yellow-500" />
          </div>
          <div class="flex items-center justify-between gap-6 pt-4">
            <div class="grow">
              <span
                class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold"
              >
                {{ formatPrice(myAffiliateStat.pendingpayment) }}
              </span>
            </div>
          </div>
        </BaseCard>
      </div>
    </div>
    <div class="container mx-auto">
      <center>
        <br />

        <div class="flex flex-wrap justify-center gap-4 md:py-5">
          <div>
            <h3>Your Affiliate Username</h3>
            <button
              class="btn mb-3"
              type="button"
              id="copyButton"
              @click="handleCopyToClipboard(userInfo.username!)"
            >
              <BaseInput
                color-focus
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                :placeholder="userInfo.username"
                shape="rounded"
                type="text"
                :value="userInfo.username"
                icon="ph:copy-duotone"
              />
            </button>
          </div>
          <div>
            <h3>Affiliate Link - Signup Page</h3>
            <button
              class="btn mb-3"
              type="button"
              id="copyButton"
              @click="handleCopyToClipboard(url_signup)"
            >
              <BaseInput
                color-focus
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                :placeholder="url_signup"
                shape="rounded"
                type="text"
                :value="url_signup"
                icon="ph:copy-duotone"
              />
            </button>
          </div>
          <div>
            <h3>Affiliate Link - Order Page</h3>
            <button
              class="btn mb-3"
              type="button"
              id="copyButton"
              @click="handleCopyToClipboard(url_orders)"
            >
              <BaseInput
                color-focus
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                :placeholder="url_orders"
                shape="rounded"
                type="text"
                :value="url_orders"
                icon="ph:copy-duotone"
              />
            </button>
          </div>
          <!-- <div>
            <h3>Hidden Packages Links</h3>
            <BaseInput icon="ph:copy-douton" value="test" />
          </div> -->
          <div>
            <h3>Next Payment Day</h3>
            <button class="btn mb-3" type="button">
              <BaseInput
                color-focus
                disabled
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                placeholder="days"
                shape="rounded"
                type="text"
                :value="userPayday"
                icon="ph:money-wavy-duotone"
              />
            </button>
          </div>
        </div>
        <div class="w-full" v-if="user.showHiddenPackages">
          <h3 class="text-left py-2">Affiliate Links - Hidden Packages</h3>

          <TairoTable>
            <template #header>
              <TairoTableHeading spaced> Package Name </TairoTableHeading>
              <TairoTableHeading spaced> Affiliate Link </TairoTableHeading>
            </template>
            <TairoTableRow
              v-for="hiddenPackage in hiddenPackages"
              :key="hiddenPackage.id"
            >
              <TairoTableCell spaced>
                <p class="text-balance">{{ hiddenPackage.name }}</p>
              </TairoTableCell>
              <TairoTableCell spaced>
                <button
                  @click="
                    handleCopyToClipboard(
                      buildHiddenPackageUrl(
                        config.public.propfirmdash,
                        userInfo.username!,
                        hiddenPackage.membershipTypeId!,
                      ),
                    )
                  "
                  class="w-full"
                >
                  <BaseInput
                    color-focus
                    :value="
                      buildHiddenPackageUrl(
                        config.public.propfirmdash,
                        userInfo.username!,
                        hiddenPackage.membershipTypeId!,
                      )
                    "
                    shape="rounded"
                    icon="ph:copy-duotone"
                    type="text"
                  />
                </button>
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>

          <!-- <div v-for="hiddenPackage in hiddenPackages" :key="hiddenPackage.id">
            <button @click="copyToClipboard('Test Copy')">
              <BaseInput
                color-focus
                :value="hiddenPackage.name"
                shape="rounded"
                icon="ph:copy-duotone"
                type="text"
                disabled
              />
            </button>
          </div> -->
        </div>

        <!-- <div class=" flex-wrap">
          <div
            class="ptablet:col-span-6 col-span-12 mb-6 flex flex-auto flex-col items-center sm:col-span-3"
          >
            <h3>Your Affiliate Username</h3>
            <button
              class="btn mb-3"
              type="button"
              id="copyButton"
              @click="copyToClipboardCode(userInfo.username)"
            >
              <BaseInput
                color-focus
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                :placeholder="userInfo.username"
                shape="rounded"
                type="text"
                :value="userInfo.username"
                icon="ph:copy-duotone"
              />
            </button>
          </div>
          <div
            class="ptablet:col-span-6 col-span-12 mb-6 flex flex-auto flex-col items-center sm:col-span-3"
          >
            <h3>Affiliate Link - Signup Page</h3>
            <button
              class="btn mb-3"
              type="button"
              id="copyButton"
              @click="copyToClipboardoOrderSignup(url_signup)"
            >
              <BaseInput
                color-focus
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                :placeholder="url_signup"
                shape="rounded"
                type="text"
                :value="url_signup"
                icon="ph:copy-duotone"
              />
            </button>
          </div>
          <div
            class="ptablet:col-span-6 col-span-12 mb-6 flex flex-auto flex-col items-center sm:col-span-3"
          >
            <h3>Affiliate Link - Order Page</h3>
            <button
              class="btn mb-3"
              type="button"
              id="copyButton"
              @click="copyToClipboardoOrder(url_orders)"
            >
              <BaseInput
                color-focus
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                :placeholder="url_orders"
                shape="rounded"
                type="text"
                :value="url_orders"
                icon="ph:copy-duotone"
              />
            </button>
          </div>
          <div>
            <h3>Hidden Packages Links</h3>
            <BaseInput icon="ph:copy-douton" value="test" />
          </div>
          <div
            class="ptablet:col-span-6 col-span-12 mb-6 flex flex-auto flex-col items-center sm:col-span-3"
          >
            <h3>Next Payment Day</h3>
            <button class="btn mb-3" type="button">
              <BaseInput
                color-focus
                disabled
                class="dark:placeholder:!text-primary-300 placeholder:!text-black"
                placeholder="days"
                shape="rounded"
                type="text"
                :value="userPayday"
                icon="ph:money-wavy-duotone"
              />
            </button>
          </div>
        </div> -->
      </center>
    </div>
  </div>

  <div>
    <TairoContentWrapper>
      <template #left>
        <BaseInput
          v-model="filter"
          class="!text-primary-800 dark:!text-primary-300"
          color-focus
          icon="lucide:search"
          placeholder="Filter users..."
        />
        <BaseInput
          class="mb-5"
          color-focus
          v-model="fromFilter"
          type="date"
          label="From"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />
        <BaseInput
          class="mb-5"
          color-focus
          v-model="toFilter"
          type="date"
          label="To"
          placeholder="yyyy-mm-dd"
          date-format="YYYY-MM-DD 00:00:00"
        />

        <BaseButtonIcon rounded="sm">
          <Icon name="ph:funnel-duotone" class="size-7 me-1" />
        </BaseButtonIcon>
      </template>

      <template #right>
        <BaseButton color="primary" class="md:w-43 w-full">
          <span>Request Aff. Withdrawal</span>
        </BaseButton>
        <BaseSelect
          v-model="perPage"
          label=""
          :classes="{
            wrapper: 'w-full sm:w-43',
          }"
        >
          <option :value="10">10 per page</option>
          <option :value="25">25 per page</option>
          <option :value="50">50 per page</option>
          <option :value="100">100 per page</option>
        </BaseSelect>
      </template>
      <div>
        <div class="w-full">
          <TairoTable shape="rounded">
            <template #header>
              <TairoTableHeading uppercase spaced>Order ID</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Item</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Account Size</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Total</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Customer</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Paid Percentage</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Commission</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Level</TairoTableHeading>
              <TairoTableHeading uppercase spaced
                >Transaction ID</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Date</TairoTableHeading>
            </template>
            <TairoTableRow
              v-for="item in data.affiliates"
              :key="item.transactionId"
            >
              <TairoTableCell spaced>
                {{ item.orderId }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.items }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ formatPrice(item.accountSize) }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ formatPrice(item.total) }}
              </TairoTableCell>
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <div class="ms-3 leading-none">
                    <h4 class="font-sans text-sm font-medium">
                      {{ item.customerUsername }}
                    </h4>
                    <!-- <p class="text-muted-400 font-sans text-xs">
                      {{ item.customer_mail }}
                    </p> -->
                  </div>
                </div>
              </TairoTableCell>
              <TairoTableCell spaced> {{ item.percentage }}% </TairoTableCell>
              <TairoTableCell spaced>
                {{ formatPrice(item.commission) }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.level }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.transactionId }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ item.orderDate }}
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
          <div v-if="data?.total === 0">
            <BasePlaceholderPage
              title="No matching results"
              subtitle="Looks like we couldn't find your affiliateOrders."
            >
              <template #image>
                <img
                  class="block dark:hidden"
                  src="/img/illustrations/placeholders/flat/placeholder-search-4.svg"
                  alt="Placeholder image"
                />
                <img
                  class="hidden dark:block"
                  src="/img/illustrations/placeholders/flat/placeholder-search-4-dark.svg"
                  alt="Placeholder image"
                />
              </template>
            </BasePlaceholderPage>
          </div>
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
    </TairoContentWrapper>
  </div>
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
.numberAlign {
  text-align: right;
}
</style>
