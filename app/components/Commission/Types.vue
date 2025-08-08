<script setup lang="ts">
const opt = ref('unilevel')
</script>
<template>

    <div class="grid gap-6 sm:grid-cols-3">
      <BaseRadioHeadless v-model="opt" name="id_type" value="unilevel">
        <BaseCard
          rounded="lg"
          class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
        >
          <div class="flex flex-col">
            <h4
              class="text-muted-500 dark:text-muted-200 mb-3 justify-center text-center font-sans text-sm font-medium uppercase leading-tight"
            >
              Unilevel
            </h4>
            <h3
              class="text-muted-800 dark:text-muted-100 justify-center text-center font-sans font-bold"
            >
              <BaseIconBox
                size="md"
                rounded="lg"
                color="undefined"
                class="bg-muted-100 text-muted-500 dark:border-muted-500 dark:bg-muted-500/20 dark:text-muted-400 dark:border-2"
              >
                <Icon name="ph:user-circle-thin" class="h-8 w-8" />
              </BaseIconBox>
            </h3>
          </div>
          <div class="child absolute end-2 top-3 opacity-0">
            <Icon
              name="ph:check-circle-duotone"
              class="text-success-500 size-7"
            />
          </div>
        </BaseCard>
      </BaseRadioHeadless>
      <BaseRadioHeadless v-model="opt" name="id_type" value="multilevel">
        <BaseCard
          rounded="lg"
          class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
        >
          <div class="flex flex-col">
            <h4
              class="text-muted-500 dark:text-muted-200 mb-3 justify-center text-center font-sans text-sm font-medium uppercase leading-tight"
            >
              Multilevel
            </h4>
            <h3
              class="text-muted-800 dark:text-muted-100 justify-center text-center font-sans font-bold"
            >
              <BaseIconBox
                size="md"
                rounded="lg"
                color="undefined"
                class="bg-muted-100 text-muted-500 dark:border-muted-500 dark:bg-muted-500/20 dark:text-muted-400 dark:border-2"
              >
                <Icon name="ph:users-duotone" class="h-8 w-8" />
              </BaseIconBox>
            </h3>
          </div>
          <div class="child absolute end-2 top-3 opacity-0">
            <Icon
              name="ph:check-circle-duotone"
              class="text-success-500 size-7"
            />
          </div>
        </BaseCard>
      </BaseRadioHeadless>
      <BaseRadioHeadless v-model="opt" name="id_type" value="tier">
        <BaseCard
          rounded="lg"
          class="peer-checked:!border-success-500 peer-checked:!bg-success-500/10 relative border-2 p-5 peer-checked:[&_.child]:!opacity-100"
        >
          <div class="flex flex-col">
            <h4
              class="text-muted-500 dark:text-muted-200 mb-3 justify-center text-center font-sans text-sm font-medium uppercase leading-tight"
            >
              Tiers
            </h4>
            <h3
              class="text-muted-800 dark:text-muted-100 justify-center text-center font-sans font-bold"
            >
              <BaseIconBox
                size="md"
                rounded="lg"
                color="undefined"
                class="bg-muted-100 text-muted-500 dark:border-muted-500 dark:bg-muted-500/20 dark:text-muted-400 dark:border-2"
              >
                <Icon
                  name="ph:arrows-out-line-horizontal-duotone"
                  class="h-8 w-8"
                />
              </BaseIconBox>
            </h3>
          </div>
          <div class="child absolute end-2 top-3 opacity-0">
            <Icon
              name="ph:check-circle-duotone"
              class="text-success-500 size-7"
            />
          </div>
        </BaseCard>
      </BaseRadioHeadless>
    </div>


  <div class="mt-6 w-full">
    <CommissionUnilevel v-if="opt == 'unilevel'"></CommissionUnilevel>
    <CommissionMultilevel v-if="opt == 'multilevel'"></CommissionMultilevel>
    <CommissionTier v-if="opt == 'tier'"></CommissionTier>
  </div>
</template>
