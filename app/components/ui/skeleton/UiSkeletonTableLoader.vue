<script setup lang="ts">
interface Props {
  numberOfRows: number
  numberOfCells: number
}

defineProps<Props>()
</script>

<template>
  <TairoTable rounded="sm">
    <template #header>
      <!-- <TairoTableHeading uppercase spaced> id </TairoTableHeading> -->
      <TairoTableHeading uppercase spaced v-for="row in numberOfCells">
        <div
          class="w-2/3 mx-auto h-4 bg-slate-200/50 rounded-md animate-pulse"
        ></div>
      </TairoTableHeading>
      <!-- <TairoTableHeading uppercase spaced> created at </TairoTableHeading>
      <TairoTableHeading uppercase spaced> manage </TairoTableHeading> -->
    </template>
    <TairoTableRow v-for="row in numberOfRows">
      <TairoTableCell spaced v-for="row in numberOfCells">
        <div
          class="w-2/3 mx-auto h-4 bg-slate-200/50 rounded-md animate-pulse"
        ></div>
      </TairoTableCell>
    </TairoTableRow>
  </TairoTable>
</template>

<style scoped></style>
