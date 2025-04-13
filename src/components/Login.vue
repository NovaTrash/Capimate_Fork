<template>
  <div class="login-container">
    <h2>Login</h2>

    <input v-model="email" type="email" placeholder="E-Mail" required />
    <input v-model="password" type="password" placeholder="Passwort" required />

    <button @click="login" :disabled="isLoading">
      {{ isLoading ? 'Lädt...' : 'Einloggen' }}
    </button>

    <button @click="navigateToRegister">Registrierung</button>

    <p>{{ loginMessage }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const email = ref('')
const password = ref('')
const loginMessage = ref('')
const isLoading = ref(false)

const navigateToRegister = () => {
  router.push('/register')
}

const login = async () => {
  isLoading.value = true
  loginMessage.value = ''

  try {
    const response = await fetch('http://localhost:3000/users/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ email: email.value, password: password.value }),
    })

    const result = await response.json()

    if (result.success) {
      loginMessage.value = '✅ Login erfolgreich!'
    } else {
      loginMessage.value = '❌ ' + result.message
    }
  } catch (error) {
    loginMessage.value = '❌ Etwas ist schiefgelaufen!'
    console.error(error)
  } finally {
    isLoading.value = false
  }
}
</script>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 3rem auto;
  padding: 2rem;
  background-color: #ffffff;
  border-radius: 10px;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1);
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

input {
  padding: 0.75rem;
  font-size: 1rem;
  border: 1px solid #ddd;
  border-radius: 5px;
  outline: none;
  transition: border-color 0.3s ease;
}

input:focus {
  border-color: #23bbbc;
  box-shadow: 0 0 5px rgba(35, 187, 188, 0.5);
}

button {
  padding: 0.75rem;
  background-color: #23bbbc;
  border: none;
  border-radius: 5px;
  color: #ffffff;
  cursor: pointer;
  font-weight: bold;
  font-size: 1rem;
  transition: background-color 0.3s ease, transform 0.2s ease;
}

button:hover {
  background-color: #1a9a9b;
  transform: translateY(-2px);
}

button:active {
  transform: translateY(0);
}

p {
  text-align: center;
  font-size: 0.9rem;
  color: #555;
}
</style>
