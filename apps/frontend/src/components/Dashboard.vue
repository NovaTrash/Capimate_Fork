<template>
  <div class="dashboard-wrapper">
    <div class="chart-wrapper data-wrapper">
      <template v-if="result.length > 0">
        <DoughnutChart
          :transactions="result"
          :transactionTypes="transactionTypes"
          :isExpense="true"
          title="Ausgaben"
        />
      </template>
      <template v-else>
        <div class="no-items-hint-wrapper">
          <p>Noch keine Ausgaben vorhanden</p>
        </div>
      </template>
    </div>

    <div class="chart-wrapper data-wrapper">
      <Bar :data="barData" :options="barOptions" />
    </div>

    <div class="chart-wrapper data-wrapper">
      <DoughnutChart
        :transactions="result"
        :transactionTypes="transactionTypes"
        :isExpense="false"
        title="Einnahmen"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Bar } from 'vue-chartjs';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  CategoryScale,
  LinearScale,
  BarElement,
  ChartData,
} from 'chart.js';
import api from '../services/api';

import DoughnutChart from './Charts/DoughnutChart.vue';

ChartJS.register(Title, Tooltip, Legend, CategoryScale, LinearScale, BarElement);

interface TransactionData {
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

const result = ref<TransactionData[]>([]);
const transactionTypes = ref<TransactionType[]>([]);

const barData = ref<ChartData<'bar'>>({
  labels: [],
  datasets: [],
});

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: true,
      text: 'Bilanz pro Monat',
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};

onMounted(async () => {
  try {
    result.value = await loadTransactions();
    transactionTypes.value = await loadTransactionTypes();
    const monthSums = await getSumTransactionPastMonths(6);
    setBarChartData(monthSums);
  } catch (error) {
    console.error('Fehler beim Laden der Dashboard-Daten:', error);
  }
});

async function loadTransactions(): Promise<TransactionData[]> {
  const response = await api.get<TransactionData[]>('/transaction');
  return response.data;
}

async function loadTransactionTypes(): Promise<TransactionType[]> {
  const response = await api.get<{ id: string; name: string }[]>('/transaction-types');
  return response.data.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

async function getSumTransactionPastMonths(numberOfMonths: number): Promise<Map<string, number>> {
  const transactions = await api.get<TransactionData[]>(`/transaction/months?numberOfMonths=${numberOfMonths}`);
  const monthSums = new Map<string, number>();

  transactions.data.forEach((transaction) => {
    const key = getYearMonthFromTimestamp(parseFloat(transaction.transactionDate));
    const currentSum = monthSums.get(key) || 0;
    monthSums.set(key, currentSum + parseFloat(transaction.amount));
  });

  return monthSums;
}

function getYearMonthFromTimestamp(utcTimestamp: number): string {
  const date = new Date(utcTimestamp);
  const year = date.getUTCFullYear();
  const month = date.getUTCMonth() + 1;
  return `${year}-${month.toString().padStart(2, '0')}`;
}

function setBarChartData(monthSums: Map<string, number>) {
  const sortedKeys = Array.from(monthSums.keys()).sort((a, b) => {
    const [yearA, monthA] = a.split('-').map(Number);
    const [yearB, monthB] = b.split('-').map(Number);
    return yearA === yearB ? monthA - monthB : yearA - yearB;
  });

  const labels = sortedKeys.map((key) => {
    const [year, month] = key.split('-').map(Number);
    const date = new Date(year, month - 1);
    return date.toLocaleString('de-DE', { month: 'long', year: 'numeric' });
  });

  const dataValues = sortedKeys.map((key) => monthSums.get(key) || 0);

  barData.value = {
    labels,
    datasets: [
      {
        label: 'Ausgaben',
        data: dataValues,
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
}
</script>

<style scoped>
.dashboard-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-left: 0;
  transition: margin-left 0.3s ease;
  width: 100%;
}

.data-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  min-height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}

.no-items-hint-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100%;
}

.no-items-hint-wrapper p {
  text-align: center;
  font-size: 1.2rem;
  color: #000000;
}
</style>
