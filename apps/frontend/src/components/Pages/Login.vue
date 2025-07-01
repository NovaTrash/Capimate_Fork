<template>
  <div class="page-container login-container">
    <h2>Login</h2>

    <input data-testid="login_email_input" v-model="email" type="email" placeholder="E-Mail" required autofocus="true" />
    <input data-testid="login_password_input" v-model="password" type="password" placeholder="Passwort" required @keydown.enter="login" />

    <button data-testid="login_button" @click="login" :disabled="isLoading">
      {{ isLoading ? 'Lädt...' : 'Einloggen' }}
    </button>

    <button data-testid="redirect_register_button" @click="navigateToRegister">Registrierung</button>

    <p data-testid="login_message">{{ loginMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import { useRouter } from 'vue-router';
import '../../assets/global.css';
import { useAuthStore } from '@/store/auth';

const router = useRouter();
const authStore = useAuthStore();

const email = ref<string>('');
const password = ref<string>('');
const loginMessage = ref<string>('');
const isLoading = ref<boolean>(false);

onMounted(() => {
  if (authStore.isLoggedIn) {
    navigateToDashBoard();
  }
});

const navigateToRegister = () => {
  router.push('/register');
};

const navigateToDashBoard = () => {
  router.push('/dashboard');
};

const login = async () => {
  isLoading.value = true;
  loginMessage.value = '';
  const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

  try {
    const response = await fetch(baseURL + '/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: email.value, password: password.value }),
    });

    const result = await response.json();

    if (result.accessToken) {
      loginMessage.value = '✅ Login erfolgreich!';
      authStore.login(result.accessToken, result.refreshToken);
      navigateToDashBoard();
    } else {
      loginMessage.value = '❌ ' + result.message;
    }
  } catch (error) {
    loginMessage.value = '❌ Etwas ist schiefgelaufen!';
    console.error(error);
  } finally {
    isLoading.value = false;
  }
};
</script>
