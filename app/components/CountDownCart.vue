<template>
  <div class="flex h-full flex-col items-center justify-center p-4">
    <div class="mb-8 text-3xl font-bold">
      Please do not close this window until it closes automatically.
    </div>

    <div class="flex flex-row gap-4">
      <div class="flex grow items-center">
        <div
          class="flex h-20 w-20 items-center justify-center rounded-lg bg-lime-500 font-bold text-white dark:bg-lime-700"
        >
          <span class="text-4xl">{{ minutes }}</span>
        </div>
        <span class="ml-4 text-2xl font-semibold">M</span>
      </div>

      <div class="flex grow items-center">
        <div
          class="flex h-20 w-20 items-center justify-center rounded-lg bg-lime-600 font-bold text-white dark:bg-lime-800"
        >
          <span class="text-4xl">{{ seconds }}</span>
        </div>
        <span class="ml-4 text-2xl font-semibold">S</span>
      </div>
    </div>

    <div class="mt-8 text-center">
      <p class="text-lg font-semibold">
        If the order is not completed, please contact support.
      </p>
    </div>
  </div>
</template>

<script>
export default {
  data() {
    return {
      minutes: 15,
      seconds: 0,
      intervalId: null,
      countdownFinished: false,
    }
  },
  mounted() {
    this.intervalId = setInterval(this.updateCountdown, 1000)
  },
  methods: {
    updateCountdown() {
      if (this.minutes === 0 && this.seconds === 0) {
        clearInterval(this.intervalId)
        this.countdownFinished = true
      } else {
        if (this.seconds === 0) {
          this.seconds = 59
          this.minutes--
        } else {
          this.seconds--
        }
      }
    },
  },
  beforeUnmount() {
    clearInterval(this.intervalId)
  },
}
</script>
