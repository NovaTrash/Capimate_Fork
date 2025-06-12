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
        <button id="transactions-download-button" @click="exportTransactions" title="Download all inspections as CSV file">📥</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import TransactionsInput from '../TransactionsInput.vue';
import CSVUploader from '../CSVUploader.vue';
import api from '@/services/api';

const exportTransactions = async () => {
  try {
    //TODO @Dennis: Implement date range selection for export in UI
    const response = await api.get(`/transaction/export?fromTimeStamp=${Date.now() - 30 * 24 * 60 * 60 * 1000}&toTimeStamp=${Date.now()}`, {
      responseType: 'blob',
    });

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

<style scoped></style>
