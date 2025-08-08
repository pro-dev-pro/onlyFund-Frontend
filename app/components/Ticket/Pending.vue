<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import { ref } from 'vue'
import type { Tickets } from '~/types/Tickets'
import {
  TICKET_CANCELED,
  TICKET_COMPLETED,
  TICKET_DRAFT,
  TICKET_IN_EVALUATION,
  TICKET_IN_PROGRESS,
} from '~/types/globalConstants'

import useUser from '~/composables/user/useUser'
import type { ReturnValue, SupportUser } from '~/types/AdminStat'

const props = defineProps({
  tickets: { type: Array<Tickets> },
})
const route = useRoute()
const router = useRouter()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const { getSupportUsers } = useUser()

const isModalOpen = ref(false)
const ticketId = ref()
const filter = ref('')
const perPage = ref(5)
const data = ref()
const selected = ref<number[]>([])
const userSupportList = ref<SupportUser[]>()
const returnedValue = ref<ReturnValue | null>(null)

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
      return [i.createdBy, i.subject].some((i) => i?.match(filterRe))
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

async function asign(id: string) {
  userSupportList.value = await getSupportUsers()
  ticketId.value = id
  isModalOpen.value = true
}

async function handleReturnValue(value: ReturnValue) {
  isModalOpen.value = value.isModalOpen
  await router.replace('/admin/tickets')
  location.reload()
}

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
        :classes="{
          wrapper: 'w-full sm:w-auto',
        }"
      />
    </template>

    <template #right>
      <BaseSelect
        v-model="perPage"
        label=""
        :classes="{
          wrapper: 'w-full sm:w-40',
        }"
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
              <TairoTableHeading uppercase spaced>Request By</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Subject</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Details</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Status</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Date</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
            </template>
            <TairoTableRow v-if="selected.length > 0" :hoverable="false">
              <TairoTableCell
                colspan="9"
                class="bg-success-100 text-success-700 dark:bg-success-700 dark:text-success-100 p-4"
              >
                You have selected {{ selected.length }} items of the total
                {{ data?.total }}

                <a
                  href="#"
                  @click="selectAllItems"
                  class="outline-none hover:underline focus:underline"
                  >Click here to everything</a
                >
              </TairoTableCell>
            </TairoTableRow>
            <TairoTableRow v-for="item in data?.tickets" :key="item.id">
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <BaseCheckbox
                    v-model="selected"
                    shape="rounded"
                    class="text-primary-500"
                  />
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
                  {{ item.details }}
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
                <div class="flex items-center">
                  {{ item.createdAt }}
                </div>
              </TairoTableCell>
              <TairoTableCell class="p-4">
                <BaseButtonAction @click="asign(item.id)" muted
                  >Asign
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

  <TairoModal :open="isModalOpen" size="md" @close="isModalOpen = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Assign Support User
        </h3>
        <BaseButtonClose @click="isModalOpen = false" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <SupportUsers
          :support-user-list="userSupportList"
          :ticket-id="ticketId"
          @return-value="handleReturnValue"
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
