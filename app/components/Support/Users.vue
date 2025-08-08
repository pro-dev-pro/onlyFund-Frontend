<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import { ref } from 'vue'

import useTickets from '~/composables/tickets/useTickets'
import type { ReturnValue, SupportUser } from '~/types/AdminStat'

const props = defineProps({
  supportUserList: { type: Array<SupportUser>, default: [] },
  isModalOpen: { type: Boolean, default: true },
  ticketId: { type: String },
})

const emit = defineEmits<{
  (event: 'return-value', value: ReturnValue): void
}>()

const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const { assignTicket } = useTickets()
const filter = ref('')
const perPage = ref(5)
const data = ref()
const ticket = ref(props.ticketId)

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  supportUserList: SupportUser[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = supportUserList.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = supportUserList
    .filter((i) => {
      return [i.username, i.rol].some((i) => i?.match(filterRe))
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

  const list = props.supportUserList
  return {
    total: list.length,
    supportUserList: filterData(list, filter, page, perPage),
  }
}

data.value = await defineEventHandler(query)

async function select(id: string) {
  const result = await assignTicket(id, ticket.value as any)
  if (result) {
    const returnValue: ReturnValue = { isModalOpen: false }
    emit('return-value', returnValue)
  }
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
              <TairoTableHeading uppercase spaced>Username</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Rol</TairoTableHeading>
              <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
            </template>

            <TairoTableRow v-for="item in data?.supportUserList" :key="item.id">
              <TairoTableCell class="p-4">
                <div class="flex items-center">
                  {{ item.username }}
                </div>
              </TairoTableCell>
              <TairoTableCell class="p-4">
                <div class="flex items-center">
                  {{ item.rol }}
                </div>
              </TairoTableCell>

              <TairoTableCell class="p-4">
                <BaseButtonAction @click="select(item.id)" muted
                  >Select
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
