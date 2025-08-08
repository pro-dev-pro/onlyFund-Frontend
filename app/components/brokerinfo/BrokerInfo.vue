<template>
  <TairoContentWrapper>
    <template #left>
      <BaseInput
        v-model="filter"
        class="!text-primary-800 dark:!text-primary-300"
        color-focus
        icon="lucide:search"
        placeholder="Filter brokers..."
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
        <option :value="25">25 per page</option>
        <option :value="50">50 per page</option>
        <option :value="100">100 per page</option>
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
          <TairoTable shape="rounded">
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
              <TairoTableHeading uppercase spaced
                >BROKER NAME</TairoTableHeading
              >
              <TairoTableHeading uppercase spaced>ACTIVE</TairoTableHeading>
              <TairoTableHeading uppercase spaced>METAQUOTES</TairoTableHeading>
              <TairoTableHeading uppercase spaced>DXTRADER</TairoTableHeading>
              <TairoTableHeading uppercase spaced>CTRADER</TairoTableHeading>
              <TairoTableHeading uppercase spaced></TairoTableHeading>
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
            <TairoTableRow v-for="item in data?.brokers" :key="item.id">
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
                {{ item.brokerName }}
              </TairoTableCell>
              <TairoTableCell spaced>
                <div class="flex items-center">
                  <BaseSwitchThin v-model="item.isActive" color="primary" />
                </div>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.asMetaquotes === true"
                  color="success"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Available
                </BaseTag>
                <BaseTag
                  v-if="item.asMetaquotes === false"
                  color="danger"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Inactive
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.asDxtrader === true"
                  color="success"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Available
                </BaseTag>
                <BaseTag
                  v-if="item.asDxtrader === false"
                  color="danger"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Inactive
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseTag
                  v-if="item.asCtrader === true"
                  color="success"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Available
                </BaseTag>
                <BaseTag
                  v-if="item.asCtrader === false"
                  color="danger"
                  variant="pastel"
                  rounded="full"
                  class="font-medium"
                >
                  Inactive
                </BaseTag>
              </TairoTableCell>
              <TairoTableCell spaced>
                <BaseButtonIcon
                  rounded="md"
                  color="primary"
                  data-nui-tooltip="View Broker"
                  size="sm"
                  class="m-1"
                  @click="viewBroker(item.id)"
                >
                  <Icon name="ph:eye" class="size-5"></Icon>
                </BaseButtonIcon>
                <BaseButtonIcon
                  rounded="md"
                  color="primary"
                  data-nui-tooltip="Edit Broker"
                  size="sm"
                  class="m-1"
                  @click="editBroker(item.id)"
                >
                  <Icon name="ph:pencil" class="size-5"></Icon>
                </BaseButtonIcon>
                <BaseButtonIcon
                  rounded="md"
                  color="primary"
                  data-nui-tooltip="Delete Broker"
                  size="sm"
                  class="m-1"
                  @click="delBroker(item.id)"
                >
                  <Icon name="ph:trash" class="size-5"></Icon>
                </BaseButtonIcon>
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

  <TairoModal :open="isBrokerEditOpen" size="lg" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          {{ readOlyBroker == true ? 'View Broker' : 'Edit Broker' }} -
          {{ broker.brokerName }}
        </h3>
        <BaseButtonClose @click="closeModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="broker.brokerName"
            type="text"
            label="Broker Name"
            :disabled="readOlyBroker"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="broker.server"
            type="text"
            label="Server"
            :disabled="readOlyBroker"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseTag
            v-if="broker.asMetaquotes === true"
            color="info"
            variant="pastel"
            rounded="full"
            class="mt-8"
          >
            METAQUOTES
          </BaseTag>
          <BaseTag
            v-if="broker.asDxtrader === true"
            color="warning"
            variant="pastel"
            rounded="full"
            class="mt-8"
          >
            DXTRADER
          </BaseTag>
          <BaseTag
            v-if="broker.asCtrader === true"
            color="danger"
            variant="pastel"
            rounded="full"
            class="mt-8"
          >
            CTRADER
          </BaseTag>
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="broker.login"
            type="text"
            label="Server"
            :disabled="readOlyBroker"
          />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="broker.password"
            type="password"
            label="Password"
            :disabled="readOlyBroker"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2" v-if="!readOlyBroker">
          <BaseButton @click="closeModal"> Decline </BaseButton>
          <BaseButton color="primary" variant="solid" @click="update(broker)">
            Update
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <TairoModal :open="isDeleteOpen" size="sm" @close="closeDelModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Broker - Delete
        </h3>

        <BaseButtonClose @click="closeDelModal" />
      </div>
    </template>

    <!-- Body -->
    <div class="p-4 md:p-6">
      <div
        class="mx-auto w-full max-w-xs text-center"
        style="align-items: center"
      >
        <div
          class="relative mx-auto mb-1 flex h-24 w-24"
          style="align-items: center"
        >
          <BaseIconBox size="xl" shape="full" flavor="solid" color="danger">
            <Icon name="ph:x-circle-duotone" class="h-12 w-12" />
          </BaseIconBox>
        </div>

        <div
          class="font-alt text-muted-500 dark:text-muted-400 text-center text-sm leading-5"
          style="margin: 2% 2%; align-items: center"
        >
          <div style="color: crimson; font-weight: bolder">
            {{ broker.brokerName }}
          </div>
          <br />
          Are you sure to delete this Broker?
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeDelModal">Decline</BaseButton>
          <BaseButton
            color="primary"
            flavor="solid"
            @click="daletebrok(broker.id as any)"
            >Accept</BaseButton
          >
        </div>
      </div>
    </template>
  </TairoModal>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import useBroker from '~/composables/broker/useBroker'
