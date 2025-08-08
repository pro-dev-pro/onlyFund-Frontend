<script setup lang="ts">
import useOrder from '~/composables/order/useOrder'
import useTickets from '~/composables/tickets/useTickets'
import useUser from '~/composables/user/useUser'
import type { TopRatedProduct } from '~/types/AdminStat'
import { AdminStatOrder, AdminStatUser } from '~/types/AdminStat'
import type { Order } from '~/types/Order'
import type { Tickets } from '~/types/Tickets'
import { UserInfo } from '~/types/userInfo'
import { formatPrice } from '~/utils/format-currency'

import {
  TICKET_CANCELED,
  TICKET_COMPLETED,
  TICKET_DRAFT,
  TICKET_IN_EVALUATION,
  TICKET_IN_PROGRESS,
} from '~/types/globalConstants'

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

const { getAdminStat, getUserAvatar } = useUser()
const { getAdminStatOrder, getLastOpenOrders, getTopRatedProduct } = useOrder()
const { getOpenTickets } = useTickets()

userInfo.value =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const adminStat = ref<AdminStatUser>(new AdminStatUser())
adminStat.value = await getAdminStat()

const adminStatOrder = ref<AdminStatOrder>(new AdminStatOrder())
adminStatOrder.value = await getAdminStatOrder()

const adminTickets = ref<Tickets[]>([])
adminTickets.value = await getOpenTickets()

const lastOpenOrders = ref<Order[]>([])
lastOpenOrders.value = await getLastOpenOrders()

const topRatedProduct = ref<TopRatedProduct[]>([])
topRatedProduct.value = await getTopRatedProduct()
</script>

