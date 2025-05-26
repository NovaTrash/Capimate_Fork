<template>
  <div class="saving-goals-page-wrapper">
    <div class="saving-goals-input-wrapper box-wrapper" v-if="savingGoals.length === 0">
      <SavingGoalInput @goalCreated="onGoalCreated" />
    </div>

    <div class="chart-wrapper box-wrapper" v-for="goal in savingGoals" :key="goal.id">
      <StackedBarChart
        v-if="allResults[goal.id]"
        :transactions="allResults[goal.id]"
        :transactionTypes="transactionTypes"
        :isExpense="true"
        :title="goal.name"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import SavingGoalInput from '../SavingGoalInput.vue';
import StackedBarChart, { TransactionType, TransactionData } from '../Charts/StackedBarChart.vue';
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
const transactionTypes = ref<TransactionType[]>([]);
const savingGoals = ref<SavingGoal[]>([]);
const allResults = ref<Record<string, TransactionData[]>>({});

onMounted(async () => {
  await loadSavingGoals();
  await initSavingGoalOverview();
});

async function loadSavingGoals() {
  savingGoals.value = (await api.get('/saving-goal')).data;

  transactionTypes.value = [
    { id: TRANSACTION_TYPE_SAVINGS_ID, name: 'savings' },
    { id: '2', name: 'Difference to goal' },
  ];
}

async function initSavingGoalOverview() {
  const savingsTransactions = await getSavingsTransactions();

  savingGoals.value.forEach((goal) => {
    let sum = 0;

    savingsTransactions.forEach((transaction) => {
      sum -= parseFloat(transaction.amount);
    });

    const goalResult = [...savingsTransactions];

    goalResult.push({
      id: '',
      userId: '',
      amount: ((goal.targetAmount - sum) * -1).toString(),
      description: '',
      transactionDate: '',
      transactionTypeId: '2',
    });

    allResults.value[goal.id] = goalResult;
  });
}

async function getSavingsTransactions(): Promise<TransactionData[]> {
  return (await api.get(`/transaction/byTransactionTypeId?transactionTypeId=${TRANSACTION_TYPE_SAVINGS_ID}`)).data;
}

async function onGoalCreated() {
  await loadSavingGoals();
  await initSavingGoalOverview();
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
