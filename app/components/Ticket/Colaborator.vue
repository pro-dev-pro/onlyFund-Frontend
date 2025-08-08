<!-- eslint-disable vue/require-default-prop -->
<script setup lang="ts">
import type { TicketUserSumaryList } from '~/types/TicketDashboard'
import { ref } from 'vue'
const props = defineProps({
  ticketUserSumaryList: { type: Array<TicketUserSumaryList> },
})
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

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
  sumary: TicketUserSumaryList[],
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

  const list = props.ticketUserSumaryList as any
  return {
    total: list.length,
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
              <TairoTableHeading uppercase spaced class="text-center"
                >User
              </TairoTableHeading>
              <TairoTableHeading uppercase spaced class="text-center"
                >Actived</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced class="text-center"
                >Canceled</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced class="text-center"
                >Completed</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced class="text-center"
                >Re Assigned</TairoTableHeading
              >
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
            <TairoTableRow v-for="item in data?.sumary" :key="item.id">
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <BaseCheckbox
                    v-model="selected"
                    shape="rounded"
                    class="text-primary-500"
                  />
                </div>
              </TairoTableCell>
              <TairoTableCell spaced>
                <TairoTableCell>
                  <div class="flex items-center">
                    <BaseAvatar :src="item.picture" size="sm" />
                    <div class="ms-3 leading-none">
                      <h4 class="font-heading text-sm font-semibold">
                        {{ item.username }}
                      </h4>
                      <p class="text-muted-400 font-sans text-xs">
                        {{ item.rol }}
                      </p>
                    </div>
                  </div>
                </TairoTableCell>
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                <BaseTag rounded="lg" shadow="flat" color="info">
                  {{ item.activeTickets }}
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                <BaseTag rounded="lg" shadow="flat" color="danger">
                  {{ item.canceledTickets }}
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                <BaseTag rounded="lg" shadow="flat" color="success">
                  {{ item.completedTickets }}
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced class="item-center">
                <BaseTag rounded="lg" shadow="flat" color="warning">
                  {{ item.reAssignedTickets }}
                </BaseTag>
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
