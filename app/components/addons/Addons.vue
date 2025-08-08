<template>
  <BaseCard class="p-8">
    <div>
      <h1 class="text-3xl font-semibold mb-8">Addon Maintenance</h1>

      <div class="mb-6">
        <BaseInput
          v-model="addon.name"
          shape="rounded"
          label="Addon Name"
          placeholder="Enter the addon name..."
        />
      </div>

      <div class="mb-6">
        <BaseInput
          v-model="addon.description"
          shape="rounded"
          label="Description"
          placeholder="Enter the addon description..."
        />
      </div>

      <div class="mb-6">
        <label class="block mb-2">Price Type:</label>
        <div class="flex items-center space-x-4">
          <label class="flex items-center cursor-pointer">
            <BaseRadio v-model="addon.fixedCost" value="true" color="primary" />
            <span class="text-primary-600">Fixed Cost (USD)</span>
          </label>
          <label class="flex items-center cursor-pointer">
            <BaseRadio
              v-model="addon.fixedCost"
              value="false"
              color="primary"
            />
            <span class="text-primary-600">Percentage</span>
          </label>
        </div>
      </div>

      <div class="mb-6" v-if="addon.fixedCost">
        <BaseInput
          v-model="addon.cost"
          shape="rounded"
          label="Amount (USD)"
          placeholder="Enter the amount in USD..."
          class="bg-discount-code"
        />
      </div>

      <div class="mb-6" v-else>
        <BaseInput
          v-model="addon.percentage"
          shape="rounded"
          label="Percentage (%)"
          placeholder="Enter the percentage..."
          class="bg-affiliate-id"
        />
      </div>
    </div>
  </BaseCard>
</template>

<script setup>
import { ref } from 'vue'

const addon = ref({
  name: '',
  description: '',
  fixedCost: true,
  cost: null,
  percentage: null,
})
</script>
