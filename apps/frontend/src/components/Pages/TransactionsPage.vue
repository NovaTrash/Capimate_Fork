<template>
  <div class="transaction-page-wrapper page-content-wrapper">
    <div class="transaction-input-wrapper input-wrapper">
      <TransactionsInput />
    </div>

    <div class="csv-input-wrapper input-wrapper">
      <CSVUploader />
    </div>

    <div class="download-button-wrapper input-wrapper">
      <div class="input-form-content">
        <label>Download Ihrer Transaktionen als CSV-Datei</label>
        <div class="date-input-container">
          <div class="date-input-wrapper">
            <label>Startdatum</label>
            <input id="export-start-date" type="date" v-model="fromDateString" />
          </div>

          <div class="date-input-wrapper">
            <label>Enddatum</label>
            <input id="export-end-date" type="date" v-model="toDateString" />
          </div>
        </div>
        <button
          data-testid="csv_download_button"
          id="transactions-download-button"
          @click="exportTransactions"
          title="Download all inspections as CSV file"
        >
          📥
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import TransactionsInput from '../TransactionsInput.vue';
import CSVUploader from '../CSVUploader.vue';
import api from '@/services/api';
import { computed, ref } from 'vue';

const fromTimeStamp = ref<number>(Date.now() - 30 * 24 * 60 * 60 * 1000);
const toTimeStamp = ref<number>(Date.now());

const fromDateString = computed({
  get: () => new Date(fromTimeStamp.value).toISOString().slice(0, 10),
  set: (value: string) => {
    fromTimeStamp.value = new Date(value).getTime();
  },
});

const toDateString = computed({
  get: () => new Date(toTimeStamp.value).toISOString().slice(0, 10),
  set: (value: string) => {
    toTimeStamp.value = new Date(value).getTime();
  },
});

const exportTransactions = async () => {
  try {
    const response = await api.get(
      `/transaction/export?fromTimeStamp=${new Date(fromTimeStamp.value).getTime()}&toTimeStamp=${new Date(toTimeStamp.value).getTime()}`,
      {
        responseType: 'blob',
      }
    );

    const contentDisposition = response.headers['content-disposition'];
    let fileName = 'transactions_export.csv';
    if (contentDisposition) {
      const match = contentDisposition.match(/filename="?(.+)"?/);
      if (match?.[1]) fileName = match[1];
    }

    const url = window.URL.createObjectURL(new Blob([response.data]));
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', fileName);
    document.body.appendChild(link);
    link.click();

    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Fehler beim Exportieren der Transaktionen:', error);
  }
};
</script>

<style scoped>
.date-input-container {
  display: flex;
  justify-content: space-between;
  gap: 1rem;

  .date-input-wrapper {
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    margin: 2rem;
  }

  input {
    flex-grow: 1;
  }
}
</style>
