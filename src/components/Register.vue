<template>
  <div class="register-container">
    <h2>Registrieren</h2>
    <input v-model="email" type="email" placeholder="E-Mail" />
    <input v-model="name" type="text" placeholder="Name" />
    <input v-model="firstName" type="text" placeholder="Vorname" />
    <input v-model="password" type="password" placeholder="Passwort" />
    <input v-model="passwordConfirmation" type="password" placeholder="Passwort bestaetigen" />
    <input v-model="birthdate" type="date" placeholder="Geburtsdatum" />
    <button @click="register">Registrieren</button>
    <div class="accept_tos_wrapper">
      <input v-model="accepAGB" type="checkbox" id="acceptAGB" />
      <label for="acceptAGB">Ich akzeptiere die AGB</label>
    </div>
    <p>{{ registerMessage }}</p>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';

const email = ref('');
const name = ref('');
const firstName = ref('');
const password = ref('');
const passwordConfirmation = ref('');
const birthdate = ref('');
const registerMessage = ref('');

const router = useRouter();

const register = async () => {
  try {
    const response = await fetch('http://localhost:3000/users/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: email.value,
        name: name.value,
        firstName: firstName.value,
        password: password.value,
        password_confirmation: passwordConfirmation.value,
        birthdate: birthdate.value,
      }),
    });

    const result = await response.json();

    if (result.success) {
      registerMessage.value = '✅ Registrierung erfolgreich!';

      setTimeout(() => {
        router.push('/');
      }, 1500);
    } else {
      registerMessage.value = '❌ ' + result.message;
    }
  } catch (error) {
    registerMessage.value = '❌ Etwas ist schiefgelaufen!';
    console.error(error);
  }
};
</script>

<style scoped>
.register-container {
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

.accept_tos_wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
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
