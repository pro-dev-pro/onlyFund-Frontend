<script setup lang="ts">
import { ref, computed } from 'vue'

interface Product {
  id: number
  name: string
  image: string
  price: number
  quantity: number
}

const props = withDefaults(
  defineProps<{
    shape?: 'straight' | 'rounded' | 'curved' | 'full'
  }>(),
  {
    shape: 'rounded',
  },
)

const products = ref<Product[]>([
  {
    id: 0,
    name: 'Flash Challenge 100K',
    image: '/img/illustrations/widgets/watch-1.svg',
    price: 798,
    quantity: 1,
  },
  {
    id: 1,
    name: 'Accelerated Challenge 10K',
    image: '/img/illustrations/widgets/watch-2.svg',
    price: 450,
    quantity: 2,
  },
  {
    id: 2,
    name: 'Accelerated Challenge 50K',
    image: '/img/illustrations/widgets/watch-3.svg',
    price: 2300,
    quantity: 1,
  },
])
const totalOrders = computed(() => {
  return products.value.reduce((accumulator, product) => {
    return accumulator + product.quantity
  }, 0)
})

const handleAddToCart = (newProduct: Product) => {
  const existingProduct = products.value.find(
    (product) => product.id === newProduct.id,
  )
  if (existingProduct) {
    existingProduct.quantity += newProduct.quantity
  } else {
    products.value.push(newProduct)
  }
}

const removeProduct = (productId: number) => {
  const productIndex = products.value.findIndex(
    (product) => product.id === productId,
  )
  if (productIndex !== -1) {
    products.value.splice(productIndex, 1)
  }
}
</script>

<template>
  <div>
    <div class="mb-6 flex items-center justify-between">
      <BaseHeading as="h3" size="md" weight="semibold" lead="tight">
        Shopping cart
      </BaseHeading>
      <BaseTag color="primary" size="sm" shape="full">
        {{ totalOrders }} items</BaseTag
      >
    </div>
    <div class="space-y-2">
      <div v-for="product in products" :key="product.id" class="flex gap-2">
        <div
          class="bg-muted-100 dark:bg-muted-700 flex h-16 w-16 shrink-0 items-center justify-center"
          :class="[
            props.shape === 'rounded' ? 'rounded' : '',
            props.shape === 'curved' ? 'rounded-xl' : '',
            props.shape === 'full' ? 'rounded-full' : '',
          ]"
        >
          <img
            class="h-12 w-12 object-cover object-center"
            :src="product.image"
            alt="Widget image"
          />
        </div>
        <div>
          <p class="text-muted-500 dark:text-muted-400 mt-1 font-sans text-xs">
            {{ product.name }}
          </p>

          <p class="font-sans">x{{ product.quantity }}</p>

          <div class="flex items-center justify-between">
            <p class="font-sans font-semibold">${{ product.price }}</p>
            <button
              @click="removeProduct(product.id)"
              class="text-sm text-red-500 hover:text-red-600"
            >
              Remove Product
            </button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