<template>
  <div>
    <!-- Header -->
    <div class="mb-8 flex flex-col justify-between md:flex-row md:items-center">
      <div
        class="ltablet:max-w-full flex max-w-[425px] flex-col items-center gap-4 text-center md:flex-row md:text-left lg:max-w-full"
      >
        <BaseAvatar :src="getUserAvatar(userInfo)" size="lg" />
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
            <span class="dark:text-white"> Happy to see you again. </span>
          </BaseParagraph>
        </div>
      </div>
    </div>

    <!-- Grid -->
    <div class="grid grid-cols-12 gap-6">
      <!-- Quick stats -->
      <div class="ltablet:col-span-6 col-span-12 md:col-span-12">
        <div class="mb-6">
          <BaseHeading
            as="h3"
            size="md"
            weight="semibold"
            lead="tight"
            class="text-black-800 dark:text-white"
          >
            <span>Prop Firm Stats</span>
          </BaseHeading>
        </div>
        <BaseCard class="p-5 my-8">
          <div class="grid gap-4 md:grid-cols-2">
            <!-- Grid item -->
            <div
              class="bg-muted-100 dark:bg-muted-700 flex items-center gap-2 rounded-md px-5 py-10"
            >
              <BaseIconBox
                size="md"
                class="bg-primary-100 text-primary-500 dark:text-primary-400 dark:border-primary-500 border-2"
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
                  <span>{{
                    formatPrice(adminStatOrder.month_sum as any)
                  }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    in Sales this month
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
                class="bg-primary-100 text-primary-500 dark:text-primary-400 dark:border-primary-500 border-2"
                shape="full"
              >
                <Icon name="ph:user-duotone" class="h-5 w-5" />
              </BaseIconBox>
              <div>
                <BaseHeading
                  as="h2"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                  <span>{{ adminStat.registered }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Users Registered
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
                class="bg-primary-100 text-primary-500 dark:text-primary-400 dark:border-primary-500 border-2"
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
                  <span>{{
                    formatPrice(adminStatOrder.today_sum as any)
                  }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Earned today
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
                class="bg-primary-100 text-primary-500 dark:text-primary-400 dark:border-primary-500 border-2"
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
                  <span>{{
                    formatPrice(adminStat.total_comission as any)
                  }}</span>
                </BaseHeading>
                <BaseParagraph size="sm">
                  <span class="text-muted-500 dark:text-muted-400">
                    Total earned Commissions
                  </span>
                </BaseParagraph>
              </div>
            </div>
          </div>
        </BaseCard>
        <BaseCard class="p-5 my-8">
          <BaseHeading
            as="h6"
            size="md"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mt-2 dark:text-white"
          >
            <span>Total per Challenges Created</span>
          </BaseHeading>
          <div class="grid grid-cols-12 gap-3">
            <div
              class="bg-muted-100/80 dark:bg-muted-700 col-span-12 mt-2 rounded-md p-2 sm:col-span-4"
              v-for="rated in topRatedProduct"
              :key="rated.item"
            >
              <div class="text-center">
                <BaseHeading
                  as="h4"
                  size="md"
                  weight="semibold"
                  lead="tight"
                  class="text-muted-800 dark:text-white"
                >
                  <span>{{ rated.quantity }}</span>
                </BaseHeading>
                <BaseParagraph size="xs">
                  <span class="text-muted-500 dark:text-muted-400">
                    {{ rated.item }}
                  </span>
                </BaseParagraph>
              </div>
            </div>
          </div>
        </BaseCard>
      </div>
      <div v-if="false" class="ltablet:col-span-6 col-span-12 lg:col-span-6">
        <!-- Widget -->
        <BaseCard shape="curved" class="p-4">
          <!-- Title -->
          <div class="mb-8 flex items-center justify-between">
            <BaseHeading
              as="h3"
              size="md"
              weight="semibold"
              lead="tight"
              class="text-muted-800 dark:text-white"
            >
              <span>Recent Open Tickets</span>
            </BaseHeading>
            <NuxtLink
              to="/admin/tickets"
              class="bg-muted-100 hover:bg-muted-200 dark:bg-muted-700 dark:hover:bg-muted-900 text-primary-500 rounded-lg px-4 py-2 font-sans text-sm font-medium underline-offset-4 transition-colors duration-300 hover:underline"
            >
              View All
            </NuxtLink>
          </div>
          <template v-if="adminTickets.length == 0">
            <div class="mx-auto w-full">
              <div class="my-1 text-center">
                <BaseText size="sm" class="text-muted-400"
                  >0 results for "Open Tickets"</BaseText
                >
              </div>
              <div>
                <BasePlaceholderPage
                  title="No matching results"
                  subtitle="Looks like we couldn't find any open ticket"
                >
                  <template #image>
                    <img
                      class="block dark:hidden"
                      style="
                        margin-left: 25%;
                        display: flex-row;
                        width: 150px;
                        height: 150px;
                      "
                      src="/img/illustrations/placeholders/flat/placeholder-search-4.svg"
                      alt="Placeholder image"
                    />
                    <img
                      class="hidden dark:block"
                      style="
                        margin-left: 25%;
                        display: flex-row;
                        width: 150px;
                        height: 150px;
                      "
                      src="/img/illustrations/placeholders/flat/placeholder-search-4-dark.svg"
                      alt="Placeholder image"
                    />
                  </template>
                </BasePlaceholderPage>
              </div>
            </div>
          </template>
          <template v-if="adminTickets.length != 0">
            <TairoTable rounded="none">
              <template #header>
                <TairoTableHeading uppercase class="text-center"
                  >Colaborator</TairoTableHeading
                >
                <TairoTableHeading uppercase class="text-center"
                  >Subject</TairoTableHeading
                >
                <TairoTableHeading uppercase class="text-center"
                  >Type</TairoTableHeading
                >
                <TairoTableHeading uppercase class="text-center"
                  >Status</TairoTableHeading
                >
                <TairoTableHeading uppercase class="text-center"
                  >Date</TairoTableHeading
                >
              </template>

              <TairoTableRow v-for="tickets in adminTickets" :key="tickets.id">
                <TairoTableCell class="p-4">
                  <div class="flex items-center">
                    {{ tickets.userName }}
                  </div>
                </TairoTableCell>
                <TairoTableCell class="p-4">
                  <div class="flex items-center">
                    {{ tickets.subject }}
                  </div>
                </TairoTableCell>
                <TairoTableCell class="p-4">
                  <div class="flex items-center">
                    {{ tickets.ticketType }}
                  </div>
                </TairoTableCell>
                <TairoTableCell class="p-4">
                  <div class="flex items-center">
                    <BaseTag
                      v-if="tickets.ticketStatus === TICKET_DRAFT"
                      color="info"
                      variant="pastel"
                      rounded="full"
                      class="font-medium"
                    >
                      Draft
                    </BaseTag>
                    <BaseTag
                      v-if="tickets.ticketStatus === TICKET_IN_PROGRESS"
                      color="success"
                      variant="pastel"
                      rounded="full"
                      class="font-medium"
                    >
                      In Progress
                    </BaseTag>
                    <BaseTag
                      v-if="tickets.ticketStatus === TICKET_IN_EVALUATION"
                      color="warning"
                      variant="pastel"
                      rounded="full"
                      class="font-medium"
                    >
                      Evaluation
                    </BaseTag>
                    <BaseTag
                      v-if="tickets.ticketStatus === TICKET_CANCELED"
                      color="danger"
                      variant="pastel"
                      rounded="full"
                      class="font-medium"
                    >
                      Canceled
                    </BaseTag>
                    <BaseTag
                      v-if="tickets.ticketStatus === TICKET_COMPLETED"
                      color="primary"
                      variant="pastel"
                      rounded="full"
                      class="font-medium"
                    >
                      Completed
                    </BaseTag>
                  </div>
                </TairoTableCell>
                <TairoTableCell class="p-4">
                  <div class="flex items-center">
                    {{ tickets.createdAt }}
                  </div>
                </TairoTableCell>
              </TairoTableRow>
            </TairoTable>
          </template>
        </BaseCard>
      </div>
      <!--Trading Stats -->
      <!-- Quick stats -->
      <div class="ltablet:col-span-12 col-span-12 lg:col-span-12">
        <div class="mb-8 flex items-center justify-between">
          <BaseHeading
            as="h3"
            size="md"
            weight="semibold"
            lead="tight"
            class="text-muted-800 dark:text-white"
          >
            <span>Last Orders</span>
          </BaseHeading>
          <NuxtLink
            to="/admin/orders"
            class="bg-muted-100 hover:bg-muted-200 dark:bg-muted-700 dark:hover:bg-muted-900 text-primary-500 rounded-lg px-4 py-2 font-sans text-sm font-medium underline-offset-4 transition-colors duration-300 hover:underline"
          >
            View All
          </NuxtLink>
        </div>
        <template v-if="lastOpenOrders.length == 0">
          <div class="mx-auto w-full">
            <div class="my-1 text-center">
              <BaseText size="sm" class="text-muted-400"
                >0 results for "Orders"</BaseText
              >
            </div>
            <div>
              <BasePlaceholderPage
                title="No matching results"
                subtitle="Looks like we couldn't find any Orders"
              >
                <template #image>
                  <img
                    class="dark:hidden"
                    style="
                      margin-left: 25%;
                      display: flex-row;
                      width: 150px;
                      height: 150px;
                    "
                    src="/img/illustrations/placeholders/flat/placeholder-search-4.svg"
                    alt="Placeholder image"
                  />
                  <img
                    class="dark:block"
                    style="
                      margin-left: 25%;
                      display: flex-row;
                      width: 150px;
                      height: 150px;
                    "
                    src="/img/illustrations/placeholders/flat/placeholder-search-4-dark.svg"
                    alt="Placeholder image"
                  />
                </template>
              </BasePlaceholderPage>
            </div>
          </div>
        </template>
        <template v-if="lastOpenOrders.length != 0">
          <TairoTable rounded="none">
            <template #header>
              <TairoTableHeading uppercase class="text-center"
                >Id</TairoTableHeading
              >
              <TairoTableHeading uppercase class="text-center"
                >Type</TairoTableHeading
              >
              <TairoTableHeading uppercase class="text-center"
                >Item</TairoTableHeading
              >
              <TairoTableHeading uppercase class="text-center"
                >Payment Method</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>Unit Price</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Discount</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Tax</TairoTableHeading>
              <TairoTableHeading uppercase class="text-center"
                >Total</TairoTableHeading
              >
              <TairoTableHeading uppercase class="text-center"
                >Status</TairoTableHeading
              >
              <TairoTableHeading uppercase class="text-center"
                >Date</TairoTableHeading
              >
            </template>

            <TairoTableRow v-for="order in lastOpenOrders" :key="order.id">
              <TairoTableCell>
                <div class="text-center">
                  {{ order.trasactionId }}
                </div>
              </TairoTableCell>
              <TairoTableCell>
                <div class="text-center">
                  {{ order.orderType }}
                </div>
              </TairoTableCell>
              <TairoTableCell>
                <div class="text-center">
                  {{ order.items }}
                </div>
              </TairoTableCell>
              <TairoTableCell>
                <div class="text-center">
                  {{ order.paymentMethod }}
                </div>
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ order.unitPrice }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ order.discount }}
              </TairoTableCell>
              <TairoTableCell spaced>
                {{ order.tax }}
              </TairoTableCell>
              <TairoTableCell>
                <div class="text-center">
                  {{ order.total }}
                </div>
              </TairoTableCell>
              <TairoTableCell>
                <div class="text-center">
                  <BaseTag
                    v-if="order.orderStatus === 'pending'"
                    color="warning"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Pending
                  </BaseTag>
                  <BaseTag
                    v-if="order.orderStatus === 'completed'"
                    color="success"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Paid
                  </BaseTag>
                  <BaseTag
                    v-if="order.orderStatus === 'canceled'"
                    color="danger"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Canceled
                  </BaseTag>
                </div>
              </TairoTableCell>
              <TairoTableCell>
                <div class="text-center">
                  {{ order.createdAt }}
                </div>
              </TairoTableCell>
            </TairoTableRow>
          </TairoTable>
        </template>
      </div>
    </div>
  </div>
</template>
