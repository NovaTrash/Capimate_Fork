<template>
  <div class="input-form-content">
    <label> 💵 Budget erstellen </label>

    <input
      data-testid="budget-amount-input"
      id="budgetAmount"
      v-model="amount"
      type="number"
      placeholder="Gib hier dein Budget ein"
      inputmode="numeric"
    />

    <div class="typification-wrapper">
      <select id="transactionTypeSelector" v-model="selectedTransactionType">
        <option value="null" selected>Keine Kategorie</option>
        <option v-for="type in transactionTypes" :key="type.id" :value="type.id">{{ t(`types.${type.name}`) }}</option>
      </select>
    </div>

    <p>{{ submitMessage }}</p>
    <div class="submit-button-wrapper">
      <button data-testid="budget-submit-button" id="submitButton" :hidden="hiddenSubmitButton" @click="handleSubmit">📤 Abschicken</button>
    </div>
  </div>
</template>
<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { TransactionType } from 'capimate-backend/dist/src/transaction/entities/transaction-type.entity';
import api from '../services/api';
import { inputForm } from '@/composables/inputForm';
import { useI18n } from 'vue-i18n';

const emit = defineEmits(['budgetCreated']);
const { t } = useI18n();

const amount = ref<number>();
const selectedTransactionType = ref<string | null>(null);
const transactionTypes = ref<TransactionType[]>([]);

onMounted(async () => {
  const { data } = await api.get<{ id: string; name: string }[]>(`/transaction-types`);
  transactionTypes.value = data;
});

async function saveBudget() {
  await api.post('budget', {
    amount: amount.value,
    transactionTypeId: selectedTransactionType.value,
  });

  emit('budgetCreated');
}

const { hiddenSubmitButton, submitMessage, handleSubmit } = inputForm({
  requiredFields: [selectedTransactionType, amount],
  onSubmit: saveBudget,
  resetForm: () => {
    selectedTransactionType.value = null;
    amount.value = undefined;
  },
});
</script>

<style scoped>
select {
  font-size: x-large;
}

.typification-wrapper {
  justify-content: center;
}
</style>
