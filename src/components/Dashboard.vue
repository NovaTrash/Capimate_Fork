<template>
  <div class="right-side">
    <div class="page-container">
      <Pie :data="data" :options="options" />
    </div>
  </div>
</template>
<script setup lang="ts">
import { Chart as ChartJS, Title, Tooltip, Legend, ArcElement } from 'chart.js';
import { Pie } from 'vue-chartjs';

ChartJS.register(Title, Tooltip, Legend, ArcElement);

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
  plugins: {
    legend: {
      position: 'top' as const,
    },
    title: {
      display: true,
      text: 'Ausgaben',
    },
  },
}

</script>


<style scoped>

.right-side {
  position: absolute;
  top: 10rem;
  right: 4rem;
}

</style>
