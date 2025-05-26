<template>
  <div class="page-content">
    <label>💰 Sparziel erstellen</label>

    <input id="savings-goal-amount-input" type="number" v-model="savingsGoalAmount" placeholder="Betrag" inputmode="numeric" />
    <input id="saving-goal-name-input" type="text" v-model="savingsGoalName" placeholder="Name" />

    <div class="date-input-wrapper">
      <div class="date-wrapper">
        <label>Startdatum</label>
        <input id="start-date-input" type="date" v-model="startDate" />
      </div>
      <div class="date-wrapper">
        <label>Enddatum</label>
        <input id="end-date-input" type="date" v-model="endDate" />
      </div>
    </div>

    <div class="submit-button-wrapper">
      <p>{{ submitMessage }}</p>
      <button id="submit-saving-goal-button" :hidden="hiddenSubmitButton" @click="onSubmitButtonClicked">📤 Abschicken</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits } from 'vue';
import api from '../services/api';

const emit = defineEmits(['goalCreated']);

const savingsGoalName = ref<string>('');
const savingsGoalAmount = ref<number>();
const startDate = ref<string>('');
const endDate = ref<string>('');
const hiddenSubmitButton = ref<boolean>(false);
const submitMessage = ref<string>('');
const requiredFields = [savingsGoalName, savingsGoalAmount];

const onSubmitButtonClicked = async (): Promise<void> => {
  if (!checkInputIsPresent()) {
    alert('❌ Bitte mindestens Betrag und Name ausfüllen.');
    return;
  }

  await saveSavingGoal();
};

function checkInputIsPresent(): boolean {
  return requiredFields.every((field) => field.value !== undefined && field.value !== '');
}

async function saveSavingGoal(): Promise<void> {
  try {
    hiddenSubmitButton.value = true;

    await api.post('saving-goal', {
      name: savingsGoalName.value,
      targetAmount: savingsGoalAmount.value,
      startDate: startDate.value ? new Date(startDate.value).getTime() : null,
      endDate: endDate.value ? new Date(endDate.value).getTime() : null,
    });

    submitMessage.value = '✅ Sparziel erfolgreich erstellt!';
    emit('goalCreated'); // ❗️ Informiert die Parent-Komponente
  } catch (error) {
    console.error('Error creating saving goal:', error);
    submitMessage.value = '❌ Fehler beim Erstellen des Sparziels.';
  } finally {
    resetFormAfterSubmit();
  }
}

function resetFormAfterSubmit(): void {
  setTimeout(() => {
    submitMessage.value = '';
    hiddenSubmitButton.value = false;
    resetForm();
  }, 1000);
}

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
