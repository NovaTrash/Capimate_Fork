<template>
  <div class="bar-chart-wrapper">
    <Bar v-if="chartData.labels?.length" :data="chartData" :options="localOptions" />
    <p v-else>Keine {{ title }} verfügbar</p>
  </div>
</template>

<script setup lang="ts">
import { Bar } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ChartData } from 'chart.js';
import { computed } from 'vue';

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

const props = defineProps<{
  dataMap: Map<string, number>;
  title: string;
}>();

const chartData = computed<ChartData<'bar'>>(() => {
  const sortedKeys = Array.from(props.dataMap.keys()).sort((a, b) => {
    const [yearA, monthA] = a.split('-').map(Number);
    const [yearB, monthB] = b.split('-').map(Number);

    return yearA === yearB ? monthA - monthB : yearA - yearB;
  });

  const labels = sortedKeys.map((key) => {
    const [year, month] = key.split('-').map(Number);
    const date = new Date(year, month - 1);

    return date.toLocaleString('de-DE', { month: 'long', year: 'numeric' });
  });

  const values = sortedKeys.map((key) => props.dataMap.get(key) ?? 0);

  return {
    labels,
    datasets: [
      {
        label: props.title,
        data: values,
        backgroundColor: [
          'rgba(255, 99, 132, 0.6)',
          'rgba(54, 162, 235, 0.6)',
          'rgba(255, 206, 86, 0.6)',
          'rgba(75, 192, 192, 0.6)',
          'rgba(153, 102, 255, 0.6)',
          'rgba(255, 159, 64, 0.6)',
        ],
        borderColor: 'transparent',
        borderWidth: 1,
      },
    ],
  };
});

const localOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      display: false,
    },
    title: {
      display: true,
      text: props.title,
      font: { size: 18 },
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};
</script>

<style scoped>
.bar-chart-wrapper {
  min-height: 40vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