import { Broker } from '~/types/Broker'
const selected = ref<number[]>([])
const selectAll = ref(false)
const route = useRoute()
const page = computed(() => parseInt((route.query.page as string) ?? '1'))

const filter = ref('')
const perPage = ref(5)
const data = ref()
const router = useRouter()
const isBrokerEditOpen = ref(false)
const isDeleteOpen = ref(false)
const readOlyBroker = ref(false)
const broker = ref<Broker>(new Broker())

const { getBrokers, updateBroker, deletBroker } = useBroker()

const query = computed(() => {
  return {
    filter: filter.value,
    perPage: perPage.value,
    page: page.value,
  }
})

function filterData(
  brokers: Broker[],
  filter: string,
  page: number,
  perPage: number,
) {
  let offset = (page - 1) * perPage
  if (!filter) {
    let list = brokers.slice(offset, offset + perPage)
    return list
  }
  let filterRe = new RegExp(filter, 'i')
  let filtered = brokers
    .filter((i) => {
      return [i.brokerName, i.server, i.createdBy].some(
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

  const list = await getBrokers()
  return {
    total: list.length,
    brokers: filterData(list, filter, page, perPage),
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
    selected.value = data.value.brokers.map((item: any) => item.id) ?? []
  }
}

async function selectAllItems() {
  query.value.perPage = data.value.total
  const listedAll = await defineEventHandler(query)
  selected.value = listedAll.brokers.map((item: any) => item.id) ?? []
}

async function editBroker(id: string) {
  broker.value = undefined as any
  broker.value = data.value.brokers.find((b: Broker) => b.id === id)
  isBrokerEditOpen.value = true
}

async function viewBroker(id: string) {
  broker.value = undefined as any
  broker.value = data.value.brokers.find((b: Broker) => b.id === id)
  isBrokerEditOpen.value = true
  readOlyBroker.value = true
}

async function delBroker(id: string) {
  broker.value = undefined as any
  broker.value = data.value.brokers.find((b: Broker) => b.id === id)
  isDeleteOpen.value = true
}

function closeModal() {
  isBrokerEditOpen.value = false
  readOlyBroker.value = false
}

function closeDelModal() {
  isDeleteOpen.value = false
}

async function update(broker: Broker) {
  isBrokerEditOpen.value = false
  readOlyBroker.value = false
  const result = await updateBroker(broker)
  if (result) {
    router.push('/admin/brokers')
  }
}
async function daletebrok(id: string) {
  isDeleteOpen.value = false
  readOlyBroker.value = false
  const result = await deletBroker(id as string)
  if (result) {
    router.push('/admin/brokers')
  }
}
</script>
