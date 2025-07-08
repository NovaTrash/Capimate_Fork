<template>
  <div class="input-form-content">
    <label>✏️ Sparziel: '{{ goal.name }}' bearbeiten</label>

    <input data-testid="target-amount-input" type="number" v-model="editedGoal.targetAmount" placeholder="Betrag" inputmode="numeric" />
    <input data-testid="target-name-input" type="text" v-model="editedGoal.name" placeholder="Name" />

    <div class="date-input-wrapper">
      <div class="date-wrapper">
        <label>Startdatum</label>
        <input type="date" v-model="editedGoal.startDateTimeStamp" />
      </div>

      <div class="date-wrapper">
        <label>Enddatum</label>
        <input type="date" v-model="editedGoal.endDateTimeStamp" />
      </div>
    </div>

    <div class="submit-button-wrapper">
      <button data-testid="target-edit-submit-button" @click="submitEdit">💾</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import api from '../services/api';

const props = defineProps<{
  goal: {
    id: string;
    name: string;
    targetAmount: number;
    startDateTimeStamp: string;
    endDateTimeStamp: string;
  };
}>();

const emit = defineEmits(['updated', 'cancel']);

const editedGoal = ref({ ...props.goal });

const formatDate = (timestamp: string) => {
  const date = new Date(Number(timestamp));
  return date.toISOString().substring(0, 10);
};
const parseDate = (dateStr: string) => new Date(dateStr).getTime();

editedGoal.value.startDateTimeStamp = formatDate(editedGoal.value.startDateTimeStamp);
editedGoal.value.endDateTimeStamp = formatDate(editedGoal.value.endDateTimeStamp);

async function submitEdit() {
  const updatedGoal = {
    name: editedGoal.value.name,
    targetAmount: editedGoal.value.targetAmount,
    startDateTimeStamp: parseDate(editedGoal.value.startDateTimeStamp),
    endDateTimeStamp: parseDate(editedGoal.value.endDateTimeStamp),
  };

  await api.patch(`/saving-goal/${editedGoal.value.id}`, updatedGoal);

  emit('updated');
}
</script>

<style scoped>
.date-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  .date-wrapper {
    flex: 1 1 200px;
  }
}

.submit-button-wrapper {
  margin-top: 1rem;
  display: flex;
  justify-content: flex-end;

  button {
    font-size: small;
    padding: 0.5rem;
  }
}
</style>
