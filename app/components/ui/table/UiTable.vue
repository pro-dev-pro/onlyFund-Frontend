<script setup lang="ts" generic="T">
import { useDebounceFn } from '@vueuse/core'
import { useFilterDataHandler } from '~/composables/utils/useFilterDataHandler'

interface Props<T> {
  headers: string[]
  filterKeys?: (keyof T)[]
  totalEntries: number
  data?: T[]
  fetchDataFunction?: (
    filter: string,
    page: number,
    per_page: number,
  ) => Promise<T[]>
  refsToWatch?: Ref<any>[]
}
interface Emits {
  (e: 'update:perPage', value: number): void
  (e: 'update:page', value: number): void
  (e: 'loadingData', value: boolean): void
}

const props = defineProps<Props<T>>()
const data = ref<T[]>([]) as Ref<T[]>
const emit = defineEmits<Emits>()
const route = useRoute()
const currentPage = computed(() => {
  try {
    return Number.parseInt(route.query.page as string) || 1
  } catch {
    return 1
  }
})

// const totalEntries = ref<number>()

const { filter, page, perPage, filterData } = useFilterDataHandler<T>(1)

const debouncedFetchData = useDebounceFn(async () => {
  // const perpage = filter.value.length > 0 ? 1000 : perPage.value

  emit('loadingData', true)

  data.value = await props.fetchDataFunction!(
    filter.value,
    currentPage.value,
    perPage.value,
  )
  emit('loadingData', false)
}, 500)

// Watch for changes in filter, page, perPage, if theres no fetchFunction it means the filtering is client side and not at the backend
watch([filter, currentPage, page, perPage], async () => {
  if (props.fetchDataFunction) {
    debouncedFetchData()
  } else {
    if (data.value) {
      data.value = filterData(data.value, props.filterKeys!, true)
    }
  }
})

//When props change, set the new data
// watch([props], (newProps) => {
//   if (newProps[0].data) {
//     data.value = newProps[0].data
//   }
// })
//When perpage changes, emit the perpage value
watch([perPage], () => {
  emit('update:perPage', perPage.value)
})

onMounted(async () => {
  //If fetch function is passed call it on mounted
  if (props.fetchDataFunction) {
    data.value = await props.fetchDataFunction(
      filter.value,
      currentPage.value,
      perPage.value,
    )
  } else {
    if (props.data) {
      data.value = props.data
    }
  }
})

watch([props.refsToWatch], async () => {
  if (props.fetchDataFunction) {
    data.value = await props.fetchDataFunction(
      filter.value,
      currentPage.value,
      perPage.value,
    )
  }
})
</script>

<template>
  <section class="flex justify-between mb-4">
    <div class="flex gap-x-2 items-end">
      <BaseInput
        v-model="filter"
        icon="lucide:search"
        label="Filter by text"
        placeholder="Filter users..."
        class="w-1/2"
      />
      <slot name="custom-filters" />
    </div>
    <BaseSelect
      class="!text-primary-800 dark:!text-primary-300"
      v-model="perPage"
      label="Quantity "
      :classes="{ wrapper: 'w-full sm:w-40' }"
    >
      <option :value="10">10 per page</option>
      <option :value="25">25 per page</option>
      <option :value="50">50 per page</option>
      <option :value="100">100 per page</option>
    </BaseSelect>
  </section>
  <BaseCard>
    <TairoTable>
      <template #header>
        <TairoTableHeading uppercase v-for="heading in headers" spaced>
          {{ heading }}
        </TairoTableHeading>
      </template>
      <slot name="table-rows" :tabledata="data" />
      <!-- <template #table-rows="{ tabledata }">
      </template> -->
    </TairoTable>
  </BaseCard>
  <BasePlaceholderPage
    v-if="data.length <= 0"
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
  <div class="mt-6">
    <BasePagination
      :total-items="totalEntries"
      :item-per-page="perPage"
      :current-page="currentPage"
      @update:current-page="
        (updatedPage) => {
          $emit('update:page', updatedPage)
          page = updatedPage
        }
      "
      shape="curved"
    />
  </div>
</template>

<style scoped></style>
