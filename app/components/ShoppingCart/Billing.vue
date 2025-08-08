<template>
  <div class="max-w-md">
    <form action="" method="POST" @submit.prevent>
      <TairoFormGroup
        label="Billing Information"
        sublabel="Fill to complete order"
      >
        <div class="grid grid-cols-12 gap-3">
          <div class="col-span-12 sm:col-span-6">
            <BaseInput v-model="firstName" label="First Name" placeholder="" />
          </div>

          <div class="col-span-12 sm:col-span-6">
            <BaseInput v-model="lastName" label="Last Name" placeholder="" />
          </div>

          <div class="col-span-12">
            <BaseInput v-model="email" label="Email Address" placeholder="" />
          </div>
          <div class="col-span-12">
            <BaseInput
              v-model="phone"
              label="Phone Number"
              placeholder="Include area code"
            />
          </div>
          <div class="col-span-12">
            <BaseInput v-model="email" label="Address Line 1" placeholder="" />
          </div>
          <div class="col-span-12">
            <BaseInput v-model="city" label="Town / City" placeholder="" />
          </div>
          <div class="col-span-12">
            <BaseInput
              v-model="postalcode"
              label="Postal Code"
              placeholder=""
            />
          </div>
          <div class="col-span-12">
            <BaseInput v-model="country" label="Country" placeholder="" />
          </div>
          <div class="col-span-12">
            <BaseInput v-model="state" label="State" placeholder="" />
          </div>
          <div class="col-span-12">
            <BaseInput
              v-model="additionalnotes"
              label="Additional Notes"
              placeholder=""
            />
          </div>
        </div>
      </TairoFormGroup>
    </form>
  </div>
</template>

<script setup lang="ts">
const firstName = ref('')
const lastName = ref('')
const email = ref('')
const phone = ref('')
const city = ref('')
const postalcode = ref('')
const country = ref('')
const state = ref('')
const additionalnotes = ref('')
</script>
