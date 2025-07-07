<template>
  <div class="input-form-content">
    <label>📖 Empfehlung</label>
    <div class="recommendation-text">
      <p v-for="(paragraph, index) in formattedRecommendationText" :key="index">{{ paragraph }}.</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import api from '../services/api';

const formattedRecommendationText = ref<string[]>([]);

onMounted(async () => {
  await getRecommendation();
});

const getRecommendation = async () => {
  try {
    const response = await api.get<{ recommendation: string }>('/recommendation');
    formattedRecommendationText.value = response.data.recommendation.split('.');
  } catch (error) {
    console.error('Fehler beim Laden der Empfehlung:', error);
    formattedRecommendationText.value = ['Es konnte keine Empfehlung geladen werden.'];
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
  padding: 2rem;
}
</style>
