<template>
  <div class="transaction-page-wrapper">
    <div class="transaction-input-wrapper input-wrapper">
      <TransactionsInput />
    </div>
    <div class="csv-input-wrapper input-wrapper">
      <CSVUploader />
    </div>
  </div>
</template>

<script setup lang="ts">
import TransactionsInput from './TransactionsInput.vue';
import CSVUploader from './CSVUploader.vue';
</script>

<style scoped>
.transaction-page-wrapper {
  display: flex;
  flex-wrap: wrap;
  gap: 2rem;
  margin-left: 0;
  transition: margin-left 0.3s ease;
  width: 100%;
}

.input-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  overflow: scroll;
}
</style>
