<template>
  <div class="input-form-content">
    <label> 💰 Sparziel erstellen </label>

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
      <button id="submit-saving-goal-button" :hidden="hiddenSubmitButton" @click="handleSubmit">📤 Abschicken</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits } from 'vue';
import api from '../services/api';
import { inputForm } from '../composables/inputForm';

const emit = defineEmits(['goalCreated']);

const savingsGoalName = ref('');
const savingsGoalAmount = ref<number>();
const startDate = ref('');
const endDate = ref('');

function resetForm() {
  savingsGoalName.value = '';
  savingsGoalAmount.value = undefined;
  startDate.value = '';
  endDate.value = '';
}

async function saveGoal() {
  await api.post('saving-goal', {
    name: savingsGoalName.value,
    targetAmount: savingsGoalAmount.value,
    startDate: startDate.value ? new Date(startDate.value).getTime() : null,
    endDate: endDate.value ? new Date(endDate.value).getTime() : null,
  });

  emit('goalCreated');
}

const { hiddenSubmitButton, submitMessage, handleSubmit } = inputForm({
  requiredFields: [savingsGoalName, savingsGoalAmount],
  onSubmit: saveGoal,
  resetForm,
});
</script>

<style scoped>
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
