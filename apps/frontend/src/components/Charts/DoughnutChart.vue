<template>
  <div class="doughnut-chart-wrapper">
    <template v-if="chartData.labels?.length">
      <Doughnut :data="chartData" :options="localOptions" />
    </template>
    <template v-else>
      <p>Keine {{ title }} verfügbar</p>
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { Doughnut } from 'vue-chartjs';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, ChartData } from 'chart.js';
import { useI18n } from 'vue-i18n';

ChartJS.register(Title, Tooltip, Legend, ArcElement);

export interface TransactionData {
  id: string;
  userId: string;
  amount: string;
  transactionDate: string;
  description: string;
  transactionTypeId: string;
}

export interface TransactionType {
  id: string;
  name: string;
}

const props = defineProps<{
  transactions: TransactionData[];
  transactionTypes: TransactionType[];
  isExpense: boolean;
  title: string;
}>();

const { t } = useI18n();

const chartBackgroundColors = [
  'rgba(255, 99, 132, 1)',
  'rgba(54, 162, 235, 1)',
  'rgba(255, 206, 86, 1)',
  'rgba(75, 192, 192, 1)',
  'rgba(153, 102, 255, 1)',
  'rgba(255, 159, 64, 1)',
  'rgba(75, 192, 192, 0.8)',
  'rgba(153, 102, 255, 0.8)',
  'rgba(201, 203, 207, 1)',
  'rgba(200, 212, 10, 0.8)',
  'rgba(54, 162, 235, 0.8)',
  'rgba(255, 99, 132, 0.8)',
  'rgba(101, 143, 255, 1)',
  'rgba(255, 180, 112, 1)',
  'rgba(112, 255, 176, 1)',
  'rgba(255, 112, 112, 1)',
];

const chartData = computed<ChartData<'doughnut'>>(() => {
  const typeMap = new Map<string | null, number>();

  props.transactionTypes.forEach((t) => typeMap.set(t.id, 0));
  typeMap.set(null, 0);

  props.transactions.forEach((tx) => {
    const value = parseFloat(tx.amount);
    const isRelevant = props.isExpense ? value < 0 : value > 0;

    if (isRelevant) {
      const typeId = tx.transactionTypeId;
      const current = typeMap.get(typeId);
      if (current !== undefined) {
        typeMap.set(typeId, current + Math.abs(value));
      } else {
        const fallback = typeMap.get(null) ?? 0;
        typeMap.set(null, fallback + Math.abs(value));
      }
    }
  });

  const entries = Array.from(typeMap.entries());
  const valid = entries.filter(([id, amt]) => id !== null && amt > 0);
  const other = entries.find(([id]) => id === null)?.[1] ?? 0;

  const labels = props.transactionTypes.filter((type) => valid.some(([id]) => id === type.id)).map((type) => type.name);
  const labelsTranslated = labels.map((label) => t(`types.${label}`));

  if (other > 0) labels.push('Sonstige');

  const values = valid.map(([, amt]) => amt).concat(other);

  return {
    labels: labelsTranslated,
    datasets: [
      {
        label: props.title,
        data: values,
        backgroundColor: chartBackgroundColors,
        borderColor: '#fff',
        borderWidth: 1,
      },
    ],
  };
});

const localOptions = {
  responsive: true,
  cutout: '70%',
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
      labels: { font: { size: 14 } },
    },
    title: {
      display: true,
      text: props.title,
      font: { size: 18 },
      color: '#3f3f46',
    },
  },
};
</script>

<style scoped>
.doughnut-chart-wrapper {
  min-height: 40vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
