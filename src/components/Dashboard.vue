<template>
  <div class="dashboard-wrapper">
    <div class="chart-wrapper data-wrapper">
      <template v-if="result.length > 0">
        <Doughnut :data="data" :options="options" />
      </template>
      <template v-else>
        <div class="no-items-hint-wrapper">
          <p>Noch keine Transaktionen vorhanden</p>
        </div>
      </template>
    </div>
    <div class="chart-wrapper data-wrapper">
      <Bar :data="barData" :options="barOptions" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement, ChartData } from 'chart.js';
import { Doughnut, Bar } from 'vue-chartjs';
import CSVUploader from './CSVUploader.vue';
import Sidemenu from './Sidemenu.vue';
import api from '../services/api';

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement);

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
];

const result = ref<TransactionData[]>([]);

const data = ref<ChartData<'doughnut'>>({
  labels: [],
  datasets: [],
});

const options = {
  responsive: true,
  cutout: '70%',
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
      labels: {
        font: {
          size: 14,
        },
      },
    },
    title: {
      display: true,
      text: 'Ausgaben',
      font: {
        size: 18,
      },
    },
  },
};

let barData = ref<ChartData<'bar'>>({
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
      text: 'Ausgaben pro Monat',
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};

onMounted(async () => {
  await handelLoadTransactionsAndTypes();
  setBarChartData(await getSumTransactionPastMonths(6));
});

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
    labels: labels,
    datasets: [
      {
        label: 'Ausgaben',
        data: dataValues,
        backgroundColor: chartBackgroundColors.slice(0, dataValues.length),
        borderColor: 'transparent',
        borderWidth: 1,
      },
    ],
  };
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

async function handelLoadTransactionsAndTypes(): Promise<void> {
  try {
    const response = await loadTransactions();
    const transactionTypes = await loadTransactionTypes();
    result.value = response;
    const amounts = await getTransactionAmountPerTransactionType(response, transactionTypes);

    displayDoughnutChart(amounts, transactionTypes);
  } catch (error) {
    console.error('Fehler beim Abrufen der Daten:', error);
  }
}

function displayDoughnutChart(amounts: { id: string | null; amount: number }[], transactionTypes: TransactionType[]): void {
  const otherAmount = amounts.filter((item) => item.id === null).reduce((acc, item) => acc + item.amount, 0);
  const validAmounts = amounts.filter((item) => item.amount > 0 && item.id !== null);
  const validLabels = transactionTypes.filter((type) => validAmounts.some((item) => item.id === type.id)).map((type) => type.name);

  if (otherAmount > 0) {
    validLabels.push('other');
  }

  setChartData(validLabels, otherAmount, validAmounts);
}

function setChartData(
  validLabels: string[],
  otherAmount: number,
  validAmounts: {
    id: string | null;
    amount: number;
  }[]
): void {
  data.value = {
    labels: validLabels,
    datasets: [
      {
        label: 'Ausgaben',
        data: validAmounts.map((item) => item.amount).concat(otherAmount),
        backgroundColor: chartBackgroundColors,
        borderColor: '#fff',
        borderWidth: 1,
      },
    ],
  };
}

async function loadTransactionTypes(): Promise<TransactionType[]> {
  const transactionTypeEntities = await api.get<{ id: string; name: string }[]>(`/transaction-types`);

  return transactionTypeEntities.data.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

async function loadTransactions(): Promise<TransactionData[]> {
  const response = await api.get<TransactionData[]>('/transaction');

  return response.data;
}

async function getTransactionAmountPerTransactionType(
  transactions: TransactionData[],
  transactionTypes: TransactionType[]
): Promise<{ id: string | null; amount: number }[]> {
  const transactionTypeMap = new Map<string | null, number>();

  transactionTypes.forEach((transactionType) => {
    transactionTypeMap.set(transactionType.id, 0);
  });

  transactionTypeMap.set(null, 0);
  addTransactionAmountPerType(transactionTypeMap, transactions);

  return Array.from(transactionTypeMap.entries()).map(([id, amount]) => ({
    id,
    amount,
  }));
}

function addTransactionAmountPerType(transactionTypeMap: Map<string | null, number>, transactions: TransactionData[]): void {
  transactions.forEach((transaction) => {
    const currentAmount = transactionTypeMap.get(transaction.transactionTypeId);
    if (currentAmount !== undefined) {
      transactionTypeMap.set(transaction.transactionTypeId, currentAmount + parseFloat(transaction.amount));
    }
  });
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
  height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);

  .no-items-hint-wrapper {
    display: flex;
    justify-content: center;
    align-items: center;
    height: 100%;

    p {
      text-align: center;
      font-size: 1.2rem;
      color: #000000;
    }
  }
}
</style>
