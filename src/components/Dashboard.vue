<template>
  <Sidemenu :isOpen="isSidebarOpen" @toggle="toggleSidebar" />
  <div :class="['dashboard-wrapper', { shifted: isSidebarOpen }]">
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
    <div class="csv-input-wrapper data-wrapper">
      <CSVUploader />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import {
  Chart as ChartJS,
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement,
  ChartData,
} from 'chart.js';
import { Doughnut, Bar } from 'vue-chartjs';
import CSVUploader from './CSVUploader.vue';
import Sidemenu from './Sidemenu.vue';
import api from '../services/api';

ChartJS.register(
  Title,
  Tooltip,
  Legend,
  ArcElement,
  CategoryScale,
  LinearScale,
  BarElement
);

interface TransactionData {
  id: string;
  userId: string;
  amount: number;
  transactionDate: string;
  description: string;
  transactionTypeId: string;
}

const isSidebarOpen = ref(false);
const toggleSidebar = () => {
  isSidebarOpen.value = !isSidebarOpen.value;
};

const result = ref<TransactionData[]>([]);

const data = ref<ChartData<'doughnut'>>({
  labels: [],
  datasets: [],
});

onMounted(async () => {
  await handelAccessToken();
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

const barData = {
  labels: ['Januar', 'Februar', 'März', 'April'],
  datasets: [
    {
      label: 'Einnahmen',
      data: [500, 700, 600, 800],
      backgroundColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
      ],
      borderColor: 'transparent',
      borderWidth: 1,
    },
  ],
};

const barOptions = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: true,
      text: 'Einnahmen pro Monat',
    },
  },
  scales: {
    y: {
      beginAtZero: true,
    },
  },
};

async function handelAccessToken(): Promise<void> {
  try {
    const response = await api.get<TransactionData[]>('/transaction');
    const categories = await loadTransactionTypes();
    result.value = response.data;
    displayDoughnutChart(categories);
  } catch (error) {
    console.error('Fehler beim Abrufen der Daten:', error);
  }
}

function displayDoughnutChart(
  catregories: { id: string; name: string }[]
): void {
  data.value = {
    labels: catregories.map((item) => item.name),
    datasets: [
      {
        label: 'Ausgaben',
        data: result.value.map((item: TransactionData) => item.amount),
        backgroundColor: [
          'rgba(255, 99, 132, 1)',
          'rgba(54, 162, 235, 1)',
          'rgba(255, 206, 86, 1)',
          'rgba(75, 192, 192, 1)',
          'rgba(153, 102, 255, 1)',
        ],
        borderColor: '#fff',
        borderWidth: 1,
      },
    ],
  };
}

async function loadTransactionTypes(): Promise<{ id: string; name: string }[]> {
  const transactionTypeEntities =
    await api.get<{ id: string; name: string }[]>(`/transaction-types`);

  return transactionTypeEntities.data.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}
</script>

<style scoped>
.dashboard-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-left: 0;
  transition: margin-left 0.3s ease;
}

.dashboard-wrapper.shifted {
  margin-left: 250px;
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

.csv-input-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
</style>
