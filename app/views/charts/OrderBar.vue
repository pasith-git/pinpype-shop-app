<template>
  <div class="card">
    <Chart type="bar" :data="chartData" :options="chartOptions" class="h-[30rem]" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from "vue";
import dayjs from "dayjs";
import type { Order } from "~/interfaces/models/order.model";
import Chart from "primevue/chart";

type OrderBarProps = {
  data: Order[];
};

const props = defineProps<OrderBarProps>();

const chartData = ref<any>();
const chartOptions = ref<any>();

const setChartData = () => {
  const documentStyle = getComputedStyle(document.documentElement);
  const currentYear = dayjs().year();

  const months = Array.from({ length: 12 }, (_, i) => dayjs().month(i).format("MMM"));
  const counts = Array(12).fill(0);

  props.data.forEach((order) => {
    const monthIndex = dayjs(order.created_at).month();
    counts[monthIndex] += 1;
  });

  return {
    labels: months,
    datasets: [
      {
        label: `Orders (${currentYear})`,
        backgroundColor: documentStyle.getPropertyValue("--p-cyan-500"),
        borderColor: documentStyle.getPropertyValue("--p-cyan-500"),
        data: counts,
      },
    ],
  };
};

const setChartOptions = () => {
  const documentStyle = getComputedStyle(document.documentElement);
  const textColor = documentStyle.getPropertyValue("--p-text-color");
  const textColorSecondary = documentStyle.getPropertyValue("--p-text-muted-color");
  const surfaceBorder = documentStyle.getPropertyValue("--p-content-border-color");

  return {
    maintainAspectRatio: false,
    aspectRatio: 0.8,
    plugins: {
      legend: { labels: { color: textColor } },
    },
    scales: {
      x: {
        ticks: { color: textColorSecondary, font: { weight: 500 } },
        grid: { display: false, drawBorder: false },
      },
      y: {
        ticks: { color: textColorSecondary, stepSize: 1 },
        grid: { color: surfaceBorder, drawBorder: false },
      },
    },
  };
};

onMounted(() => {
  chartData.value = setChartData();
  chartOptions.value = setChartOptions();
});

watch(
  () => props.data,
  () => {
    chartData.value = setChartData();
  },
  { immediate: true },
);
</script>
