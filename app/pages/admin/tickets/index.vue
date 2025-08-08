<!-- eslint-disable prettier-vue/prettier -->

<script setup lang="ts">
import useTickets from '~/composables/tickets/useTickets';
import type { TicketDashboard } from '~/types/TicketDashboard';
import { UserInfo } from '~/types/userInfo';

definePageMeta({
  title: 'Tickets',
  preview: {
    title: 'Tickets',
    description: 'Support Ticket System',
    categories: ['dashboards'],
    src: '/img/screens/dashboards-company.png',
    srcDark: '/img/screens/dashboards-company-dark.png',
    order: 11,
  },
})

const authUserStore = authUser()

let userInfo: UserInfo =
  authUserStore.user_info != undefined
    ? authUserStore.user_info.userInfo
    : new UserInfo()

const { getTicketStat } = useTickets()
const ticketDashboard: TicketDashboard = await getTicketStat(userInfo.username)

</script>

<template>
  <div class="relative overflow-hidden">
    <div class="flex flex-col gap-6">
      <!-- Header -->
      <BaseCard class="p-6">
        <div
          class="xs:divide-y divide-muted-200 dark:divide-muted-700 flex w-full flex-col items-center sm:flex-row sm:divide-x">
          <!-- Item -->
          <div class="flex-1">
            <div class="flex flex-col p-4 text-center sm:py-0">
              <Icon name="ph:pencil-simple-duotone" class="text-primary-500 size-8 mx-auto" />
              <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
                {{ ticketDashboard.stats?.draft }}
              </h4>
              <p class="text-muted-400 font-sans text-sm">New</p>
            </div>
          </div>
          <!-- Item -->
          <div class="flex-1">
            <div class="flex flex-col p-4 text-center sm:py-0">
              <Icon name="ph:ticket-duotone" class="text-primary-500 size-8 mx-auto" />
              <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
                {{ ticketDashboard.stats?.inprogress }}
              </h4>
              <p class="text-muted-400 font-sans text-sm">On Going</p>
            </div>
          </div>
          <!-- Item -->
          <div class="flex-1">
            <div class="flex flex-col p-4 text-center sm:py-0">
              <Icon name="ph:briefcase-duotone" class="text-primary-500 size-8 mx-auto" />
              <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
                {{ ticketDashboard.stats?.completed }}
              </h4>
              <p class="text-muted-400 font-sans text-sm">Completed</p>
            </div>
          </div>
          <div class="flex-1">
            <div class="flex flex-col p-4 text-center sm:py-0">
              <Icon name="ph:x-circle-duotone" class="text-primary-500 size-8 mx-auto" />
              <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
                {{ ticketDashboard.stats?.canceled }}
              </h4>
              <p class="text-muted-400 font-sans text-sm">Canceled</p>
            </div>
          </div>
        </div>
      </BaseCard>
      <!-- Grid -->
      <div class="grid grid-cols-12 gap-6">
        <!-- Widget -->
        <div class="ptablet:col-span-6 col-span-12 sm:col-span-4">
          <BaseCard class="p-6">
            <ChartAreaStats :ticket-dashboard="ticketDashboard" />
          </BaseCard>
          <br />
          <BaseCard class="p-3">
            <div class="mb-10 flex h-full items-center justify-between">
              <BaseHeading as="h3" size="md" weight="semibold" lead="tight" class="text-muted-800 dark:text-white">
                <span>Top Colaborators</span>
              </BaseHeading>
            </div>
            <div class="grid grid-cols-12 gap-3">
              <div class="bg-muted-100/80 dark:bg-muted-700 col-span-12 mt-2 rounded-md p-2 sm:col-span-4"
                v-for="colaborator in ticketDashboard.topColaborator">
                <div class="text-center">
                  <BaseAvatar src="/img/avatars/1.svg" size="lg" />
                  <div class="ms-3 leading-none">
                    <h4 class="font-heading text-center text-sm font-semibold">
                      {{ colaborator.username }}
                    </h4>
                    <p class="text-muted-400 text-center font-sans text-xs">
                      {{ colaborator.quantity }}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </BaseCard>
        </div>
        <div class="ptablet:col-span-6 col-span-12 sm:col-span-8">
          <BaseCard class="p-6">
            <div class="mb-10 flex items-center justify-between">
              <BaseHeading as="h3" size="md" weight="semibold" lead="tight" class="text-muted-800 dark:text-white">
                <span>My tickets</span>
              </BaseHeading>
            </div>
            <TicketCurrent :tickets="ticketDashboard.myCurrentTickets" />
          </BaseCard>
        </div>

        <!-- Widget -->
        <div class="col-span-12">
          <BaseCard class="p-6">
            <div class="mb-10 flex items-center justify-between">
              <BaseHeading as="h3" size="md" weight="semibold" lead="tight" class="text-muted-800 dark:text-white">
                <span>Tickets by users</span>
              </BaseHeading>
            </div>
            <TicketColaborator :ticket-user-sumary-list="ticketDashboard.ticketUserSumaryList" />
          </BaseCard>
        </div>

        <!-- Widget -->
        <div class="col-span-12">
          <BaseCard class="p-6">
            <!-- Title -->
            <div class="mb-10 flex items-center justify-between">
              <BaseHeading as="h3" size="md" weight="semibold" lead="tight" class="text-muted-800 dark:text-white">
                <span>Pending tickets</span>
              </BaseHeading>
            </div>
            <TicketPending :tickets="ticketDashboard.unassignedList" />
          </BaseCard>
        </div>
      </div>
    </div>
  </div>
</template>
