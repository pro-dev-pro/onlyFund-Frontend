<template>
  <div class="grid grid-cols-12 gap-3">
    <div class="col-span-12 sm:col-span-6">
      <BaseButtonGroup>
        <BaseInput v-model="randomCode" shape="rounded" label="Discount Code" placeholder="Enter your discount code..."
          icon="ph:sword-duotone" color-focus />
        <BaseButtonIcon @click="validateCoupon()" color="primary" flavor="outline" shape="curved" style="margin-top: 24px"
          data-nui-tooltip-position="down" data-nui-tooltip="Valida for valid Coupon">
          <Icon name="ph:magnifying-glass-duotone" class="h-5 w-5" />
        </BaseButtonIcon>
      </BaseButtonGroup>
    </div>
    <div class="col-span-12 sm:col-span-6">
      <BaseButtonGroup>
        <BaseInput v-model="affiliateid" shape="rounded" label="Affiliate ID" placeholder="Enter your referall id..."
          icon="lucide:user" color-focus />
        <BaseButtonIcon @click="" color="primary" flavor="outline" shape="curved" style="margin-top: 24px"
          data-nui-tooltip-position="down" data-nui-tooltip="Validate affiliate ID">
          <Icon name="ph:magnifying-glass-duotone" class="h-5 w-5" />
        </BaseButtonIcon>
      </BaseButtonGroup>
    </div>
  </div>
  <br />
</template>

<script setup lang="ts">
let randomCode = ref('')
const affiliateid = ref('')
const config = useRuntimeConfig()

async function validateCoupon() {
  await useFetch(`${config.public.apiurl}/coupons?code=${randomCode.value}`, {
    method: 'GET',
  }).then((response) => {
    const status: string = String(response.status.value)
    if (status == 'success') {
      //response.data.value.name
    }
  })
}

async function validateAffiliate(): Promise<void> {
  await useFetch(`${config.public.apiurl}/coupons?code=${affiliateid}`, {
    method: 'GET',
  }).then((response) => {
    const status: string = String(response.status.value)
    if (status == 'success') {
      if (response.data.value === true) {
      } else {
      }
    }
  })
}
</script>
