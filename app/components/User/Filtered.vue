<script setup lang="ts">
import { ref } from 'vue'
import useUser from '~/composables/user/useUser'
import type { UserSelect } from '~/types/Users'
import { Users } from '~/types/Users'
const props = defineProps({
  flag: {
    type: Boolean,
    default: false,
  },
  modelValue: {
    type: Users,
    default: new Users(),
    required: true,
  },
})

const emit = defineEmits<{ (event: 'modelUpdate', data: UserSelect): void }>()

const isOpenModal = ref(props.flag)
const { getUsers } = useUser()
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))
const filter = ref('')
const perPage = ref(3)
const data = ref()

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  sumary: Users[],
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
      return [i.username].some((i) => i?.match(filterRe))
    })
    .slice(offset, offset + perPage)
  return filtered
}

const defineEventHandler = async (x: any) => {
  const query = x
  const perPage = parseInt((query.value.perPage as string) || '3', 10)
  const page = parseInt((query.value.page as string) || '1', 10)
  const filter = (query.value.filter as string) || ''

  if (perPage >= 50) {
    await new Promise((resolve) => setTimeout(resolve, 1000))
  }

  const list = await getUsers()
  return {
    total: list.length,
    sumary: filterData(list, filter, page, perPage),
  }
}

data.value = await defineEventHandler(query)

function selectUser(users: Users) {
  const data = { users: users, modalStatus: false } as UserSelect
  emit('modelUpdate', data)
  isOpenModal.value = false
}

watch([filter, perPage, page], async () => {
  data.value = await defineEventHandler(query)
})
</script>
<template>
  <TairoModal :open="isOpenModal" size="lg" @close="isOpenModal = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Select a User
        </h3>
        <BaseButtonClose @click="isOpenModal = false" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <TairoContentWrapper>
        <template #left>
          <BaseInput
            v-model="filter"
            icon="lucide:search"
            placeholder="Filter users..."
            :classes="{
              wrapper: 'w-full sm:w-auto',
            }"
          />
        </template>

        <template #right>
          <BaseSelect
            class="!text-primary-800 dark:!text-primary-300"
            v-model="perPage"
            label=""
            :classes="{ wrapper: 'w-full sm:w-40' }"
          >
            <option :value="3">3 per page</option>
            <option :value="6">6 per page</option>
          </BaseSelect>
        </template>
        <div>
          <div v-if="data?.sumary.length === 0">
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
                  <TairoTableHeading uppercase spaced> User </TairoTableHeading>
                  <TairoTableHeading uppercase spaced>Role</TairoTableHeading>

                  <TairoTableHeading uppercase spaced>Action</TairoTableHeading>
                </template>
                <TairoTableRow v-for="item in data.sumary" :key="item.id">
                  <TairoTableCell spaced>
                    <div class="flex items-center">
                      <BaseAvatar
                        :src="item.picture"
                        :text="item.given_name"
                        :class="getRandomColor()"
                      />
                      <div class="ms-3 leading-none">
                        <h4 class="font-sans text-sm font-medium">
                          {{ item.username }}
                        </h4>
                        <p class="text-muted-400 font-sans text-xs">
                          {{ item.mail }}
                        </p>
                      </div>
                    </div>
                  </TairoTableCell>
                  <TairoTableCell light spaced>
                    <div class="flex items-center">
                      <div class="ms-3 leading-none">
                        <h4 class="font-sans text-sm font-medium">
                          {{ item.rol }}
                        </h4>
                      </div>
                    </div>
                  </TairoTableCell>

                  <TairoTableCell spaced>
                    <BaseButtonAction muted @click="selectUser(item)"
                      >Select</BaseButtonAction
                    >
                  </TairoTableCell>
                </TairoTableRow>
              </TairoTable>
            </div>
            <div class="mt-6">
              <BasePagination
                :total-items="data?.total ?? 0"
                :item-per-page="perPage"
                :current-page="page"
                shape="curved"
              />
            </div>
          </div>
        </div>
      </TairoContentWrapper>
    </div>
  </TairoModal>
</template>
