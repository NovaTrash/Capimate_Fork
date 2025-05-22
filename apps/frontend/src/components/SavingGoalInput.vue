<template>
  <div class="page-content">
    <label>💰 Sparziel erstellen</label>

    <input id="savings-goal-amount-input" type="number" v-model="savingsGoalAmount" placeholder="Betrag" inputmode="numeric" />
    <input id="saving-goal-name-input" type="text" v-model="savingsGoalName" placeholder="Name" />

    <div class="date-input-wrapper">
      <div class="date-wrapper">
        <label>Startdatum</label>
        <input id="start-date-input" type="date" v-model="startDate" placeholder="Startdatum" />
      </div>
      <div class="date-wrapper">
        <label>Enddatum</label>
        <input id="end-date-input" type="date" v-model="endDate" placeholder="Enddatum" />
      </div>
    </div>
    <div class="submit-button-wrapper">
      <button id="submit-saving-goal-button" @click="onSubmitButtonClicked">📤 Abschicken</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import api from "../services/api";

const savingsGoalName = ref<string>('');
const savingsGoalAmount = ref<number>();
const startDate = ref<string>('');
const endDate = ref<string>('');

const onSubmitButtonClicked = async (): Promise<void> => {
 try {
   await api.post('saving-goal', {
      name: savingsGoalName.value,
      targetAmount: savingsGoalAmount.value,
      startDateTimeStamp: startDate.value ?? null,
      endDateTimeStamp: endDate.value ?? null,
   });
 } catch (error) {
   console.error('Error creating saving goal:', error);
 } finally {
    resetForm();
 }
};

function resetForm(): void {
  savingsGoalName.value = '';
  savingsGoalAmount.value = undefined;
  startDate.value = '';
  endDate.value = '';
}
</script>

<style scoped>
.page-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;

  label {
    font-size: large;
    font-weight: bold;
    align-self: center;
  }
}

.date-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-around;
  gap: 2rem;

  .date-wrapper {
    flex: 1 1 200px;
    min-width: 150px;
    max-width: 100%;

    label {
      font-size: medium;
      font-weight: normal;
      padding-bottom: 0.5rem;
    }

    input {
      width: 100%;
    }
  }
}
</style>
