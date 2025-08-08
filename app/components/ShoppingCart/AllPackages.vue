<script setup lang="ts">
import { defineProps, ref } from 'vue'
import { PriceRate, Package } from '~/types/Membership'
import { OrderSumary } from '~/types/OrderSummary'

const props = defineProps({
  package: { type: Package },
  selectedRate: { type: String },
  shape: { type: String, default: "'straight' | 'rounded' | 'curved'" },
})

const pack: Package = props.package
const accountsize = ref([])
const priceRate = ref(new PriceRate())
let packPrice: Ref<number> = ref(0)

pack?.PackageType?.forEach((e) => {
  const prices: PriceRate = {
    account_size: e.account_size?.concat(' ($' + e.price + ' USD)'),
    price: e.price,
    id: e.id,
    isActive: e.isActive,
    isSelected: e.isSelected,
  }
  accountsize.value.push(prices)
})

function updateSelectedPck(pack_cbk?: PriceRate) {
  packPrice.value = pack_cbk?.price
  pack.PackageType?.forEach((x, idx) => {
    if (x.id == pack_cbk?.id) {
      let orderSumary = new OrderSumary()
      orderSumary.price = x.price
      orderSumary.tax = (x.price as number) * 0.05
      orderSumary.total = Number(orderSumary.price) + Number(orderSumary.tax)
      x.isSelected = true
      x.orderSumary = orderSumary
      pack.PackageType?.fill(x, idx, idx)
    } else {
      x.isSelected = false
      x.orderSumary = {}
      pack.PackageType?.fill(x, idx, idx)
    }
  })
}
</script>

<template>
  <div class="group relative mb-6">
    <div
      class="absolute -start-2 -top-2 flex items-center justify-center"
    ></div>
    <div class="text-center">
      <BaseHeading
        as="h3"
        size="md"
        weight="medium"
        lead="tight"
        class="text-muted-800 mb-1 dark:text-white"
      >
        <span>{{ pack?.name }}</span>
      </BaseHeading>
      <BaseParagraph class="mb-2" size="xs">
        <span style="font-size: large; font-weight: bold"
          >$ {{ packPrice }}</span
        >
        <div v-for="feat in pack?.features?.features">
          <Icon
            :style="feat.icon == 'check' ? 'color:greenyellow' : 'color:red'"
            size="sm"
            class="h-4 w-4"
            :name="feat.icon == 'check' ? 'ph:check-bold' : 'ph:x-bold'"
          />
          <span style="font-size: small; font-weight: bold">{{
            feat.feature
          }}</span>
          <br />
        </div>
      </BaseParagraph>
    </div>

    <div class="mt-4">
      <div class="grid gap-6 md:max-w-lg md:grid-cols-1">
        <BaseListbox
          :disabled="pack?.isChecked"
          v-model="priceRate"
          :checked="updateSelectedPck(priceRate)"
          label="Account Size"
          :items="accountsize"
          :properties="{
            value: 'id',
            label: 'account_size',
            sublabel: 'price',
          }"
        />
      </div>
    </div>
  </div>
</template>
