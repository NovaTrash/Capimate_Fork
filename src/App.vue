<script setup>
import { ref } from 'vue'

const email = ref('')
const password = ref('')
const loginMessage = ref('')
const isLoading = ref(false)

const login = async () => {
  isLoading.value = true
  loginMessage.value = ''

  try {
    const response = await fetch('http://localhost:3000/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.value,
        password: password.value,
      }),
    })

    const result = await response.json()

    if (result.success) {
      loginMessage.value = '✅ Login successful!'
    } else {
      loginMessage.value = '❌ ' + result.message
    }
  } catch (error) {
    loginMessage.value = '❌ Somethiong went wrong!'
    console.error(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<template>
  <div class="login-container">
    <h2>Login</h2>

    <input
      v-model="email"
      type="email"
      placeholder="E-Mail"
      required
    />
    <input
      v-model="password"
      type="password"
      placeholder="Passwort"
      required
    />

    <button @click="login" :disabled="isLoading">
      {{ isLoading ? 'Lädt...' : 'Einloggen' }}
    </button>

    <p>{{ loginMessage }}</p>
  </div>
</template>

<style scoped>
.login-container {
  max-width: 300px;
  margin: 2rem auto;
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

input {
  padding: 0.5rem;
  font-size: 1rem;
}

button {
  padding: 0.5rem;
  background-color: #42b983;
  border: none;
  color: white;
  cursor: pointer;
}

button:disabled {
  background-color: #aaa;
}

p {
  text-align: center;
}
</style>