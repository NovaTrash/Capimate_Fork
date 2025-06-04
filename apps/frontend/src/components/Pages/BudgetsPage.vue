<template>
  <div class="budgets-page-wrapper page-content-wrapper">
    <div class="budgets-input-wrapper box-wrapper">
      <BudgetInput />
    </div>

    <div class="budgets-list-wrapper box-wrapper">
      <p>Hier werden deine Budgets angezeigt werden.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import BudgetInput from '@/components/BudgetInput.vue';
import api from '@/services/api';
import { onMounted } from 'vue';
import { TransactionType } from '@/components/Charts/StackedBarChart.vue';
import { TransactionData } from '@/components/Charts/StackedBarChart.vue';

type Budget = {
  amount: number;
  transactionType: TransactionType;
};

onMounted(async () => {
  const budgets = await getBudgets();
  const transactionTypesToLoad = budgets.map((budget) => budget.transactionType.id);
  await getTransactions(transactionTypesToLoad);
});

async function getBudgets(): Promise<Budget[]> {
  try {
    const response = await api.get('/budget');

    return response.data;
  } catch (error) {
    console.error('Fehler beim Abrufen der Budgets:', error);

    return [];
  }
}

async function getTransactions(transactionTypeIds: string[]): Promise<TransactionData[]> {
  const params = new URLSearchParams();
  transactionTypeIds.forEach((id) => params.append('transactionTypeId', id));

  try {
    const response = await api.get(`/transaction/filtersearch?${params.toString()}`, {
      params: {
        transactionTypeId: transactionTypeIds,
      },
    });

    return response.data;
  } catch (error) {
    console.error('Fehler beim Abrufen der Transaktionen:', error);

    return [];
  }
}
</script>

<style scoped>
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
