<template>
  <div class="stacked-bar-chart-wrapper">
    <Bar v-if="chartData.datasets.length" :data="chartData" :options="chartOptions" />
    <p v-else>Keine {{ title }} verfügbar</p>
  </div>
</template>

<script setup lang="ts">
import { Bar } from 'vue-chartjs';
import { Chart as ChartJS, BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend, ChartData, ChartOptions } from 'chart.js';
import { computed } from 'vue';
import { useI18n } from 'vue-i18n';

ChartJS.register(BarElement, CategoryScale, LinearScale, Title, Tooltip, Legend);

export type TransactionType = {
  id: string;
  name: string;
};

export type TransactionData = {
  id: string;
  userId: string;
  amount: string;
  description: string;
  transactionDate: string;
  transactionTypeId: string;
};

const props = defineProps<{
  transactions: TransactionData[];
  transactionTypes: TransactionType[];
  isExpense: boolean;
  title: string;
}>();

const { t } = useI18n();

const backgroundColors = ['rgba(255, 99, 132, 0.7)', 'rgba(54, 162, 235, 0.7)'];

const chartData = computed<ChartData<'bar'>>(() => {
  const typeMap = new Map<string, string>();
  props.transactionTypes.forEach((type) => typeMap.set(type.id, type.name));

  const grouped: Record<string, number> = {};
  props.transactions.forEach((transaction) => {
    const typeName = typeMap.get(transaction.transactionTypeId) || 'Unbekannt';
    grouped[typeName] = (grouped[typeName] ?? 0) + parseFloat(transaction.amount) * -1;
  });

  return {
    labels: [''],
    datasets: props.transactionTypes.map((type, index) => ({
      label: t(`types.${type.name}`),
      data: [grouped[type.name] ?? 0],
      backgroundColor: backgroundColors[index % backgroundColors.length],
    })),
  };
});

const chartOptions: ChartOptions<'bar'> = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top',
    },
    title: {
      display: true,
      text: t(`types.${props.title}`).replace('types.', ''),
      color: '#3f3f46',
    },
  },
  scales: {
    x: {
      stacked: true,
    },
    y: {
      beginAtZero: true,
      stacked: true,
    },
  },
};
</script>

<style scoped>
.stacked-bar-chart-wrapper {
  min-height: 40vh;
  display: flex;
  justify-content: center;
  align-items: center;
}
</style>
