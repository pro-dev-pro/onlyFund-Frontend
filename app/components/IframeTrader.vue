<template>
  <div class="container mx-auto p-4">
    <!-- This section is hidden on small screens and visible on medium and larger screens -->
    <div
      class="hidden md:block responsive-iframe-wrapper border rounded shadow-sm"
    >
      <iframe
        :src="iframeSrc"
        frameborder="0"
        class="w-full h-full"
        allowfullscreen
      ></iframe>
    </div>
    <!-- This button is visible only on small screens -->
    <div class="block md:hidden text-center mt-4">
      <p>
        If you are seeing this button, it means you are using a small screen.
        Click the button below to access the responsive WebTrader, which can
        also be saved to your phone for easy access.
      </p>
      <br />
      <BaseButton :href="iframeSrc" target="_blank" size="xl" color="primary">
        Open WebTrader
      </BaseButton>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
const iframeSrc = ref('https://webtrader.fundedforex.com')
</script>

<style scoped>
.responsive-iframe-wrapper {
  @apply relative w-full;
  padding-top: 65.25%;
}

.responsive-iframe-wrapper iframe {
  @apply absolute top-0 left-0 w-full h-full;
}
</style>
