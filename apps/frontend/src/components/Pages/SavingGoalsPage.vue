<template>
  <div class="saving-goals-page-wrapper page-content-wrapper">
    <div class="saving-goals-input-wrapper input-wrapper" v-if="savingGoals.length === 0">
      <SavingGoalInput @goalCreated="onGoalCreated" />
    </div>

    <PopupModal v-if="popupVisible" @close="popupVisible = false">
      <SavingGoalEdit v-if="selectedGoal" :goal="selectedGoal" @updated="handleUpdate" @cancel="popupVisible = false" />
    </PopupModal>

    <ConfirmDeletionPopupModal v-if="confirmDeleteVisible" @confirm="executeDelete" @cancel="confirmDeleteVisible = false">
      <template #header> Löschbestätigung </template>
      Möchtest du das Sparziel: '{{ goalToDelete?.name }}' wirklich löschen?
    </ConfirmDeletionPopupModal>

    <div class="chart-wrapper input-wrapper" v-for="goal in savingGoals" :key="goal.id">
      <div class="saving-goal-buttons-container">
        <div class="edit-button-wrapper">
          <button
            data-testid="edit-saving-goal-button"
            ref="btn"
            @mouseover="hoveredEditGoalId = goal.id"
            @mouseleave="hoveredEditGoalId = null"
            @click="openEditModal(goal)"
          >
            {{ hoveredEditGoalId === goal.id ? 'Bearbeiten ✏️' : '✏️' }}
          </button>
        </div>

        <div class="delete-button-wrapper">
          <button
            data-testid="delete-saving-goal-button"
            @click="confirmDeleteGoal(goal)"
            @mouseover="hoveredDeleteGoalId = goal.id"
            @mouseleave="hoveredDeleteGoalId = null"
          >
            {{ hoveredDeleteGoalId === goal.id ? 'Löschen 🗑️' : '🗑️' }}
          </button>
        </div>
      </div>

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
import SavingGoalEdit from '../SavingGoalEdit.vue';
import PopupModal from '../Modals/PopupModal.vue';
import ConfirmDeletionPopupModal from '@/components/Modals/ConfirmDeletionPopupModal.vue';

type SavingGoal = {
  id: string;
  userId: string;
  targetAmount: number;
  name: string;
  startDateTimeStamp: string;
  endDateTimeStamp: string;
};

const TRANSACTION_TYPE_SAVINGS_ID = 'c552f189-d806-46f9-803f-8c3359155636';
const transactionTypes = ref<TransactionType[]>([]);
const savingGoals = ref<SavingGoal[]>([]);
const allResults = ref<Record<string, TransactionData[]>>({});
const hoveredDeleteGoalId = ref<string | null>(null);
const hoveredEditGoalId = ref<string | null>(null);
const popupVisible = ref(false);
const selectedGoal = ref<SavingGoal | null>(null);
const confirmDeleteVisible = ref(false);
const goalToDelete = ref<SavingGoal | null>(null);

onMounted(async () => {
  await loadSavingGoals();
  await initSavingGoalOverview();
});

async function loadSavingGoals() {
  savingGoals.value = (await api.get('/saving-goal')).data;

  transactionTypes.value = [
    { id: TRANSACTION_TYPE_SAVINGS_ID, name: 'savings' },
    { id: '2', name: 'difference_to_goal' },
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
  return (
    await api.get('/transaction/filtersearch', {
      params: {
        transactionTypeId: TRANSACTION_TYPE_SAVINGS_ID,
      },
    })
  ).data;
}

async function onGoalCreated() {
  await loadSavingGoals();
  await initSavingGoalOverview();
}

function confirmDeleteGoal(goal: SavingGoal): void {
  goalToDelete.value = goal;
  confirmDeleteVisible.value = true;
}

function executeDelete(): void {
  if (!goalToDelete.value) {
    return;
  }

  const goalId = goalToDelete.value.id;

  api.delete(`/saving-goal/${goalId}`).then(() => {
    savingGoals.value = savingGoals.value.filter((goal) => goal.id !== goalId);
    delete allResults.value[goalId];
    confirmDeleteVisible.value = false;
    goalToDelete.value = null;
  });
}

async function handleUpdate() {
  popupVisible.value = false;
  selectedGoal.value = null;
  window.location.reload();
}

function openEditModal(goal: SavingGoal) {
  selectedGoal.value = goal;
  popupVisible.value = true;
}
</script>

<style scoped>
.saving-goal-buttons-container {
  display: flex;
  justify-content: flex-end;
  padding: 0;
  margin: 0;

  button {
    background-color: transparent;
    font-size: small;
    padding: 0.5rem;
    margin: 0 0.5rem;
    transition: color 0.2s ease-in-out;
    cursor: pointer;
    color: gray;
  }
}
</style>
