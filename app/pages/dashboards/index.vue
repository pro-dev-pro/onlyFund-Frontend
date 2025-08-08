<script setup lang="ts">
import useUser from '~/composables/user/useUser'
import '~/scripts/zoho-script'
import { Users } from '~/types/Users'
import type { DashboardAffPurchase } from '~/types/dashboard'
import { DashboardAffStats, DashboardStats } from '~/types/dashboard'
import { UserInfo } from '~/types/userInfo'

definePageMeta({
  title: 'Onlyfunds - Dashboard',
  preview: {
    title: 'Personal Dashboard',
    description: 'For personal usage and reports',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-personal-1.png',
    srcDark: '/img/screens/dashboards-personal-1-dark.png',
    order: 1,
  },
  middleware: ['already-auth'],
})
const authUserStore = authUser()
const userInfo = ref<UserInfo>(new UserInfo())
onBeforeMount(() => {
  userInfo.value = authUserStore.getUserInfoCookie().userInfo
})

userInfo.value =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const {
  getUsersbyUsername,
  getDashboardStats,
  getDashboarAffStats,
  getUserAvatar,
  getDashboarAffPurchaseStats,
} = useUser()
let users = new Users()
const dashboarStats = ref<DashboardStats>(new DashboardStats())
const dashboardAffStats = ref<DashboardAffStats>(new DashboardAffStats())
const dashboardAffPurchase = ref<DashboardAffPurchase[]>([])

users = await getUsersbyUsername(userInfo.value.username)
dashboarStats.value = await getDashboardStats(users.username)
dashboardAffPurchase.value = await getDashboarAffPurchaseStats(users.username)
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-8 flex flex-col justify-between md:flex-row md:items-center">
      <div
        class="ltablet:max-w-full flex max-w-[425px] flex-col items-center gap-4 text-center md:flex-row md:text-left lg:max-w-full"
      >
        <BaseAvatar
          :src="userInfo.picture ? getUserAvatar(userInfo) : '/img/avatars/8.svg'"
          size="lg"
        />
        <div>
          <BaseHeading
            as="h2"
            size="xl"
            weight="light"
            lead="tight"
            class="text-muted-800 dark:text-white"
          >
            <span>Welcome back, {{ userInfo?.name }}</span>
          </BaseHeading>
          <BaseParagraph>
            <span class="text-muted-500"> Happy to see you again. </span>
          </BaseParagraph>
        </div>
      </div>
      <div
        class="mt-4 flex items-center justify-center gap-2 md:mt-0 md:justify-start"
      >
        <BaseButton color="primary" href="/dashboards/credentials">
          <span>View Trading Accounts</span>
        </BaseButton>
      </div>
    </div>

    <CreateChallenge />
    <br />
    <!-- Grid -->
    <div class="grid grid-cols-12 gap-6">
      <!-- Quick stats -->
      <div class="ltablet:col-span-6 col-span-12 lg:col-span-6">
        <BaseCard class="h-full w-full p-6" v-if="users.referral_permision">
          <div class="mb-6">
            <BaseHeading
              as="h3"
              size="md"
              weight="semibold"
              lead="tight"
              class="text-muted-800 dark:text-white"
            >
              <span>Your Affiliate Stats</span>
            </BaseHeading>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-primary-100 text-primary-500 dark:bg-primary-500/20 dark:text-primary-400 dark:border-primary-500 dark:border-2"
                shape="full"
              >
                <Icon name="bi:diagram-2-fill" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Total Sales: </span
                  ><br />
                  <strong>
                    {{ formatPrice(users.totalAmount) }}
                  </strong>
                </BaseParagraph>
              </div>
            </div>
            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-amber-100 text-amber-500 dark:border-2 dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-400"
                shape="full"
              >
                <Icon name="bi:currency-dollar" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Total Order Sold: </span
                  ><br />
                  <strong>
                    {{ users.totalOrders }}
                  </strong>
                </BaseParagraph>
              </div>
            </div>

            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-green-100 text-green-500 dark:border-2 dark:border-green-500 dark:bg-green-500/20 dark:text-green-400"
                shape="full"
              >
                <Icon name="bi:lightbulb-fill" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Sales of the Month: </span
                  ><br />
                  <strong>
                    {{ formatPrice(users.monthlyAmount) }}
                  </strong>
                </BaseParagraph>
              </div>
            </div>

            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-indigo-100 text-indigo-500 dark:border-2 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-400"
                shape="full"
              >
                <Icon name="ph:bank-duotone" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Total balance </span
                  ><br />
                  <strong>
                    {{ formatPrice(users.pendingpayment) }}
                  </strong>
                </BaseParagraph>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
      <div class="ltablet:col-span-6 col-span-12 lg:col-span-6">
        <!-- Widget -->
        <BaseCard shape="curved" class="p-4" v-if="users.referral_permision">
          <!-- Title -->
          <div class="mb-8 flex items-center justify-between">
            <BaseHeading
              as="h3"
              size="md"
              weight="semibold"
              lead="tight"
              class="text-muted-800 dark:text-white"
            >
              <span>Your Latest Affiliate Purchases</span>
            </BaseHeading>
            <NuxtLink
              to="/dashboards/affiliates"
              class="bg-muted-100 hover:bg-muted-200 dark:bg-muted-700 dark:hover:bg-muted-900 text-primary-500 rounded-lg px-4 py-2 font-sans text-sm font-medium underline-offset-4 transition-colors duration-300 hover:underline"
            >
              View All
            </NuxtLink>
          </div>
          <UserList :user-pruchase-list="dashboardAffPurchase" />
        </BaseCard>
      </div>
      <!--Trading Stats -->
      <!-- Quick stats -->
      <div class="ltablet:col-span-12 col-span-12 lg:col-span-12">
        <BaseCard class="p-6">
          <div class="mb-11">
            <BaseHeading
              as="h3"
              size="md"
              weight="semibold"
              lead="tight"
              class="text-muted-800 dark:text-white"
            >
              <span>Your Trading Stats</span>
            </BaseHeading>
          </div>
          <div class="grid gap-4 md:grid-cols-2">
            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-primary-100 text-primary-500 dark:bg-primary-500/20 dark:text-primary-400 dark:border-primary-500 dark:border-2"
                shape="full"
              >
                <Icon name="ph:nut-duotone" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                  <span>${{ dashboarStats.monthWithdrawal }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    in trading withdrawals this month
                  </span>
                </BaseParagraph>
              </div>
            </div>
            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-amber-100 text-amber-500 dark:border-2 dark:border-amber-500 dark:bg-amber-500/20 dark:text-amber-400"
                shape="full"
              >
                <Icon name="ph:handshake-duotone" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                  <span>{{ dashboarStats.funded }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Active Funded Accounts
                  </span>
                </BaseParagraph>
              </div>
            </div>
            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-green-100 text-green-500 dark:border-2 dark:border-green-500 dark:bg-green-500/20 dark:text-green-400"
                shape="full"
              >
                <Icon name="ph:sketch-logo-duotone" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                  <span>${{ dashboarStats.pendingWithdrawal }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Pending Approval Withdrawals
                  </span>
                </BaseParagraph>
              </div>
            </div>
            <!-- Grid item -->
            <div
              class="bg-muted-100/80 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-indigo-100 text-indigo-500 dark:border-2 dark:border-indigo-500 dark:bg-indigo-500/20 dark:text-indigo-400"
                shape="full"
              >
                <Icon name="svg-spinners:wind-toy" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                  <span>${{ dashboarStats.totalWithdrawal }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Total Trading Withdrawals
                  </span>
                </BaseParagraph>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
    </div>
  </div>
</template>
