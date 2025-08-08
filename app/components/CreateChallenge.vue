<template>
  <div class="flex items-center justify-center py-3">
    <div class="mx-auto h-full w-full">
      <BaseCard>
        <div
          class="divide-muted-200 dark:divide-muted-700 grid divide-y sm:grid-cols-2 sm:divide-x sm:divide-y-0"
        >
          <div class="flex flex-col p-8">
            <BaseHeading
              tag="h2"
              size="md"
              weight="medium"
              class="!text-primary-800 dark:!text-primary-300 mt-1"
            >
              Empowering Skilled Traders Across the Globe with OnlyFundsFX
            </BaseHeading>
            <BaseText
              size="xs"
              class="text-muted-500 dark:text-muted-400 h-full w-full"
            >
              Unlock your trading potential with OnlyFundsFX: Choose between our
              two exclusive challenges and trade up to $100,000 per account,
              with the opportunity to earn up to 90% of your profits.
            </BaseText>
            <BasePlaceholderPage>
              <template #image>
                <!-- <img
                  class="block dark:hidden mx-auto h-full w-full"
                  src="/img/illustrations/placeholders/flat/placeholder-promotion.svg"
                  alt="placeholder-image"
                />
                <img
                  class="hidden dark:block mx-auto h-full w-full"
                  src="/img/illustrations/placeholders/flat/placeholder-promotion-dark.svg"
                  alt="placeholder-image"
                /> -->
              </template>
              <div class="mt-2 flex items-center justify-between gap-2">
                <BaseButton to="/orders" color="primary" class="w-full"
                  >Buy a New Challenge</BaseButton
                >
              </div>
            </BasePlaceholderPage>
          </div>
          <div class="flex flex-col p-8">
            <div>
              <BaseHeading
                tag="h2"
                size="md"
                weight="medium"
                class="!text-primary-800 dark:!text-primary-300 mt-4"
              >
                Get Funded
              </BaseHeading>
              <BaseText
                size="xs"
                class="text-muted-500 dark:text-muted-400 max-w-xs"
              >
                Empower your financial journey—get funded and transform your
                goals into achievements.
              </BaseText>
              <div class="mt-6">
                <ul class="space-y-6">
                  <li class="flex gap-3">
                    <div
                      class="border-muted-200 dark:border-muted-600 dark:bg-muted-700 shadow-muted-300/30 dark:shadow-muted-800/20 flex h-9 w-9 items-center justify-center rounded-full border bg-white shadow-xl"
                    >
                      <Icon
                        name="lucide:check"
                        class="text-success-500 h-4 w-4"
                      />
                    </div>
                    <div>
                      <BaseHeading
                        as="h3"
                        size="sm"
                        weight="medium"
                        class="!text-primary-800 dark:!text-primary-300"
                      >
                        Explore our Challenges
                      </BaseHeading>
                      <BaseText
                        size="xs"
                        class="text-muted-500 dark:text-muted-400 max-w-[210px]"
                      >
                        Opportunities for every stage—take on the challenge and
                        begin today!
                      </BaseText>
                    </div>
                  </li>
                  <li class="flex gap-3">
                    <div
                      class="border-muted-200 dark:border-muted-600 dark:bg-muted-700 shadow-muted-300/30 dark:shadow-muted-800/20 flex h-9 w-9 items-center justify-center rounded-full border bg-white shadow-xl"
                    >
                      <Icon
                        name="lucide:check"
                        class="text-success-500 h-4 w-4"
                      />
                    </div>
                    <div>
                      <BaseHeading
                        as="h3"
                        size="sm"
                        weight="medium"
                        class="!text-primary-800 dark:!text-primary-300"
                      >
                        Fastest Payout
                      </BaseHeading>
                      <BaseText
                        size="xs"
                        class="text-muted-500 dark:text-muted-400 max-w-[210px]"
                      >
                        Discover a whole new approach to real-time metrics like
                        never before.
                      </BaseText>
                    </div>
                  </li>
                  <li class="flex gap-3">
                    <div
                      class="border-muted-200 dark:border-muted-600 dark:bg-muted-700 shadow-muted-300/30 dark:shadow-muted-800/20 flex h-9 w-9 items-center justify-center rounded-full border bg-white shadow-xl"
                    >
                      <Icon
                        name="lucide:check"
                        class="text-success-500 h-4 w-4"
                      />
                    </div>
                    <div>
                      <BaseHeading
                        as="h3"
                        size="sm"
                        weight="medium"
                        class="!text-primary-800 dark:!text-primary-300"
                      >
                        Pro support
                      </BaseHeading>
                      <BaseText
                        size="xs"
                        class="text-muted-500 dark:text-muted-400 max-w-[210px]"
                      >
                        Experience premium VIP support tailored exclusively for
                        our valued account holders.
                      </BaseText>
                    </div>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </BaseCard>
    </div>
  </div>
</template>
