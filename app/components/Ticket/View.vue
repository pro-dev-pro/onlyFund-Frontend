<!-- eslint-disable vue/valid-v-model -->
<!-- eslint-disable vue/require-default-prop -->

<script setup lang="ts">
import { ref } from 'vue';

import type { ReturnValue, TicketDetailItem } from '~/types/Tickets';
import { Tickets } from '~/types/Tickets';

const props = defineProps({
  ticketView: { type: Tickets, default: new Tickets() },
  ticketDetail: { type: Array<TicketDetailItem>, default: [] },
  modalOpen: { type: Boolean },
})

const emit = defineEmits<{
  (event: 'return-value', value: ReturnValue): void
}>()

const isModalOpen = ref(false)
const ticket = ref()
const ticketDetailList = ref()
const options = ref()

isModalOpen.value = props.modalOpen

function closeDialog() {
  isModalOpen.value = false
  ticketDetailList.value = []
  ticket.value = new Tickets()
  const returnValue: ReturnValue = { isModalOpen: false }
  emit('return-value', returnValue)
}

watch([props], async () => {
  ticket.value = props.ticketView
  ticketDetailList.value = props.ticketDetail

  options.value = reactive({
    priority: ticket.value.priority,
    status: ticket.value.ticketStatus,
    type: ticket.value.ticketType,
  })
  isModalOpen.value = props.modalOpen
})
</script>

<template>
  <!-- Modal component -->
  <TairoModal :open="isModalOpen" size="2xl" @close="closeDialog">
    <template #header>
      <!-- Header -->
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3 class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white">
          Ticket #{{ ticket?.ticketSeq }} - {{ ticket?.subject }}
        </h3>
        <BaseButtonClose @click="closeDialog" />
      </div>
    </template>
    <!-- Body -->
    <div class="p-4 md:p-6">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-3">
          <BaseSelect v-model="options.priority" rounded="lg" label="Priority">
            <option selected value="">Select Priority</option>
            <option value="0">Low</option>
            <option value="1">Medium</option>
            <option value="2">High</option>
            <option value="3">Critical</option>
          </BaseSelect>
        </div>
        <div class="col-span-12 md:col-span-3">
          <BaseSelect :disabled="options.type == 0" v-model="options.type" rounded="lg" label="Type">
            <option selected value="">Select Type</option>
            <option value="1">FAQ</option>
            <option value="2">Issue</option>
            <option value="3">Withdrawal</option>
            <option value="4">Approval</option>
          </BaseSelect>
        </div>
        <div class="col-span-12 md:col-span-3">
          <BaseSelect v-model="options.status" rounded="lg" label="Status">
            <option selected value="">Select Status</option>
            <option value="0">Draft</option>
            <option value="1">In Progress</option>
            <option value="2">Evaluation</option>
            <option value="3">Canceled</option>
            <option value="4">Completed</option>
          </BaseSelect>
        </div>
      </div>
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-9">
          <BaseTextarea v-model="ticket.details" contrast="muted-contrast" label="Message" rounded="md"
            placeholder="Write a message..." color-focus />
        </div>
      </div>
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-9">
          <BaseAccordion :items="ticketDetailList" />
        </div>
      </div>
    </div>

    <template #footer>
      <!-- Footer -->
      <div class="p-4 md:p-6">
        <div class="flex gap-x-2">
          <BaseButton @click="closeDialog"> Close </BaseButton>
          <BaseButton color="primary" variant="solid" @click="isModalOpen = false">
            Update
          </BaseButton>
        </div>
      </div>
    </template>
  </TairoModal>
</template>
