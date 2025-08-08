<!-- eslint-disable vue/require-default-prop -->
<script setup lang="ts">
import { TicketDashboard } from '~/types/TicketDashboard'
const props = defineProps({
  ticketDashboard: { type: TicketDashboard },
})

const barSubscriptions = ref()

function useBarSubscriptions(ticketDashboard: TicketDashboard) {
  const { primary, info, success, warning } = useTailwindColors()
  const type = 'bar'
  const height = 180

  const options = {
    chart: {
      toolbar: {
        show: false,
      },
    },
    plotOptions: {
      bar: {
        dataLabels: {
          position: 'top', // top, center, bottom
        },
      },
    },
    dataLabels: {
      enabled: false,
      formatter: asPercent,
      offsetY: -20,
      style: {
        fontSize: '12px',
        colors: ['#304758'],
      },
    },
    xaxis: {
      categories: ['NEW', 'ACTIVE', 'ASSIGNED', 'REASSIGNED'],
      position: 'top',
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      crosshairs: {
        fill: {
          type: 'gradient',
          gradient: {
            colorFrom: '#D8E3F0',
            colorTo: '#BED1E6',
            stops: [0, 100],
            opacityFrom: 0.4,
            opacityTo: 0.5,
          },
        },
      },
      tooltip: {
        enabled: true,
      },
    },
    yaxis: {
      axisBorder: {
        show: false,
      },
      axisTicks: {
        show: false,
      },
      labels: {
        show: false,
        formatter: asPercent,
      },
    },
    colors: [
      primary.value,
      success.value,
      ticketDashboard.asigned,
      warning.value,
    ],
    title: {
      text: '',
      align: 'left',
    },
  }

  const series = ref([
    {
      name: 'Tickets',
      data: [
        ticketDashboard.stats?.draft,
        ticketDashboard.stats?.inprogress + ticketDashboard.stats?.evaluation,
        ticketDashboard.asigned,
        ticketDashboard.reassigned,
      ],
    },
  ])

  return {
    type,
    height,
    options,
    series,
  }
}

barSubscriptions.value = reactive(useBarSubscriptions(props.ticketDashboard))

watch([props.ticketDashboard], async () => {
  barSubscriptions.value = useBarSubscriptions(props.ticketDashboard)
})
</script>

<template>
  <div class="flex h-full flex-col">
    <div class="border-muted-200 dark:border-muted-700 mb-6 border-b p-6 text-center">
      <div class="divide-muted-200 dark:divide-muted-700 flex w-full items-center divide-x">
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col px-4 text-center">
            <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
              {{ props.ticketDashboard?.stats?.draft }}
            </h4>
            <p class="font-sansfont-semibold text-muted-400 text-[0.65rem] uppercase">
              New
            </p>
          </div>
        </div>
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col px-4 text-center">
            <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
              {{ props.ticketDashboard?.stats?.inprogress }}
            </h4>
            <p class="text-muted-400 font-sans text-[0.65rem] font-semibold uppercase">
              Active
            </p>
          </div>
        </div>
        <!-- Item -->
        <div class="flex-1">
          <div class="flex flex-col px-4 text-center">
            <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
              {{ props.ticketDashboard.asigned }}
            </h4>
            <p class="font-sansfont-semibold text-muted-400 text-[0.65rem] uppercase">
              Assigned
            </p>
          </div>
        </div>

        <div class="flex-1">
          <div class="flex flex-col px-4 text-center">
            <h4 class="text-muted-800 dark:text-muted-100 font-sans text-xl font-semibold">
              {{ props.ticketDashboard?.reassigned }}
            </h4>
            <p class="font-sansfont-semibold text-muted-400 text-[0.65rem] uppercase">
              ReAssigned
            </p>
          </div>
        </div>
      </div>
    </div>
    <div class="mt-auto w-full">
      <AddonApexcharts v-bind="barSubscriptions" />
    </div>
  </div>
</template>
