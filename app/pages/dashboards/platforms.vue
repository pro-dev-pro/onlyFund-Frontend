<script setup lang="ts">
import { ref } from 'vue'

// Definición de metadatos de la página
definePageMeta({
  title: 'Platforms',
  preview: {
    title: 'Onlyfunds Platforms',
    description: 'Start Trading Now!',
  },
})

// Modal control variables
const isModalOpen = ref(false)
const currentVideoLink = ref('')

// Function to open modal and set the video link
function openModalWithVideo(link: string) {
  currentVideoLink.value = `https://www.youtube.com/embed/${link}`
  isModalOpen.value = true
}
</script>
<template>
  <!-- Modal For Youtube Videos -->
  <BaseCard class="p-6 mb-4">
    <BaseMessage color="warning">
      IMPORTANT NOTE:
      <br />
      1. Below you will find the trading platforms available based on the
      devices you own.
      <br />
      2. Onlyfunds runs on PRIVATE servers. The ONLY WAY to access our
      servers is through the trading apps and platforms provided here.
      <br />
      If you already have a regular MT5 app on your phone or computer, you will
      NOT find us there. You must use the MT5 PRO versions provided in this
      section (only available for PC WINDOWS and ANDROID users)
      <br />
      3. Please DO NOT UPDATE the MT5 PRO apps. If the app prompts you to
      update, dismiss the pop-up message.
    </BaseMessage>
  </BaseCard>
  <!-- IF YOU HAVE A PC (WINDOWS), YOU CAN USE: -->
  <BaseCard color="muted-contrast" rounded="md" class="p-6">
    <div class="container mx-auto">
      <BaseMessage color="info">
        IF YOU HAVE A PC (WINDOWS), YOU CAN USE:
      </BaseMessage>
      <br />
      <div class="grid grid-cols-12 gap-6">
        <!-- VUE CloudTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            VUE CloudTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Available for web users on any device. Easily access the VUE
            CloudTrader platform via the cloud without the need for downloads.
            Watch our instructional video on how to use VUE CloudTrader
            effectively on your device.
          </BaseParagraph>

          <BaseButton
            color="primary"
            @click="navigateTo('/dashboards/webtrader/vuetrader')"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to VUE CloudTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('YoXGBQvxl7o')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- MT WebTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            MT WebTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Perfect for users who prefer web-based trading. This platform works
            directly from your browser, no need to install anything. Special
            instructions: Only works via our specific web portal. Watch our
            tutorial to get started.
          </BaseParagraph>

          <BaseButton
            color="primary"
            @click="navigateTo('/dashboards/webtrader')"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to MT WebTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('81nKwnxXHBo')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- MT5 Desktop (PC) -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            MT5 Desktop (PC)
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            For Windows PC users. Download and install MT5 Desktop to access
            advanced features for technical analysis and automated trading.
            Follow the installation guide in the video below.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://fundedforex.es/wp-content/uploads/FundedForex-mt5.exe"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Download MT5 for PC
          </BaseButton>
        </BaseCard>
      </div>
    </div>
  </BaseCard>

  <!-- Second Block -->
  <br />
  <BaseCard color="muted-contrast" rounded="md" class="p-6">
    <div class="container mx-auto">
      <BaseMessage color="info">
        IF YOU HAVE AN ANDROID PHONE, YOU CAN USE:
      </BaseMessage>
      <br />
      <div class="grid grid-cols-12 gap-6">
        <!-- VUE CloudTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            VUE CloudTrader Web
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Available for web users on any device. Easily access the VUE
            CloudTrader platform via the cloud without the need for downloads.
            Watch our instructional video on how to use VUE CloudTrader
            effectively on your device.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://vue.fundedforex.com"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to VUE CloudTrader Web
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('YoXGBQvxl7o')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- MT WebTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            MT WebTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Perfect for users who prefer web-based trading. This platform works
            directly from your browser, no need to install anything. Watch our
            tutorial to get started.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://webtrader.fundedforex.com"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to MT WebTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('81nKwnxXHBo')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- MT5 Pro Android -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            MT5 Pro (Android)
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            For Android users. Download and install MT5 Pro to access through
            the apk.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://www.mediafire.com/file/6z3pgzcfso2rk1t/meta5pro.apk/file"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Download MT5 Pro for Android
          </BaseButton>
        </BaseCard>
      </div>
    </div>
  </BaseCard>

  <!-- Third Block -->
  <br />
  <BaseCard color="muted-contrast" rounded="md" class="p-6">
    <div class="container mx-auto">
      <BaseMessage color="info">
        IF YOU HAVE AN APPLE MACBOOK, YOU CAN USE:
      </BaseMessage>
      <br />
      <div class="grid grid-cols-12 gap-6">
        <!-- VUE CloudTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            VUE CloudTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Available for web users on any device. Easily access the VUE
            CloudTrader platform via the cloud without the need for downloads.
            Watch our instructional video on how to use VUE CloudTrader
            effectively on your device.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://vue.fundedforex.com"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to VUE CloudTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('YoXGBQvxl7o')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- MT WebTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            MT WebTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Perfect for users who prefer web-based trading. This platform works
            directly from your browser, no need to install anything. Special
            instructions: Only works via our specific web portal. Watch our
            tutorial to get started.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://webtrader.fundedforex.com"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to MT WebTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('81nKwnxXHBo')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>
      </div>
    </div>
  </BaseCard>

  <!-- Fourth Block -->
  <br />
  <BaseCard color="muted-contrast" rounded="md" class="p-6">
    <div class="container mx-auto">
      <BaseMessage color="info">
        IF YOU HAVE AN iPhone (IOS), YOU CAN USE:
      </BaseMessage>
      <br />
      <div class="grid grid-cols-12 gap-6">
        <!-- VUE CloudTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            VUE CloudTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Available for web users on any device. Easily access the VUE
            CloudTrader platform via the cloud without the need for downloads.
            Watch our instructional video on how to use VUE CloudTrader
            effectively on your device.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://vue.fundedforex.com"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to VUE CloudTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('YoXGBQvxl7o')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- MT WebTrader -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            MT WebTrader
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Perfect for users who prefer web-based trading. This platform works
            directly from your browser, no need to install anything. Special
            instructions: Only works via our specific web portal. Watch our
            tutorial to get started.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://webtrader.fundedforex.com"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Go to MT WebTrader
          </BaseButton>

          <BaseButton
            color="secondary"
            class="mt-4 ml-2"
            @click="openModalWithVideo('81nKwnxXHBo')"
          >
            Watch Instructional Video
          </BaseButton>
        </BaseCard>

        <!-- VUE CloudTrader Mobile -->
        <BaseCard
          color="muted-contrast"
          rounded="md"
          class="p-6 col-span-12 sm:col-span-6"
        >
          <BaseHeading
            as="h4"
            size="sm"
            weight="semibold"
            lead="tight"
            class="text-muted-800 mb-2 dark:text-white"
          >
            VUE CloudTrader Mobile
          </BaseHeading>

          <BaseParagraph size="sm" lead="tight" class="text-muted-400 mb-4">
            Available for mobile users via the Apple App Store. Please note:
            This app is only available via the specific app link provided here.
            You won't find it by searching in regular app stores.
          </BaseParagraph>

          <BaseButton
            color="primary"
            href="https://apps.apple.com/mx/app/cloudtrader-vue/id6529542941"
            target="_blank"
            rel="noopener noreferrer"
            class="mt-4"
          >
            Download VUE CloudTrader Mobile
          </BaseButton>
        </BaseCard>
      </div>
    </div>
  </BaseCard>

  <br />

  <!-- Modal component for displaying the video -->
  <TairoModal :open="isModalOpen" size="xl" @close="isModalOpen = false">
    <template #header>
      <div class="flex w-full items-center justify-between p-4 md:p-6">
        <h3
          class="font-heading text-muted-900 text-lg font-medium leading-6 dark:text-white"
        >
          Watch Video
        </h3>
        <BaseButtonClose @click="isModalOpen = false" />
      </div>
    </template>

    <div class="p-4 md:p-6">
      <iframe
        :src="currentVideoLink"
        width="100%"
        height="400px"
        frameborder="0"
        allowfullscreen
      ></iframe>
    </div>

    <template #footer>
      <div class="p-4 md:p-6">
        <BaseButton @click="isModalOpen = false">Close</BaseButton>
      </div>
    </template>
  </TairoModal>
</template>
