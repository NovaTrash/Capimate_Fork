<template>
  <div class="input-form-content">
    <label>📖 Empfehlung</label>
    <div class="recommendation-text">
      <p>{{ recommendationText }}</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import api from '../services/api';

const recommendationText = ref<string>('No recommendation available yet.');

onMounted(async () => {
  await getRecommendation();
});

const getRecommendation = async () => {
  try {
    const response = await api.get<{ recommendation: string }>('/recommendation');
    recommendationText.value = response.data.recommendation;
    console.log('Empfehlung geladen:', response.data.recommendation);
  } catch (error) {
    console.error('Fehler beim Laden der Empfehlung:', error);
    recommendationText.value = 'Es konnte keine Empfehlung geladen werden.';
  }
};
</script>

<style scoped>
label {
  padding: 1rem;
}
.recommendation-text {
  font-size: large;
  font-weight: bold;
  color: #181818;
  padding: 3rem;
}
</style>
