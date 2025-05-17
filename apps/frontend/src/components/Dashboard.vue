<template>
  <div class="dashboard-wrapper">
    <div class="chart-wrapper data-wrapper">
      <DoughnutChart :transactions="result" :transactionTypes="transactionTypes" :isExpense="true" title="Ausgaben" />
    </div>

    <div class="chart-wrapper data-wrapper">
      <BarChart :dataMap="barDataMap" title="Bilanz pro Monat" @update:timeUnit="selectedTimeUnit = $event" @update:timeDuration="selectedTimeDuration = $event"/>
      <button @click="updateData">Anwenden</button>
    </div>

    <div class="chart-wrapper data-wrapper">
      <DoughnutChart :transactions="result" :transactionTypes="transactionTypes" :isExpense="false" title="Einnahmen" />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import api from '../services/api';
import DoughnutChart from './Charts/DoughnutChart.vue';
import BarChart from './Charts/BarChart.vue';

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
const barDataMap = ref<Map<string, number>>(new Map());
const selectedTimeUnit = ref('months');
const selectedTimeDuration = ref(6);

onMounted(async () => {
  try {
    result.value = await loadTransactions();
    transactionTypes.value = await loadTransactionTypes();
    const monthSums = await getSumTransactionPastMonths(selectedTimeDuration.value, selectedTimeUnit.value);
    barDataMap.value = monthSums;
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

const updateData = async () => {
  const sumsForDuration = await getSumTransactionPastMonths(selectedTimeDuration.value, selectedTimeUnit.value);
  barDataMap.value = sumsForDuration;
}

async function getSumTransactionPastMonths(numberOfMonths: number, timeUnit: string): Promise<Map<string, number>> {
  const transactions = await api.get<TransactionData[]>(
    `/transaction/transactionsForTimePeriod?timeUnitCount=${numberOfMonths}&timeUnit=${timeUnit}`
  );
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
