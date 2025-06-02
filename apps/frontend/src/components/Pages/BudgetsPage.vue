<template>
  <div class="budgets-page-wrapper page-content-wrapper">
    <div class="budgets-input-wrapper box-wrapper">
      <BudgetInput />
    </div>

    <div class="budgets-list-wrapper box-wrapper">
      <p>Hier werden deine Budgets angezeigt werden.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import BudgetInput from '../BudgetInput.vue';
</script>

<style scoped>
.box-wrapper {
  flex: 1 1 calc(50% - 1rem);
  min-width: 200px;
  min-height: 40vh;
  padding: 0.5rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
}
</style>
