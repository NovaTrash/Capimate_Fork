<template>
  <div class="page-content">
    <label>Transaktionserfassung</label>
    <input type="number" placeholder="Kosten" />
    <input type="text" placeholder="Beschreibung" />
    <input type="date" />
    <select v-model="selectedType">
      <option v-for="type in types" :key="type.id" :value="type.id">
        {{ type.name }}
      </option>
    </select>
    <button @click="printSelection()">Abschicken</button>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { TransactionType } from './Dashboard.vue';
import api from '../services/api';

onMounted(async () => {
  types.value = await loadTransactionTypes();
});

const types = ref<TransactionType[]>([]);
const selectedType = ref<string | null>(null);

async function loadTransactionTypes(): Promise<TransactionType[]> {
  const transactionTypeEntities = await api.get<{ id: string; name: string }[]>(`/transaction-types`);

  return transactionTypeEntities.data.map((item) => ({
    id: item.id,
    name: item.name,
  }));
}

function printSelection(): void {
  alert(selectedType.value);
}
</script>

<style scoped>
.page-content {
  display: flex;
  flex-direction: column;
  gap: 1rem;
  min-width: 20rem;
}

select {
  font-size: x-large;
}

label {
  font-size: large;
  font-weight: bold;
  align-self: center;
}
</style>
