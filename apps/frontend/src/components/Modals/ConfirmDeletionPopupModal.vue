<template>
  <div class="modal-overlay" @click.self="cancel">
    <div class="modal-content">
      <header class="modal-header">
        <slot name="header"> Bestätigung </slot>
      </header>
      <section class="modal-body">
        <slot> Bist du sicher, dass du fortfahren möchtest? </slot>
      </section>
      <footer class="modal-footer">
        <button class="cancel-button" @click="cancel">Abbrechen</button>
        <button class="confirm-button" @click="confirm">Bestätigen</button>
      </footer>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineEmits } from 'vue';

const emit = defineEmits<{
  (e: 'confirm'): void;
  (e: 'cancel'): void;
}>();

function confirm() {
  emit('confirm');
}

function cancel() {
  emit('cancel');
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.modal-content {
  background: #ffffff;
  border-radius: 8px;
  width: 90%;
  max-width: 400px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  overflow: hidden;
}

.modal-header,
.modal-footer {
  padding: 1rem;
  background: #ffffff;
}

.modal-body {
  padding: 1rem;
}

.modal-footer {
  text-align: right;
}

.cancel-button,
.confirm-button {
  padding: 0.5rem 1rem;
  margin-left: 0.5rem;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}
</style>
