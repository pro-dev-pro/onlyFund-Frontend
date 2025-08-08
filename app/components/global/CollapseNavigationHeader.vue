<script setup lang="ts"></script>

<template>
  <div class="flex w-full items-center justify-between px-10 pt-10">
    <div class="flex w-full items-center justify-center">
      <slot name="logo">
        <NuxtLink to="/" class="flex items-center justify-center">
          <TairoLogo class="w-full object-cover" />
        </NuxtLink>
      </slot>
    </div>
  </div>
</template>
