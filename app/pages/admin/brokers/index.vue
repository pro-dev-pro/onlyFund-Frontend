<script setup lang="ts">
import useBroker from '~/composables/broker/useBroker'
import { Broker } from '~/types/Broker'

// set compile time meta information
definePageMeta({
  // static meta information can be added to vue-router, we use it
  // to generate the search index in the demo
  title: 'Broker Settings',
})

useHead({
  meta: [{ name: 'description', content: 'Brokers Settings' }],
})
const router = useRouter()
const loading = ref<boolean | undefined>()
const AddBroker = ref(false)
const AddMetaQuote = ref(false)
const AddCTrader = ref(false)
const AddDXTrade = ref(false)
const SelectBroker = ref('')
const isBrokerCreateOpen = ref(false)
const broker = ref<Broker>(new Broker())
const { createBroker } = useBroker()

async function createBrokerMetaquotes() {
  broker.value = new Broker()
  broker.value.asMetaquotes = true
  isBrokerCreateOpen.value = true
}
async function createBrokerDxTrade() {
  broker.value = new Broker()
  broker.value.asDxtrader = true
  isBrokerCreateOpen.value = true
}
async function createBrokerCtrade() {
  broker.value = new Broker()
  broker.value.asCtrader = true
  isBrokerCreateOpen.value = true
}

async function create() {
  const result = await createBroker(broker.value as Broker)
  if (result) {
    isBrokerCreateOpen.value = false
    router.push('/admin/brokers')
  }
}

async function closeModal() {
  isBrokerCreateOpen.value = false
}
</script>

