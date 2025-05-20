<template>
  <div class="saving-goals-page-wrapper">
    <div class="saving-goals-input-wrapper box-wrapper">
      <SavingGoalInput />
    </div>

    <div class="chart-wrapper box-wrapper">
      <DoughnutChart :transactions="result" :transactionTypes="transactionTypes" :isExpense="false" title="Einnahmen" />
    </div>
  </div>
</template>

<script setup lang="ts">
import SavingGoalInput from '../SavingGoalInput.vue';
import DoughnutChart, { TransactionType, TransactionData } from '../Charts/DoughnutChart.vue';
import { ref } from 'vue';

const result = ref<TransactionData[]>([]);
const transactionTypes = ref<TransactionType[]>([]);
</script>

<style scoped>
.saving-goals-page-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-left: 0;
  transition: margin-left 0.3s ease;
  width: 100%;
}

.box-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  min-height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
</style>
