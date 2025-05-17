<template>
  <div class="page-content">
    <label>Transaktionserfassung</label>

    <input id="transactionAmount" v-model="amount" type="number" placeholder="Betrag" />
    <input id="transactionDescription" v-model="description" type="text" placeholder="Beschreibung" />
    <input id="transactionDate" v-model="transactionDate" type="date" />

    <div class="typification-wrapper">
      <select id="transactionTypeSelector" v-model="selectedType">
        <option value="null" selected>Keine Kategorie</option>
        <option v-for="type in types" :key="type.id" :value="type.id">
          {{ type.name }}
        </option>
      </select>

      <div id="is-income-toggle" class="toggle-wrapper">
        <label>{{ isIncome ? 'Einnahme' : 'Ausgabe' }}</label>
        <label class="switch small">
          <input type="checkbox" v-model="isIncome" />
          <span class="slider round"></span>
        </label>
      </div>
    </div>

    <div id="is-repetitive-transaction-toggle" class="toggle-wrapper">
      <label>Wiederholende Transaktion</label>
      <label class="switch small">
        <input type="checkbox" v-model="isRepetitiveTransaction"/>
        <span class="slider round"></span>
      </label>
    </div>

    <p>{{ submitMessage }}</p>
    <button :hidden="hiddenSubmitButton" @click="printSelection()">📤 Abschicken</button>
  </div>
</template>

<script setup lang="ts">
import { onMounted, Ref, ref } from 'vue';
import { TransactionType } from './Dashboard.vue';
import api from '../services/api';

interface Transaction {
  amount: number | undefined;
  description: string | null;
  transactionDate: number;
  transactionTypeId: string | null;
}

const submitMessage = ref<string>('');
const amount = ref<number>();
const description = ref<string | null>(null);
const transactionDate = ref<string>('');
const selectedType = ref<string | null>(null);
const types = ref<TransactionType[]>([]);
const requiredFields: (Ref<number | undefined> | Ref<string>)[] = [amount, transactionDate];
const hiddenSubmitButton = ref<boolean>(false);
const isIncome = ref<boolean>(false);
const isRepetitiveTransaction = ref<boolean>(false);

onMounted(async () => {
  types.value = await loadTransactionTypes();
});

async function loadTransactionTypes(): Promise<TransactionType[]> {
  const transactionTypeEntities = await api.get<{ id: string; name: string }[]>(`/transaction-types`);

  return transactionTypeEntities.data.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

function printSelection(): void {
  const transactionItem = getTransactionItem();

  if (!checkInputIsPresent()) {
    return;
  }

  api
    .post('transaction', {
      amount: !isIncome.value ? transactionItem.amount! * -1 : transactionItem.amount,
      description: transactionItem.description,
      transactionDate: transactionItem.transactionDate,
      transactionTypeId: transactionItem.transactionTypeId,
    })
    .then(() => {
      hiddenSubmitButton.value = true;
      submitMessage.value = '✅ Übermittlung Erfolgreich';
      resetFormAfterSubmit();
    })
    .catch((error) => {
      hiddenSubmitButton.value = true;
      submitMessage.value = '❌ Übermittlung fehlgeschlagen';
      console.error('Error creating transaction:', error);
      resetFormAfterSubmit();
    });
}

function resetFormAfterSubmit(): void {
  setTimeout(() => {
    submitMessage.value = '';
    hiddenSubmitButton.value = false;
    resetForm();
  }, 1000);
}

function getTransactionItem(): Transaction {
  return {
    amount: amount.value,
    description: description.value,
    transactionDate: new Date(transactionDate.value).getTime(),
    transactionTypeId: selectedType.value,
  };
}

function checkInputIsPresent(): boolean {
  for (const field of requiredFields) {
    if (field.value === undefined || field.value === '') {
      alert('Bitte mindestens Betrag und Datum ausfüllen!');

      return false;
    }
  }

  return true;
}

function resetForm(): void {
  amount.value = undefined;
  description.value = '';
  transactionDate.value = '';
  selectedType.value = null;
  isIncome.value = false;
}
</script>

<style scoped>
.page-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

select {
  font-size: x-large;
}

label {
  font-size: large;
  font-weight: bold;
  align-self: center;
}

.typification-wrapper {
  padding: 15px 30px 0 30px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 1rem;

  select {
    flex-grow: 0.5;
    min-width: 150px;
  }
}

.toggle-wrapper {
  display: flex;

  label {
    font-size: medium;
    font-weight: normal;
    padding-right: 1rem;
  }
}
</style>
