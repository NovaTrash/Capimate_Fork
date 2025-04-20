<template>
  <div class="dashboard-wrapper">
    <div class="chart-wrapper data-wrapper">
      <Doughnut :data="data" :options="options" />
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
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement } from 'chart.js';
import { Doughnut, Bar } from 'vue-chartjs';
import CSVUploader from './CSVUploader.vue';

ChartJS.register(Title, Tooltip, Legend, ArcElement, CategoryScale, LinearScale, BarElement);

//this code is purely for setting up a walking skeleton
// will be replaced by future api calls
const data = {
  labels: ['Miete', 'Essen', 'Tanken', 'Hobby'],
  datasets: [
    {
      label: 'Ausgaben',
      data: [30, 10, 20, 40],
      backgroundColor: [
        'rgba(255, 99, 132, 1)',
        'rgba(54, 162, 235, 1)',
        'rgba(255, 206, 86, 1)',
        'rgba(75, 192, 192, 1)',
      ],
      borderColor: '#fff',
      borderWidth: 1,
    }
  ]
}

const options = {
  responsive: true,
  cutout: '70%',
  maintainAspectRatio: false,
  plugins: {
    legend: {
      position: 'top' as const,
      labels: {
        font: {
          size: 14
        }
      }
    },
    title: {
      display: true,
      text: 'Ausgaben',
      font: {
        size: 18
      }
    },
  },
}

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
    }
  ]
}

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
    }
  }
}

</script>


<style scoped>

.dashboard-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
}

.data-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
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
