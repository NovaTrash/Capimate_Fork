<template>
  <div class="budgets-page-wrapper page-content-wrapper">
    <div class="budgets-input-wrapper input-wrapper">
      <BudgetInput @budget-created="onBudgetCreated" />
    </div>

    <div v-if="budgets.length === 0" class="budgets-list-wrapper input-wrapper">
      <p>Keine Budgets angelegt, bitte lege Budgets an.</p>
    </div>

    <div class="budget-chart-wrapper input-wrapper" v-for="budget in budgets" :key="budget.transactionType.id">
      <StackedBarChart
        v-if="allBudgetTransactionResults[budget.transactionType.id]"
        :transactions="allBudgetTransactionResults[budget.transactionType.id]"
        :transactionTypes="filteredTransactionTypes(budget.transactionType.id)"
        :isExpense="true"
        :title="budget.transactionType.name"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import BudgetInput from '@/components/BudgetInput.vue';
import api from '@/services/api';
import { onMounted, ref } from 'vue';
import StackedBarChart, { TransactionType, TransactionData } from '@/components/Charts/StackedBarChart.vue';

type Budget = {
  amount: number;
  transactionType: TransactionType;
};

const DIFFERENCE_TRANSACTION_TYPE_ID = 'difference-to-budget';
const budgets = ref<Budget[]>([]);
const allBudgetTransactionResults = ref<Record<string, TransactionData[]>>({});
const transactionTypes = ref<TransactionType[]>([]);

onMounted(async () => {
  await loadBudgets();
  await initBudgetsOverview();
});

async function loadBudgets() {
  try {
    const response = await api.get('/budget');
    budgets.value = response.data;

    transactionTypes.value = budgets.value.map((budget) => budget.transactionType);

    transactionTypes.value.push({
      id: DIFFERENCE_TRANSACTION_TYPE_ID,
      name: 'Verfügbarer Betrag',
    });
  } catch (error) {
    console.error('Fehler beim Abrufen der Budgets:', error);
  }
}

async function getTransactionsForBudget(): Promise<TransactionData[]> {
  try {
    const transactionTypeIds = budgets.value.map((budget) => budget.transactionType.id);

    if (transactionTypeIds.length === 0) {
      return [];
    }

    const params = new URLSearchParams();
    transactionTypeIds.forEach((id) => params.append('transactionTypeId', id));

    const response = await api.get(`/transaction/filtersearch?${params.toString()}`, {
      params: { transactionTypeId: transactionTypeIds },
    });

    return response.data;
  } catch (error) {
    console.error('Fehler beim Abrufen der Transaktionen:', error);

    return [];
  }
}

async function initBudgetsOverview() {
  const transactions = await getTransactionsForBudget();

  budgets.value.forEach((budget) => {
    const relevantTransactions = transactions.filter((transaction) => transaction.transactionTypeId === budget.transactionType.id);
    let sum = 0;

    relevantTransactions.forEach((transaction) => {
      sum -= parseFloat(transaction.amount);
    });

    const budgetResult: TransactionData[] = [
      ...relevantTransactions,
      {
        id: '',
        userId: '',
        amount: ((budget.amount - sum) * -1).toString(),
        description: '',
        transactionDate: '',
        transactionTypeId: DIFFERENCE_TRANSACTION_TYPE_ID,
      },
    ];

    allBudgetTransactionResults.value[budget.transactionType.id] = budgetResult;
  });
}

function filteredTransactionTypes(transactionTypeId: string): TransactionType[] {
  const transactions = allBudgetTransactionResults.value[transactionTypeId];

  if (!transactions) {
    return [];
  }

  const transactionIds = new Set(transactions.map((transaction) => transaction.transactionTypeId));

  return transactionTypes.value.filter((type) => transactionIds.has(type.id));
}

async function onBudgetCreated() {
  await loadBudgets();
  await initBudgetsOverview();
}
</script>

<style scoped>
.budget-chart-wrapper {
  margin-bottom: 2rem;
}

.budgets-list-wrapper {
  display: flex;
  justify-content: center;
  align-items: center;

  p {
    color: gray;
    font-size: large;
    font-weight: bold;
  }
}
</style>
