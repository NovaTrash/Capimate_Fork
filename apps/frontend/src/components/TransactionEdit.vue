<template>
  <div class="input-form-content">
    <label>✏️ Transaktion: {{ transaction.description }} {{ formatDate(transaction.transactionDate) }} bearbeiten</label>

    <input type="number" v-model="editedTransaction.amount" placeholder="Betrag" inputmode="numeric" />
    <input type="text" v-model="editedTransaction.description" placeholder="Beschreibung" />

    <div class="date-input-wrapper">
      <div class="date-wrapper">
        <label>Datum</label>
        <input type="date" v-model="editedTransaction.transactionDate" />
      </div>
    </div>

    <div class="income-expense-toggle">
      <label>{{ isIncome ? 'Einnahme' : 'Ausgabe' }}</label>
      <label class="switch small">
        <input type="checkbox" v-model="isIncome" />
        <span class="slider round"></span>
      </label>
    </div>

    <div class="submit-button-wrapper">
      <button @click="submitEdit">💾</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import api from '@/services/api';
import { ref, defineProps, defineEmits, onMounted } from 'vue';

const props = defineProps<{
  transaction: {
    id: string;
    description: string;
    amount: string;
    transactionDate: string;
  };
}>();

const emit = defineEmits(['updated', 'cancel']);

const editedTransaction = ref({ ...props.transaction });
const isIncome = ref(false);

onMounted(() => {
  isIncome.value = parseFloat(editedTransaction.value.amount) > 0;
});

const formatDate = (timestamp: string) => {
  const date = new Date(Number(timestamp));
  return date.toISOString().substring(0, 10);
};

const parseDate = (dateStr: string) => new Date(dateStr).getTime();

editedTransaction.value.transactionDate = formatDate(editedTransaction.value.transactionDate);

async function submitEdit() {
  const updatedTransaction = {
    description: editedTransaction.value.description,
    amount: getTransactionAmount(),
    transactionDate: parseDate(editedTransaction.value.transactionDate),
  };

  try {
    await api.patch(`/transaction/${editedTransaction.value.id}`, updatedTransaction);
    emit('updated', updatedTransaction);
  } catch (error) {
    console.error('Error updating transaction:', error);
  }
}

function getTransactionAmount() {
  if (parseFloat(editedTransaction.value.amount) > 0 && !isIncome.value) {
    return parseFloat(editedTransaction.value.amount) * -1;
  }

  if (parseFloat(editedTransaction.value.amount) < 0 && isIncome.value) {
    return parseFloat(editedTransaction.value.amount) * -1;
  }

  return editedTransaction.value.amount;
}
</script>

<style scoped>
.date-input-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 1rem;

  .date-wrapper {
    flex: 1 1 200px;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 1rem;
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
