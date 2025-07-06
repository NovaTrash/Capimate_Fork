<template>
  <div class="bar-chart-wrapper">
    <Bar id="bar-chart" v-if="chartData.labels?.length" :data="chartData" :options="localOptions" />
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
  timeUnit?: string;
  timeDuration?: number;
}>();

const chartBackgroundColors = [
  'rgba(255, 99, 132, 0.6)',
  'rgba(54, 162, 235, 0.6)',
  'rgba(255, 206, 86, 0.6)',
  'rgba(75, 192, 192, 0.6)',
  'rgba(153, 102, 255, 0.6)',
  'rgba(255, 159, 64, 0.6)',
];

const chartData = computed<ChartData<'bar'>>(() => {
  const sortedKeys = Array.from(props.dataMap.keys()).sort((a, b) => a.localeCompare(b));
  const values = sortedKeys.map((key) => props.dataMap.get(key) ?? 0);

  return {
    labels: getLabels(sortedKeys),
    datasets: [
      {
        label: props.title,
        data: values,
        backgroundColor: chartBackgroundColors,
        borderColor: 'transparent',
        borderWidth: 1,
      },
    ],
  };
});

function getLabels(sortedKeys: string[]): string[] {
  const labels = sortedKeys.map((key) => {
    const parts = key.split('-').map(Number);
    let label = key;

    switch (props.timeUnit) {
      case 'months': {
        const [year, month] = parts;
        const date = new Date(year, month - 1);
        label = date.toLocaleString('de-DE', { month: 'long', year: 'numeric' });
        break;
      }

      case 'weeks': {
        const [year, week] = parts;
        label = `KW ${week}, ${year}`;
        break;
      }

      case 'days': {
        const [year, month, day] = parts;
        const date = new Date(year, month - 1, day);
        label = date.toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'short' });
        break;
      }

      default:
        break;
    }

    return label;
  });

  return labels;
}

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
      color: '#3f3f46',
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
