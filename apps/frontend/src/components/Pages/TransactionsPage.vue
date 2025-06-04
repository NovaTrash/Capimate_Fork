<template>
  <div class="transaction-page-wrapper page-content-wrapper">
    <div class="transaction-input-wrapper input-wrapper">
      <TransactionsInput />
    </div>
    <div class="csv-input-wrapper input-wrapper">
      <CSVUploader />
    </div>
  </div>
</template>

<script setup lang="ts">
import TransactionsInput from '../TransactionsInput.vue';
import CSVUploader from '../CSVUploader.vue';
</script>

<style scoped>
</style>
