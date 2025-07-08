<template>
  <div class="input-form-content">
    <label>Transaktionserfassung</label>

    <input data-testid="transaction_amount_button" id="transactionAmount" v-model="amount" type="number" placeholder="Betrag" inputmode="numeric" />
    <input data-testid="transaction_description_button" id="transactionDescription" v-model="description" type="text" placeholder="Beschreibung" />
    <input data-testid="transaction_datepicker" id="transactionDate" v-model="transactionDate" type="date" />

    <div class="typification-wrapper">
      <select id="transactionTypeSelector" v-model="selectedType">
        <option value="null" selected>Keine Kategorie</option>
        <option v-for="type in types" :key="type.id" :value="type.id">{{ t(`types.${type.name}`) }}</option>
      </select>

      <div id="is-income-toggle" class="toggle-wrapper" v-if="selectedType !== savingsTypeId">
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
        <input type="checkbox" v-model="isRepetitiveTransaction" />
        <span class="slider round"></span>
      </label>
    </div>

    <div class="repetition-input-wrapper" :hidden="!isRepetitiveTransaction">
      <input v-model="numberOfRepetitions" type="number" placeholder="Anzahl Wiederholungen" inputmode="numeric" />
    </div>

    <p>{{ submitMessage }}</p>
    <div class="submit-button-wrapper">
      <button :hidden="hiddenSubmitButton" @click="handleSubmit">📤 Abschicken</button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';
import { TransactionType } from './Pages/Dashboard.vue';
import api from '../services/api';
import { inputForm } from '@/composables/inputForm';
import { useI18n } from 'vue-i18n';

interface Transaction {
  amount: number;
  description: string | null;
  transactionDate: number;
  transactionTypeId: string | null;
}

const { t } = useI18n();

const amount = ref<number>();
const description = ref<string | null>(null);
const transactionDate = ref('');
const selectedType = ref<string | null>(null);
const types = ref<TransactionType[]>([]);
const isIncome = ref(false);
const isRepetitiveTransaction = ref(false);
const numberOfRepetitions = ref<number>();

const savingsTypeId = computed(() => types.value.find((type) => type.name === 'savings')?.id);

onMounted(async () => {
  const { data } = await api.get<{ id: string; name: string }[]>(`/transaction-types`);
  types.value = data.map((item) => ({ id: item.id, name: item.name }));
});

function resetForm() {
  amount.value = undefined;
  description.value = '';
  transactionDate.value = '';
  selectedType.value = null;
  isIncome.value = false;
  isRepetitiveTransaction.value = false;
  numberOfRepetitions.value = undefined;
}

async function saveTransaction() {
  if (isRepetitiveTransaction.value && (!numberOfRepetitions.value || numberOfRepetitions.value <= 0)) {
    throw new Error('Anzahl Wiederholungen ungültig');
  }

  const baseDate = new Date(transactionDate.value);
  const repetitions = isRepetitiveTransaction.value ? (numberOfRepetitions.value ?? 0) : 0;
  const transactions: Transaction[] = [];

  for (let i = 0; i <= repetitions; i++) {
    const date = new Date(baseDate);

    date.setMonth(date.getMonth() - i);
    transactions.push({
      amount: isIncome.value ? amount.value! : -amount.value!,
      description: description.value,
      transactionDate: date.getTime(),
      transactionTypeId: selectedType.value,
    });
  }

  for (const transaction of transactions) {
    await api.post('transaction', transaction);
  }
}

const { hiddenSubmitButton, submitMessage, handleSubmit } = inputForm({
  requiredFields: [amount, transactionDate],
  onSubmit: saveTransaction,
  resetForm,
});
</script>

<style scoped>
select {
  font-size: x-large;
}

.toggle-wrapper {
  display: flex;
  padding: 5px;
  justify-content: center;

  label {
    font-size: medium;
    font-weight: normal;
    padding-right: 1rem;
  }
}
</style>