<template>
  <div>
    <BaseMessage
      class="text-muted-800 dark:text-white"
      type="info"
      icon
      rounded="md"
    >
      Make your dashboard truly yours by adding brokers. To get the most out of
      it, your brokers just need to share some key info, like server details,
      passwords, and other essentials for platforms like MetaQuote, DXTrade, or
      CTrader. This helps us create a seamless and secure connection, so you can
      enjoy a hassle-free trading experience right from your personalized
      dashboard.
    </BaseMessage>
    <br />

    <div class="flex flex-wrap items-end gap-2">
      <BaseButton
        rounded="sm"
        color="info"
        class="gap-2"
        @click="createBrokerMetaquotes"
      >
        <Icon name="typcn:flow-merge" /> Add Metaquote
      </BaseButton>

      <BaseButton
        rounded="md"
        color="warning"
        class="gap-2"
        @click="createBrokerDxTrade"
      >
        <Icon name="typcn:flow-parallel" class="size-5" /> Add DXTrade
      </BaseButton>

      <BaseButton
        rounded="lg"
        color="danger"
        class="gap-2"
        @click="createBrokerCtrade"
      >
        <Icon name="typcn:flow-switch" class="size-5" /> Custom API
      </BaseButton>
    </div>
    <br />
    <hr />
    <br />
    <h3
      class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
    >
      Broker Info
    </h3>
    <br />
    <BrokerinfoBrokerInfo />
    <br />
  </div>
  <!-- Modal Broker component -->
  <TairoModal :open="AddBroker" size="3xl" @close="AddBroker = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Add Your Broker
        </h3>

        <BaseButtonClose @click="AddBroker = false" />
      </div>
    </template>
    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <BaseInput
          rounded="full"
          label="Add Broker Name"
          placeholder="Ex: BrokerCapital"
        />
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton
            color="primary"
            variant="solid"
            @click="AddBroker = false"
          >
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>

  <!-- Modal MetaQuotes component -->
  <TairoModal :open="AddMetaQuote" size="3xl" @close="AddMetaQuote = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Add MetaQuotes Server
        </h3>

        <BaseButtonClose @click="AddMetaQuote = false" />
      </div>
    </template>
    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <BaseSelect
          contrast="muted-contrast"
          size="md"
          rounded="md"
          label="Select Broker"
        >
          <option value="Superman">BrokermanFX</option>

          <option value="Batman">Protrading FX</option>
        </BaseSelect>
        <BaseSelect
          contrast="muted-contrast"
          size="md"
          rounded="md"
          label="Select Platform"
        >
          <option value="MT4">Metatrader 4</option>

          <option value="MT5">Metatrader 5</option>
        </BaseSelect>
        <BaseInput
          rounded="full"
          label="Add MetaQuote Server Name"
          placeholder="Ex: BrokerCapitalLive05"
        />
        <BaseInput
          rounded="full"
          label="Add MetaQuote Server Login"
          placeholder="Ex: 93456"
        />
        <BaseInput
          rounded="full"
          label="Add MetaQuote Server Password"
          type="password"
        />
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton
            color="primary"
            variant="solid"
            @click="AddMetaQuote = false"
          >
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
  <!-- Modal DXTrade component -->
  <TairoModal :open="AddDXTrade" size="3xl" @close="AddDXTrade = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Add DXTrader Server
        </h3>

        <BaseButtonClose @click="AddDXTrade = false" />
      </div>
    </template>
    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <BaseSelect
          contrast="muted-contrast"
          size="md"
          rounded="md"
          label="Select Broker"
        >
          <option value="Superman">BrokermanFX</option>

          <option value="Batman">Protrading FX</option>
        </BaseSelect>
        <BaseInput
          rounded="full"
          label="Add DXTrader Server Name"
          placeholder="Ex: BrokerCapitalLive05"
        />
        <BaseInput
          rounded="full"
          label="Add DXTrader Server Login"
          placeholder="Ex: 93456"
        />
        <BaseInput
          rounded="full"
          label="Add DXTrader Server Password"
          type="password"
        />
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton
            color="primary"
            variant="solid"
            @click="AddDXTrade = false"
          >
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
  <!-- Modal CTrader component -->
  <TairoModal :open="AddCTrader" size="3xl" @close="AddCTrader = false">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Add CTrader Server
        </h3>

        <BaseButtonClose @click="AddCTrader = false" />
      </div>
    </template>
    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="mx-auto w-full max-w-xs text-center">
        <BaseSelect
          contrast="muted-contrast"
          size="md"
          rounded="md"
          label="Select Broker"
        >
          <option value="Superman">BrokermanFX</option>

          <option value="Batman">Protrading FX</option>
        </BaseSelect>
        <BaseInput
          rounded="full"
          label="Add CTrader Server Name"
          placeholder="Ex: BrokerCapitalLive05"
        />
        <BaseInput
          rounded="full"
          label="Add CTrader Server Login"
          placeholder="Ex: 93456"
        />
        <BaseInput
          rounded="full"
          label="Add CTrader Server Password"
          type="password"
        />
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton
            color="primary"
            variant="solid"
            @click="AddCTrader = false"
          >
            Save
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
  <TairoModal :open="isBrokerCreateOpen" size="lg" @close="closeModal">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Create Broker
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
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput v-model="broker.server" type="text" label="Server" />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseRadio
            v-model="broker.asMetaquotes"
            name="cbox_platform"
            label="Metaquotes"
            value="true"
            color="primary"
          />
          <BaseRadio
            v-model="broker.asDxtrader"
            name="cbox_platform"
            label="DxTrader"
            value="true"
            color="primary"
          />
          <BaseRadio
            v-model="broker.asCtrader"
            name="cbox_platform"
            label="Custom API"
            value="true"
            color="primary"
          />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-3">
        <div class="col-span-12 sm:col-span-6">
          <BaseInput v-model="broker.login" type="text" label="Login" />
        </div>
        <div class="col-span-12 sm:col-span-6">
          <BaseInput
            v-model="broker.password"
            type="password"
            label="Password"
          />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeModal"> Decline </BaseButton>
          <BaseButton color="primary" variant="solid" @click="create">
            Create
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>
