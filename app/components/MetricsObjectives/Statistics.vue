<script setup lang="ts">
import { defineProps } from 'vue'
import { type TradeAccount } from '~/types/metrics'
// const props = defineProps({
//   traderObjectives: { type: TraderObjectives, default: new TraderObjectives() },
//   balance: { type: Number },
// })
defineProps<{ tradeAccount: TradeAccount; tradesNumber: number }>()
</script>

<template>
  <center>
    <div>
      <BaseCard shape="curved" class="mb-5 h-full w-full p-6">
        <BaseHeading
          as="h4"
          size="sm"
          weight="semibold"
          lead="tight"
          class="text-muted-800 dark:text-white"
        >
          Account Statistics
        </BaseHeading>

        <BaseParagraph size="sm" lead="tight" class="text-muted-400">
          <div
            class="container mx-auto justify-center p-5 text-center leading-normal"
          >
            <div class="w-full">
              <div>
                <h3 class="text-primary-600 dark:text-primary-500 font-bold">
                  Type
                </h3>
                <p class="text-muted-800 leading-7 dark:text-white">
                  {{
                    tradeAccount.type.length > 0 ? tradeAccount.type : 'DEMO'
                  }}
                </p>
              </div>
              <div>
                <!-- <h3 class="text-primary-600 dark:text-primary-500 font-bold">
                  Date Created
                </h3>
                <p class="text-muted-800 dark:text-white">
                  {{ tradeAccount.createdAt }}
                </p> -->
              </div>
              <div>
                <h3 class="text-primary-500 dark:text-primary font-bold">
                  Account Size
                </h3>
                <p class="text-muted-800 dark:text-white">
                  ${{ tradeAccount.account_size }}
                </p>
              </div>
              <div>
                <h3 class="text-primary-500 dark:text-primary font-bold">
                  Balance
                </h3>
                <p class="text-muted-800 dark:text-white">
                  ${{ tradeAccount.balance }}
                </p>
              </div>
              <div>
                <h3 class="text-primary-500 dark:text-primary font-bold">
                  Trades Placed
                </h3>
                <p class="text-muted-800 dark:text-white">
                  {{ tradesNumber }}
                </p>
              </div>
              <!-- <div>
                <h3 class="text-primary-500 dark:text-primary font-bold">
                  Server
                </h3>
                <p class="text-muted-800 dark:text-white">
                  {{ props.traderObjectives?.server }}
                </p>
              </div> -->
            </div>
          </div>
        </BaseParagraph>
      </BaseCard>
    </div>
  </center>
</template>
