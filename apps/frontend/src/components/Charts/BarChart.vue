<template>
  <div class="bar-chart-wrapper">
    <Bar id="bar-chart" v-if="chartData.labels?.length" :data="chartData" :options="localOptions" />
    <p v-else>Keine {{ title }} verfügbar</p>
  </div>

  <div class="time-input-wrapper">
    <div id="time-unit-input">
      <label for="time-unit">Zeiteinheit</label>
      <select id="time-unit-selector" v-model="timeUnit">
        <option v-for="unit in timeUnitOptions" :key="unit" :value="unit">
          {{ unit }}
        </option>
      </select>
    </div>

    <div id="time-duration-input">
      <label for="time-duration">Zeitraum</label>
      <select id="time-duration-selector" v-model="timeDuration">
        <option v-for="duration in getTimeDurationOptions" :key="duration" :value="duration">
          {{ duration }}
        </option>
      </select>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Bar } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement, ChartData } from 'chart.js';
import {computed, ref, watch} from 'vue';

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement);
const TIME_UNIT_OPTIONS = ['months', 'weeks', 'days'];
const TIME_UNIT_DEFAULT = 'months';
const TIME_DURATION_DAYS_OPTIONS = [3];
const TIME_DURATION_WEEKS_OPTIONS = [1, 2, 3, 4, 5, 6, 7];
const TIME_DURATION_MONTHS_OPTIONS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const timeUnit = ref<string>(TIME_UNIT_DEFAULT);
const timeUnitOptions = ref<string[]>(TIME_UNIT_OPTIONS);
const timeDuration = ref<number>(TIME_DURATION_MONTHS_OPTIONS[5]);


const emit = defineEmits<{
  (e: 'update:timeUnit', value: string): void;
  (e: 'update:timeDuration', value: number): void;
}>();

watch(timeUnit, (val) => {
  emit('update:timeUnit', val);
});

watch(timeDuration, (val) => {
  emit('update:timeDuration', val);
});

const getTimeDurationOptions = computed(() => {
  switch (timeUnit.value) {
    case 'months':
      return TIME_DURATION_MONTHS_OPTIONS;
    case 'weeks':
      return TIME_DURATION_WEEKS_OPTIONS;
    case 'days':
      return TIME_DURATION_DAYS_OPTIONS;
    default:
      return [];
  }
});

const props = defineProps<{
  dataMap: Map<string, number>;
  title: string;
  timeUnit?: string;
  timeDuration?: number;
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

.time-input-wrapper {
  display: flex;
  justify-content: space-evenly;
  align-items: center;
  margin-top: 1rem;

  select {
    margin-left: 1rem;
    font-size: medium;
  }
}
</style>
