<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import { ref } from 'vue'
import useTickets from '~/composables/tickets/useTickets'
import useUser from '~/composables/user/useUser'
import type { SupportUser } from '~/types/AdminStat'
import type { ReturnValue, TicketDetail, Tickets } from '~/types/Tickets'
import { TicketDetailItem } from '~/types/Tickets'
import {
  TICKET_CANCELED,
  TICKET_COMPLETED,
  TICKET_DRAFT,
  TICKET_IN_EVALUATION,
  TICKET_IN_PROGRESS,
} from '~/types/globalConstants'

const props = defineProps({
  tickets: { type: Array<Tickets> },
})
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const { getTicketbyId, getTicketDetailsbyId } = useTickets()
const ticketView = ref(false)
const ticketItem = ref<Tickets>()
const ticketDetailList = ref()
const ticketDetailItem = ref()

const isAssignOpen = ref(false)
const ticketId = ref()
const router = useRouter()
const userSupportList = ref<SupportUser[]>()
const { getSupportUsers } = useUser()

const filter = ref('')
const perPage = ref(5)
const data = ref()
const selected = ref<number[]>([])

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  tickets: Tickets[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = tickets.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = tickets
    .filter((i) => {
      return [i.createdBy, String(i.ticketSeq), i.subject].some(
        (i) => i?.match(filterRe),
      )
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

  const list = props.tickets as any
  return {
    total: list.length,
    tickets: filterData(list, filter, page, perPage),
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
    selected.value = data.value.tickets.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.tickets.map((item: any) => item.id) ?? []
}

ticketDetailList.value = []

async function viewTicket(id: string) {
  ticketDetailItem.value = []
  ticketItem.value = reactive(await getTicketbyId(id))
  ticketDetailList.value = reactive(await getTicketDetailsbyId(id))
}

async function handleReturnValue(value: ReturnValue) {
  ticketView.value = value.isModalOpen
}

async function assign(id: string) {
  userSupportList.value = await getSupportUsers()
  ticketId.value = id
  isAssignOpen.value = true
}

async function handleReturnAssign(value: ReturnValue) {
  isAssignOpen.value = value.isModalOpen
  await router.replace('/admin/tickets')
  location.reload()
}

watch([ticketDetailList, ticketItem], async () => {
  ticketDetailItem.value = []
  ticketDetailList.value.forEach((x: TicketDetail) => {
    const item = new TicketDetailItem()
    item.content = x.entry
    item.title = 'Date: ' + x.createdAt + ' - by: ' + x.createdBy
    ticketDetailItem.value.push(item)
  })

  ticketView.value = true
})
watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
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
        :classes="{ wrapper: 'w-full sm:w-auto' }"
      />
    </template>

    <template #right>
      <BaseSelect
        v-model="perPage"
        label=""
        :classes="{ wrapper: 'w-full sm:w-40' }"
      >
        <option :value="5">5 per page</option>
        <option :value="10">10 per page</option>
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
              <TairoTableHeading uppercase spaced>#</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Request By</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Subject</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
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
            <TairoTableRow v-for="item in data?.tickets" :key="item.id">
              <TairoTableCell class="p-4">
                <div class="flex items-center">
                  {{ item.ticketSeq }}
                </div>
              </TairoTableCell>
              <TairoTableCell class="p-4">
                <div class="flex items-center">
                  {{ item.createdBy }}
                </div>
              </TairoTableCell>
              <TairoTableCell class="p-4">
                <div class="flex items-center">
                  {{ item.subject }}
                </div>
              </TairoTableCell>

              <TairoTableCell class="p-4">
                <div class="flex items-center">
                  <BaseTag
                    v-if="item.ticketStatus === TICKET_DRAFT"
                    color="info"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Draft
                  </BaseTag>
                  <BaseTag
                    v-if="item.ticketStatus === TICKET_IN_PROGRESS"
                    color="success"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    In Progress
                  </BaseTag>
                  <BaseTag
                    v-if="item.ticketStatus === TICKET_IN_EVALUATION"
                    color="warning"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Evaluation
                  </BaseTag>
                  <BaseTag
                    v-if="item.ticketStatus === TICKET_CANCELED"
                    color="danger"
                    variant="pastel"
                    rounded="full"
                    class="font-medium"
                  >
                    Canceled
                  </BaseTag>
                  <BaseTag
                    v-if="item.ticketStatus === TICKET_COMPLETED"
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
                <div class="flex flex-wrap items-start">
                  <div class="grid grid-cols-2 gap-2">
                    <BaseButtonIcon rounded="lg" data-nui-tooltip="View Ticket">
                      <Icon
                        name="ph:eye-bold"
                        @click="viewTicket(item.id)"
                        class="size-10 text-info-500 block"
                      />
                    </BaseButtonIcon>
                    <BaseButtonIcon
                      rounded="lg"
                      data-nui-tooltip="Re-Assign Ticket"
                    >
                      <Icon
                        name="ph:arrow-square-up-right-bold"
                        @click="assign(item.id)"
                        class="size-10 block text-yellow-500"
                      />
                    </BaseButtonIcon>
                  </div>
                </div>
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
  <TicketView
    :ticket-view="ticketItem"
    :modal-open="ticketView"
    :ticket-detail="ticketDetailItem"
    @return-value="handleReturnValue"
  />

  <TairoModal :open="isAssignOpen" size="md" @close="isAssignOpen = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Assign Support User
        </h3>
        <BaseButtonClose @click="isAssignOpen = false" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <SupportUsers
          :ticket-id="ticketId"
          :support-user-list="userSupportList"
          @return-value="handleReturnAssign"
        />
      </div>
    </div>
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
