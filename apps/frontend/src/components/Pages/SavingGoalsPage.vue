<template>
  <div class="saving-goals-page-wrapper">
    <div class="saving-goals-input-wrapper box-wrapper">
      <SavingGoalInput />
    </div>

    <div class="chart-wrapper box-wrapper">
      <DoughnutChart :transactions="result" :transactionTypes="transactionTypes" :isExpense="true" title="Sparziel" />
    </div>
  </div>
</template>

<script setup lang="ts">
import SavingGoalInput from '../SavingGoalInput.vue';
import DoughnutChart, { TransactionType, TransactionData } from '../Charts/DoughnutChart.vue';
import { onMounted, ref } from 'vue';
import api from '../../services/api';

type SavingGoal = {
  id: string;
  userId: string;
  targetAmount: number;
  name: string;
  startDateTimeStamp: string;
  endDateTimeStamp: string;
};

const TRANSACTION_TYPE_SAVINGS_ID = '8140c4b3-b04f-45be-9159-7054ec098918';
const result = ref<TransactionData[]>([]);
const transactionTypes = ref<TransactionType[]>([]);
let savingGoal: number = 0;

onMounted(async () => {

  savingGoal = (await getSavingGoal())[0].targetAmount;

  transactionTypes.value = [
    { id: TRANSACTION_TYPE_SAVINGS_ID, name: 'savings' },
    { id: '2', name: 'difference to goal' },
  ];

  await initSavingGoalOverview();
});

async function initSavingGoalOverview() {
  result.value = await getSavingsTransactions();
  let sum = 0;
  result.value.forEach((value) => (sum -= parseFloat(value.amount)));
  result.value.push({
    id: '',
    userId: '',
    amount: ((savingGoal - sum) * -1).toString(),
    description: '',
    transactionDate: '',
    transactionTypeId: '2',
  });
}

async function getSavingsTransactions() {
  const response = await api.get(`/transaction/byTransactionTypeId?transactionTypeId=${TRANSACTION_TYPE_SAVINGS_ID}`);

  return response.data;
}

async function getSavingGoal(): Promise<SavingGoal[]> {
  const response = await api.get('/saving-goal');
  return response.data;
}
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
