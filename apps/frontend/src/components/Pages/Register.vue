<template>
  <div class="page-container register-container">
    <h2>Registrieren</h2>
    <input data-testid="register_email_input" v-model="email" type="email" placeholder="E-Mail" />
    <input data-testid="register_name_input" v-model="name" type="text" placeholder="Name" />
    <input data-testid="register_firstname_input" v-model="firstName" type="text" placeholder="Vorname" />
    <input data-testid="register_password_input" v-model="password" type="password" placeholder="Passwort" />
    <input data-testid="register_passwordConfirm_input" v-model="passwordConfirmation" type="password" placeholder="Passwort bestaetigen" />
    <input data-testid="register_birthday_input" v-model="birthdate" type="date" />
    <button data-testid="register_button" @click="register">Registrieren</button>
    <div class="accept_tos_wrapper">
      <input data-testid="register_acceptTOS_button" v-model="acceptTOS" type="checkbox" id="acceptTOS" />
      <label for="acceptTOS">Ich akzeptiere die AGB</label>
    </div>
    <p>{{ registerMessage }}</p>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import '../../assets/global.css';

const email = ref<string>('');
const name = ref<string>('');
const firstName = ref<string>('');
const password = ref<string>('');
const passwordConfirmation = ref<string>('');
const birthdate = ref<string>('');
const registerMessage = ref<string>('');
const acceptTOS = ref<boolean>(false);

const router = useRouter();

const register = async () => {
  try {
    if (!passWordHasMinimumLength() || !passwordMatches()) {
      return;
    }

    if (!acceptTOS.value) {
      registerMessage.value = '❌ Bitte akzeptiere die AGB!';

      return;
    }

    // TODO @Dennis: remove when going live
    if (import.meta.env.VITE_API_BASE_URL) {
      registerMessage.value = '❌ Registrierung ist nicht erlaubt';

      return;
    }

    const baseURL = import.meta.env.VITE_API_BASE_URL ?? 'http://localhost:3000';

    const response = await fetch(baseURL + '/auth/register', {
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
        birthdate: new Date(birthdate.value).getTime(),
      }),
    });

    const result = await response.json();

    if (result.accessToken) {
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

function passwordMatches(): boolean {
  if (password.value !== passwordConfirmation.value) {
    registerMessage.value = '❌ Passwörter stimmen nicht überein!';

    return false;
  }

  return true;
}

function passWordHasMinimumLength(): boolean {
  if (password.value.length < 6) {
    registerMessage.value = '❌ Passwort muss mindestens 6 Zeichen lang sein!';

    return false;
  }

  return true;
}
</script>

<style scoped>
.accept_tos_wrapper {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}
</style>
